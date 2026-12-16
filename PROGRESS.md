# ScholarSphere Redesign & Feature Expansion Progress

**Active Branch:** `feature/ui-redesign`  
**Plan Reference:** [`PLAN.md`](./PLAN.md) · **Design Reference:** [`DESIGN.md`](./DESIGN.md) · **Audit Baseline:** [`TEST_REPORT.md`](./TEST_REPORT.md)

---

## Completed Foundation (Phases 0–6 Initial Implementation)

- **Phase 0 (Stabilization & Bug Fixes):** Fixed `/requests/new` -> `/post-request`, `LeftProfileCard` field names, `VideoCallRoom` `onLeaveCall`, `RecordingPlayerModal` props, `Layout` offset, and API payload consistency (`auth.js`, `mentors.js`, `bookings.js`, `students.js`, `serviceRequests.js`).
- **Phases 1–6 (Core Product Expansion):**
  - Additive Prisma schema updates on Neon PostgreSQL (`official_url`, `opens_at`, `intake`, `last_checked`, `banner_credit`, profile CV JSON sections, `Post`/`PostLike`/`PostComment`, `Query`, `DirectMessage`, `StudentScholarshipDocProgress`, `Tracker` status/notes).
  - Real scholarships (42 records including Harvard, Stanford, DAAD, TU Munich), intake/month filters, university banner credits & non-affiliation notice.
  - Per-session completed-call reviews (`session_id` unique on `Review`), `Feedback Verified` threshold (`5+` non-demo reviews, `4.3+` average, `0` upheld complaints), `Raise a Query` dispute workflow, `admin` role + `/admin` moderation console.
  - Interactive application tracker (`/saved`), side-by-side comparison modal (up to 3), document checklists, deadline calendar & reminders, and connected-user direct messages (`/messages`).

---

## Meridian Design Migration (Steps 1–4 Completed)

- **Step 1 (`cbe471a`):** Meridian design tokens (`index.css`, `tailwind.config.js`), Canvas world atlas (`AtlasMap`, `StatsStrip`), `LandingPage`, `LoginPage` (including 1-click Demo Admin).
- **Step 2 (`bd8465d`):** Left-rail `AppShell`, Context Panel, theme toggle (`light` / `dark`), notification drawer.
- **Step 3 (`f5a8f69`):** Dashboard `ScholarshipRadar` + `DeadlineTimeline`, `BrowseScholarshipsPage`, `ScholarshipDetailPage`, `SavedScholarshipsPage`.
- **Step 4 (`256932e`):** `MentorMarketplacePage`, `MentorProfilePage`, `StudentProfilePage`, `PublicStudentProfilePage`, `ConnectModal`, `FakeCheckoutModal`, `ScholarshipCompareModal`.

---

## Audit & Stabilization Roadmap (Current Work)

### Step 0 — Safe Start (Done)
- Verified `npm --prefix frontend run build` (`2160 modules`, `0` errors) and committed unsaved Step 4 Meridian files (`256932e`).

### Step 1 — Full Playwright E2E Audit (Done)
- Audited all public routes, 6 demo accounts (students, mentors, admin), typed login/wrong password/expired token/role guards, signup, connections, calls/recordings, bookings/simulated checkout, messages, community posts, reverse marketplace bids, reviews, tracker, checklists, compare modal, queries, notifications, and admin dashboard.
- Documented every PASS/FAIL, timing artifact, and discovered bug in [`TEST_REPORT.md`](./TEST_REPORT.md).

### Step 2 — Bug Fixes & Security Hardening (Done)
- **Honest Overview Stats (`backend/src/routes/stats.js`):** Removed artificial `+140` session padding and hardcoded `94%`; returns real DB counts (`live_sessions_count`, `bookings_count`, real `total_sessions_count`).
- **Strict `JWT_SECRET` Enforcement (`backend/src/middleware/auth.js`, `backend/src/server.js`):** Removed hardcoded fallback JWT secret; server verifies `JWT_SECRET` (loading `backend/.env` explicitly regardless of working directory) and exits non-zero if unset.
- **Case-Insensitive Search Filters (`backend/src/routes/scholarships.js`, `backend/src/routes/mentors.js`):** Added `mode: 'insensitive'` across scholarship (`field_of_study`, `country`, `degree_level`, `intake`) and mentor (`country`, `field_of_study`) filters.
- **Auth Error Specificity (`backend/src/routes/auth.js`, `frontend/src/utils/apiErrors.js`):** Separated wrong credentials (`401`), unreachable backend (`ERR_NETWORK`), DB unavailable (`503`), and server error (`500`) across login, signup, and `/me`.
- **Messaging Deep-Link & Flow Verification (`frontend/src/pages/MentorProfilePage.jsx`):** Fixed `Message` CTA to deep-link `/messages?partner=:id`; verified Community post publishing, Direct Messages, Reverse Marketplace post -> proposal -> accept, and Role Guards via clean Playwright runs.
- **Clean Server Processes:** Stopped stale node/vite processes and started one backend (`:5000`) and one frontend (`:3000`) daemon.

