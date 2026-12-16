# ScholarSphere Project Report

> Generated strictly from the repository files on disk as of **December 16, 2026** (no code modified, no packages installed, no database writes performed). Anything not verified by running a build, server, or database query in this session is explicitly marked **unverified**.

---

## 1. GIT HISTORY

### Current Branch & Working Tree Status
- **Active branch:** `feature/ui-redesign` (other branches: `master`, `remotes/origin/master`)
- **Unsaved / uncommitted changes:** **Yes** — 8 modified (unstaged) files in the working tree:
  - `frontend/src/components/ConnectModal.jsx`
  - `frontend/src/components/FakeCheckoutModal.jsx`
  - `frontend/src/components/MentorCard.jsx`
  - `frontend/src/pages/MentorMarketplacePage.jsx`
  - `frontend/src/pages/MentorProfilePage.jsx`
  - `frontend/src/pages/PublicStudentProfilePage.jsx`
  - `frontend/src/pages/StudentProfilePage.jsx`
  - `frontend/src/utils/engagement.js`
  *(In `git diff --stat`: 1,075 insertions, 1,529 deletions — work in progress for Meridian UI Step 4: mentor & student profile screens.)*

### Commit History (`git log --oneline -30`, newest first)
There are **11 commits** in total:

1. `3ecca65` — **Fix intermittent login 500s caused by Neon connection timeouts** *(Claude)*: Added `connect_timeout=20`, `pool_timeout=20`, `pgbouncer=true`, and 3× automatic connection-error retries in `backend/src/db.js`, returned `503 DB_UNAVAILABLE` in `auth.js`, and added `frontend/src/utils/apiErrors.js` for clearer `LoginPage` error messages.
2. `f5a8f69` — **Meridian redesign step 3: scholarship radar dashboard and scholarship pages** *(Claude)*: Rebuilt student dashboard with an interactive SVG `ScholarshipRadar` + `DeadlineTimeline` + profile completion ring + pipeline tracker; rebuilt `ScholarshipCard`, `BrowseScholarshipsPage`, `ScholarshipDetailPage`, `SavedScholarshipsPage`, and `ScholarshipCompareModal` in the Meridian theme.
3. `bd8465d` — **Meridian redesign step 2: new app shell replaces Navbar and 3-column layout** *(Claude)*: Added `AppShell`, `TopBar`, `IconRail`, `MobileTabBar`, `CompactStats`, `DefaultContext`, `CommandPalette` (`cmdk`), `ThemeContext` (dark/light), route-level `React.lazy` splitting, and removed old `Navbar.jsx`, `Layout.jsx`, `LeftProfileCard.jsx`, and `RightSuggestedCard.jsx`.
4. `cbe471a` — **Meridian redesign step 1: design tokens, canvas world atlas, landing and login** *(Claude)*: Replaced *Warm Campus Commons* with the **Meridian** dark-atlas design system in `DESIGN.md`, added `framer-motion` + `d3-geo` + `topojson-client` + `world-atlas`, built canvas `AtlasMap` + `StatsStrip` + `PublicTopBar`, added `CLAUDE.md`, and rebuilt `LandingPage` and `LoginPage` (including 1-click Demo Admin button).
5. `f43868a` — **Phase 5 work in progress: community posts, queries, admin, messages, advisor chat routes and pages** *(Antigravity edits committed as a snapshot by Claude)*: Extended `schema.prisma` (LinkedIn profile fields, `Post`/`PostLike`/`PostComment`, `Query`, `DirectMessage`, `StudentScholarshipDocProgress`, `SavedScholarship` tracker columns, `Scholarship.intake`/`last_checked`/`banner_credit`, `Review.session_id`), added `enrich_all_phases.js`, new routes (`posts.js`, `queries.js`, `admin.js`, `messages.js`, `chat.js`), updated `scholarships.js`/`mentors.js`/`students.js`/`auth.js`, and added new pages (`AdminDashboardPage`, `AssistantPage`, `CommunityPage`, `MessagesPage`, `PublicStudentProfilePage`, `QueriesPage`, `ScholarshipCompareModal`).
6. `1fc3ef4` — **Phases 3 & 4: official scholarship windows, demo labels, completed-session reviews, and docs**: Added `official_url`, `opens_at`, and `Review` student/demo fields; added `enrich_phase3_data.js`; enforced completed-session reviews and `Feedback Verified` rules; updated `PROGRESS.md` and `README.md`.
7. `2d952ea` — **Phase 2: redesign all 19 frontend pages with Warm Campus Commons UI**: Rewrote all 19 original pages using the Warm Campus Commons design system and `ToastContext`.
8. `540417f` — **Phase 1: Warm Campus Commons design system, shell, cards, and modals**: Created initial `DESIGN.md`, `Primitives.jsx`, `ToastContext.jsx`, Tailwind Warm Campus Commons tokens, and redesigned core shell/cards/modals.
9. `7c71ad4` — **Phase 0: update PLAN.md, stabilize known bugs, and add PROGRESS.md**: Fixed `/requests/new` -> `/post-request`, `LeftProfileCard` field names, `VideoCallRoom` `onLeaveCall`, `RecordingPlayerModal` `recording` prop, and API consistency gaps.
10. `61ef2a6` — **Switch to Postgres for deployment**: Switched Prisma datasource from SQLite to PostgreSQL.
11. `1a6b5cd` — **Initial commit for deployment**: Initial full-stack Student/Mentor scholarship & mentorship application.

---

## 2. PROJECT STRUCTURE

*(Skipped `node_modules`, `.git`, and `dist`.)*

