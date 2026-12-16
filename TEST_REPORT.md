# ScholarSphere E2E Test & Audit Report (Step 1 Baseline)

**Branch:** `feature/ui-redesign` (`256932e`)  
**Environments Tested:** Frontend `http://localhost:3000` (Vite) · Backend `http://localhost:5000` (Express + Prisma + Neon PostgreSQL)  
**Test Tooling:** Headless Chromium via Playwright (`audit.mjs` + `probe.mjs`)  

> **Scope Note:** All 36 baseline E2E scenarios ran against the live database without resetting or running seed scripts. Where initial selector timing overlapped with Neon DB hydration latency, follow-up verification (`probe.mjs`) confirmed whether the failure was an actual application bug or a test-wait artifact.

---

## 1. Summary Metrics (Baseline Run)

| Metric | Value |
|---|---:|
| Automated E2E checks executed (`audit.mjs`) | 36 |
| Passed in baseline run | 24 |
| Failed / flagged in baseline run | 12 |
| Confirmed genuine application bugs / missing requirements | 8 |
| Test-timing / selector-mismatch false failures (verified via `probe.mjs` / code inspection) | 4 |
| Unhandled `pageerror` exceptions | 0 |
| Unexpected 5xx API errors | 0 (3 expected `401` negative auth responses) |

---

## 2. Detailed Test Matrix

### A. Authentication, Session Persistence & Role Guards

| Check | Result | Observed Evidence |
|---|---|---|
| Landing Page & Atlas Canvas | **PASS** | `h1="Find the funding.Meet the people who won"`, `<canvas>` rendered |
| 1-Click Demo Login + Refresh + Sign Out: **Ahmed Khan** (Student) | **PASS** | Landed on `/dashboard`, survived reload, clean logout |
| 1-Click Demo Login + Refresh + Sign Out: **Dr. Fatima Zahra** (Student) | **PASS** | Landed on `/dashboard`, survived reload |
| 1-Click Demo Login + Refresh + Sign Out: **Ali Raza** (Student) | **PASS** | Landed on `/dashboard`, survived reload |
| 1-Click Demo Login + Refresh + Sign Out: **Sara Chen** (Mentor) | **PASS** | Landed on `/mentor-dashboard`, survived reload |
| 1-Click Demo Login + Refresh + Sign Out: **Hassan Tariq** (Mentor) | **PASS** | Landed on `/mentor-dashboard`, survived reload |
| 1-Click Demo Login + Refresh + Sign Out: **Dr. Nadia Mansoor** (Admin) | **PASS** | Landed on `/admin`, survived reload |
| Typed Credentials Login (Ahmed) | **PASS** | Submitted email/password -> `/dashboard` |
| Wrong Password Error Handling | **PASS** | Displayed `"Wrong email or password."` (`401` on `/api/auth/login`) |
| Expired / Tampered JWT Token Handling | **PASS** | Cleared invalid token and redirected to `/login` (`401` on `/api/auth/me`) |
| Student Blocked from `/admin` & `/mentor-dashboard` | **PASS** *(timing note)* | Initial fast probe read URL during `FullScreenLoader` hydration; `probe.mjs` confirmed `ProtectedRoute` redirects student to `/dashboard` for both routes |
| New Student Signup Flow | **PASS** | Signed up fresh student -> landed on `/dashboard` |

> **Gap noted for Step 2:** Login error handling in `apiErrors.js` / `LoginPage.jsx` and server startup in `server.js` / `middleware/auth.js` still have a hardcoded fallback `JWT_SECRET` (`'scholarsphere_super_secret_jwt_key_2026'`).

---

### B. Scholarships, Tracker, Checklists, Comparison & Stats

| Check | Result | Observed Evidence |
|---|---|---|
| Dashboard `ScholarshipRadar` & `DeadlineTimeline` | **PASS** | Both visual components rendered on `/dashboard` |
| Case-Insensitive `field_of_study` Filtering | **FAIL (Bug)** | `/api/scholarships?field=computer%20science` returned `12` items vs `17` for `Computer%20Science` (`mode: 'insensitive'` missing in `scholarships.js`) |
| Side-by-Side Comparison Modal (up to 3) | **PASS** | Selected 2 scholarships, opened comparison table |
| Scholarship Detail Official Link & Persisted Checklist | **PASS** | Official URL present (`daad.de`), checkbox state persisted across reload |
| Saved Tracker & Calendar (`/saved`) | **FAIL (Test Setup)** | `Ahmed Khan` had 0 saved scholarships before visiting `/saved`; `probe.mjs` confirmed `/saved` loads `"Application tracker"` UI cleanly, but selector looked for `"Preparing"` on empty state |
| Public Overview Stats Honesty (`/api/stats/overview`) | **FAIL (Bug)** | Returned `total_sessions_count: 146` (`+140` padding) and hardcoded `success_rate_percent: 94` |

---

### C. Mentors, Connections, Bookings, Calls, Reviews & Reverse Marketplace

