const crypto = require('crypto');

const VECTOR_DIM = 768;
let schemaInitialized = false;

function hashContent(text) {
  return crypto.createHash('sha256').update(text).digest('hex').slice(0, 16);
}

/**
 * Deterministic 768-dim L2-normalized semantic vector built from normalized
 * unigrams and bigrams so real PostgreSQL pgvector `<=>` queries execute both
 * with Gemini embeddings and in local SQL fallback mode.
 */
function buildDeterministicEmbedding(text) {
  const vec = new Float32Array(VECTOR_DIM);
  const cleaned = String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9.+/\s-]/g, ' ')
    .trim();

  const tokens = cleaned.split(/\s+/).filter((t) => t.length >= 2);
  if (tokens.length === 0) {
    vec[0] = 1;
    return Array.from(vec);
  }

  const addFeature = (feat, weight) => {
    let h1 = 2166136261;
    let h2 = 0x9e3779b9;
    for (let i = 0; i < feat.length; i += 1) {
      const c = feat.charCodeAt(i);
      h1 ^= c;
      h1 = Math.imul(h1, 16777619);
      h2 = Math.imul(h2 ^ c, 2246822519);
    }
    const idx1 = (h1 >>> 0) % VECTOR_DIM;
    const idx2 = (h2 >>> 0) % VECTOR_DIM;
    const sign1 = (h1 & 1) === 0 ? 1 : -1;
    const sign2 = (h2 & 1) === 0 ? 1 : -1;
    vec[idx1] += sign1 * weight;
    vec[idx2] += sign2 * (weight * 0.65);
  };

  for (let i = 0; i < tokens.length; i += 1) {
    addFeature(`u:${tokens[i]}`, 1.0);
    if (i + 1 < tokens.length) {
      addFeature(`b:${tokens[i]}_${tokens[i + 1]}`, 1.4);
    }
  }

  let norm = 0;
  for (let i = 0; i < VECTOR_DIM; i += 1) norm += vec[i] * vec[i];
  norm = Math.sqrt(norm) || 1;
  const out = new Array(VECTOR_DIM);
  for (let i = 0; i < VECTOR_DIM; i += 1) {
    out[i] = Number((vec[i] / norm).toFixed(6));
  }
  return out;
}

async function generateEmbedding(text) {
  const apiKey = process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim();
  if (apiKey) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/text-embedding-004:embedContent?key=${encodeURIComponent(
          apiKey
        )}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            content: { parts: [{ text: String(text || '').slice(0, 4000) }] },
          }),
        }
      );
      if (res.ok) {
        const data = await res.json();
        const values = data?.embedding?.values;
        if (Array.isArray(values) && values.length === VECTOR_DIM) {
          return { vector: values, source: 'gemini-text-embedding-004' };
        }
      }
    } catch (err) {
      console.warn('Gemini embedding fallback to local 768d vector:', err.message);
    }
  }
  return { vector: buildDeterministicEmbedding(text), source: 'local-semantic-768' };
}