```text
ScholarSphere/
├── .gitignore                        # Ignores node_modules, .env, build/dist, and OS temp files
├── CLAUDE.md                         # Working guide and conventions for Claude Code in this repo
├── DESIGN.md                         # Active Meridian dark-atlas design system spec (replaces Warm Campus Commons)
├── PLAN.md                           # Phased project roadmap, feature requirements, and stop/DB guardrails
├── PROGRESS.md                       # Changelog of Phases 0–4 (currently out of date for Phase 5 & Meridian)
├── PROJECT_REPORT.md                 # This project audit and status report
├── README.md                         # Project overview, setup guide, and student/mentor demo credentials
├── backend/
│   ├── .env                          # Local secret environment variables (not committed)
│   ├── .env.example                  # Template listing required/optional backend env var names
│   ├── package.json                  # Backend npm scripts and dependencies (Express, Prisma, JWT, bcrypt)
│   ├── package-lock.json             # Exact locked dependency tree for backend npm installs
│   ├── append_seed.js                # Legacy ad-hoc script that once appended connections into seed.js
│   ├── append_seed2.js               # Second legacy script that appended connection seeds into seed.js
│   ├── fix_seed.js                   # Legacy one-off cleanup script used to strip duplicate lines in seed.js
│   ├── fix_seed2.js                  # Legacy one-off cleanup script for seed.js variable redeclarations
│   ├── fix_seed3.js                  # Legacy one-off script that rewrote the connections section of seed.js
│   ├── fix_seed4.js                  # Legacy one-off script that renamed variables in seed.js
│   ├── update_seed.js                # Legacy one-off script that updated deleteMany order in seed.js
│   ├── test_audit.js                 # Ad-hoc Prisma DB record-count check script
│   ├── test_flows.js                 # Ad-hoc HTTP API integration test script (targets localhost:5000)
│   ├── test_phase2_flows.js          # Ad-hoc HTTP API test script covering Phase 2 flows (localhost:5000)
│   ├── prisma/
│   │   ├── dev.db                    # Leftover SQLite database file from before Postgres migration (unused)
│   │   ├── schema.prisma             # PostgreSQL database schema defining all 21 Prisma models
│   │   └── seed.js                   # Destructive initial seeder (wipes core tables and seeds demo data)
│   ├── scripts/
│   │   ├── download_assets.js        # Downloads local avatar/campus .jpg assets into frontend/public/
│   │   ├── enrich_phase3_data.js     # Non-destructive updater adding official URLs and open/closing windows
│   │   └── enrich_all_phases.js      # Non-destructive updater adding TUM/Harvard, admin demo, CV JSONs, posts, query
│   └── src/
│       ├── db.js                     # Shared Prisma client with Neon timeouts and 3x transient-error retry
│       ├── server.js                 # Express app entrypoint mounting /api/* routes on port 5000
│       ├── middleware/
│       │   └── auth.js               # JWT bearer verification (authenticate) and role guard (requireRole)
│       ├── routes/
│       │   ├── admin.js              # Admin overview, query resolution/refunds, trust audit, moderation
│       │   ├── auth.js               # Signup, login, and /auth/me user + stats payload
│       │   ├── bookings.js           # Async mentor service bookings (create, student view, mentor view)
│       │   ├── chat.js               # RAG advisor endpoint (SQL eligibility filter + optional Gemini/pgvector)
│       │   ├── connections.js        # Student–mentor connection requests, status check, accept/decline
│       │   ├── liveSessions.js       # 1:1 live calls (1st call free rule, approve/decline, complete, notes)
│       │   ├── mentors.js            # Mentor directory, profile CV/posts/stats, session-gated reviews
│       │   ├── messages.js           # Direct messaging between accepted connections
│       │   ├── notifications.js      # Read/list user notifications
│       │   ├── payments.js           # Simulated card checkout creating Payment records
│       │   ├── posts.js              # Community posts feed, creation, likes, and comments
│       │   ├── queries.js            # Raise a Query dispute creation, student history, mentor replies
│       │   ├── scholarships.js       # Search/filter, scoring, saved tracker, reminders, doc checklists
│       │   ├── serviceRequests.js    # Reverse marketplace custom requests and mentor proposals
│       │   ├── stats.js              # Public marketplace overview metrics
│       │   └── students.js           # Public student profile view and authenticated student profile edit
│       └── utils/
│           ├── dbErrors.js           # Detects transient Prisma/Neon connection failures for retry/503
│           └── recommendationEngine.js # Transparent 0–100 scholarship scoring rules
└── frontend/
    ├── .env                          # Local frontend env override (not committed)
    ├── .env.example                  # Template documenting VITE_API_URL for API base URL
    ├── index.html                    # Vite HTML entry loading Fraunces/Manrope/JetBrains Mono + pre-paint theme script
    ├── package.json                  # Frontend npm scripts and dependencies (React 18, Vite, Tailwind, Framer Motion, D3)
    ├── package-lock.json             # Exact locked dependency tree for frontend npm installs
    ├── postcss.config.js             # PostCSS config enabling tailwindcss and autoprefixer
    ├── tailwind.config.js            # Tailwind 3 theme mapping Meridian CSS variables (m-*) and legacy campus/forest tokens
    ├── vite.config.js                # Vite config running dev server on port 3000 and proxying /api -> localhost:5000
    ├── public/
    │   ├── avatars/                  # Local mentor_1..50.jpg and student_1..60.jpg headshot images
    │   └── campuses/                 # 12 local country/campus banner .jpg photos
    └── src/
        ├── App.jsx                   # React Router v6 route table with lazy-loaded pages and role guards
        ├── index.css                 # Dark/light Meridian CSS variables, utility classes, and legacy style bridge
        ├── main.jsx                  # ReactDOM entry wrapped in Framer Motion MotionConfig (reducedMotion="user")
        ├── components/
        │   ├── atlas/                # Lazy 2.5D canvas world map (Atlas, AtlasMap, AtlasCallout, StatsStrip, atlasData)
        │   ├── meridian/             # Meridian UI atoms (Button, DemoTag, Modal, PublicTopBar, Ring, Tabs, Sparkline)
        │   ├── scholarship/          # Student dashboard widgets (ScholarshipRadar SVG + DeadlineTimeline)
        │   ├── shell/                # Authenticated/app frame (AppShell, TopBar, IconRail, CommandPalette, MobileTabBar, ContextSlot)
        │   ├── ui/Primitives.jsx     # Shared Panel, Card, PageHeader, DemoBadge, VerifiedFeedbackBadge, Empty/Loading/Error states
        │   ├── ConnectModal.jsx      # Modal to send an introductory connection note to a mentor
        │   ├── FakeCheckoutModal.jsx # Simulated card payment modal recording demo Payment rows
        │   ├── JoinCallModal.jsx     # Simulated live call room preview modal
        │   ├── MentorCard.jsx        # Summary card for mentors in the directory
        │   ├── RecordingPlayerModal.jsx # Video modal playing sample MP4 recording for completed calls
        │   ├── ScholarshipCard.jsx   # Scholarship summary card with match ring, countdown, save/compare actions
        │   ├── ScholarshipCompareModal.jsx # Side-by-side comparison table for up to 3 scholarships
        │   └── VideoCallRoom.jsx     # Browser webcam/mic call room (getUserMedia) ending with session completion
        ├── context/
        │   ├── AuthContext.jsx       # Stores JWT token, current user, login/signup/logout/refresh/profile update
        │   ├── ThemeContext.jsx      # Persists and toggles dark/light Meridian theme on <html data-theme>
        │   └── ToastContext.jsx      # Accessible bottom/right toast notification provider
        ├── hooks/
        │   └── useMedia.js           # Media query hooks (including usePrefersReducedMotion)
        ├── pages/                    # 25 route page components (see Section 6 table)
        ├── services/
        │   └── api.js                # Axios client pointing at VITE_API_URL/api with Bearer token interceptors
        └── utils/
            ├── apiErrors.js          # Maps Axios auth errors (401/503/network) to user-friendly messages
            ├── avatar.js             # Resolves avatar_url or falls back to DiceBear SVG URL
            └── engagement.js         # Profile completion checks, time-of-day greeting, recent visits (localStorage)
```

---

## 3. TECH STACK

- **Frontend Framework:** **React `^18.3.1`** with **Vite `^5.4.10`** (`@vitejs/plugin-react` `^4.3.3`) — **NOT Next.js**. It is a client-rendered Single Page Application (`type: "module"`).

