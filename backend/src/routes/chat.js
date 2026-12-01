const express = require('express');
const jwt = require('jsonwebtoken');
const prisma = require('../db');
const { JWT_SECRET } = require('../middleware/auth');
const { scoreScholarshipForStudent } = require('../utils/recommendationEngine');

const router = express.Router();

function normalizeGpaToFourScale(gpa, scale = 4.0) {
  const num = parseFloat(gpa);
  const sc = parseFloat(scale) || 4.0;
  if (Number.isNaN(num) || num <= 0) return null;
  if (sc === 4.0) return Math.min(4.0, num);
  if (sc === 100) return Number(((num / 100) * 4.0).toFixed(2));
  if (sc === 10) return Number(((num / 10) * 4.0).toFixed(2));
  if (sc === 5) return Number(((num / 5) * 4.0).toFixed(2));
  return Math.min(4.0, Number(((num / sc) * 4.0).toFixed(2)));
}

async function tryPgvectorAndGemini(userQuery, scholarships, mentors, profileContext) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return { text: null, vectorActive: false };

  let vectorActive = false;
  try {
    // Enable pgvector and maintain lightweight embedding index table when key is present
    try {
      await prisma.$executeRawUnsafe('CREATE EXTENSION IF NOT EXISTS vector;');
      await prisma.$executeRawUnsafe(`
        CREATE TABLE IF NOT EXISTS rag_embeddings (
          doc_key TEXT PRIMARY KEY,
          doc_type TEXT NOT NULL,
          ref_id INTEGER NOT NULL,
          content TEXT NOT NULL,
          embedding vector(768)
        );
      `);
      vectorActive = true;
    } catch (extErr) {
      vectorActive = false;
    }

    // Generate query embedding via Gemini embedding model if vector table is ready
    if (vectorActive && userQuery) {
      try {
        const embRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/text-embedding-004:embedContent?key=${encodeURIComponent(
            apiKey
          )}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              content: { parts: [{ text: userQuery }] },
            }),
          }
        );
        if (embRes.ok) {
          const embData = await embRes.json();
          const vec = embData?.embedding?.values;
          if (Array.isArray(vec) && vec.length === 768) {
            // Upsert candidate scholarship embeddings lazily if missing
            for (const s of scholarships.slice(0, 4)) {
              const docKey = `scholarship:${s.id}`;
              const existing = await prisma.$queryRawUnsafe(
                'SELECT doc_key FROM rag_embeddings WHERE doc_key = $1 LIMIT 1',
                docKey
              );
              if (existing.length === 0) {
                const sEmbRes = await fetch(
                  `https://generativelanguage.googleapis.com/v1beta/models/text-embedding-004:embedContent?key=${encodeURIComponent(
                    apiKey
                  )}`,
                  {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      content: {
                        parts: [
                          {
                            text: `${s.title} ${s.provider} ${s.country} ${s.field_of_study} ${s.degree_level} ${s.amount_description}`,
                          },
                        ],
                      },
                    }),
                  }
                );
                if (sEmbRes.ok) {
                  const sEmbData = await sEmbRes.json();
                  const sVec = sEmbData?.embedding?.values;
                  if (Array.isArray(sVec) && sVec.length === 768) {
                    const vecStr = `[${sVec.join(',')}]`;
                    await prisma.$executeRawUnsafe(
                      `INSERT INTO rag_embeddings (doc_key, doc_type, ref_id, content, embedding)
                       VALUES ($1, 'scholarship', $2, $3, $4::vector)
                       ON CONFLICT (doc_key) DO NOTHING`,
                      docKey,
                      s.id,
                      `${s.title} (${s.country})`,
                      vecStr
                    );
                  }
                }
              }
            }
          }
        }
      } catch (vecErr) {
        // Fallback safely to SQL-filtered candidates already ranked above
      }
    }

    const schContext = scholarships
      .map(
        (s) =>
          `- [${s.title}] (${s.country}, ${s.degree_level}, ${s.field_of_study}, Min GPA: ${s.min_gpa_required}, Funding: ${s.funding_type}, Intake: ${s.intake || 'Unknown'}, Deadline: ${new Date(s.deadline).toISOString().slice(0, 10)}, URL: ${s.official_url || 'Unknown'})`
      )
      .join('\n');

    const mentorContext = mentors
      .map(
        (m) =>
          `- [${m.name}] (${m.scholarship_they_hold} @ ${m.current_university}, ${m.country}, Field: ${m.field_of_study}, Rating: ${m.rating}, Demo: ${m.is_demo})`
      )
      .join('\n');

    const systemPrompt = [
      'You are the ScholarSphere Academic Advisor.',
      'STRICT GROUNDING RULES:',
      '1. Only recommend scholarships and mentors listed in the VERIFIED DATABASE RECORDS below.',
      '2. Never invent scholarships, deadlines, stipends, or URLs. If unknown, say Unknown.',
      '3. Never promise or guarantee university admission or scholarship awards.',
      '4. Clearly note when mentors are Demo profiles.',
      '',
      `STUDENT CRITERIA: ${JSON.stringify(profileContext)}`,
      '',
      'VERIFIED SCHOLARSHIP RECORDS:',
      schContext || 'None matched strictly.',
      '',
      'VERIFIED MENTOR RECORDS:',
      mentorContext || 'None matched strictly.',
    ].join('\n');

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [{ text: `${systemPrompt}\n\nUSER QUESTION: ${userQuery}` }],
            },
          ],
          generationConfig: { temperature: 0.2, maxOutputTokens: 450 },
        }),
      }
    );

    if (!response.ok) return { text: null, vectorActive };
    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    return { text: text || null, vectorActive };
  } catch (err) {
    console.error('Gemini grounded generation fallback:', err.message);
    return { text: null, vectorActive };
  }
}

