# CLAUDE.md

Guidance for Claude Code when working in this repository.

## Project

**ScholarSphere**: an AI-powered scholarship discovery and alumni mentorship marketplace, built as a university Final Year Project (FYP) demo. Students get explainable scholarship recommendations and book 1:1 calls with mentors who hold international scholarships (DAAD, Chevening, Fulbright, etc.).

Key docs (keep them current, see the workflow below):
- [README.md](README.md): overview, setup, demo credentials
- [PLAN.md](PLAN.md): phased roadmap, guardrails, stop conditions (the source of truth for scope)
- [DESIGN.md](DESIGN.md): the "Warm Campus Commons" design system
- [PROGRESS.md](PROGRESS.md): per-phase change and verification log

## Stack & layout

- `backend/`: Node.js + Express REST API (CommonJS), Prisma 5.22 ORM, PostgreSQL on Neon, JWT (`jsonwebtoken`) + `bcryptjs`.
  - `src/server.js` mounts every router under `/api/*` (port 5000). `GET /api/health` is the smoke check.
  - `src/routes/*.js`: one router per resource (auth, scholarships, mentors, bookings, live-sessions, payments, notifications, students, stats, connections, service-requests, posts, queries, admin, messages, chat).
  - `src/middleware/auth.js`: `authenticate` (Bearer JWT, loads `req.user` with `student_profile`/`mentor_profile`) and `requireRole(role)`.
  - `src/utils/recommendationEngine.js`: 0–100 scoring. Field +30, Preferred Country +25, GPA +20, Degree Level +15, Full Funding +10. Results must stay explainable with a per-criterion breakdown.
  - `src/db.js`: shared Prisma client. `prisma/schema.prisma` holds the models. `prisma/seed.js` is the seed script.
  - `scripts/`: non-destructive data enrichment scripts (`enrich_phase3_data.js`, `enrich_all_phases.js`, `download_assets.js`).
  - Root-level `test_*.js`: ad-hoc API flow tests that hit `http://localhost:5000/api`, so the backend has to be running. Run them with `node test_flows.js`.
- `frontend/`: React 18 + Vite + Tailwind 3 + React Router v6 + Axios + `lucide-react` (ESM, `.jsx`).
  - `src/services/api.js`: Axios instance. Base URL comes from `VITE_API_URL` (default `http://localhost:5000`, `/api` is appended). It reads the token from `localStorage.scholarsphere_token`.
  - `src/context/`: `AuthContext`, `ToastContext` (use toasts, never `window.alert()`).
  - `src/components/ui/Primitives.jsx`: `Card`, `PageHeader`, `DemoBadge`, `VerifiedFeedbackBadge`, `LoadingState`, `ErrorState`, `EmptyState`. Reuse these. Don't add ad-hoc equivalents.
  - `src/pages/`: 19 route pages. `src/components/`: shell (`Navbar`, `Layout`, side cards), cards, and modals.
  - The Vite dev server runs on port 3000 and proxies `/api` to `localhost:5000`.

## Commands

```bash
# Backend
cd backend
npm install
npx prisma generate
npx prisma db push      # additive schema sync; see the DB rules below
npm run dev             # nodemon on :5000
npm run seed            # ONLY on an empty DB, because it resets seeded tables

# Frontend
cd frontend
npm install
npm run dev             # :3000
npm run build           # the main verification step for frontend changes
```

`backend/.env` needs `DATABASE_URL` and `JWT_SECRET`. Optional: `PORT`, `FRONTEND_URL` (CORS), `GEMINI_API_KEY`. See `backend/.env.example`.

There is no lint or unit-test setup. Verify changes with `npm --prefix frontend run build` plus live API smoke tests (health, demo logins, the affected endpoints).

## Conventions