### Major Frontend Libraries (`frontend/package.json`)
| Package | Version | Purpose |
| :--- | :--- | :--- |
| `react` / `react-dom` | `^18.3.1` | Core UI rendering library |
| `react-router-dom` | `^6.27.0` | Client-side routing (`BrowserRouter`, nested `AppShell` routes) |
| `axios` | `^1.7.7` | HTTP client with JWT request/response interceptors |
| `tailwindcss` / `postcss` / `autoprefixer` | `^3.4.14` / `^8.4.47` / `^10.4.20` | Utility-first styling with CSS variable theme tokens |
| `framer-motion` | `^11.11.17` | UI transitions, page fades, `layoutId` shared elements, magnetic CTAs |
| `d3-geo` | `^3.1.1` | Natural Earth projection and great-circle arc interpolation for world map |
| `topojson-client` | `^3.1.0` | Converts TopoJSON country boundaries into GeoJSON features |
| `world-atlas` | `^2.0.2` | Bundled 110m world country topology dataset (`countries-110m.json`) |
| `cmdk` | `^1.0.4` | Accessible `Ctrl/Cmd+K` / `/` command palette |
| `lucide-react` | `^0.454.0` | Stroke icon library (only UI icon set permitted) |
| `clsx` / `tailwind-merge` | `^2.1.1` / `^2.5.4` | Conditional Tailwind class merging utilities |

### Backend Runtime & Libraries (`backend/package.json`)
| Package | Version | Purpose |
| :--- | :--- | :--- |
| `express` | `^4.21.1` | Node.js CommonJS REST API server |
| `@prisma/client` / `prisma` | `^5.22.0` | ORM client and PostgreSQL schema/push CLI |
| `jsonwebtoken` | `^9.0.2` | Signs and verifies 7-day Bearer JWTs |
| `bcryptjs` | `^2.4.3` | Password hashing and comparison (`Demo1234` demo accounts) |
| `cors` | `^2.8.5` | Cross-origin headers (`FRONTEND_URL` or `*`) |
| `dotenv` | `^16.4.5` | Loads `backend/.env` into `process.env` |
| `nodemon` *(dev)* | `^3.1.7` | Auto-restarts backend during development (`npm run dev`) |

---

## 4. DATABASE

- **Connected Database:** **PostgreSQL** (`provider = "postgresql"` in `backend/prisma/schema.prisma`, configured via `DATABASE_URL` in `backend/.env` pointing to **Neon PostgreSQL** with `-pooler` / TLS support handled in `backend/src/db.js`). *(A stale `backend/prisma/dev.db` SQLite file still exists on disk from before Postgres migration, unused by Prisma.)*
- **Live DB Status:** **unverified in this session** (command rules prohibited touching or querying the database). Previously recorded docs/scripts state Neon holds 42 scholarships, 50 mentors, 60+ students, 1 admin, posts, and sample query.

### Prisma Models (`backend/prisma/schema.prisma` — 21 Models)
| Model | Key Fields | Relations |
| :--- | :--- | :--- |
| `User` | `id`, `name`, `email` (unique), `password_hash`, `role` (`student`\|`mentor`\|`admin`), `avatar_seed`, `avatar_url`, `headline`, `country_of_origin`, `created_at` | `student_profile`, `mentor_profile`, `bookings`, `student_sessions`, `mentor_sessions`, `student_connections`, `mentor_connections`, `payments`, `saved_scholarships`, `notifications`, `service_requests`, `request_applications`, `posts`, `post_likes`, `post_comments`, `reported_queries`, `mentor_queries`, `doc_progress`, `sent_messages`, `received_messages` |
| `Connection` | `id`, `student_id`, `mentor_id`, `status` (`pending`\|`accepted`\|`declined`), `message`, `created_at`, `responded_at`; `@@unique([student_id, mentor_id])` | `student` (`User`), `mentor` (`User`) |
| `StudentProfile` | `id`, `user_id` (unique), `university`, `field_of_study`, `degree_level`, `gpa`, `graduation_year`, `budget_range`, `preferred_countries` (JSON), `bio`, `ielts_toefl_score`, `interests` (JSON), `cover_image_url`, `education_json`, `experience_json`, `skills_json`, `languages_json`, `achievements_json`, `documents_json`, `goals` | `user` (`User`) |
| `MentorProfile` | `id`, `user_id` (unique), `current_university`, `field_of_study`, `degree_level`, `country`, `scholarship_they_hold`, `years_experience_mentoring`, `bio`, `rating`, `total_reviews`, `response_time_hours`, `cover_image_url`, `education_json`, `experience_json`, `skills_json`, `languages_json`, `achievements_json` | `user` (`User`), `services` (`MentorService[]`), `reviews` (`Review[]`) |
| `Scholarship` | `id`, `title`, `provider`, `country`, `field_of_study`, `degree_level`, `min_gpa_required`, `funding_type`, `amount_description`, `deadline`, `opens_at`, `intake`, `last_checked`, `description`, `official_url`, `image_url`, `banner_credit`, `tags` (JSON), `required_documents` (JSON) | `saved_by` (`SavedScholarship[]`), `document_progress` (`StudentScholarshipDocProgress[]`) |
| `MentorService` | `id`, `mentor_id`, `title`, `category`, `price`, `delivery_time_days`, `description` | `mentor` (`MentorProfile`), `bookings` (`Booking[]`) |
| `Booking` | `id`, `student_id`, `service_id`, `status`, `payment_status`, `amount_paid`, `notes`, `created_at` | `student` (`User`), `service` (`MentorService`) |
| `LiveSession` | `id`, `mentor_id`, `student_id`, `title`, `scheduled_datetime`, `duration_minutes`, `status`, `is_free_first_session`, `price`, `payment_status`, `meeting_note` | `mentor` (`User`), `student` (`User`), `recording` (`SessionRecording?`), `review` (`Review?`) |
| `SessionRecording` | `id`, `live_session_id` (unique), `video_url`, `duration_minutes`, `thumbnail_url` | `live_session` (`LiveSession`) |
| `Payment` | `id`, `user_id`, `related_type`, `related_id`, `amount`, `card_last4`, `status`, `created_at` | `user` (`User`) |
| `SavedScholarship` | `id`, `student_id`, `scholarship_id`, `tracker_status`, `tracker_notes`, `created_at`, `updated_at`; `@@unique([student_id, scholarship_id])` | `student` (`User`), `scholarship` (`Scholarship`) |
| `StudentScholarshipDocProgress` | `id`, `student_id`, `scholarship_id`, `checked_indices` (JSON array), `updated_at`; `@@unique([student_id, scholarship_id])` | `student` (`User`), `scholarship` (`Scholarship`) |
| `Review` | `id`, `mentor_id`, `student_id`, `session_id` (unique), `student_name`, `student_avatar_url`, `rating`, `comment`, `likes_count`, `is_demo`, `created_at` | `mentor` (`MentorProfile`), `live_session` (`LiveSession?`) |
| `Notification` | `id`, `user_id`, `type`, `message`, `is_read`, `created_at` | `user` (`User`) |
| `ServiceRequest` | `id`, `student_id`, `title`, `category`, `description`, `budget_min`, `budget_max`, `deadline`, `status` | `student` (`User`), `applications` (`RequestApplication[]`) |
| `RequestApplication` | `id`, `request_id`, `mentor_id`, `proposed_price`, `message`, `status`, `created_at` | `request` (`ServiceRequest`), `mentor` (`User`) |
| `Post` | `id`, `user_id`, `content`, `tag`, `image_url`, `is_demo`, `likes_count`, `created_at` | `user` (`User`), `likes` (`PostLike[]`), `comments` (`PostComment[]`) |
| `PostLike` | `id`, `post_id`, `user_id`, `created_at`; `@@unique([post_id, user_id])` | `post` (`Post`), `user` (`User`) |
| `PostComment` | `id`, `post_id`, `user_id`, `content`, `is_demo`, `created_at` | `post` (`Post`), `user` (`User`) |
| `Query` | `id`, `reporter_id`, `target_mentor_id`, `booking_id`, `live_session_id`, `category`, `reason`, `description`, `evidence_url`, `status`, `mentor_response`, `admin_notes`, `refund_issued`, `refund_amount`, `created_at`, `updated_at`, `resolved_at` | `reporter` (`User`), `target_mentor` (`User?`) |
| `DirectMessage` | `id`, `sender_id`, `receiver_id`, `content`, `is_read`, `created_at` | `sender` (`User`), `receiver` (`User`) |

