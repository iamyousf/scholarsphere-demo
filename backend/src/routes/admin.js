const express = require('express');
const prisma = require('../db');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();

// GET /api/admin/overview
router.get('/overview', authenticate, requireRole('admin'), async (req, res) => {
  try {
    const [
      studentsCount,
      mentorsCount,
      scholarshipsCount,
      openQueriesCount,
      upheldComplaintsCount,
      postsCount,
      realReviewsCount,
    ] = await Promise.all([
      prisma.user.count({ where: { role: 'student' } }),
      prisma.user.count({ where: { role: 'mentor' } }),
      prisma.scholarship.count(),
      prisma.query.count({ where: { status: { in: ['open', 'under_review', 'mentor_responded'] } } }),
      prisma.query.count({ where: { status: 'upheld' } }),
      prisma.post.count(),
      prisma.review.count({ where: { is_demo: false } }),
    ]);

    res.json({
      students_count: studentsCount,
      mentors_count: mentorsCount,
      scholarships_count: scholarshipsCount,
      open_queries_count: openQueriesCount,
      upheld_complaints_count: upheldComplaintsCount,
      posts_count: postsCount,
      real_reviews_count: realReviewsCount,
    });
  } catch (error) {
    console.error('Admin overview error:', error);
    res.status(500).json({ error: 'Failed to load admin overview.' });
  }
});

// GET /api/admin/queries
router.get('/queries', authenticate, requireRole('admin'), async (req, res) => {
  try {
    const queries = await prisma.query.findMany({
      include: {
        reporter: {
          select: { id: true, name: true, email: true, role: true, avatar_url: true, avatar_seed: true },
        },
        target_mentor: {
          select: { id: true, name: true, email: true, avatar_url: true, avatar_seed: true },
        },
      },
      orderBy: { created_at: 'desc' },
    });

    res.json(queries);
  } catch (error) {
    console.error('Admin queries error:', error);
    res.status(500).json({ error: 'Failed to load queries.' });
  }
});

// POST /api/admin/queries/:id/resolve
router.post('/queries/:id/resolve', authenticate, requireRole('admin'), async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { status, admin_notes, issue_refund, refund_amount } = req.body;

    if (!['under_review', 'upheld', 'dismissed', 'resolved'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status transition.' });
    }

    const query = await prisma.query.findUnique({ where: { id } });
    if (!query) {
      return res.status(404).json({ error: 'Query not found.' });
    }

    const isClosed = ['upheld', 'dismissed', 'resolved'].includes(status);
    const refundAmt = issue_refund ? parseFloat(refund_amount) || 25.0 : query.refund_amount;

    const updated = await prisma.query.update({
      where: { id },
      data: {
        status,
        admin_notes: admin_notes !== undefined ? admin_notes : query.admin_notes,
        refund_issued: issue_refund ? true : query.refund_issued,
        refund_amount: refundAmt,
        resolved_at: isClosed ? new Date() : null,
      },
    });

    await prisma.notification.create({
      data: {
        user_id: query.reporter_id,
        type: 'query_resolved',
        message: `Admin updated your query "${query.reason}" to ${status.toUpperCase()}${
          issue_refund ? ` with a simulated refund of $${refundAmt.toFixed(2)}` : ''
        }.`,
      },
    });

    if (query.target_mentor_id) {
      await prisma.notification.create({
        data: {
          user_id: query.target_mentor_id,
          type: 'query_resolved',
          message: `Admin reviewed query "${query.reason}" and marked it as ${status.toUpperCase()}.`,
        },
      });
    }

    res.json({ success: true, query: updated });
  } catch (error) {
    console.error('Resolve query error:', error);
    res.status(500).json({ error: 'Failed to resolve query.' });
  }
});

// GET /api/admin/mentors
router.get('/mentors', authenticate, requireRole('admin'), async (req, res) => {
  try {
    const mentors = await prisma.user.findMany({
      where: { role: 'mentor', mentor_profile: { isNot: null } },
      include: {
        mentor_profile: {
          include: {
            reviews: { select: { rating: true, is_demo: true } },
          },
        },
        mentor_queries: {
          where: { status: 'upheld' },
          select: { id: true },
        },
      },
      orderBy: { id: 'asc' },
    });

    const formatted = mentors.map((m) => {
      const nonDemo = m.mentor_profile.reviews.filter((r) => r.is_demo === false);
      const nonDemoCount = nonDemo.length;
      const nonDemoAvg =
        nonDemoCount > 0
          ? Number((nonDemo.reduce((s, r) => s + r.rating, 0) / nonDemoCount).toFixed(2))
          : 0;
      const upheldCount = m.mentor_queries.length;
      return {
        id: m.id,
        name: m.name,
        email: m.email,
        is_demo: m.email.endsWith('@demo.com'),
        current_university: m.mentor_profile.current_university,
        scholarship_they_hold: m.mentor_profile.scholarship_they_hold,
        rating: m.mentor_profile.rating,
        total_reviews: m.mentor_profile.total_reviews,
        non_demo_reviews_count: nonDemoCount,
        non_demo_average_rating: nonDemoAvg,
        upheld_complaints_count: upheldCount,
        feedback_verified: nonDemoCount >= 5 && nonDemoAvg >= 4.3 && upheldCount === 0,
      };
    });

    res.json(formatted);
  } catch (error) {
    console.error('Admin mentors error:', error);
    res.status(500).json({ error: 'Failed to fetch mentors.' });
  }
});

// GET /api/admin/moderation
router.get('/moderation', authenticate, requireRole('admin'), async (req, res) => {
  try {
    const [posts, reviews] = await Promise.all([
      prisma.post.findMany({
        include: { user: { select: { id: true, name: true, email: true, role: true } } },
        orderBy: { created_at: 'desc' },
        take: 25,
      }),
      prisma.review.findMany({
        include: {
          mentor: {
            include: { user: { select: { id: true, name: true } } },
          },
        },
        orderBy: { created_at: 'desc' },
        take: 25,
      }),
    ]);

    res.json({ posts, reviews });
  } catch (error) {
    console.error('Admin moderation fetch error:', error);
    res.status(500).json({ error: 'Failed to load moderation items.' });
  }
});

// DELETE /api/admin/posts/:id
router.delete('/posts/:id', authenticate, requireRole('admin'), async (req, res) => {
  try {
    await prisma.post.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to remove post.' });
  }
});

// DELETE /api/admin/reviews/:id
router.delete('/reviews/:id', authenticate, requireRole('admin'), async (req, res) => {
  try {
    const reviewId = parseInt(req.params.id);
    const rev = await prisma.review.findUnique({ where: { id: reviewId } });
    if (!rev) return res.status(404).json({ error: 'Review not found.' });

    await prisma.review.delete({ where: { id: reviewId } });

    const remaining = await prisma.review.findMany({
      where: { mentor_id: rev.mentor_id },
      select: { rating: true },
    });
    const avg =
      remaining.length > 0
        ? Number((remaining.reduce((s, r) => s + r.rating, 0) / remaining.length).toFixed(2))
        : 5.0;
    await prisma.mentorProfile.update({
      where: { id: rev.mentor_id },
      data: { total_reviews: remaining.length, rating: avg },
    });

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete review.' });
  }
});

module.exports = router;
