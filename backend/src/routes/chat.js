const express = require('express');
const jwt = require('jsonwebtoken');
const prisma = require('../db');
const { JWT_SECRET } = require('../middleware/auth');
const { scoreScholarshipForStudent } = require('../utils/recommendationEngine');
const { rankWithPgvector } = require('../utils/ragVector');

const router = express.Router();

function normalizeGpaToFourScale(gpa, scale = 4.0) {
  const num = parseFloat(gpa);
  const sc = parseFloat(scale) || 4.0;
  if (Number.isNaN(num) || num <= 0) return null;
  if (sc === 4.0) return Math.min(4.0, num);
  return Math.min(4.0, Number(((num / sc) * 4.0).toFixed(2)));
}

function buildMentorSummary(m, sim = 0, effectiveProfile = {}) {
  const p = m.mentor_profile;
  const reviews = p.reviews || [];
  const nonDemo = reviews.filter((r) => r.is_demo === false);
  const nonDemoCount = nonDemo.length;
  const nonDemoAvg =
    nonDemoCount > 0
      ? Number((nonDemo.reduce((s, r) => s + r.rating, 0) / nonDemoCount).toFixed(2))
      : 0;
  const upheldCount = (m.mentor_queries || []).length;
  const feedbackVerified = nonDemoCount >= 5 && nonDemoAvg >= 4.3 && upheldCount === 0;

  const reasons = [];
  if (
    effectiveProfile.destination_country &&
    effectiveProfile.destination_country !== 'All' &&
    p.country.toLowerCase() === effectiveProfile.destination_country.toLowerCase()
  ) {
    reasons.push(`Host country match (${p.country})`);
  }
  if (
    effectiveProfile.field_of_study &&
    p.field_of_study.toLowerCase().includes(effectiveProfile.field_of_study.toLowerCase())
  ) {
    reasons.push(`Field overlap (${p.field_of_study})`);
  }
  reasons.push(`pgvector similarity ${(sim * 100).toFixed(0)}%`);
  if (feedbackVerified) reasons.push('Feedback Verified');

  return {
    id: m.id,
    name: m.name,
    is_demo: m.email.endsWith('@demo.com'),
    avatar_url: m.avatar_url,
    avatar_seed: m.avatar_seed,
    current_university: p.current_university,
    country: p.country,
    field_of_study: p.field_of_study,
    degree_level: p.degree_level,
    scholarship_they_hold: p.scholarship_they_hold,
    rating: p.rating,
    total_reviews: p.total_reviews,
    non_demo_reviews_count: nonDemoCount,
    non_demo_average_rating: nonDemoAvg,
    feedback_verified: feedbackVerified,
    vector_similarity: Number(sim.toFixed(4)),
    match_reason: reasons.join(' · '),
  };
}

async function generateGeminiReply(userQuery, scholarships, mentors, profileContext) {
  const apiKey = process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim();
  if (!apiKey) return null;

  const schContext = scholarships
    .map(
      (s) =>
        `- [${s.title}] (${s.country}, ${s.degree_level}, ${s.field_of_study}, Min GPA: ${s.min_gpa_required}, Funding: ${s.funding_type} - ${s.amount_description}, Intake: ${s.intake || 'Unknown'}, Deadline: ${new Date(s.deadline).toISOString().slice(0, 10)}, VectorSim: ${(s.vector_similarity * 100).toFixed(0)}%, URL: ${s.official_url || 'Unknown'})`
    )
    .join('\n');

  const mentorContext = mentors
    .map(
      (m) =>
        `- [${m.name}] (${m.is_demo ? 'DEMO MENTOR' : 'Registered Mentor'}, ${m.scholarship_they_hold} @ ${m.current_university}, ${m.country}, Field: ${m.field_of_study}, Feedback Verified: ${m.feedback_verified}, VectorSim: ${(m.vector_similarity * 100).toFixed(0)}%)`
    )
    .join('\n');

  const systemPrompt = [
    'You are the ScholarSphere Academic & Scholarship Advisor.',
    'STRICT GROUNDING RULES:',
    '1. Answer ONLY from the VERIFIED SCHOLARSHIP RECORDS and VERIFIED MENTOR RECORDS below.',
    '2. Never invent external scholarships, deadlines, stipends, or URLs. If unknown, write "Unknown".',
    '3. Explicitly state when mentors are Demo accounts.',
    '4. Never promise or guarantee university admission or scholarship awards.',
    '',
    `STUDENT CRITERIA: ${JSON.stringify(profileContext)}`,
    '',
    'VERIFIED SCHOLARSHIP RECORDS (SQL filtered + pgvector ranked):',
    schContext || 'None matched strictly.',
    '',
    'VERIFIED MENTOR RECORDS (SQL filtered + pgvector ranked):',
    mentorContext || 'None matched strictly.',
  ].join('\n');

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            { role: 'user', parts: [{ text: `${systemPrompt}\n\nUSER QUESTION: ${userQuery}` }] },
          ],
          generationConfig: { temperature: 0.2, maxOutputTokens: 480 },
        }),
      }
    );
    if (!response.ok) return null;
    const data = await response.json();
    return data?.candidates?.[0]?.content?.parts?.[0]?.text || null;
  } catch (err) {
    console.error('Gemini generation fallback:', err.message);
    return null;
  }
}