*(Count correction: `schema.prisma` contains **21 models** above. Note also that `backend/src/routes/chat.js` creates an unmanaged `rag_embeddings` SQL table using `CREATE TABLE IF NOT EXISTS` when `GEMINI_API_KEY` and `pgvector` are active.)*

### Migrations & Seed Scripts
- **Prisma Migrations:** There is **no** `backend/prisma/migrations/` folder; schema updates use `npx prisma db push` (additive updates).
- **`backend/prisma/seed.js`:** **Destructive** seeder (`deleteMany` across 15 core tables, then creates fixed student/mentor accounts, 50 mentors, 60 students, 40 scholarships, services, bookings, sessions, reviews, connections, and notifications). **Must not be run on populated Neon DB.**
- **`backend/scripts/enrich_phase3_data.js`:** Non-destructively adds `official_url` and `opens_at`/`deadline` windows across the initial 40 scholarships.
- **`backend/scripts/enrich_all_phases.js`:** Non-destructively sets `intake`, `last_checked`, `banner_credit` on existing scholarships; adds **TU Munich Scholarship & Tuition Waiver** and **Harvard Kenneth C. Griffin GSAS PhD Fellowships**; upserts Demo Admin (`admin@demo.com`); populates LinkedIn CV JSON fields (`education_json`, `experience_json`, etc.) on existing profiles; diversifies some students' `country_of_origin`; seeds 4 demo `Post`s and 1 sample `Query`.
- **`backend/scripts/download_assets.js`:** Downloads local jpg avatars and campus photos into `frontend/public/`.
- **Legacy seed-editing scripts (`backend/append_seed*.js`, `fix_seed*.js`, `update_seed.js`):** Old one-off scripts originally used to patch `prisma/seed.js`; no longer needed.

---

## 5. BACKEND

### Authentication, Middleware & Error Handling
- **`backend/src/middleware/auth.js`:**
  - `authenticate`: Reads `Authorization: Bearer <token>`, verifies JWT (`process.env.JWT_SECRET` or hardcoded fallback `'scholarsphere_super_secret_jwt_key_2026'`), loads the `User` row with `student_profile` and `mentor_profile` into `req.user`, or returns `401`.
  - `requireRole(role)`: Checks `req.user && req.user.role === role` (`student`, `mentor`, or `admin`), or returns `403`.
- **`backend/src/db.js` & `utils/dbErrors.js`:** Appends `connect_timeout=20`, `pool_timeout=20`, and `pgbouncer=true` (when host contains `-pooler`) if missing from `DATABASE_URL`, and wraps every Prisma operation in up to 3 automatic retries for `P1001`/`P1002`/`P2024` / initialization errors. `POST /api/auth/login` returns `503 DB_UNAVAILABLE` on DB connectivity errors.
- **`backend/src/server.js`:** Mounts 16 route groups + `/api/health`, uses `express.json({ limit: '5mb' })` (to support evidence uploads in Queries), and sets CORS origin from `process.env.FRONTEND_URL || '*'`.

### AI, Recommendation Engine & RAG/Chatbot Code
1. **Rule-Based Recommendation Engine (`backend/src/utils/recommendationEngine.js`):** Pure deterministic `0–100` scoring (no external LLM):
   - Field of study (`+30`), Preferred country (`+25`), GPA ≥ `min_gpa_required` (`+20`), Degree level (`+15`), Full funding (`+10`). Returns `match_score`, `match_reason`, and criterion-by-criterion `reasons_breakdown`.
2. **RAG Advisor (`backend/src/routes/chat.js`, `POST /api/chat`):**
   - Step 1: Collects criteria (`origin_country`, `destination_country`, normalized `gpa` + `gpa_scale`, `university`, `degree_level`, `field_of_study`, `intake`), defaulting from the logged-in student's profile if a Bearer token is supplied, and reports any `missing_fields`.
   - Step 2: Filters eligible scholarships in PostgreSQL (`country`, `degree_level`, `min_gpa_required <= gpa + 0.05`, `intake`), scores them with `scoreScholarshipForStudent` plus token keyword boosts, and retrieves top 4 scholarships + top 3 mentors.
   - Step 3: If `GEMINI_API_KEY` is present, attempts `CREATE EXTENSION IF NOT EXISTS vector`, creates `rag_embeddings (embedding vector(768))`, lazily embeds candidate scholarships via `text-embedding-004`, and calls Gemini `gemini-2.0-flash` with strict grounding rules (never invent scholarships/URLs or guarantee admission). **Important limitation found in code:** `chat.js` writes vectors into `rag_embeddings` but does **not** yet query `rag_embeddings` with cosine similarity (`<=>`) or embed mentors — actual candidate retrieval is SQL + keyword scoring. When `GEMINI_API_KEY` is absent (current state), it cleanly returns `mode: "sql_grounded_fallback"`.

### Environment Variable Names (Values Never Printed)
- `backend/.env` currently defines: `PORT`, `DATABASE_URL`, `JWT_SECRET`
- `backend/.env.example` documents: `PORT`, `DATABASE_URL`, `JWT_SECRET`, `FRONTEND_URL`, `GEMINI_API_KEY` *(not currently set in `backend/.env`)*
- `frontend/.env` currently defines: `VITE_API_URL`
- `frontend/.env.example` documents: `VITE_API_URL`

