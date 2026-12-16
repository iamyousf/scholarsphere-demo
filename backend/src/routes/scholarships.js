const express = require('express');
const jwt = require('jsonwebtoken');
const prisma = require('../db');
const { authenticate, requireRole, JWT_SECRET } = require('../middleware/auth');
const { scoreScholarshipForStudent } = require('../utils/recommendationEngine');

const router = express.Router();

function formatScholarship(s, isSaved = false, trackerInfo = null) {
  let tags = [];
  let requiredDocs = [];
  try {
    tags = typeof s.tags === 'string' ? JSON.parse(s.tags) : s.tags;
  } catch (e) {
    tags = [];
  }
  try {
    requiredDocs = typeof s.required_documents === 'string' ? JSON.parse(s.required_documents) : s.required_documents;
  } catch (e) {
    requiredDocs = [];
  }

  const now = new Date();
  const deadlineDate = new Date(s.deadline);
  const opensAtDate = s.opens_at ? new Date(s.opens_at) : null;
  const diffTime = deadlineDate - now;
  const daysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  let deadlineStatus = 'open';
  if (opensAtDate && opensAtDate > now) {
    deadlineStatus = 'upcoming';
  } else if (daysRemaining < 0) {
    deadlineStatus = 'closed';
  } else if (daysRemaining <= 30) {
    deadlineStatus = 'closing_soon';
  }

  return {
    ...s,
    intake: s.intake || 'Unknown',
    banner_credit: s.banner_credit || 'Campus photo via Unsplash (representative academic imagery)',
    tags,
    required_documents: requiredDocs,
    days_remaining: daysRemaining,
    deadline_status: deadlineStatus,
    is_closing_soon: deadlineStatus === 'closing_soon',
    is_saved: isSaved,
    tracker_status: trackerInfo?.tracker_status || (isSaved ? 'Saved' : null),
    tracker_notes: trackerInfo?.tracker_notes || null,
    tracker_updated_at: trackerInfo?.updated_at || null,
  };
}

function getOptionalDecoded(req) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  try {
    return jwt.verify(authHeader.split(' ')[1], JWT_SECRET);
  } catch (e) {
    return null;
  }
}

// GET /api/scholarships
// Optional query params: country, field, degree_level, funding_type, intake, month, search
router.get('/', async (req, res) => {
  try {
    const { country, field, degree_level, funding_type, intake, month, search } = req.query;

    const where = {};
    if (country && country !== 'All') {
      where.country = { equals: country, mode: 'insensitive' };
    }
    if (field && field !== 'All') {
      where.OR = [
        { field_of_study: { contains: field, mode: 'insensitive' } },
        { field_of_study: { equals: 'Any', mode: 'insensitive' } },
      ];
    }
    if (degree_level && degree_level !== 'All') {
      where.AND = [
        ...(where.AND || []),
        {
          OR: [
            { degree_level: { equals: degree_level, mode: 'insensitive' } },
            { degree_level: { equals: 'Any', mode: 'insensitive' } },
          ],
        },
      ];
    }
    if (funding_type && funding_type !== 'All') {
      where.funding_type = funding_type.toLowerCase();
    }
    if (intake && intake !== 'All') {
      where.intake = { equals: intake, mode: 'insensitive' };
    }
    if (search) {
      where.AND = [
        ...(where.AND || []),
        {
          OR: [
            { title: { contains: search, mode: 'insensitive' } },
            { provider: { contains: search, mode: 'insensitive' } },
            { description: { contains: search, mode: 'insensitive' } },
            { country: { contains: search, mode: 'insensitive' } },
            { field_of_study: { contains: search, mode: 'insensitive' } },
          ],
        },
      ];
    }

    let scholarships = await prisma.scholarship.findMany({
      where,
      orderBy: { deadline: 'asc' },
    });

    if (month && month !== 'All') {
      const targetMonth = parseInt(month);
      if (!Number.isNaN(targetMonth)) {
        scholarships = scholarships.filter(
          (s) => new Date(s.deadline).getUTCMonth() + 1 === targetMonth
        );
      }
    }

    const savedMap = new Map();
    const decoded = getOptionalDecoded(req);
    if (decoded) {
      const saved = await prisma.savedScholarship.findMany({
        where: { student_id: decoded.id },
      });
      for (const item of saved) {
        savedMap.set(item.scholarship_id, item);
      }
    }

    const formatted = scholarships.map((s) =>
      formatScholarship(s, savedMap.has(s.id), savedMap.get(s.id))
    );
    res.json(formatted);
  } catch (error) {
    console.error('Fetch scholarships error:', error);
    res.status(500).json({ error: 'Failed to fetch scholarships.' });
  }
});

