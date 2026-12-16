const express = require('express');
const jwt = require('jsonwebtoken');
const prisma = require('../db');
const { authenticate, requireRole, JWT_SECRET } = require('../middleware/auth');

const router = express.Router();

function parseJsonSafe(raw, fallback = []) {
  if (!raw) return fallback;
  if (typeof raw !== 'string') return raw;
  try {
    return JSON.parse(raw);
  } catch (e) {
    return fallback;
  }
}

function computeFeedbackStats(reviews = [], upheldComplaintsCount = 0) {
  const nonDemo = reviews.filter((r) => r.is_demo === false);
  const nonDemoCount = nonDemo.length;
  const nonDemoAvg =
    nonDemoCount > 0
      ? Number((nonDemo.reduce((sum, r) => sum + r.rating, 0) / nonDemoCount).toFixed(2))
      : 0;
  const feedbackVerified =
    nonDemoCount >= 5 && nonDemoAvg >= 4.3 && upheldComplaintsCount === 0;

  return {
    non_demo_reviews_count: nonDemoCount,
    non_demo_average_rating: nonDemoAvg,
    upheld_complaints_count: upheldComplaintsCount,
    feedback_verified: feedbackVerified,
  };
}

function getOptionalStudentId(req) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  try {
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    return decoded.role === 'student' ? decoded.id : null;
  } catch (e) {
    return null;
  }
}

// GET /api/mentors
router.get('/', async (req, res) => {
  try {
    const { category, country, field_of_study, search } = req.query;

    const where = {
      role: 'mentor',
      mentor_profile: { isNot: null },
    };

    const mentorProfileWhere = {};

    if (country && country !== 'All') mentorProfileWhere.country = { equals: country, mode: 'insensitive' };
    if (field_of_study && field_of_study !== 'All') mentorProfileWhere.field_of_study = { contains: field_of_study, mode: 'insensitive' };
    if (category && category !== 'All') {
      mentorProfileWhere.services = { some: { category } };
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { headline: { contains: search, mode: 'insensitive' } },
        { mentor_profile: { current_university: { contains: search, mode: 'insensitive' } } },
        { mentor_profile: { scholarship_they_hold: { contains: search, mode: 'insensitive' } } },
      ];
    }

    if (Object.keys(mentorProfileWhere).length > 0) {
      where.mentor_profile = {
        ...where.mentor_profile,
        ...mentorProfileWhere,
      };
    }

    const mentors = await prisma.user.findMany({
      where,
      include: {
        mentor_profile: {
          include: {
            services: true,
            reviews: { select: { rating: true, is_demo: true } },
            _count: { select: { reviews: true } },
          },
        },
        mentor_queries: {
          where: { status: 'upheld' },
          select: { id: true },
        },
      },
      orderBy: [
        { mentor_profile: { rating: 'desc' } },
        { mentor_profile: { total_reviews: 'desc' } },
      ],
    });

    const studentId = getOptionalStudentId(req);

    const pastSessionsMap = new Map();
    if (studentId) {
      const priorSessions = await prisma.liveSession.findMany({
        where: {
          student_id: studentId,
          status: { not: 'cancelled' },
        },
        select: { mentor_id: true },
      });
      for (const s of priorSessions) {
        pastSessionsMap.set(s.mentor_id, (pastSessionsMap.get(s.mentor_id) || 0) + 1);
      }
    }

    const formatted = mentors.map((m) => {
      const p = m.mentor_profile;
      const prices = p.services.map((s) => s.price);
      const startingPrice = prices.length > 0 ? Math.min(...prices) : 25;
      const serviceCategories = [...new Set(p.services.map((s) => s.category))];
      const hasHadSession = studentId ? (pastSessionsMap.get(m.id) || 0) > 0 : false;
      const firstSessionFree = studentId ? !hasHadSession : true;
      const feedbackStats = computeFeedbackStats(p.reviews, m.mentor_queries.length);

      return {
        id: m.id,
        name: m.name,
        email: m.email,
        is_demo: m.email.endsWith('@demo.com'),
        avatar_seed: m.avatar_seed,
        avatar_url: m.avatar_url,
        headline: m.headline,
        country_of_origin: m.country_of_origin,
        current_university: p.current_university,
        field_of_study: p.field_of_study,
        degree_level: p.degree_level,
        country: p.country,
        scholarship_they_hold: p.scholarship_they_hold,
        years_experience_mentoring: p.years_experience_mentoring,
        bio: p.bio,
        rating: p.rating,
        total_reviews: p.total_reviews,
        response_time_hours: p.response_time_hours,
        starting_price: startingPrice,
        service_categories: serviceCategories,
        first_session_free: firstSessionFree,
        ...feedbackStats,
      };
    });

    res.json(formatted);
  } catch (error) {
    console.error('Fetch mentors error:', error);
    res.status(500).json({ error: 'Failed to fetch mentors.' });
  }
});

