# CLAUDE.md

Guidance for Claude Code when working in this repository.

## Project

**ScholarSphere**: an AI-powered scholarship discovery and alumni mentorship marketplace, built as an FYP demo. Students get explainable scholarship recommendations, consult an eligibility-first `pgvector` RAG advisor, and connect with mentors holding international scholarships (DAAD, Chevening, Fulbright, etc.).

Key docs (keep current):
- [README.md](README.md): overview, setup, demo credentials
- [docs/PLAN.md](docs/PLAN.md): roadmap and guardrails
- [DESIGN.md](DESIGN.md): the **Meridian** design system
- [docs/PROGRESS.md](docs/PROGRESS.md): step-by-step engineering and verification log
- [docs/TEST_REPORT.md](docs/TEST_REPORT.md): E2E Playwright audit results

## Stack & layout

- `backend/`: Node.js + Express REST API (CommonJS), Prisma 5.22 ORM, PostgreSQL on Neon with `pgvector`, JWT (`jsonwebtoken`) + `bcryptjs`.
  - `src/server.js`: loads `backend/.env` explicitly (`path.join(__dirname, '../.env')`), refuses to start if `JWT_SECRET` is unset, mounts `/api/*` on port `5000`.
  - `src/routes/*.js`: `auth`, `scholarships`, `mentors`, `bookings`, `liveSessions`, `payments`, `notifications`, `students`, `stats`, `connections`, `serviceRequests`, `posts`, `queries`, `admin`, `messages`, `chat`.
  - `src/utils/ragVector.js`: ensures `pgvector` extension + `rag_embeddings` table (`vector(768)`) for both scholarships and mentors; executes real `<=>` cosine distance queries with Gemini embeddings when `GEMINI_API_KEY` is set or deterministic 768-d semantic fallback when omitted.
  - `src/utils/scholarshipUpdateAgent.js`: respectful admin-only URL checker (`robots.txt` check + `>= 1050ms` per-host rate limiter); records `last_checked` and creates `ScholarshipUpdateProposal` diffs without mutating live scholarship rows until Admin approves.
  - `src/middleware/auth.js`: requires `process.env.JWT_SECRET` (no fallback); `authenticate` + `requireRole(role)`.
  - `_legacy/`: archived early seed-patching scripts (`append_seed*.js`, `fix_seed*.js`, `update_seed.js`).
- `frontend/`: React 18 + Vite 5 + Tailwind 3 + React Router v6 + Framer Motion + Axios + `lucide-react`.
  - `src/utils/apiErrors.js`: human-specific auth error messages (wrong credentials `401`, unreachable server, DB unavailable `503`, server `500`).
  - `src/components/shell/AppShell.jsx`, `components/meridian/`, `components/ui/Primitives.jsx`, `components/atlas/`: 100% migrated Meridian dark night-atlas + light reading mode (`m-*` tokens). Temporary `.meridian` CSS bridge has been removed from `src/index.css`.

## Commands

```bash
# Backend (requires DATABASE_URL and JWT_SECRET in backend/.env)
cd backend
npm install
npx prisma generate
npx prisma db push      # additive schema sync only
npm run dev             # port 5000

# Frontend
cd frontend
npm install
npm run dev             # port 3000
npm run build           # production build check
```

See `backend/.env.example` and `frontend/.env.example` for every environment variable (`DATABASE_URL`, `JWT_SECRET`, `PORT`, `FRONTEND_URL`, `GEMINI_API_KEY`, `VITE_API_URL`).

## Business & Design Rules

- **Honest stats & labels:** `GET /api/stats/overview` returns real DB counts only (no padded totals or hardcoded percentages). Seeded accounts, reviews, and posts carry `is_demo` and display `DemoTag` / `DemoBadge`.
- **Reviews & Trust:** One review per completed `LiveSession` (`session_id` unique). `Feedback Verified` = `>= 5` non-demo reviews AND `>= 4.3` avg AND `0` upheld complaints, with explicit disclaimer that it does not prove university enrollment.
- **Queries:** Reachable from every booking and every live session across Student and Mentor views; notifies reporter, target mentor, and admins on updates.
- **Hard UI bans:** no purple/indigo gradients, no `backdrop-blur`, no emojis as icons, no heavy shadows, no `window.alert()`, keep `m-focus` outlines intact across light and dark themes.
- **Never** wipe/reset Neon DB or run `prisma/seed.js` on a populated database. Keep demo accounts working (`student.ahmed@demo.com`, `student.fatima@demo.com`, `student.ali@demo.com`, `mentor.sara@demo.com`, `mentor.hassan@demo.com`, `admin@demo.com` — password `Demo1234`).