// POST /api/scholarships/recommendations (student only)
router.post('/recommendations', authenticate, requireRole('student'), async (req, res) => {
  try {
    const studentProfile = req.user.student_profile;
    if (!studentProfile) {
      return res.status(400).json({ error: 'Student profile not found.' });
    }

    const allScholarships = await prisma.scholarship.findMany({
      orderBy: { deadline: 'asc' },
    });

    const saved = await prisma.savedScholarship.findMany({
      where: { student_id: req.user.id },
    });
    const savedMap = new Map(saved.map((s) => [s.scholarship_id, s]));

    const scored = allScholarships.map((s) => {
      const scoring = scoreScholarshipForStudent(s, studentProfile);
      const formatted = formatScholarship(s, savedMap.has(s.id), savedMap.get(s.id));
      return {
        ...formatted,
        ...scoring,
      };
    });

    scored.sort((a, b) => b.match_score - a.match_score);
    res.json(scored);
  } catch (error) {
    console.error('Recommendations error:', error);
    res.status(500).json({ error: 'Failed to compute recommendations.' });
  }
});

// GET /api/scholarships/saved (student only - includes tracker status)
router.get('/saved', authenticate, requireRole('student'), async (req, res) => {
  try {
    const savedRecords = await prisma.savedScholarship.findMany({
      where: { student_id: req.user.id },
      include: { scholarship: true },
      orderBy: { created_at: 'desc' },
    });

    const formatted = savedRecords.map((r) => formatScholarship(r.scholarship, true, r));
    res.json(formatted);
  } catch (error) {
    console.error('Fetch saved scholarships error:', error);
    res.status(500).json({ error: 'Failed to fetch saved scholarships.' });
  }
});

// GET /api/scholarships/reminders (student deadline alerts + calendar data)
router.get('/reminders', authenticate, requireRole('student'), async (req, res) => {
  try {
    const savedRecords = await prisma.savedScholarship.findMany({
      where: { student_id: req.user.id },
      include: { scholarship: true },
    });

    const allFormatted = savedRecords.map((r) => formatScholarship(r.scholarship, true, r));
    const urgent = allFormatted
      .filter((s) => s.days_remaining >= 0 && s.days_remaining <= 30)
      .sort((a, b) => a.days_remaining - b.days_remaining);

    res.json({
      urgent_count: urgent.length,
      urgent_scholarships: urgent,
      tracked_scholarships: allFormatted,
    });
  } catch (error) {
    console.error('Fetch deadline reminders error:', error);
    res.status(500).json({ error: 'Failed to load deadline reminders.' });
  }
});

// PATCH /api/scholarships/:id/tracker (student application tracker stage)
router.patch('/:id/tracker', authenticate, requireRole('student'), async (req, res) => {
  try {
    const scholarshipId = parseInt(req.params.id);
    const { tracker_status, tracker_notes } = req.body;
    const validStages = ['Saved', 'Preparing', 'Applied', 'Interview', 'Result'];

    if (tracker_status && !validStages.includes(tracker_status)) {
      return res.status(400).json({ error: 'Invalid tracker stage.' });
    }

    const updated = await prisma.savedScholarship.upsert({
      where: {
        student_id_scholarship_id: {
          student_id: req.user.id,
          scholarship_id: scholarshipId,
        },
      },
      update: {
        ...(tracker_status ? { tracker_status } : {}),
        ...(tracker_notes !== undefined ? { tracker_notes } : {}),
      },
      create: {
        student_id: req.user.id,
        scholarship_id: scholarshipId,
        tracker_status: tracker_status || 'Saved',
        tracker_notes: tracker_notes || null,
      },
    });

    res.json({ success: true, saved: updated });
  } catch (error) {
    console.error('Update tracker error:', error);
    res.status(500).json({ error: 'Failed to update application tracker.' });
  }
});

