const express = require('express');
const jwt = require('jsonwebtoken');
const prisma = require('../db');
const { authenticate, JWT_SECRET } = require('../middleware/auth');

const router = express.Router();

function getOptionalUserId(req) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  try {
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    return decoded.id;
  } catch (e) {
    return null;
  }
}

// GET /api/posts
router.get('/', async (req, res) => {
  try {
    const { tag, user_id } = req.query;
    const currentUserId = getOptionalUserId(req);

    const where = {};
    if (tag && tag !== 'All') where.tag = tag;
    if (user_id) where.user_id = parseInt(user_id);

    const posts = await prisma.post.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            avatar_url: true,
            avatar_seed: true,
            headline: true,
            country_of_origin: true,
          },
        },
        likes: {
          select: { user_id: true },
        },
        comments: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                role: true,
                avatar_url: true,
                avatar_seed: true,
              },
            },
          },
          orderBy: { created_at: 'asc' },
        },
      },
      orderBy: { created_at: 'desc' },
      take: 40,
    });

    const formatted = posts.map((p) => ({
      id: p.id,
      content: p.content,
      tag: p.tag,
      image_url: p.image_url,
      is_demo: p.is_demo || p.user.email.endsWith('@demo.com'),
      likes_count: p.likes_count,
      liked_by_me: currentUserId ? p.likes.some((l) => l.user_id === currentUserId) : false,
      created_at: p.created_at,
      author: {
        id: p.user.id,
        name: p.user.name,
        role: p.user.role,
        avatar_url: p.user.avatar_url,
        avatar_seed: p.user.avatar_seed,
        headline: p.user.headline,
        country_of_origin: p.user.country_of_origin,
        is_demo: p.user.email.endsWith('@demo.com'),
      },
      comments: p.comments.map((c) => ({
        id: c.id,
        content: c.content,
        is_demo: c.is_demo || c.user.email.endsWith('@demo.com'),
        created_at: c.created_at,
        author: {
          id: c.user.id,
          name: c.user.name,
          role: c.user.role,
          avatar_url: c.user.avatar_url,
          avatar_seed: c.user.avatar_seed,
          is_demo: c.user.email.endsWith('@demo.com'),
        },
      })),
    }));

    res.json(formatted);
  } catch (error) {
    console.error('Fetch posts error:', error);
    res.status(500).json({ error: 'Failed to load community posts.' });
  }
});

// POST /api/posts
router.post('/', authenticate, async (req, res) => {
  try {
    const content = (req.body.content || '').trim();
    const tag = req.body.tag || 'Advice';
    const image_url = req.body.image_url ? req.body.image_url.trim() : null;

    if (content.length < 10) {
      return res.status(400).json({ error: 'Post content must be at least 10 characters.' });
    }

    const post = await prisma.post.create({
      data: {
        user_id: req.user.id,
        content,
        tag,
        image_url,
        is_demo: req.user.email.endsWith('@demo.com'),
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            avatar_url: true,
            avatar_seed: true,
            headline: true,
            country_of_origin: true,
          },
        },
      },
    });

    res.status(201).json({
      id: post.id,
      content: post.content,
      tag: post.tag,
      image_url: post.image_url,
      is_demo: post.is_demo,
      likes_count: 0,
      liked_by_me: false,
      created_at: post.created_at,
      author: {
        id: post.user.id,
        name: post.user.name,
        role: post.user.role,
        avatar_url: post.user.avatar_url,
        avatar_seed: post.user.avatar_seed,
        headline: post.user.headline,
        country_of_origin: post.user.country_of_origin,
        is_demo: post.user.email.endsWith('@demo.com'),
      },
      comments: [],
    });
  } catch (error) {
    console.error('Create post error:', error);
    res.status(500).json({ error: 'Failed to create post.' });
  }
});

// POST /api/posts/:id/like
router.post('/:id/like', authenticate, async (req, res) => {
  try {
    const postId = parseInt(req.params.id);
    const existing = await prisma.postLike.findUnique({
      where: {
        post_id_user_id: {
          post_id: postId,
          user_id: req.user.id,
        },
      },
    });

    let liked = false;
    let updatedPost;
    if (existing) {
      await prisma.postLike.delete({ where: { id: existing.id } });
      const current = await prisma.post.findUnique({ where: { id: postId }, select: { likes_count: true } });
      updatedPost = await prisma.post.update({
        where: { id: postId },
        data: { likes_count: Math.max(0, (current?.likes_count || 1) - 1) },
      });
    } else {
      await prisma.postLike.create({
        data: { post_id: postId, user_id: req.user.id },
      });
      liked = true;
      updatedPost = await prisma.post.update({
        where: { id: postId },
        data: { likes_count: { increment: 1 } },
      });
    }

    res.json({ liked, likes_count: updatedPost.likes_count });
  } catch (error) {
    console.error('Like post error:', error);
    res.status(500).json({ error: 'Failed to toggle post like.' });
  }
});

// POST /api/posts/:id/comments
router.post('/:id/comments', authenticate, async (req, res) => {
  try {
    const postId = parseInt(req.params.id);
    const content = (req.body.content || '').trim();
    if (!content) {
      return res.status(400).json({ error: 'Comment cannot be empty.' });
    }

    const comment = await prisma.postComment.create({
      data: {
        post_id: postId,
        user_id: req.user.id,
        content,
        is_demo: req.user.email.endsWith('@demo.com'),
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            avatar_url: true,
            avatar_seed: true,
          },
        },
      },
    });

    res.status(201).json({
      id: comment.id,
      content: comment.content,
      is_demo: comment.is_demo,
      created_at: comment.created_at,
      author: {
        id: comment.user.id,
        name: comment.user.name,
        role: comment.user.role,
        avatar_url: comment.user.avatar_url,
        avatar_seed: comment.user.avatar_seed,
        is_demo: comment.user.email.endsWith('@demo.com'),
      },
    });
  } catch (error) {
    console.error('Create comment error:', error);
    res.status(500).json({ error: 'Failed to post comment.' });
  }
});

module.exports = router;