### Complete API Route Table (`backend/src/server.js`)
| Method | Full Path | Access | What It Does |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | API health status JSON |
| `POST` | `/api/auth/signup` | Public | Creates `student` or `mentor` user + profile + welcome notification + JWT |
| `POST` | `/api/auth/login` | Public | Verifies bcrypt password, returns JWT + full user/stats (`503` on DB timeout) |
| `GET` | `/api/auth/me` | Authenticated | Returns current user profile, parsed CV JSON arrays, completion %, stats |
| `GET` | `/api/stats/overview` | Public | Counts students, mentors, scholarships, countries (plus padded sessions/94% fields) |
| `GET` | `/api/scholarships` | Public (opt. Student saved) | Lists scholarships filtered by country, field, degree, funding, intake, month, search |
| `POST` | `/api/scholarships/recommendations` | Student | Scores & ranks all scholarships `0–100` against student profile |
| `GET` | `/api/scholarships/saved` | Student | Lists bookmarked scholarships with `tracker_status` and `tracker_notes` |
| `GET` | `/api/scholarships/reminders` | Student | Returns tracked scholarships + urgent ones due within 30 days |
| `PATCH` | `/api/scholarships/:id/tracker` | Student | Upserts `tracker_status` (`Saved`..`Result`) and `tracker_notes` |
| `PUT` | `/api/scholarships/:id/checklist` | Student | Saves checked document indices (`checked_indices`) per scholarship |
| `GET` | `/api/scholarships/:id` | Public (opt. Student) | Returns full scholarship details + personal score breakdown & saved checklist |
| `POST` | `/api/scholarships/:id/save` | Student | Bookmarks a scholarship into `SavedScholarship` |
| `DELETE` | `/api/scholarships/:id/save` | Student | Unbookmarks a scholarship |
| `GET` | `/api/mentors` | Public (opt. Student) | Lists mentors filtered by category/country/field/search with `feedback_verified` & free-call flag |
| `GET` | `/api/mentors/:id` | Public (opt. Student) | Returns mentor CV, services, reviews, posts, stats, `eligible_sessions`, trust stats |
| `POST` | `/api/mentors/:id/reviews` | Student | Submits 1 review per completed `LiveSession` (`403` if none); updates mentor rating & notifies |
| `GET` | `/api/mentors/:id/live-sessions/eligibility` | Student | Checks whether student qualifies for `$0.00` first live call with mentor |
| `GET` | `/api/students/:id` | Public | Returns LinkedIn-style public student profile, completion %, posts, stats |
| `PUT` | `/api/students/profile` | Student | Updates academic, CV JSON, skills, languages, achievements, goals, and bio fields |
| `POST` | `/api/connections/request` | Student | Sends pending connection request to mentor with optional note + notification |
| `GET` | `/api/connections/mine` | Student | Lists student's mentor connections |
| `GET` | `/api/connections/mentor-view` | Mentor | Lists incoming/accepted student connection requests |
| `POST` | `/api/connections/:id/respond` | Mentor | Accepts or declines a connection request + notifies student |
| `GET` | `/api/connections/status/:mentorId` | Student | Returns connection status & whether live calls are unlocked |
| `POST` | `/api/bookings` | Student | Books a mentor service (requires valid demo `payment_id` if price > 0) |
| `GET` | `/api/bookings/mine` | Student | Lists student's async service bookings |
| `GET` | `/api/bookings/mentor-view` | Mentor | Lists bookings received by the logged-in mentor |
| `POST` | `/api/live-sessions` | Student | Requests live call (requires `accepted` connection; enforces 1st call free, else payment) |
| `POST` | `/api/live-sessions/:id/approve` | Mentor | Approves requested live session (`confirmed`) + notifies student |
| `POST` | `/api/live-sessions/:id/decline` | Mentor | Declines requested live session (`declined`) + notifies student |
| `POST` | `/api/live-sessions/:id/complete` | Authenticated (participant) | Marks session `completed` and creates sample `SessionRecording` |
| `GET` | `/api/live-sessions/mine` | Student | Lists student's live sessions & recordings |
| `GET` | `/api/live-sessions/mentor-view` | Mentor | Lists mentor's live sessions & recordings |
| `POST` | `/api/live-sessions/:id/notes` | Mentor | Saves session debrief notes, marks completed, ensures recording, notifies |
| `POST` | `/api/payments/fake-checkout` | Authenticated | Simulates card checkout after 600ms delay and creates `Payment` record |
| `GET` | `/api/notifications/mine` | Authenticated | Fetches latest 30 notifications and unread count |
| `POST` | `/api/notifications/:id/read` | Authenticated | Marks one notification read |
| `POST` | `/api/notifications/read-all` | Authenticated | Marks all user notifications read |
| `POST` | `/api/service-requests` | Student | Posts a custom reverse-marketplace service request |
| `GET` | `/api/service-requests` | Authenticated | Browses open student service requests (filterable by category/sort) |
| `GET` | `/api/service-requests/mine` | Student | Lists student's posted requests and mentor proposals |
| `POST` | `/api/service-requests/:id/apply` | Mentor | Submits a priced proposal to a student request + notifies student |
| `GET` | `/api/service-requests/my-applications` | Mentor | Lists mentor's submitted proposals |
| `POST` | `/api/service-requests/:id/applications/:appId/accept` | Student | Accepts one proposal, rejects others, creates service/booking in transaction |
| `POST` | `/api/service-requests/:id/complete` | Student | Marks service request `completed` |
| `GET` | `/api/posts` | Public (opt. Auth) | Lists up to 40 community posts with likes/comments (`tag` / `user_id` filters) |
| `POST` | `/api/posts` | Authenticated | Publishes a community post (`>= 10` chars) |
| `POST` | `/api/posts/:id/like` | Authenticated | Toggles `PostLike` and atomically increments/decrements `Post.likes_count` |
| `POST` | `/api/posts/:id/comments` | Authenticated | Adds a comment to a post |
| `POST` | `/api/queries` | Authenticated | Submits a Raise a Query dispute (`reason`, `description`, optional `evidence_url`/mentor) |
| `GET` | `/api/queries/mine` | Authenticated | Lists queries raised by current user |
| `GET` | `/api/queries/mentor-view` | Mentor | Lists queries targeting the logged-in mentor |
| `POST` | `/api/queries/:id/mentor-respond` | Mentor | Submits mentor response on a query + notifies reporter |
| `GET` | `/api/admin/overview` | Admin | Platform KPIs (students, mentors, scholarships, open queries, upheld disputes, real reviews) |
| `GET` | `/api/admin/queries` | Admin | Lists all raised queries with reporter & target mentor |
| `POST` | `/api/admin/queries/:id/resolve` | Admin | Transitions query status (`under_review`/`upheld`/`dismissed`/`resolved`) + simulated refund |
| `GET` | `/api/admin/mentors` | Admin | Audits mentor review counts, upheld complaints, and `feedback_verified` status |
| `GET` | `/api/admin/moderation` | Admin | Lists recent 25 posts and 25 reviews for moderation |
| `DELETE` | `/api/admin/posts/:id` | Admin | Deletes a post |
| `DELETE` | `/api/admin/reviews/:id` | Admin | Deletes a review and recalculates mentor rating & review count |
| `GET` | `/api/messages/threads` | Authenticated | Lists accepted student–mentor partners with latest message & unread count |
| `GET` | `/api/messages/:partnerId` | Authenticated | Fetches conversation (requires `accepted` connection); marks incoming messages read |
| `POST` | `/api/messages/:partnerId` | Authenticated | Sends direct message (requires `accepted` connection) + notification |
| `POST` | `/api/chat` | Public (opt. Student) | Eligibility-filtered grounded advisor returning matching scholarships & mentors |

