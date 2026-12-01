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

    let resolvedMentorId = target_mentor_id ? parseInt(target_mentor_id) : null;
    if (!resolvedMentorId && booking_id) {
      const booking = await prisma.booking.findUnique({
        where: { id: parseInt(booking_id) },
        include: { service: { include: { mentor: true } } },
      });
      if (booking) {
        resolvedMentorId = booking.service.mentor.user_id;
      }
    }

    const query = await prisma.query.create({
      data: {
        reporter_id: req.user.id,
        target_mentor_id: resolvedMentorId,
        booking_id: booking_id ? parseInt(booking_id) : null,
        live_session_id: live_session_id ? parseInt(live_session_id) : null,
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

    if (resolvedMentorId) {
      await prisma.notification.create({
        data: {
          user_id: resolvedMentorId,
          type: 'query_raised',
          message: `A student raised a query regarding "${reason.trim()}". You can submit your response in your Mentor Portal.`,
        },
      });
    }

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

    await prisma.notification.create({
      data: {
        user_id: existing.reporter_id,
        type: 'query_updated',
        message: `${req.user.name} responded to your query: "${existing.reason}".`,
      },
    });

    res.json({ success: true, query: updated });
  } catch (error) {
    console.error('Mentor respond query error:', error);
    res.status(500).json({ error: 'Failed to submit mentor response.' });
  }
});

module.exports = router;