// GET /api/mentors/:id
router.get('/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);

    const mentor = await prisma.user.findFirst({
      where: { id, role: 'mentor' },
      include: {
        mentor_profile: {
          include: {
            services: true,
            reviews: { orderBy: { created_at: 'desc' } },
          },
        },
        mentor_queries: {
          where: { status: 'upheld' },
          select: { id: true },
        },
      },
    });

    if (!mentor || !mentor.mentor_profile) {
      return res.status(404).json({ error: 'Mentor not found.' });
    }

    const p = mentor.mentor_profile;
    const feedbackStats = computeFeedbackStats(p.reviews, mentor.mentor_queries.length);
    const studentId = getOptionalStudentId(req);

    let eligibleSessions = [];
    let hasReviewedAny = false;

    if (studentId) {
      const completedSessions = await prisma.liveSession.findMany({
        where: {
          mentor_id: id,
          student_id: studentId,
          status: 'completed',
        },
        include: { review: { select: { id: true } } },
        orderBy: { scheduled_datetime: 'desc' },
      });

      eligibleSessions = completedSessions
        .filter((s) => !s.review)
        .map((s) => ({
          id: s.id,
          title: s.title,
          scheduled_datetime: s.scheduled_datetime,
        }));

      hasReviewedAny = completedSessions.some((s) => !!s.review);
    }

    const [connectionsCount, completedSessionsCount, mentorPosts] = await Promise.all([
      prisma.connection.count({ where: { mentor_id: id, status: 'accepted' } }),
      prisma.liveSession.count({ where: { mentor_id: id, status: 'completed' } }),
      prisma.post.findMany({
        where: { user_id: id },
        orderBy: { created_at: 'desc' },
        take: 10,
      }),
    ]);

    res.json({
      id: mentor.id,
      name: mentor.name,
      email: mentor.email,
      is_demo: mentor.email.endsWith('@demo.com'),
      avatar_seed: mentor.avatar_seed,
      avatar_url: mentor.avatar_url,
      cover_image_url: p.cover_image_url || '/campuses/general.jpg',
      headline: mentor.headline,
      country_of_origin: mentor.country_of_origin,
      current_university: p.current_university,
      field_of_study: p.field_of_study,
      degree_level: p.degree_level,
      country: p.country,
      scholarship_they_hold: p.scholarship_they_hold,
      years_experience_mentoring: p.years_experience_mentoring,
      bio: p.bio,
      rating: p.rating,
      total_reviews: p.total_reviews,
      response_time_hours: p.response_time_hours,
      education: parseJsonSafe(p.education_json, []),
      experience: parseJsonSafe(p.experience_json, []),
      skills: parseJsonSafe(p.skills_json, []),
      languages: parseJsonSafe(p.languages_json, []),
      achievements: parseJsonSafe(p.achievements_json, []),
      service_categories: [...new Set(p.services.map((s) => s.category))],
      services: p.services,
      reviews: p.reviews,
      posts: mentorPosts,
      stats: {
        connections_count: connectionsCount,
        completed_sessions_count: completedSessionsCount,
        posts_count: mentorPosts.length,
      },
      eligible_sessions: eligibleSessions,
      can_leave_review: eligibleSessions.length > 0,
      has_reviewed: hasReviewedAny,
      ...feedbackStats,
    });
  } catch (error) {
    console.error('Fetch mentor detail error:', error);
    res.status(500).json({ error: 'Failed to fetch mentor profile.' });
  }
});

