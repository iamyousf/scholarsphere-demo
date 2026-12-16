const express = require('express');
const prisma = require('../db');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();

// POST /api/queries - student or mentor raises a dispute/support query
router.post('/', authenticate, async (req, res) => {
  try {
    const {
      target_mentor_id,
      booking_id,
      live_session_id,
      category,
      reason,
      description,
      evidence_url,
    } = req.body;

    if (!reason || !description) {
      return res.status(400).json({ error: 'Reason and detailed description are required.' });
    }

    let resolvedMentorId = target_mentor_id ? parseInt(target_mentor_id, 10) : null;
    if (!resolvedMentorId && booking_id) {
      const booking = await prisma.booking.findUnique({
        where: { id: parseInt(booking_id, 10) },
        include: { service: { include: { mentor: true } } },
      });
      if (booking) {
        resolvedMentorId = booking.service.mentor.user_id;
      }
    }
    if (!resolvedMentorId && live_session_id) {
      const session = await prisma.liveSession.findUnique({
        where: { id: parseInt(live_session_id, 10) },
      });
      if (session) {
        resolvedMentorId = session.mentor_id;
      }
    }

    const query = await prisma.query.create({
      data: {
        reporter_id: req.user.id,
        target_mentor_id: resolvedMentorId,
        booking_id: booking_id ? parseInt(booking_id, 10) : null,
        live_session_id: live_session_id ? parseInt(live_session_id, 10) : null,
        category: category || 'Service Quality',
        reason: reason.trim(),
        description: description.trim(),
        evidence_url: evidence_url ? evidence_url.trim() : null,
        status: 'open',
      },
      include: {
        target_mentor: {
          select: { id: true, name: true, avatar_url: true, avatar_seed: true },
        },
      },
    });

    // Notify every involved party: reporter confirmation, target mentor (if any), and admins
    const notifications = [
      {
        user_id: req.user.id,
        type: 'query_raised',
        message: `Your query #${query.id} ("${reason.trim()}") has been logged for review.`,
      },
    ];
    if (resolvedMentorId && resolvedMentorId !== req.user.id) {
      notifications.push({
        user_id: resolvedMentorId,
        type: 'query_raised',
        message: `${req.user.name} raised a query regarding "${reason.trim()}". Submit your response in your Mentor Portal.`,
      });
    }
    const admins = await prisma.user.findMany({ where: { role: 'admin' }, select: { id: true } });
    admins.forEach((a) => {
      if (a.id !== req.user.id) {
        notifications.push({
          user_id: a.id,
          type: 'query_raised',
          message: `New query #${query.id} (${category || 'General'}) raised by ${req.user.name}: "${reason.trim()}".`,
        });
      }
    });
    await prisma.notification.createMany({ data: notifications });

    res.status(201).json({ success: true, query });
  } catch (error) {
    console.error('Create query error:', error);
    res.status(500).json({ error: 'Failed to submit query.' });
  }
});

// GET /api/queries/mine - user's submitted queries
router.get('/mine', authenticate, async (req, res) => {
  try {
    const queries = await prisma.query.findMany({
      where: { reporter_id: req.user.id },
      include: {
        target_mentor: {
          select: { id: true, name: true, avatar_url: true, avatar_seed: true, headline: true },
        },
      },
      orderBy: { created_at: 'desc' },
    });

    res.json(queries);
  } catch (error) {
    console.error('Fetch my queries error:', error);
    res.status(500).json({ error: 'Failed to load your queries.' });
  }
});

// GET /api/queries/mentor-view - queries targeting the logged-in mentor
router.get('/mentor-view', authenticate, requireRole('mentor'), async (req, res) => {
  try {
    const queries = await prisma.query.findMany({
      where: { target_mentor_id: req.user.id },
      include: {
        reporter: {
          select: { id: true, name: true, avatar_url: true, avatar_seed: true },
        },
      },
      orderBy: { created_at: 'desc' },
    });

    res.json(queries);
  } catch (error) {
    console.error('Fetch mentor queries error:', error);
    res.status(500).json({ error: 'Failed to fetch mentor queries.' });
  }
});

// POST /api/queries/:id/mentor-respond - mentor submits their response
router.post('/:id/mentor-respond', authenticate, requireRole('mentor'), async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const mentor_response = (req.body.mentor_response || '').trim();

    if (mentor_response.length < 5) {
      return res.status(400).json({ error: 'Please provide a clear response.' });
    }

    const existing = await prisma.query.findUnique({ where: { id } });
    if (!existing || existing.target_mentor_id !== req.user.id) {
      return res.status(404).json({ error: 'Query not found or unauthorized.' });
    }

    const updated = await prisma.query.update({
      where: { id },
      data: {
        mentor_response,
        status: existing.status === 'open' ? 'mentor_responded' : existing.status,
      },
    });

    const replyNotifications = [
      {
        user_id: existing.reporter_id,
        type: 'query_updated',
        message: `${req.user.name} responded to your query: "${existing.reason}".`,
      },
    ];
    const admins = await prisma.user.findMany({ where: { role: 'admin' }, select: { id: true } });
    admins.forEach((a) => {
      replyNotifications.push({
        user_id: a.id,
        type: 'query_updated',
        message: `Mentor ${req.user.name} replied on query #${existing.id} ("${existing.reason}").`,
      });
    });
    await prisma.notification.createMany({ data: replyNotifications });

    res.json({ success: true, query: updated });
  } catch (error) {
    console.error('Mentor respond query error:', error);
    res.status(500).json({ error: 'Failed to submit mentor response.' });
  }
});

module.exports = router;
