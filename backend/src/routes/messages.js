const express = require('express');
const prisma = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// Helper: verify accepted connection exists between two users
async function verifyAcceptedConnection(userA, userB) {
  return prisma.connection.findFirst({
    where: {
      status: 'accepted',
      OR: [
        { student_id: userA, mentor_id: userB },
        { student_id: userB, mentor_id: userA },
      ],
    },
  });
}

// GET /api/messages/threads - list connected partners and latest message
router.get('/threads', authenticate, async (req, res) => {
  try {
    const connections = await prisma.connection.findMany({
      where: {
        status: 'accepted',
        OR: [{ student_id: req.user.id }, { mentor_id: req.user.id }],
      },
      include: {
        student: {
          select: { id: true, name: true, email: true, role: true, avatar_url: true, avatar_seed: true, headline: true },
        },
        mentor: {
          select: { id: true, name: true, email: true, role: true, avatar_url: true, avatar_seed: true, headline: true },
        },
      },
      orderBy: { created_at: 'desc' },
    });

    const threads = await Promise.all(
      connections.map(async (conn) => {
        const partner = conn.student_id === req.user.id ? conn.mentor : conn.student;
        const lastMsg = await prisma.directMessage.findFirst({
          where: {
            OR: [
              { sender_id: req.user.id, receiver_id: partner.id },
              { sender_id: partner.id, receiver_id: req.user.id },
            ],
          },
          orderBy: { created_at: 'desc' },
        });
        const unreadCount = await prisma.directMessage.count({
          where: {
            sender_id: partner.id,
            receiver_id: req.user.id,
            is_read: false,
          },
        });

        return {
          partner: {
            ...partner,
            is_demo: partner.email.endsWith('@demo.com'),
          },
          last_message: lastMsg,
          unread_count: unreadCount,
        };
      })
    );

    res.json(threads);
  } catch (error) {
    console.error('Fetch message threads error:', error);
    res.status(500).json({ error: 'Failed to load message threads.' });
  }
});

// GET /api/messages/:partnerId - conversation history with connected partner
router.get('/:partnerId', authenticate, async (req, res) => {
  try {
    const partnerId = parseInt(req.params.partnerId);
    const connection = await verifyAcceptedConnection(req.user.id, partnerId);

    if (!connection) {
      return res.status(403).json({
        error: 'Direct messaging is available only between accepted student-mentor connections.',
      });
    }

    await prisma.directMessage.updateMany({
      where: {
        sender_id: partnerId,
        receiver_id: req.user.id,
        is_read: false,
      },
      data: { is_read: true },
    });

    const messages = await prisma.directMessage.findMany({
      where: {
        OR: [
          { sender_id: req.user.id, receiver_id: partnerId },
          { sender_id: partnerId, receiver_id: req.user.id },
        ],
      },
      orderBy: { created_at: 'asc' },
    });

    res.json(messages);
  } catch (error) {
    console.error('Fetch messages error:', error);
    res.status(500).json({ error: 'Failed to load conversation.' });
  }
});

// POST /api/messages/:partnerId - send direct message
router.post('/:partnerId', authenticate, async (req, res) => {
  try {
    const partnerId = parseInt(req.params.partnerId);
    const content = (req.body.content || '').trim();

    if (!content) {
      return res.status(400).json({ error: 'Message cannot be empty.' });
    }

    const connection = await verifyAcceptedConnection(req.user.id, partnerId);
    if (!connection) {
      return res.status(403).json({
        error: 'Direct messaging requires an accepted connection.',
      });
    }

    const msg = await prisma.directMessage.create({
      data: {
        sender_id: req.user.id,
        receiver_id: partnerId,
        content,
      },
    });

    await prisma.notification.create({
      data: {
        user_id: partnerId,
        type: 'direct_message',
        message: `New message from ${req.user.name}: "${content.slice(0, 70)}"`,
      },
    });

    res.status(201).json(msg);
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({ error: 'Failed to send message.' });
  }
});

module.exports = router;