---

## 6. FRONTEND

### How the Frontend Talks to the Backend & How Login Works
- **API Client (`frontend/src/services/api.js`):** Uses Axios with `baseURL` from `import.meta.env.VITE_API_URL` (default `http://localhost:5000`, appending `/api`). Wait — note `vite.config.js` also defines a `/api -> http://localhost:5000` dev proxy, though `api.js` calls `http://localhost:5000/api` directly unless `VITE_API_URL` is configured to use relative `/api`.
- **Auth & Login Flow (`frontend/src/context/AuthContext.jsx`, `pages/LoginPage.jsx`):**
  1. On load, `AuthContext` reads `localStorage.getItem('scholarsphere_token')` and calls `GET /api/auth/me` to restore `user`.
  2. `api.js` attaches `Authorization: Bearer <token>` on every request; on non-login `401` responses it clears the stored token.
  3. On `/login`, clicking any of the 6 **Demo Accounts** or submitting email/password posts to `/api/auth/login`, saves `token` in `localStorage`, updates React state, and redirects by role (`admin` -> `/admin`, `mentor` -> `/mentor-dashboard`, `student` -> `/dashboard`). `PublicOnlyRoute` redirects already-authenticated users away from `/login` and `/signup`.

### Frontend Pages Table (`frontend/src/App.jsx` — 25 Pages)
| Route | File (`frontend/src/pages/...`) | Who Can See It | What It Shows / Does | Design Status |
| :--- | :--- | :--- | :--- | :--- |
| `/` | `LandingPage.jsx` | Public | Dark canvas hero world atlas, live country stats strip, platform intro | Meridian Step 1 |
| `/login` | `LoginPage.jsx` | Public only | World atlas backdrop, 6 1-click demo accounts (incl. Admin), email/password form | Meridian Step 1 |
| `/signup` | `SignupPage.jsx` | Public only | Student or Mentor registration form | Legacy (bridged by `.meridian`) |
| `/dashboard`, `/recommendations` | `RecommendationsFeed.jsx` | Student | `ScholarshipRadar` SVG, 12-mo timeline, completion ring, tracker card, ranked matches + compare | Meridian Step 3 |
| `/scholarships` | `BrowseScholarshipsPage.jsx` | Public (shell) | Search, multi-filters (country/field/degree/funding/intake/month), window tabs, featured banners, compare tray | Meridian Step 3 |
| `/scholarships/:id` | `ScholarshipDetailPage.jsx` | Public (shell) | Full scholarship dossier, official apply link, match breakdown ring, GPA check, persisted doc checklist | Meridian Step 3 |
| `/saved` | `SavedScholarshipsPage.jsx` | Student | Application tracker (`Saved`→`Result`), notes, 30-day reminders, deadline calendar, compare | Meridian Step 3 |
| `/mentors` | `MentorMarketplacePage.jsx` | Public (shell) | Searchable mentor directory with category/country/field/verified filters & context stats | Meridian Step 4 *(uncommitted)* |
| `/mentors/:id` | `MentorProfilePage.jsx` | Public (shell) | LinkedIn-style mentor profile, stats, CV tabs, posts, connect/call/service booking, session-gated reviews | Meridian Step 4 *(uncommitted)* |
| `/profile` | `StudentProfilePage.jsx` | Student | Completion ring, LinkedIn CV overview, edit form (GPA, field, countries, skills, goals, languages) | Meridian Step 4 *(uncommitted)* |
| `/students/:id` | `PublicStudentProfilePage.jsx` | Public (shell) | Read-only LinkedIn-style student profile, education, experience, achievements, stats | Meridian Step 4 *(uncommitted)* |
| `/connections` | `ConnectionsPage.jsx` | Student | Accepted & pending mentor connections with "Message" / "Book Session" links | Legacy (bridged) |
| `/live-sessions` | `LiveSessionsPage.jsx` | Authenticated | Upcoming/past live calls, `JoinCallModal`, live `VideoCallRoom`, `RecordingPlayerModal` | Legacy (bridged) |
| `/bookings` | `MyBookingsPage.jsx` | Authenticated | Student async service bookings list with "Raise a Query" link per booking | Legacy (bridged) |
| `/post-request` | `PostRequestPage.jsx` | Student | Reverse marketplace form to post a custom mentorship request | Legacy (bridged) |
| `/my-requests` | `MyRequestsPage.jsx` | Student | Student's posted requests, mentor proposals list, "Accept Proposal" action | Legacy (bridged) |
| `/browse-requests` | `BrowseRequestsPage.jsx` | Mentor | Open student service requests filterable by category/budget + proposal submission | Legacy (bridged) |
| `/my-applications` | `MyApplicationsPage.jsx` | Mentor | Mentor's submitted proposals and acceptance status | Legacy (bridged) |
| `/mentor-dashboard` | `MentorDashboardPage.jsx` | Mentor | Mentor portal: manage live calls, connections, bookings, queries & disputes, services | Legacy (bridged) |
| `/community` | `CommunityPage.jsx` | Public (shell) | Community feed with tag filters, post composer, likes, comments, Demo labels | Legacy (bridged) |
| `/assistant` | `AssistantPage.jsx` | Public (shell) | Grounded Scholarship & Mentor AI Advisor with criteria inputs & result cards | Legacy (bridged) |
| `/messages` | `MessagesPage.jsx` | Authenticated | Private 1:1 threads & messaging between accepted student–mentor connections | Legacy (bridged) |
| `/notifications` | `NotificationsPage.jsx` | Authenticated | Notification inbox with mark-one / mark-all read | Legacy (bridged) |
| `/queries` | `QueriesPage.jsx` | Authenticated | Raise a Query form (category, mentor, link/file evidence) & dispute timeline | Legacy (bridged) |
| `/admin` | `AdminDashboardPage.jsx` | Admin | Moderation KPIs, resolve queries/simulated refunds, mentor trust table, delete posts/reviews | Legacy (bridged) |

### Shared Components, Contexts & Services
- **Shell (`components/shell/`):** `AppShell` (top bar + 64px `IconRail` + 320px right `ContextSlot` portal + `CompactStats` bar + `MobileTabBar` + calm canvas `Atlas` backdrop), `CommandPalette` (`Ctrl+K` / `/`), `Popover`, `DefaultContext`, `ShellContext`, `navItems.js`.
- **Atlas (`components/atlas/`):** `Atlas` (lazy wrapper), `AtlasMap` (2.5D canvas `d3-geo` map, markers, Pakistan-origin arcs + comets, scan sweep, callout hover cards), `AtlasCallout`, `StatsStrip`, `atlasData.js` (`useAtlasData`).
- **Meridian UI (`components/meridian/`):** `Button`, `Magnetic`, `DemoTag`, `AnimatedNumber`, `Sparkline`, `SuccessCheck`, `Reveal`, `Avatar`, `Chip`, `Countdown`, `Wordmark`, `Modal`, `PublicTopBar`, `Ring`, `Tabs`.
- **Scholarship & Core Widgets:** `ScholarshipRadar`, `DeadlineTimeline`, `ScholarshipCard`, `MentorCard`, `ScholarshipCompareModal`, `Primitives.jsx` (`Panel`, `Card`, `PageHeader`, `DemoBadge`, `VerifiedFeedbackBadge`, `Skeleton`, `LoadingState`, `ErrorState`, `EmptyState`, `StatTile`).
- **Modals & Calls:** `ConnectModal`, `FakeCheckoutModal`, `JoinCallModal`, `RecordingPlayerModal`, `VideoCallRoom`.
- **Context & Services:** `AuthContext`, `ThemeContext`, `ToastContext`, `hooks/useMedia.js`, `services/api.js`, `utils/apiErrors.js`, `utils/avatar.js`, `utils/engagement.js`.