---

### Step 3 — All 5 Core Requirements Built & Verified (Done)
- **Req 1 — Grounded RAG Chatbot with Real `pgvector` (`<=>`) (`backend/src/utils/ragVector.js`, `backend/src/routes/chat.js`, `frontend/src/pages/AssistantPage.jsx`):**
  - Enabled PostgreSQL `vector` extension (`pgvector`) and `rag_embeddings` table storing 768-dim embeddings for **both** scholarships and mentors.
  - Filters eligible scholarships and candidate mentors in SQL first (`country`, `degree_level`, `min_gpa_required`, `intake`), then ranks BOTH scholarships and mentors using real `pgvector` `<=>` cosine distance queries (`1 - (embedding <=> $1::vector)`).
  - Supports Gemini (`text-embedding-004` + `gemini-2.0-flash`) when `GEMINI_API_KEY` is configured in `backend/.env`, with a deterministic 768-d semantic vector + SQL grounded fallback when unset. Answers strictly from retrieved records, shows match reasons & official links, labels `Demo` mentors, and never promises admission.
- **Req 2 — Admin-Approved Scholarship Update Agent (`backend/prisma/schema.prisma`, `backend/src/utils/scholarshipUpdateAgent.js`, `backend/src/routes/admin.js`, `frontend/src/pages/AdminDashboardPage.jsx`):**
  - Added additive `ScholarshipUpdateProposal` model via `prisma db push` (no reset/wipe).
  - Checks `official_url` respectfully (`robots.txt` validation, `>= 1050ms` per-host rate limiting, `7s` timeout, clear `robots_blocked` / `fetch_error` / `no_changes` reporting), updates ONLY `last_checked`, and builds structured before/after diffs with clickable source links.
  - Nothing modifies live `Scholarship` records until an Admin clicks **Approve** (`/api/admin/scholarship-agent/proposals/:id/approve` or `reject`).
- **Req 3 — Mentor Verification Through Feedback (`backend/src/routes/mentors.js`, `frontend/src/pages/MentorProfilePage.jsx`, `AdminDashboardPage.jsx`):**
  - Enforced completed-session-only, one-review-per-session gating (`403` before completion, `400` on duplicate session review), reviewer name/photo + `Demo` vs `Verified session` labels, `Feedback Verified` (`>= 5` non-demo reviews, `>= 4.3` avg, `0` upheld complaints), and explicit disclaimer that it does not prove university enrollment.
- **Req 4 — Complete Raise a Query Workflow (`backend/src/routes/queries.js`, `backend/src/routes/admin.js`, `LiveSessionsPage.jsx`, `MyBookingsPage.jsx`, `MentorDashboardPage.jsx`, `QueriesPage.jsx`):**
  - Reachable from **every** booking (`booking_id=`) AND **every** live session (`live_session_id=`) across both Student (`LiveSessionsPage`, `MyBookingsPage`) and Mentor (`MentorDashboardPage`) portals.
  - Sends notifications to all involved parties (reporter, target mentor, and admins) on submission, mentor reply, and admin resolution/simulated refund.
- **Req 5 — Ecosystem Completeness (`backend/src/routes/mentors.js`, `backend/src/routes/bookings.js`, `MentorDashboardPage.jsx`):**
  - Added Mentor async service creation/deletion (`POST/DELETE /api/mentors/services`) and booking delivery status updates (`PATCH /api/bookings/:id/status`), plus fixed `/live-sessions` initial auth fetch timing.
- **Verification:** `verify_step3.mjs` passed `9/9` Playwright E2E checks (`pageErrors: []`, `unexpectedApiErrors: []`); `extractCandidates` unit check extracted `['deadline', 'amount_description', 'min_gpa_required']`.

---

### Step 4 — Full Meridian Design Completion & Legacy Bridge Removal (Done)
- Migrated all remaining 15 pages (`SignupPage`, `ConnectionsPage`, `LiveSessionsPage`, `MyBookingsPage`, `PostRequestPage`, `MyRequestsPage`, `BrowseRequestsPage`, `MyApplicationsPage`, `MentorDashboardPage`, `CommunityPage`, `AssistantPage`, `MessagesPage`, `NotificationsPage`, `QueriesPage`, `AdminDashboardPage`) and 3 call modals (`JoinCallModal`, `RecordingPlayerModal`, `VideoCallRoom`) to Meridian `m-*` tokens and primitives (`Panel`, `PageHeader`, `Button`, `Tabs`, `Modal`, `Avatar`, `StatTile`, `m-input`, `m-focus`).
- Confirmed zero legacy Warm Campus styling classes remain across `frontend/src/`.
- Removed the temporary `.meridian` CSS bridge from `frontend/src/index.css`.

---

### Remaining Steps
- **Step 5 (In Progress next):** Move old seed-patching scripts into `backend/_legacy/`, ask user before touching `dev.db`, update docs (`README.md`, `CLAUDE.md`, `PROGRESS.md`, `.env.example`), run final production build + full Playwright E2E regression.
