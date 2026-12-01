const express = require('express');
const jwt = require('jsonwebtoken');
const prisma = require('../db');
const { authenticate, requireRole, JWT_SECRET } = require('../middleware/auth');

const router = express.Router();

function computeFeedbackStats(reviews = []) {
  const nonDemo = reviews.filter((r) => r.is_demo === false);
  const nonDemoCount = nonDemo.length;
  const nonDemoAvg =
    nonDemoCount > 0
      ? Number((nonDemo.reduce((sum, r) => sum + r.rating, 0) / nonDemoCount).toFixed(2))
      : 0;
  const feedbackVerified = nonDemoCount >= 5 && nonDemoAvg >= 4.3;

  return {
    non_demo_reviews_count: nonDemoCount,
    non_demo_average_rating: nonDemoAvg,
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
// Optional query params: category, country, field_of_study, search
router.get('/', async (req, res) => {
  try {
    const { category, country, field_of_study, search } = req.query;

    const where = {
      role: 'mentor',
      mentor_profile: { isNot: null },
    };

    const mentorProfileWhere = {};

    if (country && country !== 'All') {
      mentorProfileWhere.country = country;
    }
    if (field_of_study && field_of_study !== 'All') {
      mentorProfileWhere.field_of_study = field_of_study;
    }
    if (category && category !== 'All') {
      mentorProfileWhere.services = {
        some: {
          category: category,
        },
      };
    }

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { headline: { contains: search } },
        {
          mentor_profile: {
            current_university: { contains: search },
          },
        },
        {
          mentor_profile: {
            scholarship_they_hold: { contains: search },
          },
        },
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
            reviews: {
              select: {
                rating: true,
                is_demo: true,
              },
            },
            _count: {
              select: { reviews: true },
            },
          },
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
      const feedbackStats = computeFeedbackStats(p.reviews);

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
      where: {
        id,
        role: 'mentor',
      },
      include: {
        mentor_profile: {
          include: {
            services: true,
            reviews: {
              orderBy: { created_at: 'desc' },
            },
          },
        },
      },
    });

    if (!mentor || !mentor.mentor_profile) {
      return res.status(404).json({ error: 'Mentor not found.' });
    }

    const feedbackStats = computeFeedbackStats(mentor.mentor_profile.reviews);
    const studentId = getOptionalStudentId(req);

    let canLeaveReview = false;
    let hasReviewed = false;

    if (studentId) {
      const completedSession = await prisma.liveSession.findFirst({
        where: {
          mentor_id: id,
          student_id: studentId,
          status: 'completed',
        },
      });
      const existingReview = await prisma.review.findFirst({
        where: {
          mentor_id: mentor.mentor_profile.id,
          student_id: studentId,
        },
      });
      hasReviewed = !!existingReview;
      canLeaveReview = !!completedSession && !hasReviewed;
    }

    res.json({
      id: mentor.id,
      name: mentor.name,
      email: mentor.email,
      is_demo: mentor.email.endsWith('@demo.com'),
      avatar_seed: mentor.avatar_seed,
      avatar_url: mentor.avatar_url,
      headline: mentor.headline,
      country_of_origin: mentor.country_of_origin,
      current_university: mentor.mentor_profile.current_university,
      field_of_study: mentor.mentor_profile.field_of_study,
      degree_level: mentor.mentor_profile.degree_level,
      country: mentor.mentor_profile.country,
      scholarship_they_hold: mentor.mentor_profile.scholarship_they_hold,
      years_experience_mentoring: mentor.mentor_profile.years_experience_mentoring,
      bio: mentor.mentor_profile.bio,
      rating: mentor.mentor_profile.rating,
      total_reviews: mentor.mentor_profile.total_reviews,
      response_time_hours: mentor.mentor_profile.response_time_hours,
      service_categories: [...new Set(mentor.mentor_profile.services.map((s) => s.category))],
      services: mentor.mentor_profile.services,
      reviews: mentor.mentor_profile.reviews,
      can_leave_review: canLeaveReview,
      has_reviewed: hasReviewed,
      ...feedbackStats,
    });
  } catch (error) {
    console.error('Fetch mentor detail error:', error);
    res.status(500).json({ error: 'Failed to fetch mentor profile.' });
  }
});

// POST /api/mentors/:id/reviews (student with completed live session only)
router.post('/:id/reviews', authenticate, requireRole('student'), async (req, res) => {
  try {
    const mentorId = parseInt(req.params.id);
    const parsedRating = parseInt(req.body.rating);
    const comment = (req.body.comment || '').trim();

    if (!parsedRating || parsedRating < 1 || parsedRating > 5) {
      return res.status(400).json({ error: 'Rating must be an integer between 1 and 5.' });
    }
    if (comment.length < 8) {
      return res.status(400).json({ error: 'Please write at least 8 characters of feedback.' });
    }

    const mentor = await prisma.user.findFirst({
      where: { id: mentorId, role: 'mentor' },
      include: { mentor_profile: true },
    });

    if (!mentor || !mentor.mentor_profile) {
      return res.status(404).json({ error: 'Mentor not found.' });
    }

    // Enforce completed-session restriction
    const completedSession = await prisma.liveSession.findFirst({
      where: {
        mentor_id: mentorId,
        student_id: req.user.id,
        status: 'completed',
      },
    });

    if (!completedSession) {
      return res.status(403).json({
        error: 'Only students who have completed a live mentorship session with this mentor can leave a review.',
      });
    }

    // Prevent duplicate review by the same student
    const existing = await prisma.review.findFirst({
      where: {
        mentor_id: mentor.mentor_profile.id,
        student_id: req.user.id,
      },
    });

    if (existing) {
      return res.status(400).json({ error: 'You have already submitted a review for this mentor.' });
    }

    const review = await prisma.review.create({
      data: {
        mentor_id: mentor.mentor_profile.id,
        student_id: req.user.id,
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
        message: `${req.user.name} left a ${parsedRating}-star verified session review on your profile.`,
      },
    });

    res.status(201).json({
      success: true,
      review,
      rating: avgRating,
      total_reviews: totalReviews,
      ...computeFeedbackStats(allReviews),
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

module.exports = router;