// POST /api/chat
router.post('/', async (req, res) => {
  try {
    const { message = '', criteria = {} } = req.body;

    // Optional logged-in student profile defaults
    let studentProfile = null;
    let userOrigin = criteria.origin_country || null;
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      try {
        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, JWT_SECRET);
        const user = await prisma.user.findUnique({
          where: { id: decoded.id },
          include: { student_profile: true },
        });
        if (user) {
          userOrigin = userOrigin || user.country_of_origin;
          if (user.student_profile) studentProfile = user.student_profile;
        }
      } catch (e) {
        // Invalid/expired optional token ignored on advisor route
      }
    }

    const parsedScale = parseFloat(criteria.gpa_scale) || 4.0;
    const normalizedGpa =
      criteria.gpa !== undefined && criteria.gpa !== ''
        ? normalizeGpaToFourScale(criteria.gpa, parsedScale)
        : studentProfile?.gpa ?? null;

    const effectiveProfile = {
      origin_country: userOrigin || null,
      destination_country: criteria.destination_country || null,
      gpa: normalizedGpa,
      gpa_scale: parsedScale,
      university: criteria.university || studentProfile?.university || null,
      degree_level: criteria.degree_level || studentProfile?.degree_level || null,
      field_of_study: criteria.field_of_study || studentProfile?.field_of_study || null,
      intake: criteria.intake || null,
      budget_range: studentProfile?.budget_range || 'Fully funded only',
      preferred_countries: criteria.destination_country && criteria.destination_country !== 'All'
        ? [criteria.destination_country]
        : studentProfile
        ? (() => {
            try {
              return JSON.parse(studentProfile.preferred_countries || '[]');
            } catch (e) {
              return [];
            }
          })()
        : [],
    };

    const missingFields = [];
    if (!effectiveProfile.origin_country) missingFields.push('origin_country');
    if (!effectiveProfile.destination_country && effectiveProfile.preferred_countries.length === 0) {
      missingFields.push('destination_country');
    }
    if (!effectiveProfile.gpa) missingFields.push('gpa');
    if (!effectiveProfile.university) missingFields.push('university');
    if (!effectiveProfile.degree_level) missingFields.push('degree_level');
    if (!effectiveProfile.field_of_study) missingFields.push('field_of_study');

    // Step 1: PostgreSQL Eligibility Filtering FIRST
    const schWhere = {};
    if (effectiveProfile.destination_country && effectiveProfile.destination_country !== 'All') {
      schWhere.country = { equals: effectiveProfile.destination_country, mode: 'insensitive' };
    }
    if (effectiveProfile.degree_level && effectiveProfile.degree_level !== 'All') {
      schWhere.AND = [
        ...(schWhere.AND || []),
        {
          OR: [
            { degree_level: { equals: effectiveProfile.degree_level, mode: 'insensitive' } },
            { degree_level: { equals: 'Any', mode: 'insensitive' } },
          ],
        },
      ];
    }
    if (effectiveProfile.gpa) {
      schWhere.min_gpa_required = { lte: Number((effectiveProfile.gpa + 0.05).toFixed(2)) };
    }
    if (effectiveProfile.intake && effectiveProfile.intake !== 'All') {
      schWhere.intake = { equals: effectiveProfile.intake, mode: 'insensitive' };
    }

    const sqlEligibleScholarships = await prisma.scholarship.findMany({
      where: schWhere,
      orderBy: { deadline: 'asc' },
    });

    const mentorProfileWhere = {};
    if (effectiveProfile.destination_country && effectiveProfile.destination_country !== 'All') {
      mentorProfileWhere.country = { equals: effectiveProfile.destination_country, mode: 'insensitive' };
    }

    let sqlEligibleMentors = await prisma.user.findMany({
      where: {
        role: 'mentor',
        mentor_profile: Object.keys(mentorProfileWhere).length
          ? { is: mentorProfileWhere }
          : { isNot: null },
      },
      include: {
        mentor_profile: {
          include: {
            reviews: { select: { rating: true, is_demo: true } },
            services: { select: { category: true, price: true } },
          },
        },
        mentor_queries: {
          where: { status: 'upheld' },
          select: { id: true },
        },
      },
      take: 30,
    });

    if (sqlEligibleMentors.length === 0) {
      sqlEligibleMentors = await prisma.user.findMany({
        where: { role: 'mentor', mentor_profile: { isNot: null } },
        include: {
          mentor_profile: {
            include: {
              reviews: { select: { rating: true, is_demo: true } },
              services: { select: { category: true, price: true } },
            },
          },
          mentor_queries: {
            where: { status: 'upheld' },
            select: { id: true },
          },
        },
        take: 25,
      });
    }

    // Step 2: Rank filtered scholarships AND mentors using real pgvector `<=>` similarity
    const semanticQuery = [
      message,
      effectiveProfile.origin_country,
      effectiveProfile.destination_country,
      effectiveProfile.degree_level,
      effectiveProfile.field_of_study,
      effectiveProfile.university,
      effectiveProfile.intake && effectiveProfile.intake !== 'All' ? effectiveProfile.intake : '',
    ]
      .filter(Boolean)
      .join(' ');

    const vectorResult = await rankWithPgvector(
      prisma,
      semanticQuery || 'international fully funded scholarships mentorship',
      sqlEligibleScholarships,
      sqlEligibleMentors
    );

    const scoredScholarships = sqlEligibleScholarships
      .map((s) => {
        const scoring = scoreScholarshipForStudent(s, {
          ...effectiveProfile,
          gpa: effectiveProfile.gpa || 3.5,
          field_of_study: effectiveProfile.field_of_study || 'Any',
          degree_level: effectiveProfile.degree_level || 'graduate',
        });
        const sim = vectorResult.scholarshipSimilarity.get(s.id) || 0;
        const combinedScore = Math.min(100, Math.round(scoring.match_score * 0.8 + sim * 25));

        return {
          id: s.id,
          title: s.title,
          provider: s.provider,
          country: s.country,
          field_of_study: s.field_of_study,
          degree_level: s.degree_level,
          min_gpa_required: s.min_gpa_required,
          funding_type: s.funding_type,
          amount_description: s.amount_description,
          deadline: s.deadline,
          intake: s.intake || 'Unknown',
          official_url: s.official_url || null,
          vector_similarity: Number(sim.toFixed(4)),
          match_score: combinedScore,
          match_reason: `${scoring.match_reason} · pgvector cosine similarity ${(sim * 100).toFixed(0)}%`,
          _rank: sim * 100 + scoring.match_score,
        };
      })
      .sort((a, b) => b._rank - a._rank)
      .slice(0, 4);

    const matchedMentors = sqlEligibleMentors
      .map((m) => {
        const sim = vectorResult.mentorSimilarity.get(m.id) || 0;
        const summary = buildMentorSummary(m, sim, effectiveProfile);
        const fieldBonus =
          effectiveProfile.field_of_study &&
          summary.field_of_study.toLowerCase().includes(effectiveProfile.field_of_study.toLowerCase())
            ? 20
            : 0;
        const countryBonus =
          effectiveProfile.destination_country &&
          effectiveProfile.destination_country !== 'All' &&
          summary.country.toLowerCase() === effectiveProfile.destination_country.toLowerCase()
            ? 25
            : 0;
        return { ...summary, _rank: sim * 100 + fieldBonus + countryBonus + (summary.rating || 0) };
      })
      .sort((a, b) => b._rank - a._rank)
      .slice(0, 3);

    // Step 3: Grounded Generation via Gemini if key exists, or transparent SQL + pgvector fallback
    const geminiText = await generateGeminiReply(
      message || 'Recommend eligible scholarships and mentors for my profile.',
      scoredScholarships,
      matchedMentors,
      effectiveProfile
    );

    const mode = geminiText ? 'gemini_rag' : 'sql_pgvector_fallback';
    let reply = geminiText;

    if (!reply) {
      if (scoredScholarships.length === 0) {
        reply =
          `SQL eligibility filtering found 0 scholarships matching all constraints${
            effectiveProfile.gpa ? ` (GPA >= ${effectiveProfile.gpa.toFixed(2)}/4.0)` : ''
          }${effectiveProfile.destination_country ? ` in ${effectiveProfile.destination_country}` : ''}. ` +
          `Try widening country, intake, or GPA, and note we retrieved ${matchedMentors.length} mentor(s) via pgvector (<=>) who can advise. ` +
          `ScholarSphere only shows verified database records and never guarantees admission.`;
      } else {
        const topTitles = scoredScholarships.slice(0, 3).map((s) => s.title).join(', ');
        reply =
          `SQL eligibility filtering + PostgreSQL pgvector (<=>) cosine ranking found ${scoredScholarships.length} eligible scholarship(s) ` +
          `(${topTitles}) and ${matchedMentors.length} matching alumni mentor(s)` +
          `${effectiveProfile.gpa ? ` for normalized GPA ${effectiveProfile.gpa.toFixed(2)}/4.0` : ''}` +
          `${effectiveProfile.destination_country ? ` targeting ${effectiveProfile.destination_country}` : ''}. ` +
          `Seeded mentors shown below are labeled Demo. Always confirm dates via each official link — ScholarSphere never promises admission.`;
      }
    }

    res.json({
      mode,
      gemini_configured: !!(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim()),
      pgvector_active: vectorResult.pgvectorActive,
      pgvector_operator: '<=>',
      embedding_source: vectorResult.embeddingSource,
      sql_eligible_count: sqlEligibleScholarships.length,
      missing_fields: missingFields,
      criteria_used: effectiveProfile,
      reply,
      scholarships: scoredScholarships,
      mentors: matchedMentors,
    });
  } catch (error) {
    console.error('RAG chat error:', error);
    res.status(500).json({ error: 'Failed to process advisor query.' });
  }
});

module.exports = router;