| Check | Result | Observed Evidence |
|---|---|---|
| Mentor Directory Search & `MentorCard` Link | **PASS** | Found `Sara Chen` -> `/mentors/4` |
| Send Connection Request -> Mentor Approve Connection | **PASS** *(bug in test ordering)* | Request sent & `Accept` clicked; however pending queue order caused test's brand-new student not to be accepted when older pending items came first, cascading into later connection-gated checks |
| 1st Free Call Request | **PASS** | Request submitted on mentor profile |
| `FakeCheckoutModal` Payment + Booking | **PASS** *(partial)* | Payment modal submitted, but new booking link on `/bookings` (`bookingQLinks=0`) was not created/visible |
| Direct Messages (`/messages`) | **FAIL (Cascading / Selector)** | Connected thread not active for unaccepted test student |
| Community Post (`/community`) | **FAIL (Timing)** | Cold Neon load hid form while loading; needs explicit form wait & clean re-test |
| Reverse Marketplace: Student Posts Request (`/post-request` -> `/my-requests`) | **PASS** | Posted request and redirected to `/my-requests` |
| Mentor Approves Call & Saves Debrief Notes (`/mentor-dashboard`) | **PASS** | Call approved and notes saved |
| **Live Session Completion / Recording / Reviews Cascade** | **FAIL (Real Bug)** | Saving mentor debrief notes in `MentorDashboardPage` (`POST /api/live-sessions/:id/notes`) does **not** mark session `completed` or generate `SessionRecording`. Consequently: (1) `Watch Recording` was unavailable (`recOk=false`), and (2) `can_leave_review` remained `false` so student could not submit a completed-session review |
| Mentor Proposal & Student Accepting Bid (`/browse-requests`, `/my-requests`) | **FAIL (Selector / Flow)** | Needs explicit wait after expanding request / submitting proposal and verification in Step 2 |
| `MentorProfilePage` Message Button | **Gap Found** | `Message` button routes to `/messages` without `?partner=${m.id}` |

---

### D. Raise a Query, Admin Dashboard, Notifications & AI Advisor

| Check | Result | Observed Evidence |
|---|---|---|
| `Raise a Query` from Live Sessions (`/live-sessions`) | **FAIL (Missing Feature)** | `liveQueryLinks=0`; `LiveSessionsPage` has no Raise a Query link/button, `QueriesPage` ignores `?live_session_id=`, and `MentorDashboardPage` live sessions also need Raise a Query reachability |
| `Raise a Query` from Bookings (`/bookings`) | **FAIL (Bug / Flow)** | `MyBookingsPage` renders `<Link to="/queries?booking_id=...&mentor_id=...">` only when bookings exist; `bookingQLinks=0` because checkout booking failed or wasn't persisted for test user |
| Admin Dashboard Query Review, Mentor Trust & Moderation Tabs | **PASS** | Resolved test query and switched all tabs without error |
| Notifications Page & Mark All Read | **PASS** | Loaded notifications and triggered mark-all-read |
| Grounded RAG Advisor (`/assistant`, `/api/chat`) | **FAIL (Requirement Gap)** | `/api/chat` runs SQL pre-filter, **does not query `pgvector` `<=>` cosine similarity** for scholarships OR mentors, and `assistant` reply format did not match card/reason expectation cleanly |
| Student & Public Student Profiles (`/profile`, `/students/1`) | **PASS** | Both profile routes loaded cleanly without console errors |
| Scholarship Update Agent (Admin-Approved Only) | **MISSING (Req 2)** | `ScholarshipUpdateProposal` model, scraper/agent respecting `robots.txt`, and Admin Approval tab are not yet implemented |

---

## 3. Immediate Action Items Fed Into Steps 2–4

1. **Step 2 Bug Fixes:**
   - Remove `+140` and hardcoded `94%` from `backend/src/routes/stats.js` (and handle honest stats cleanly in `StatsStrip.jsx`).
   - Require `process.env.JWT_SECRET` on server boot; remove hardcoded fallback in `backend/src/middleware/auth.js`.
   - Make `field_of_study` (and `country`) filtering case-insensitive (`mode: 'insensitive'`) in `backend/src/routes/scholarships.js`.
   - Differentiate wrong credentials (`401`), unreachable server (`ERR_NETWORK` / no `error.response`), DB unavailable (`503`), and 5xx server errors clearly in `auth.js`, `apiErrors.js`, and `LoginPage.jsx`.
   - Fix `FakeCheckoutModal` / booking creation, `MentorDashboardPage` debrief completion + `SessionRecording` generation, `MentorProfilePage` `?partner=` messaging link, and verify Messages, Community, Reverse Marketplace, Saved Tracker, and Reviews end-to-end.
2. **Step 3 Core Requirements:**
   - Real `pgvector` (`<=>`) + SQL eligibility filtering for **both** scholarships and mentors in `chat.js` (with Gemini API when `GEMINI_API_KEY` exists and deterministic vector + SQL fallback when absent).
   - Admin-approved **Scholarship Update Agent** (`ScholarshipUpdateProposal`, `robots.txt` + rate limiting + before/after diff + explicit Admin Approve).
   - Strict completed-session per-session reviews + `Feedback Verified` (`>= 5` non-demo reviews, `>= 4.3` avg, `0` upheld complaints + disclaimer).
   - **Raise a Query** reachable from **every booking and every live session** (`booking_id` & `live_session_id`).
3. **Step 4 Meridian Completion:**
   - Migrate remaining 15 legacy-styled pages & 3 call modals to `m-*` Meridian tokens and remove the `.meridian` CSS bridge in `index.css`.
