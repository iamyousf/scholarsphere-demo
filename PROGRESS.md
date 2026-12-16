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

### Remaining Steps
- **Step 3 (In Progress next):** Upgrade RAG advisor with real `pgvector` `<=>` cosine similarity ranking for both scholarships and mentors; build admin-approved Scholarship Update Agent (`ScholarshipUpdateProposal`, `robots.txt` + rate limiting + diff preview + Admin Approval); enforce/verify completed-session Feedback Verified; make Raise a Query reachable from every live session as well as every booking; verify full ecosystem & fill scholarship platform gaps with Playwright.
- **Step 4:** Migrate remaining legacy-styled pages (`SignupPage`, `LiveSessionsPage`, `MyBookingsPage`, `ConnectionsPage`, `PostRequestPage`, `MyRequestsPage`, `BrowseRequestsPage`, `MyApplicationsPage`, `MentorDashboardPage`, `CommunityPage`, `AssistantPage`, `MessagesPage`, `NotificationsPage`, `QueriesPage`, `AdminDashboardPage`) and call modals (`JoinCallModal`, `RecordingPlayerModal`, `VideoCallRoom`) to Meridian tokens, remove `.meridian` CSS bridge in `index.css`, and test light/dark, mobile, contrast & keyboard focus.
- **Step 5:** Move old seed-patching scripts into `backend/_legacy/`, ask user before touching `dev.db`, update docs (`README.md`, `CLAUDE.md`, `.env.example`), run final build + full Playwright E2E regression.
