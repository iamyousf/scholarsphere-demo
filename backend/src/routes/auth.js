const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../db');
const { authenticate, JWT_SECRET } = require('../middleware/auth');
const { isDbConnectionError } = require('../utils/dbErrors');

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

function computeStudentCompletion(user, p) {
  if (!p) return 0;
  const checks = [
    !!user?.name,
    !!user?.headline,
    !!user?.country_of_origin,
    !!p.university,
    !!p.field_of_study,
    !!p.degree_level,
    !!p.gpa,
    !!p.budget_range,
    parseJsonSafe(p.preferred_countries, []).length > 0,
    !!p.bio && p.bio.length >= 20,
    !!p.ielts_toefl_score,
    parseJsonSafe(p.skills_json, []).length > 0 || parseJsonSafe(p.interests, []).length > 0,
    parseJsonSafe(p.education_json, []).length > 0,
    parseJsonSafe(p.experience_json, []).length > 0,
    parseJsonSafe(p.languages_json, []).length > 0,
    !!p.goals,
  ];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}

async function getUserWithStats(user) {
  let stats = {};

  if (user.role === 'student') {
    const [savedCount, sessionsCount, bookingsCount, connectionsCount] = await Promise.all([
      prisma.savedScholarship.count({ where: { student_id: user.id } }),
      prisma.liveSession.count({ where: { student_id: user.id } }),
      prisma.booking.count({ where: { student_id: user.id } }),
      prisma.connection.count({ where: { student_id: user.id, status: 'accepted' } }),
    ]);

    stats = {
      saved_scholarships_count: savedCount,
      live_sessions_count: sessionsCount,
      bookings_count: bookingsCount,
      connections_count: connectionsCount,
    };
  } else if (user.role === 'mentor' && user.mentor_profile) {
    const [servicesCount, reviewsCount, sessionsCount, connectionsCount] = await Promise.all([
      prisma.mentorService.count({ where: { mentor_id: user.mentor_profile.id } }),
      prisma.review.count({ where: { mentor_id: user.mentor_profile.id } }),
      prisma.liveSession.count({ where: { mentor_id: user.id } }),
      prisma.connection.count({ where: { mentor_id: user.id, status: 'accepted' } }),
    ]);

    stats = {
      services_count: servicesCount,
      reviews_count: reviewsCount,
      live_sessions_count: sessionsCount,
      connections_count: connectionsCount,
    };
  } else if (user.role === 'admin') {
    const openQueriesCount = await prisma.query.count({
      where: { status: { in: ['open', 'under_review', 'mentor_responded'] } },
    });
    stats = { open_queries_count: openQueriesCount };
  }

  let studentProfile = user.student_profile;
  if (studentProfile) {
    studentProfile = {
      ...studentProfile,
      preferred_countries: parseJsonSafe(studentProfile.preferred_countries, []),
      interests: parseJsonSafe(studentProfile.interests, []),
      education: parseJsonSafe(studentProfile.education_json, []),
      experience: parseJsonSafe(studentProfile.experience_json, []),
      skills: parseJsonSafe(studentProfile.skills_json, []),
      languages: parseJsonSafe(studentProfile.languages_json, []),
      achievements: parseJsonSafe(studentProfile.achievements_json, []),
      documents: parseJsonSafe(studentProfile.documents_json, []),
      profile_completion_percent: computeStudentCompletion(user, studentProfile),
    };
  }

  let mentorProfile = user.mentor_profile;
  if (mentorProfile) {
    const mentorServices = await prisma.mentorService.findMany({
      where: { mentor_id: mentorProfile.id },
    });
    mentorProfile = {
      ...mentorProfile,
      education: parseJsonSafe(mentorProfile.education_json, []),
      experience: parseJsonSafe(mentorProfile.experience_json, []),
      skills: parseJsonSafe(mentorProfile.skills_json, []),
      languages: parseJsonSafe(mentorProfile.languages_json, []),
      achievements: parseJsonSafe(mentorProfile.achievements_json, []),
      services: mentorServices,
      service_categories: [...new Set(mentorServices.map((s) => s.category))],
    };
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    is_demo: user.email.endsWith('@demo.com'),
    avatar_seed: user.avatar_seed,
    avatar_url: user.avatar_url,
    headline: user.headline,
    country_of_origin: user.country_of_origin,
    created_at: user.created_at,
    student_profile: studentProfile,
    mentor_profile: mentorProfile,
    stats,
  };
}