---

## 7. FEATURES (Checked Against `PLAN.md`)

| Feature | Status | Notes (Verified from Codebase) |
| :--- | :--- | :--- |
| **New UI design (Meridian replacing Warm Campus Commons)** | **Partly done** | Steps 1–3 (`Landing`, `Login`, `AppShell`, `Dashboard`, `Scholarships`) committed; Step 4 (`Mentors` & `Profiles`) modified uncommitted; Step 5 (~15 remaining pages & 3 call modals) still use legacy Warm Campus Commons classes bridged by `.meridian` CSS in `index.css`. |
| **World map animation (`AtlasMap`)** | **Done but untested** | Implemented cleanly with `d3-geo` + `world-atlas` canvas (`hero`/`calm`/`static` modes, Pakistan→mentor host arcs, comets, hover callouts, stats strip). Not build/browser-verified in this session. |
| **Scholarships with official links, windows & filters** | **Done but untested** | DB enrichment scripts added `official_url`, `opens_at`, `intake`, `last_checked`, `banner_credit`, TU Munich & Harvard GSAS; UI has Open/Closing Soon/Upcoming tabs, intake/month filters, featured university banners, compare modal, tracker, reminders, and persisted doc checklists. Current Meridian build/runtime untested in this session. |
| **Mentor & student profiles (LinkedIn-style + Demo badges)** | **Done but untested** | Schema + backend routes + UI render education, experience, skills, languages, achievements, goals, completion ring, posts, stats, and Demo labels. Currently has **8 uncommitted Step 4 files** on disk. |
| **Community posts (`Post`, likes, comments)** | **Done but untested** | Backend `/api/posts` and `CommunityPage.jsx` exist and are routed (`/community`), but `CommunityPage` is not yet rebuilt in native Meridian tokens and has not been live-tested in this session. |
| **Completed-session reviews & `Feedback Verified`** | **Done and working** *(backend verified earlier; new Meridian UI untested)* | Phase 4 logic (`>= 5` non-demo reviews, `>= 4.3` avg, `0` upheld complaints, 1 review per completed `LiveSession`, reviewer photo/link) was tested before Meridian; Meridian `MentorProfilePage.jsx` review UI is uncommitted/untested. |
| **Raise a Query (`Query` model + workflow)** | **Done but untested** | Backend `/api/queries` and `QueriesPage.jsx` + booking link + mentor reply tab built in `f43868a`; not yet end-to-end tested or rebuilt into native Meridian UI. |
| **Admin dashboard (`/admin`)** | **Done but untested** | `AdminDashboardPage.jsx`, `/api/admin/*`, `admin@demo.com` upserted in `enrich_all_phases.js`, 1-click Demo Admin button in `LoginPage.jsx`. Not yet rebuilt into native Meridian UI or live-tested in this session. |
| **RAG chatbot (`POST /api/chat` & `/assistant`)** | **Partly done** | Grounded SQL filtering + `AssistantPage.jsx` exist and fall back cleanly without `GEMINI_API_KEY`. However: (1) `GEMINI_API_KEY` is missing in `backend/.env`, and (2) `chat.js` writes `rag_embeddings` when key is set but does **not** run `<=>` cosine-similarity retrieval (pure SQL + keyword scoring). |
| **Direct messaging (`/messages`)** | **Done but untested** | `/api/messages` (requires `accepted` connection) and `MessagesPage.jsx` exist; still using legacy Warm Campus Commons UI bridged by `.meridian` and untested here. |
| **Live 1:1 calls & recordings** | **Partly done** | 1st-call-free business rule and `LiveSessionsPage` / `VideoCallRoom` / `RecordingPlayerModal` work as simulated/demo flows (real multi-user WebRTC signaling is not implemented; `JoinCallModal` explicitly states signaling preview is simulated). Meridian Step 5 restyle not started. |
| **Demo payments (`FakeCheckoutModal`)** | **Done but untested** | Backend `/api/payments/fake-checkout` records demo `Payment` rows; modal rebuilt in Meridian (uncommitted). |
| **Notifications** | **Done but untested** | `TopBar` polls `/api/notifications/mine` every 20s; `NotificationsPage.jsx` still in legacy bridged UI. |
| **Reverse Service Marketplace** | **Done but untested** | `/post-request`, `/my-requests`, `/browse-requests`, `/my-applications` routes and backend exist; still in legacy bridged UI. |
| **Production build & live Neon DB verification** | **unverified** | Could not run `vite build` or DB/server checks under read-only audit rules. |

---

## 8. WHAT CHANGED RECENTLY (Since Phase 0)

- **Phase 0 (`7c71ad4`):** Stabilized broken `/requests/new` link, `LeftProfileCard` field names, `VideoCallRoom` `onLeaveCall` prop, `RecordingPlayerModal` prop, `Layout` sticky offset, and backend API `avatar_url`/`service_categories` gaps; created `PROGRESS.md` and updated `PLAN.md`.
- **Phase 1 (`540417f`):** Created *Warm Campus Commons* `DESIGN.md`, `Primitives.jsx`, `ToastContext.jsx` (removing `window.alert`), and redesigned core shell, cards, and modals.
- **Phase 2 (`2d952ea`):** Rewrote all 19 original frontend pages into Warm Campus Commons with standardized loading/error/empty states.
- **Phases 3 & 4 (`1fc3ef4`):** Added `official_url`/`opens_at` + `enrich_phase3_data.js` (`deadline_status`: open/closing_soon/upcoming/closed); surfaced `Demo` badges and match breakdowns; gated mentor reviews on completed live sessions (`Review.student_id`, `is_demo`) and introduced `Feedback Verified` calculation.
- **Phase 5 & 6 Expansion (`f43868a`):** Added additive Prisma models/fields (`Post`, `PostLike`, `PostComment`, `Query`, `DirectMessage`, `StudentScholarshipDocProgress`, tracker columns, `intake`/`last_checked`/`banner_credit`, `session_id` on `Review`, `admin` role), `enrich_all_phases.js`, 5 new backend routers (`posts`, `queries`, `admin`, `messages`, `chat`), expanded `scholarships`/`mentors`/`students`/`auth`, and added 6 new frontend pages + `ScholarshipCompareModal`.
- **Meridian UI Redesign Steps 1–4 (`cbe471a`, `bd8465d`, `f5a8f69`, plus uncommitted working tree) & Neon Stability Fix (`3ecca65`):** Pivoted `DESIGN.md` from Warm Campus Commons to dark-mode **Meridian** (`#0D1114` canvas, `Fraunces` + `Manrope` + `JetBrains Mono`, `Framer Motion`), built canvas `d3-geo` world map (`Atlas`), replaced `Navbar`/`Layout`/sidebars with `AppShell` + `IconRail` + `CommandPalette` + `ThemeContext`, rebuilt Dashboard (`ScholarshipRadar` + timeline) & Scholarship pages, fixed Neon pooled connection timeouts (`db.js`), and started Step 4 (Mentor & Student profiles — currently uncommitted).