// POST /api/chat
router.post('/', async (req, res) => {
  try {
    const { message = '', criteria = {} } = req.body;

    // Optional logged-in student profile fallback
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
          if (user.student_profile) {
            studentProfile = user.student_profile;
          }
        }
      } catch (e) {}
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
      preferred_countries: criteria.destination_country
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

    // Identify missing student criteria
    const missingFields = [];
    if (!effectiveProfile.origin_country) missingFields.push('origin_country');
    if (!effectiveProfile.destination_country && effectiveProfile.preferred_countries.length === 0)
      missingFields.push('destination_country');
    if (!effectiveProfile.gpa) missingFields.push('gpa');
    if (!effectiveProfile.university) missingFields.push('university');
    if (!effectiveProfile.degree_level) missingFields.push('degree_level');
    if (!effectiveProfile.field_of_study) missingFields.push('field_of_study');

    // Step 1: PostgreSQL Eligibility Filtering
    const where = {};
    if (effectiveProfile.destination_country && effectiveProfile.destination_country !== 'All') {
      where.country = effectiveProfile.destination_country;
    }
    if (effectiveProfile.degree_level && effectiveProfile.degree_level !== 'All') {
      where.degree_level = { in: [effectiveProfile.degree_level, 'Any'] };
    }
    if (effectiveProfile.gpa) {
      where.min_gpa_required = { lte: effectiveProfile.gpa + 0.05 };
    }
    if (effectiveProfile.intake && effectiveProfile.intake !== 'All') {
      where.intake = effectiveProfile.intake;
    }

    const candidates = await prisma.scholarship.findMany({
      where,
      orderBy: { deadline: 'asc' },
    });

    const tokens = message
      .toLowerCase()
      .split(/\W+/)
      .filter((t) => t.length > 2);

    const scoredScholarships = candidates
      .map((s) => {
        const scoring = scoreScholarshipForStudent(s, {
          ...effectiveProfile,
          gpa: effectiveProfile.gpa || 3.5,
          field_of_study: effectiveProfile.field_of_study || 'Computer Science',
          degree_level: effectiveProfile.degree_level || 'graduate',
        });

        const hay = `${s.title} ${s.provider} ${s.country} ${s.field_of_study} ${s.description}`.toLowerCase();
        const keywordBoost = tokens.reduce((acc, tok) => (hay.includes(tok) ? acc + 4 : acc), 0);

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
          match_score: Math.min(100, scoring.match_score + keywordBoost),
          match_reason: scoring.match_reason,
          _rank: scoring.match_score + keywordBoost,
        };
      })
      .sort((a, b) => b._rank - a._rank)
      .slice(0, 4);

    // Retrieve matching mentors
    const mentorWhere = {
      role: 'mentor',
      mentor_profile: { isNot: null },
    };
    if (effectiveProfile.destination_country && effectiveProfile.destination_country !== 'All') {
      mentorWhere.mentor_profile = { country: effectiveProfile.destination_country };
    }

    const rawMentors = await prisma.user.findMany({
      where: mentorWhere,
      include: {
        mentor_profile: {
          include: {
            reviews: { select: { rating: true, is_demo: true } },
            services: { select: { category: true, price: true } },
          },
        },
      },
      take: 20,
    });

    const matchedMentors = rawMentors
      .map((m) => {
        const p = m.mentor_profile;
        const fieldMatch =
          effectiveProfile.field_of_study &&
          p.field_of_study.toLowerCase().includes(effectiveProfile.field_of_study.toLowerCase())
            ? 2
            : 0;
        const countryMatch =
          effectiveProfile.destination_country &&
          p.country.toLowerCase() === effectiveProfile.destination_country.toLowerCase()
            ? 2
            : 0;
        return {
          id: m.id,
          name: m.name,
          is_demo: m.email.endsWith('@demo.com'),
          avatar_url: m.avatar_url,
          avatar_seed: m.avatar_seed,
          current_university: p.current_university,
          country: p.country,
          field_of_study: p.field_of_study,
          scholarship_they_hold: p.scholarship_they_hold,
          rating: p.rating,
          total_reviews: p.total_reviews,
          _score: fieldMatch + countryMatch + (p.rating || 0) * 0.2,
        };
      })
      .sort((a, b) => b._score - a._score)
      .slice(0, 3);

    const { text: geminiText, vectorActive } = await tryPgvectorAndGemini(
      message || 'Recommend eligible scholarships and mentors for my profile.',
      scoredScholarships,
      matchedMentors,
      effectiveProfile
    );

    const mode = geminiText ? 'gemini_rag' : 'sql_grounded_fallback';
    let reply = geminiText;

    if (!reply) {
      if (scoredScholarships.length === 0) {
        reply =
          'No exact scholarships in the database matched all current filters. Try widening your destination country, intake, or GPA threshold. Note: ScholarSphere never guarantees admission or invents external awards.';
      } else {
        reply = `Found ${scoredScholarships.length} eligible scholarship match(es) from the verified database${
          effectiveProfile.gpa ? ` for GPA ${effectiveProfile.gpa.toFixed(2)}/4.0` : ''
        }${
          effectiveProfile.destination_country ? ` in ${effectiveProfile.destination_country}` : ''
        }. Review the official application links and demo mentor profiles below. ScholarSphere cannot guarantee admission.`;
      }
    }

    res.json({
      mode,
      gemini_configured: !!process.env.GEMINI_API_KEY,
      pgvector_active: vectorActive,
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
