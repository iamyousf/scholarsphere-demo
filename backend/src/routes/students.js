const express = require('express');
const prisma = require('../db');
const { authenticate, requireRole } = require('../middleware/auth');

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

function computeProfileCompletion(user, profile) {
  const checks = [
    !!user?.name,
    !!user?.headline,
    !!user?.country_of_origin,
    !!profile?.university,
    !!profile?.field_of_study,
    !!profile?.degree_level,
    !!profile?.gpa,
    !!profile?.budget_range,
    parseJsonSafe(profile?.preferred_countries, []).length > 0,
    !!profile?.bio && profile.bio.length >= 20,
    !!profile?.ielts_toefl_score,
    parseJsonSafe(profile?.skills_json, []).length > 0 || parseJsonSafe(profile?.interests, []).length > 0,
    parseJsonSafe(profile?.education_json, []).length > 0,
    parseJsonSafe(profile?.experience_json, []).length > 0,
    parseJsonSafe(profile?.languages_json, []).length > 0,
    !!profile?.goals,
  ];
  const filled = checks.filter(Boolean).length;
  return Math.round((filled / checks.length) * 100);
}

// GET /api/students/:id - public/LinkedIn-style student profile view
router.get('/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const student = await prisma.user.findFirst({
      where: { id, role: 'student' },
      include: {
        student_profile: true,
        posts: { orderBy: { created_at: 'desc' }, take: 10 },
      },
    });

    if (!student || !student.student_profile) {
      return res.status(404).json({ error: 'Student profile not found.' });
    }

    const p = student.student_profile;
    const [connectionsCount, savedCount] = await Promise.all([
      prisma.connection.count({ where: { student_id: id, status: 'accepted' } }),
      prisma.savedScholarship.count({ where: { student_id: id } }),
    ]);

    res.json({
      id: student.id,
      name: student.name,
      role: student.role,
      is_demo: student.email.endsWith('@demo.com'),
      avatar_seed: student.avatar_seed,
      avatar_url: student.avatar_url,
      cover_image_url: p.cover_image_url || '/campuses/stem.jpg',
      headline: student.headline,
      country_of_origin: student.country_of_origin,
      university: p.university,
      field_of_study: p.field_of_study,
      degree_level: p.degree_level,
      gpa: p.gpa,
      graduation_year: p.graduation_year,
      budget_range: p.budget_range,
      preferred_countries: parseJsonSafe(p.preferred_countries, []),
      bio: p.bio,
      ielts_toefl_score: p.ielts_toefl_score,
      interests: parseJsonSafe(p.interests, []),
      education: parseJsonSafe(p.education_json, []),
      experience: parseJsonSafe(p.experience_json, []),
      skills: parseJsonSafe(p.skills_json, []),
      languages: parseJsonSafe(p.languages_json, []),
      achievements: parseJsonSafe(p.achievements_json, []),
      documents: parseJsonSafe(p.documents_json, []),
      goals: p.goals,
      profile_completion_percent: computeProfileCompletion(student, p),
      posts: student.posts,
      stats: {
        connections_count: connectionsCount,
        saved_scholarships_count: savedCount,
        posts_count: student.posts.length,
      },
    });
  } catch (error) {
    console.error('Fetch student profile error:', error);
    res.status(500).json({ error: 'Failed to load student profile.' });
  }
});

// PUT /api/students/profile
router.put('/profile', authenticate, requireRole('student'), async (req, res) => {
  try {
    const {
      name,
      headline,
      country_of_origin,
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
      cover_image_url,
      education,
      experience,
      skills,
      languages,
      achievements,
      documents,
      goals,
    } = req.body;

    const countriesArr = Array.isArray(preferred_countries)
      ? preferred_countries
      : typeof preferred_countries === 'string'
      ? preferred_countries.split(',').map((c) => c.trim()).filter(Boolean)
      : ['Germany', 'Canada'];

    const interestsArr = Array.isArray(interests)
      ? interests
      : typeof interests === 'string'
      ? interests.split(',').map((i) => i.trim()).filter(Boolean)
      : ['Scholarships'];

    const updateFields = {
      university: university || undefined,
      field_of_study: field_of_study || undefined,
      degree_level: degree_level || undefined,
      gpa: gpa !== undefined ? parseFloat(gpa) : undefined,
      graduation_year: graduation_year !== undefined ? parseInt(graduation_year) : undefined,
      budget_range: budget_range || undefined,
      preferred_countries: JSON.stringify(countriesArr),
      bio: bio !== undefined ? bio : undefined,
      ielts_toefl_score: ielts_toefl_score !== undefined ? ielts_toefl_score : undefined,
      interests: JSON.stringify(interestsArr),
      ...(cover_image_url !== undefined ? { cover_image_url } : {}),
      ...(goals !== undefined ? { goals } : {}),
      ...(education !== undefined ? { education_json: JSON.stringify(education) } : {}),
      ...(experience !== undefined ? { experience_json: JSON.stringify(experience) } : {}),
      ...(skills !== undefined ? { skills_json: JSON.stringify(skills) } : {}),
      ...(languages !== undefined ? { languages_json: JSON.stringify(languages) } : {}),
      ...(achievements !== undefined ? { achievements_json: JSON.stringify(achievements) } : {}),
      ...(documents !== undefined ? { documents_json: JSON.stringify(documents) } : {}),
    };

    const updatedUser = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        name: name || req.user.name,
        headline: headline || req.user.headline,
        country_of_origin: country_of_origin || req.user.country_of_origin,
        student_profile: {
          upsert: {
            create: {
              university: university || 'University',
              field_of_study: field_of_study || 'Computer Science',
              degree_level: degree_level || 'graduate',
              gpa: parseFloat(gpa) || 3.5,
              graduation_year: parseInt(graduation_year) || 2024,
              budget_range: budget_range || 'Fully funded only',
              preferred_countries: JSON.stringify(countriesArr),
              bio: bio || '',
              ielts_toefl_score: ielts_toefl_score || null,
              interests: JSON.stringify(interestsArr),
              goals: goals || null,
            },
            update: updateFields,
          },
        },
      },
      include: {
        student_profile: true,
      },
    });

    const rawProfile = updatedUser.student_profile;
    const profile = rawProfile
      ? {
          ...rawProfile,
          preferred_countries: parseJsonSafe(rawProfile.preferred_countries, []),
          interests: parseJsonSafe(rawProfile.interests, []),
          education: parseJsonSafe(rawProfile.education_json, []),
          experience: parseJsonSafe(rawProfile.experience_json, []),
          skills: parseJsonSafe(rawProfile.skills_json, []),
          languages: parseJsonSafe(rawProfile.languages_json, []),
          achievements: parseJsonSafe(rawProfile.achievements_json, []),
          documents: parseJsonSafe(rawProfile.documents_json, []),
          profile_completion_percent: computeProfileCompletion(updatedUser, rawProfile),
        }
      : null;

    res.json({
      success: true,
      message: 'Profile updated successfully!',
      user: {
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        is_demo: updatedUser.email.endsWith('@demo.com'),
        avatar_url: updatedUser.avatar_url,
        avatar_seed: updatedUser.avatar_seed,
        headline: updatedUser.headline,
        country_of_origin: updatedUser.country_of_origin,
        student_profile: profile,
      },
    });
  } catch (error) {
    console.error('Update student profile error:', error);
    res.status(500).json({ error: 'Failed to update profile.' });
  }
});

module.exports = router;