// PUT /api/scholarships/:id/checklist (persist per-scholarship document checklist)
router.put('/:id/checklist', authenticate, requireRole('student'), async (req, res) => {
  try {
    const scholarshipId = parseInt(req.params.id);
    const checkedIndices = Array.isArray(req.body.checked_indices) ? req.body.checked_indices : [];

    const record = await prisma.studentScholarshipDocProgress.upsert({
      where: {
        student_id_scholarship_id: {
          student_id: req.user.id,
          scholarship_id: scholarshipId,
        },
      },
      update: {
        checked_indices: JSON.stringify(checkedIndices),
      },
      create: {
        student_id: req.user.id,
        scholarship_id: scholarshipId,
        checked_indices: JSON.stringify(checkedIndices),
      },
    });

    res.json({
      success: true,
      checked_indices: JSON.parse(record.checked_indices || '[]'),
    });
  } catch (error) {
    console.error('Checklist save error:', error);
    res.status(500).json({ error: 'Failed to save document checklist progress.' });
  }
});

// GET /api/scholarships/:id
router.get('/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const scholarship = await prisma.scholarship.findUnique({ where: { id } });

    if (!scholarship) {
      return res.status(404).json({ error: 'Scholarship not found.' });
    }

    let isSaved = false;
    let trackerInfo = null;
    let scoringInfo = null;
    let checkedIndices = [];

    const decoded = getOptionalDecoded(req);
    if (decoded) {
      const saved = await prisma.savedScholarship.findUnique({
        where: {
          student_id_scholarship_id: {
            student_id: decoded.id,
            scholarship_id: id,
          },
        },
      });
      isSaved = !!saved;
      trackerInfo = saved;

      const docProgress = await prisma.studentScholarshipDocProgress.findUnique({
        where: {
          student_id_scholarship_id: {
            student_id: decoded.id,
            scholarship_id: id,
          },
        },
      });
      if (docProgress) {
        try {
          checkedIndices = JSON.parse(docProgress.checked_indices || '[]');
        } catch (e) {}
      }

      const studentProf = await prisma.studentProfile.findUnique({
        where: { user_id: decoded.id },
      });
      if (studentProf) {
        scoringInfo = scoreScholarshipForStudent(scholarship, studentProf);
      }
    }

    res.json({
      ...formatScholarship(scholarship, isSaved, trackerInfo),
      scoring: scoringInfo,
      checked_indices: checkedIndices,
    });
  } catch (error) {
    console.error('Fetch scholarship by id error:', error);
    res.status(500).json({ error: 'Failed to fetch scholarship details.' });
  }
});

// POST /api/scholarships/:id/save
router.post('/:id/save', authenticate, requireRole('student'), async (req, res) => {
  try {
    const scholarshipId = parseInt(req.params.id);

    await prisma.savedScholarship.upsert({
      where: {
        student_id_scholarship_id: {
          student_id: req.user.id,
          scholarship_id: scholarshipId,
        },
      },
      update: {},
      create: {
        student_id: req.user.id,
        scholarship_id: scholarshipId,
        tracker_status: 'Saved',
      },
    });

    res.json({ success: true, message: 'Scholarship saved to your profile.' });
  } catch (error) {
    console.error('Save scholarship error:', error);
    res.status(500).json({ error: 'Failed to save scholarship.' });
  }
});

// DELETE /api/scholarships/:id/save
router.delete('/:id/save', authenticate, requireRole('student'), async (req, res) => {
  try {
    const scholarshipId = parseInt(req.params.id);

    await prisma.savedScholarship.deleteMany({
      where: {
        student_id: req.user.id,
        scholarship_id: scholarshipId,
      },
    });

    res.json({ success: true, message: 'Scholarship removed from saved.' });
  } catch (error) {
    console.error('Unsave scholarship error:', error);
    res.status(500).json({ error: 'Failed to remove scholarship.' });
  }
});

module.exports = router;