// POST /api/mentors/:id/reviews (1 review per completed LiveSession)
router.post('/:id/reviews', authenticate, requireRole('student'), async (req, res) => {
  try {
    const mentorId = parseInt(req.params.id);
    const parsedRating = parseInt(req.body.rating);
    const comment = (req.body.comment || '').trim();
    const requestedSessionId = req.body.session_id ? parseInt(req.body.session_id) : null;

    if (!parsedRating || parsedRating < 1 || parsedRating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5.' });
    }
    if (comment.length < 8) {
      return res.status(400).json({ error: 'Please write at least 8 characters of feedback.' });
    }

    const mentor = await prisma.user.findFirst({
      where: { id: mentorId, role: 'mentor' },
      include: {
        mentor_profile: true,
        mentor_queries: { where: { status: 'upheld' }, select: { id: true } },
      },
    });

    if (!mentor || !mentor.mentor_profile) {
      return res.status(404).json({ error: 'Mentor not found.' });
    }

    // Find an unreviewed completed session
    const completedSessions = await prisma.liveSession.findMany({
      where: {
        mentor_id: mentorId,
        student_id: req.user.id,
        status: 'completed',
        ...(requestedSessionId ? { id: requestedSessionId } : {}),
      },
      include: { review: true },
      orderBy: { scheduled_datetime: 'desc' },
    });

    if (completedSessions.length === 0) {
      return res.status(403).json({
        error: 'Only students who have completed a live mentorship session with this mentor can leave a review.',
      });
    }

    const targetSession = completedSessions.find((s) => !s.review);
    if (!targetSession) {
      return res.status(400).json({
        error: 'A review has already been submitted for your completed session(s) with this mentor.',
      });
    }

    const review = await prisma.review.create({
      data: {
        mentor_id: mentor.mentor_profile.id,
        student_id: req.user.id,
        session_id: targetSession.id,
        student_name: req.user.name,
        student_avatar_url: req.user.avatar_url || null,
        rating: parsedRating,
        comment,
        is_demo: false,
      },
    });

    const allReviews = await prisma.review.findMany({
      where: { mentor_id: mentor.mentor_profile.id },
      select: { rating: true, is_demo: true },
    });

    const totalReviews = allReviews.length;
    const avgRating =
      totalReviews > 0
        ? Number((allReviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews).toFixed(2))
        : 5.0;

    await prisma.mentorProfile.update({
      where: { id: mentor.mentor_profile.id },
      data: {
        total_reviews: totalReviews,
        rating: avgRating,
      },
    });

    await prisma.notification.create({
      data: {
        user_id: mentorId,
        type: 'new_review',
        message: `${req.user.name} left a ${parsedRating}-star review for "${targetSession.title}".`,
      },
    });

    res.status(201).json({
      success: true,
      review,
      rating: avgRating,
      total_reviews: totalReviews,
      ...computeFeedbackStats(allReviews, mentor.mentor_queries.length),
    });
  } catch (error) {
    console.error('Submit review error:', error);
    res.status(500).json({ error: 'Failed to submit review.' });
  }
});

// GET /api/mentors/:id/live-sessions/eligibility (student only)
router.get('/:id/live-sessions/eligibility', authenticate, requireRole('student'), async (req, res) => {
  try {
    const mentorId = parseInt(req.params.id);

    const mentor = await prisma.user.findFirst({
      where: { id: mentorId, role: 'mentor' },
      include: { mentor_profile: true },
    });

    if (!mentor) {
      return res.status(404).json({ error: 'Mentor not found.' });
    }

    const previousSessionsCount = await prisma.liveSession.count({
      where: {
        student_id: req.user.id,
        mentor_id: mentorId,
        status: { not: 'cancelled' },
      },
    });

    const isFree = previousSessionsCount === 0;
    const standardPrice = 25.0;

    res.json({
      is_free_first_session: isFree,
      price: isFree ? 0.0 : standardPrice,
      previous_sessions_count: previousSessionsCount,
      mentor_name: mentor.name,
      currency: 'USD',
    });
  } catch (error) {
    console.error('Eligibility check error:', error);
    res.status(500).json({ error: 'Failed to check session eligibility.' });
  }
});

// POST /api/mentors/services (mentor creates an async service package)
router.post('/services', authenticate, requireRole('mentor'), async (req, res) => {
  try {
    if (!req.user.mentor_profile) {
      return res.status(400).json({ error: 'Mentor profile missing.' });
    }
    const { title, description, price, delivery_time_days, category } = req.body || {};
    if (!title || !description || !price) {
      return res.status(400).json({ error: 'Title, description, and price are required.' });
    }
    const service = await prisma.mentorService.create({
      data: {
        mentor_id: req.user.mentor_profile.id,
        title: title.trim(),
        description: description.trim(),
        price: parseFloat(price),
        delivery_time_days: parseInt(delivery_time_days, 10) || 3,
        category: category || 'SOP Review',
      },
    });
    res.status(201).json({ success: true, service });
  } catch (error) {
    console.error('Create mentor service error:', error);
    res.status(500).json({ error: 'Failed to create mentor service.' });
  }
});

// DELETE /api/mentors/services/:serviceId
router.delete('/services/:serviceId', authenticate, requireRole('mentor'), async (req, res) => {
  try {
    const serviceId = parseInt(req.params.serviceId, 10);
    const service = await prisma.mentorService.findUnique({
      where: { id: serviceId },
      include: { _count: { select: { bookings: true } } },
    });
    if (!service || !req.user.mentor_profile || service.mentor_id !== req.user.mentor_profile.id) {
      return res.status(404).json({ error: 'Service not found or unauthorized.' });
    }
    if (service._count.bookings > 0) {
      return res.status(409).json({ error: 'Cannot delete a service that already has student bookings.' });
    }
    await prisma.mentorService.delete({ where: { id: serviceId } });
    res.json({ success: true });
  } catch (error) {
    console.error('Delete mentor service error:', error);
    res.status(500).json({ error: 'Failed to delete service.' });
  }
});

module.exports = router;