// POST /api/auth/signup
router.post('/signup', async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      role,
      country_of_origin,
      headline,
      university,
      field_of_study,
      degree_level,
      gpa,
      graduation_year,
      budget_range,
      preferred_countries,
      bio,
      ielts_toefl_score,
      interests,
      current_university,
      scholarship_they_hold,
      years_experience_mentoring,
    } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({ error: 'Name, email, password, and role are required.' });
    }
    if (!['student', 'mentor'].includes(role)) {
      return res.status(400).json({ error: 'Role must be student or mentor.' });
    }

    const existingUser = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (existingUser) {
      return res.status(400).json({ error: 'An account with this email already exists.' });
    }

    const password_hash = await bcrypt.hash(password, 10);
    const avatar_seed = name.replace(/[^a-zA-Z0-9]/g, '') + Math.floor(Math.random() * 1000);

    let createdUser;

    if (role === 'student') {
      const countriesArr = Array.isArray(preferred_countries)
        ? preferred_countries
        : ['Germany', 'UK', 'Canada'];
      const interestsArr = Array.isArray(interests)
        ? interests
        : ['Scholarships', 'Global Education'];

      createdUser = await prisma.user.create({
        data: {
          name,
          email: email.toLowerCase(),
          password_hash,
          role: 'student',
          avatar_seed,
          headline:
            headline ||
            `${field_of_study || 'Student'} @ ${university || 'University'} | Aspiring International Scholar`,
          country_of_origin: country_of_origin || 'Pakistan',
          student_profile: {
            create: {
              university: university || 'International University',
              field_of_study: field_of_study || 'Computer Science',
              degree_level: degree_level || 'graduate',
              gpa: parseFloat(gpa) || 3.5,
              graduation_year: parseInt(graduation_year) || 2024,
              budget_range: budget_range || 'Fully funded only',
              preferred_countries: JSON.stringify(countriesArr),
              bio: bio || 'Excited to explore scholarships and mentorship on ScholarSphere.',
              ielts_toefl_score: ielts_toefl_score || null,
              interests: JSON.stringify(interestsArr),
            },
          },
        },
        include: {
          student_profile: true,
          mentor_profile: true,
        },
      });
    } else {
      createdUser = await prisma.user.create({
        data: {
          name,
          email: email.toLowerCase(),
          password_hash,
          role: 'mentor',
          avatar_seed,
          headline:
            headline ||
            `${scholarship_they_hold || 'Scholar'} | ${current_university || 'International University'}`,
          country_of_origin: country_of_origin || 'Pakistan',
          mentor_profile: {
            create: {
              current_university: current_university || 'Top University Abroad',
              field_of_study: field_of_study || 'Engineering',
              degree_level: degree_level || 'graduate',
              country: country_of_origin || 'Germany',
              scholarship_they_hold: scholarship_they_hold || 'International Prestigious Scholarship',
              years_experience_mentoring: parseInt(years_experience_mentoring) || 2,
              bio: bio || 'Passionate mentor helping ambitious students succeed in scholarship admissions.',
              rating: 5.0,
              total_reviews: 0,
              response_time_hours: 24,
              services: {
                create: [
                  {
                    title: '1:1 Application & SOP Review',
                    category: 'SOP review',
                    price: 30.0,
                    delivery_time_days: 3,
                    description: 'Comprehensive review of your statement of purpose with actionable tips.',
                  },
                ],
              },
            },
          },
        },
        include: {
          student_profile: true,
          mentor_profile: true,
        },
      });
    }

    await prisma.notification.create({
      data: {
        user_id: createdUser.id,
        type: 'session_reminder',
        message: `Welcome to ScholarSphere, ${createdUser.name}! Your ${createdUser.role} profile is now active.`,
      },
    });

    const token = jwt.sign(
      { id: createdUser.id, email: createdUser.email, role: createdUser.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );
    const userPayload = await getUserWithStats(createdUser);

    res.status(201).json({ token, user: userPayload });
  } catch (error) {
    console.error('Signup error:', error);
    if (isDbConnectionError(error)) {
      return res.status(503).json({
        error: 'The server cannot reach the database right now. Please try again in a few seconds.',
        code: 'DB_UNAVAILABLE',
      });
    }
    res.status(500).json({ error: 'Failed to create account.', code: 'SERVER_ERROR' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
      include: {
        student_profile: true,
        mentor_profile: true,
      },
    });

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );
    const userPayload = await getUserWithStats(user);

    res.json({ token, user: userPayload });
  } catch (error) {
    console.error('Login error:', error);
    if (isDbConnectionError(error)) {
      return res.status(503).json({
        error: 'The server cannot reach the database right now. Please try again in a few seconds.',
        code: 'DB_UNAVAILABLE',
      });
    }
    res.status(500).json({ error: 'Server error while signing in. Please try again.', code: 'SERVER_ERROR' });
  }
});

// GET /api/auth/me
router.get('/me', authenticate, async (req, res) => {
  try {
    const userPayload = await getUserWithStats(req.user);
    res.json(userPayload);
  } catch (error) {
    console.error('Auth me error:', error);
    if (isDbConnectionError(error)) {
      return res.status(503).json({ error: 'Database temporarily unavailable.', code: 'DB_UNAVAILABLE' });
    }
    res.status(500).json({ error: 'Failed to retrieve profile.', code: 'SERVER_ERROR' });
  }
});

module.exports = router;