- **API payloads use snake_case** (`field_of_study`, `avatar_url`, `official_url`, `is_demo`, `deadline_status`). Frontend field names must match the backend exactly. Field-name mismatches have caused bugs before.
- Error responses are `{ error: "..." }`. On the frontend, extract errors with `err.response?.data?.error || err.response?.data?.message`.
- Roles are `"student" | "mentor" | "admin"` (`User.role`).
- Business rules to preserve:
  - Students must connect with a mentor before booking. A student's **first call with any mentor is $0.00**, enforced on the backend.
  - `POST /api/mentors/:id/reviews` needs an authenticated student with a **completed `LiveSession`** with that mentor (otherwise `403`). Each student gets one review per mentor, and the mentor's `rating`/`total_reviews` are recalculated after each review.
  - **Feedback Verified** = ≥5 non-demo reviews AND a non-demo average ≥4.3 AND 0 upheld complaints (`Query` with status `upheld`).
  - Scholarship `deadline_status` is computed as `open | closing_soon | upcoming | closed` from `deadline`/`opens_at`.
  - Seeded or sample data carries `is_demo: true` and must show a **Demo** badge in the UI. Real user content is `is_demo: false`.

## Design system rules (from DESIGN.md: *Meridian*, rollout in progress)

- DESIGN.md is the source of truth. Meridian (a dark night-atlas with a light reading mode) replaces *Warm Campus Commons*. Redesigned screens use the `m-*` Tailwind tokens (`bg-m-panel`, `text-m-ink`, `border-m-line`, …), which are backed by CSS variables in `src/index.css` and switch with `[data-theme]`. Legacy `campus-*`/`forest-*` tokens stay only until every screen is migrated.
- Accent meaning is fixed: **teal** for mentors, verified and the primary action. **Gold** for deadlines and dates. **Coral** for closing soon (≤ 30 days) and destructive actions.
- Fonts: `font-display` (Fraunces) for headings and names, `font-sans` (Manrope) for UI, `font-data` (JetBrains Mono, tabular) for every number.
- Shared pieces: `components/meridian/` (Button, DemoTag, AnimatedNumber, Sparkline, SuccessCheck, Reveal, Wordmark, PublicTopBar) and `components/atlas/` (lazy canvas world map, callout, stats strip, `useAtlasData`).
- **Hard bans:** no purple/indigo gradients, no `backdrop-blur`, no emoji in the UI, no heavy shadows, no `alert(`. Use `lucide-react` icons only.
- Motion uses Framer Motion and stays under 250ms for UI. The app is wrapped in `MotionConfig reducedMotion="user"`, and under reduced motion the map renders a static frame.
- **Honest data:** show only real numbers. Don't display the padded `total_sessions_count` or the constant `success_rate_percent` from `/api/stats/overview`. Never fake sparklines, urgency or social proof. Seeded records get `DemoTag`.
- Keep text WCAG AA and focus rings visible (`m-focus` utility). Dropdowns open on click and close on Escape or an outside click.

## Workflow & guardrails (from PLAN.md)

- Work happens phase by phase on branch `feature/ui-redesign`. After **each phase**: verify the backend and frontend builds and runtime behavior, update `PROGRESS.md` (changes, test results), then commit that phase.
- **Stop and ask the user before:**
  - any database reset, destructive migration, re-seed, or data deletion. Schema changes must be additive (optional fields or defaults), applied with `prisma db push` and never with a reset.
  - adding paid third-party services or API keys (e.g. `GEMINI_API_KEY`, enabling `pgvector` on Neon for the Phase 5 RAG chatbot).
- These demo accounts must keep working at all times (password `Demo1234`): `student.ahmed@demo.com`, `student.fatima@demo.com`, `student.ali@demo.com`, `mentor.sara@demo.com`, `mentor.hassan@demo.com`. An admin demo account (`admin@demo.com`) is created by `backend/scripts/enrich_all_phases.js`.
- Only delete old files after their replacements are built and verified.

## Current status

Phases 0–4 are complete and committed. Phase 5 (Gemini + `pgvector` RAG chatbot at `POST /api/chat`, plus posts, queries, admin, and messages routes) is in progress. Check `git status` and `PROGRESS.md` before continuing work there.