---

## 9. HOW TO RUN

*(Not executed in this turn; commands verified against `package.json`, `vite.config.js`, and `.env` files.)*

### 1. Backend Setup & Run (`http://localhost:5000`)
```bash
cd backend
npm install
npx prisma generate
npx prisma db push        # Sync schema to Neon (additive; DO NOT run prisma migrate reset)
npm run dev               # Runs nodemon src/server.js on port 5000 (or npm start)
```
> **Warning:** Do **not** run `npm run seed` against an already-populated Neon database, because `backend/prisma/seed.js` calls `deleteMany({})` across core tables. Use `node scripts/enrich_all_phases.js` only if non-destructive demo/admin/post enrichment has not yet been applied.

### 2. Frontend Setup & Run (`http://localhost:3000`)
```bash
cd frontend
npm install
npm run dev               # Vite dev server on http://localhost:3000 (proxies /api -> localhost:5000)
```
Production build verification command:
```bash
npm --prefix frontend run build
```

### Demo Login Accounts (All Passwords: `Demo1234`, plus 1-Click Buttons on `/login`)
| Role | Name | Email | Password | Notes |
| :--- | :--- | :--- | :--- | :--- |
| **Student** | Ahmed Khan | `student.ahmed@demo.com` | `Demo1234` | CS @ FAST-NUCES, GPA 3.60, Germany/Canada (completed call with Sara Chen) |
| **Student** | Dr. Fatima Zahra | `student.fatima@demo.com` | `Demo1234` | Medicine @ KEMU, GPA 3.90, UK Chevening track |
| **Student** | Ali Raza | `student.ali@demo.com` | `Demo1234` | Business @ IBA, GPA 3.10, **0 prior sessions** (for 1st-call-free & review-gate testing) |
| **Mentor** | Sara Chen | `mentor.sara@demo.com` | `Demo1234` | DAAD Scholar @ TU Berlin |
| **Mentor** | Hassan Tariq | `mentor.hassan@demo.com` | `Demo1234` | Chevening Scholar @ LSE |
| **Admin** | Dr. Nadia Mansoor | `admin@demo.com` | `Demo1234` | Moderation console, Raise a Query resolution, mentor trust audit |

---

## 10. PROBLEMS AND NEXT STEPS

### Known Bugs, Risks & Messy/Leftover Items
1. **Uncommitted In-Progress UI Changes (Meridian Step 4):** 8 modified files (`ConnectModal`, `FakeCheckoutModal`, `MentorCard`, `MentorMarketplacePage`, `MentorProfilePage`, `PublicStudentProfilePage`, `StudentProfilePage`, `engagement.js`) sit uncommitted and unbuilt in the working tree.
2. **Half-Migrated UI (`DESIGN.md` Step 5 Pending):** ~15 pages and 3 call modals still use Warm Campus Commons CSS classes kept alive by the `.meridian` CSS bridge in `frontend/src/index.css`, creating two visual idioms until Step 5 finishes.
3. **RAG `pgvector` Retrieval Incomplete & `GEMINI_API_KEY` Unset:**
   - `GEMINI_API_KEY` is missing in `backend/.env` (only `PORT`, `DATABASE_URL`, `JWT_SECRET` exist), so `/api/chat` always runs in `sql_grounded_fallback` mode.
   - `backend/src/routes/chat.js` writes to `rag_embeddings` when a key exists, **but does not actually query `rag_embeddings` with `<=>` cosine similarity or embed mentors**; retrieval is pure SQL + keyword tokens.
4. **Hardcoded / Legacy Backend Quirks:**
   - `backend/src/routes/scholarships.js` line 75 filters `field_of_study` without `mode: 'insensitive'`.
   - `backend/src/routes/stats.js` still outputs padded `total_sessions_count (+140)` and hardcoded `success_rate_percent: 94` (hidden by Meridian UI, still exposed by API).
   - `backend/src/middleware/auth.js` includes a hardcoded fallback `JWT_SECRET` string if `process.env.JWT_SECRET` is missing.
5. **Cluttered Root Scripts & Stale Docs/Files:**
   - `backend/prisma/dev.db` (leftover SQLite DB) and 7 legacy seed-patching scripts (`append_seed*.js`, `fix_seed*.js`, `update_seed.js`) clutter `backend/`.
   - No `npm test` or `eslint` script exists in either `package.json`; only ad-hoc scripts (`test_audit.js`, `test_flows.js`, `test_phase2_flows.js`) that require a running server and test pre-Phase-5 flows.
   - `PROGRESS.md` and `README.md` lag behind `git log` (still describe *Warm Campus Commons* / 5 demo accounts instead of Meridian + Phase 5/6 + `admin@demo.com`).

### Top 5 Next Steps (In Order)
1. **Verify and commit Meridian Step 4:** Run `npm --prefix frontend run build`, visually inspect the 8 uncommitted mentor/student profile & modal files in desktop/mobile light and dark themes, and commit Step 4 cleanly on `feature/ui-redesign`.
2. **Complete Meridian Step 5 & remove CSS bridge:** Migrate the remaining ~15 pages and call modals (`CommunityPage`, `AssistantPage`, `MessagesPage`, `LiveSessionsPage`, `QueriesPage`, `MentorDashboardPage`, `AdminDashboardPage`, `SignupPage`, reverse-marketplace pages, `NotificationsPage`, `ConnectionsPage`, `MyBookingsPage`) to Meridian `m-*` tokens, then strip the `.meridian` legacy bridge from `frontend/src/index.css`.
3. **Wire true `pgvector` similarity search + configure `GEMINI_API_KEY`:** If using live Gemini, add `GEMINI_API_KEY` to `backend/.env` and update `backend/src/routes/chat.js` to index scholarships/mentors and rank results with `<=>` cosine similarity after PostgreSQL eligibility filtering.
4. **Run full end-to-end QA across all roles:** Start backend (`5000`) and frontend (`3000`), verify all 6 demo logins (including Admin), scholarship windows/filters/compare/tracker/checklist, completed-session review gating, `Feedback Verified` badge (and upheld-complaint downgrade), Raise a Query + simulated refund, community posts, direct messages, and `/assistant`.
5. **Clean up leftover files & sync documentation:** Archive or remove `backend/prisma/dev.db` and `append_seed*.js`/`fix_seed*.js`/`update_seed.js`, and update `PROGRESS.md`, `README.md`, and `CLAUDE.md` so documentation matches the finished Meridian + Phase 5 codebase.