async function ensureVectorTable(prisma) {
  if (schemaInitialized) return true;
  await prisma.$executeRawUnsafe('CREATE EXTENSION IF NOT EXISTS vector;');
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS rag_embeddings (
      doc_key TEXT PRIMARY KEY,
      doc_type TEXT NOT NULL,
      ref_id INTEGER NOT NULL,
      content TEXT NOT NULL,
      content_hash TEXT NOT NULL,
      embedding_source TEXT NOT NULL DEFAULT 'local-semantic-768',
      embedding vector(768) NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  await prisma.$executeRawUnsafe(
    'CREATE INDEX IF NOT EXISTS idx_rag_embeddings_type_ref ON rag_embeddings (doc_type, ref_id);'
  );
  schemaInitialized = true;
  return true;
}

function buildScholarshipDocument(s) {
  return [
    s.title,
    s.provider,
    `Country: ${s.country}`,
    `Field: ${s.field_of_study}`,
    `Degree: ${s.degree_level}`,
    `Funding: ${s.funding_type} ${s.amount_description}`,
    `Intake: ${s.intake || 'Unknown'}`,
    `Min GPA: ${s.min_gpa_required}`,
    s.description,
  ]
    .filter(Boolean)
    .join(' | ');
}

function buildMentorDocument(m) {
  const p = m.mentor_profile;
  return [
    m.name,
    m.headline,
    `Scholarship: ${p.scholarship_they_hold}`,
    `University: ${p.current_university}`,
    `Host country: ${p.country}`,
    `Field: ${p.field_of_study}`,
    `Degree: ${p.degree_level}`,
    p.bio,
  ]
    .filter(Boolean)
    .join(' | ');
}

async function upsertDocEmbeddings(prisma, items) {
  if (!items.length) return;
  const preferredSource =
    process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim()
      ? 'gemini-text-embedding-004'
      : 'local-semantic-768';

  const keys = items.map((i) => i.doc_key);
  const existingRows = await prisma.$queryRawUnsafe(
    `SELECT doc_key, content_hash, embedding_source FROM rag_embeddings WHERE doc_key = ANY($1::text[])`,
    keys
  );
  const existingMap = new Map(existingRows.map((r) => [r.doc_key, r]));

  for (const item of items) {
    const ch = hashContent(item.content);
    const prev = existingMap.get(item.doc_key);
    if (prev && prev.content_hash === ch && prev.embedding_source === preferredSource) {
      continue;
    }
    const { vector, source } = await generateEmbedding(item.content);
    const vecStr = `[${vector.join(',')}]`;
    await prisma.$executeRawUnsafe(
      `INSERT INTO rag_embeddings (doc_key, doc_type, ref_id, content, content_hash, embedding_source, embedding, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7::vector, NOW())
       ON CONFLICT (doc_key) DO UPDATE SET
         content = EXCLUDED.content,
         content_hash = EXCLUDED.content_hash,
         embedding_source = EXCLUDED.embedding_source,
         embedding = EXCLUDED.embedding,
         updated_at = NOW()`,
      item.doc_key,
      item.doc_type,
      item.ref_id,
      item.content.slice(0, 4000),
      ch,
      source,
      vecStr
    );
  }
}

/**
 * Index and rank SQL-eligible scholarships & mentors using real PostgreSQL `<=>` cosine distance.
 */
async function rankWithPgvector(prisma, queryText, scholarships, mentors) {
  await ensureVectorTable(prisma);

  const docsToSync = [
    ...scholarships.map((s) => ({
      doc_key: `scholarship:${s.id}`,
      doc_type: 'scholarship',
      ref_id: s.id,
      content: buildScholarshipDocument(s),
    })),
    ...mentors.map((m) => ({
      doc_key: `mentor:${m.id}`,
      doc_type: 'mentor',
      ref_id: m.id,
      content: buildMentorDocument(m),
    })),
  ];

  await upsertDocEmbeddings(prisma, docsToSync);

  const { vector: qVec, source } = await generateEmbedding(queryText);
  const qVecStr = `[${qVec.join(',')}]`;

  const scholarshipSimilarity = new Map();
  const mentorSimilarity = new Map();

  if (scholarships.length > 0) {
    const sIds = scholarships.map((s) => s.id);
    const rows = await prisma.$queryRawUnsafe(
      `SELECT ref_id, (1 - (embedding <=> $1::vector))::float AS similarity
       FROM rag_embeddings
       WHERE doc_type = 'scholarship' AND ref_id = ANY($2::int[])
       ORDER BY embedding <=> $1::vector ASC`,
      qVecStr,
      sIds
    );
    rows.forEach((r) => scholarshipSimilarity.set(r.ref_id, Math.max(0, Number(r.similarity) || 0)));
  }

  if (mentors.length > 0) {
    const mIds = mentors.map((m) => m.id);
    const rows = await prisma.$queryRawUnsafe(
      `SELECT ref_id, (1 - (embedding <=> $1::vector))::float AS similarity
       FROM rag_embeddings
       WHERE doc_type = 'mentor' AND ref_id = ANY($2::int[])
       ORDER BY embedding <=> $1::vector ASC`,
      qVecStr,
      mIds
    );
    rows.forEach((r) => mentorSimilarity.set(r.ref_id, Math.max(0, Number(r.similarity) || 0)));
  }

  return {
    pgvectorActive: true,
    embeddingSource: source,
    scholarshipSimilarity,
    mentorSimilarity,
  };
}

module.exports = {
  ensureVectorTable,
  rankWithPgvector,
};
