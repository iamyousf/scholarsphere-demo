# ScholarSphere Improvement & Redesign Plan

> **Status:** Approved with updates — executing phase by phase on branch `feature/ui-redesign`.  
> **Project:** ScholarSphere — AI-Powered Scholarship Discovery & Alumni Mentorship Marketplace  
> **Target Stack:**
> - **Frontend:** Completely new React 18 + Vite + Tailwind CSS + React Router + Axios frontend (old files deleted **only after** verified replacements work)
> - **Backend:** Node.js + Express + Prisma + PostgreSQL (Neon) + `pgvector` + Google Gemini API
> - **Auth:** JWT + bcrypt (preserving all existing Student & Mentor demo logins, plus Admin access)

---

## Guardrails, Workflow & Stop Conditions

1. **Git Branching & Per-Phase Commits:**
   - Work on a dedicated Git branch (`feature/ui-redesign`).
   - After **every** phase: verify backend + frontend builds and runtime behavior, update `PROGRESS.md`, and `git commit` that phase's work cleanly.
2. **Living Documentation:**
   - `PLAN.md` — Master execution roadmap (kept aligned with approved changes).
   - `DESIGN.md` — Design system decisions, colors, typography, spacing, component rules, Mobbin references, and motion policy (created once user picks one of the 3 design directions).
   - `PROGRESS.md` — Updated after every phase with changes, test results, and commit hashes.
3. **Strict Stop Conditions (Stop ONLY for these):**
   - To let the user **choose one of the 3 design directions** (after Phase 0 research + Mobbin exploration).
   - Before any **database reset** or **deleting data**.
   - Before **paid third-party services** or adding **API keys** (e.g., `GEMINI_API_KEY` before Phase 6 RAG implementation).
4. **Compatibility & Continuity:**
   - Existing demo accounts (`student.ahmed@demo.com`, `student.fatima@demo.com`, `student.ali@demo.com`, `mentor.sara@demo.com`, `mentor.hassan@demo.com` with password `Demo1234`) must keep working throughout every phase.
   - Old frontend files are retained until their replacements are built, wired, and verified working — only then are obsolete files deleted.

---

## Phase 0 — Research, Stabilization & 3 Design Directions

### Objectives
1. Switch to `feature/ui-redesign` branch.
2. Fix all known functional bugs and API/UI mismatches in the current codebase so the baseline is 100% stable:
   - Fix wrong route `/requests/new` → `/post-request` in `frontend/src/pages/MyRequestsPage.jsx`.
   - Fix profile field name mismatches (`current_university` → `university`, `field_of_interest` → `field_of_study`, and missing `service_categories` fallback) in `frontend/src/components/LeftProfileCard.jsx` and `backend/src/routes/auth.js`.
   - Fix `VideoCallRoom` prop mismatch (`onLeave` → `onLeaveCall`) in `frontend/src/pages/LiveSessionsPage.jsx` / `frontend/src/components/VideoCallRoom.jsx`.
   - Fix `RecordingPlayerModal` missing `recording` prop and `session.recording_url` → `session.recording` check in `frontend/src/pages/LiveSessionsPage.jsx`.
   - Standardize frontend error extraction (`err.response?.data?.error || err.response?.data?.message`) and fix `top-18` → `top-16` in `Layout.jsx`.
   - Add missing `avatar_url` fields in `backend/src/routes/bookings.js`, `backend/src/routes/students.js`, and `backend/src/routes/serviceRequests.js` (`/my-applications`).
3. Audit current UI weak areas (purple gradients, `backdrop-blur` glassmorphism, emoji icons, inconsistent card/page wrappers, `window.alert()`, non-touch dropdowns).
4. Research **Mobbin** references (`search_screens` / `search_flows`) and propose **3 distinct, serious academic design directions** with subtle, `prefers-reduced-motion`-respecting animations.
5. Test, update `PROGRESS.md`, commit Phase 0, and **STOP for user to pick the design direction**.

---

## Phase 1 — Design System & New Frontend Shell

*(Starts immediately after user selects a design direction)*

### Objectives
1. Create `DESIGN.md` capturing the chosen direction's palette, typography, spacing, border/elevation rules, subtle animation curves (`prefers-reduced-motion`), and Mobbin reference links.
2. Build the new design system tokens and UI primitives (`Button`, `Card`, `Badge`, `Input`, `Select`, `Modal`, `Toast`, `EmptyState`, `Skeleton`) in `frontend/src/components/ui/` and `tailwind.config.js` / `index.css`.
3. Build the new application shell (`Navbar` with responsive mobile drawer + click-accessible menus, `Layout` with LinkedIn-style 3-column & full-width modes, `LeftProfileCard`, `RightSuggestedCard`, `ScholarshipCard`, `MentorCard`, and redesigned modals replacing `alert()`).
4. Test build + dev servers, update `PROGRESS.md`, and commit Phase 1.

---

## Phase 2 — Completely New Frontend (Page-by-Page Replacement)

Build the completely new page implementations across all workflows, verify each page works against the backend, and **only delete obsolete old frontend files after replacements pass verification**:
1. Landing Page (`/`)
2. Login & Signup (`/login`, `/signup`)
3. Recommendations Feed / Dashboard (`/dashboard`, `/recommendations`)
4. Browse Scholarships, Detail & Saved (`/scholarships`, `/scholarships/:id`, `/saved`) — structured with **Open**, **Closing Soon**, and **Upcoming** sections and official apply links
5. Mentor Marketplace & Mentor Profile (`/mentors`, `/mentors/:id`) — LinkedIn-style profile with **Demo** labels, posts, stats, services, and reviews
6. Live Sessions & Video Call Room (`/live-sessions`)
7. Connections (`/connections`)
8. Mentor Dashboard (`/mentor-dashboard`)
9. Student Profile (`/profile`)
10. Notifications (`/notifications`)
11. Service Request Marketplace (`/post-request`, `/browse-requests`, `/my-requests`, `/my-applications`)

Test all existing student & mentor flows + demo logins, remove superseded old files cleanly, update `PROGRESS.md`, and commit Phase 2.

---

## Phase 3 — Real Scholarships, LinkedIn-Style Demo Profiles & Posts

### Objectives
1. **Real Scholarships from Official Sources:**
   - Extend `Scholarship` schema non-destructively (stop for confirmation before running DB push/update if needed) with `official_url` (official apply link), `opens_at` (optional opening date for **Upcoming** status), clear `deadline`, `funding_type`, and curated campus imagery.
   - Update scholarship data with **real international scholarships** from official university/government/foundation sources (DAAD, Chevening, Fulbright, Erasmus Mundus, Gates Cambridge, Rhodes, Eiffel, MEXT, Knight-Hennessy, ETH Zurich Excellence, Lester B. Pearson, Australia Awards, etc.) with accurate official application URLs and campus images, categorized into **Open**, **Closing Soon**, and **Upcoming** sections on the backend and frontend.
2. **LinkedIn-Style Demo Profiles, Posts & Stats:**
   - Add a `Post` model (`user_id`, `content`, `tag`, `likes_count`, `is_demo`, `created_at`) so mentors and demo scholars have authentic LinkedIn-style posts, profile stats (connections, sessions completed, reviews, posts), and matching names + headshot photos, all clearly badged **"Demo"**.
   - Keep the recommendation engine transparent and explainable with criterion-by-criterion score breakdowns (`+30` Field, `+25` Country, `+20` GPA, `+15` Degree, `+10` Funding).
3. Test, update `PROGRESS.md`, and commit Phase 3.

---

## Phase 4 — Trust, "Feedback Verified", Raise a Query & Admin Dashboard

### Objectives
1. **Completed-Session-Gated Reviews & "Feedback Verified":**
   - Restrict review creation (`POST /api/mentors/:id/reviews`) strictly to authenticated students who have at least one **completed** `LiveSession` (or completed `Booking`) with that mentor; mark newly submitted reviews as `is_demo: false` and link reviewer `student_id` + `student_avatar_url` + `student_name`.
   - Show reviewer name and photo on every review, and clearly mark seeded sample reviews as `"Demo"`.
   - Implement exact **"Feedback Verified"** eligibility badge:
     - `non_demo_reviews_count >= 5`
     - `non_demo_average_rating >= 4.3`
     - `upheld_complaints_count === 0`
   - Persist/compute these metrics accurately on mentor listings and mentor profiles with a tooltip/breakdown showing why a mentor is or isn't Feedback Verified.
2. **Raise a Query System:**
   - Add `Query` (support/complaint/dispute) model (`reporter_id`, `target_mentor_id` optional, `category`, `subject`, `description`, `status`: `open` | `under_review` | `upheld` | `dismissed` | `resolved`, `admin_notes`, `created_at`, `resolved_at`).
   - Add student/mentor UI ("Raise a Query" page/modal accessible from Navbar & Mentor Profiles) and API endpoints (`POST /api/queries`, `GET /api/queries/mine`).
3. **Admin Dashboard:**
   - Support `role: "admin"` with a dedicated admin demo account (clearly documented in `README.md`) and admin routes (`GET /api/admin/overview`, `GET /api/admin/queries`, `POST /api/admin/queries/:id/resolve`, `GET /api/admin/mentors`).
   - Build `/admin` dashboard allowing the admin to inspect platform stats, review raised queries/complaints, **uphold** or **dismiss/resolve** complaints against mentors (dynamically affecting the mentor's `"Feedback Verified"` badge), and oversee users/scholarships.
4. Polish empty states and inline/toast success & error messages across the app.
5. Test, update `PROGRESS.md`, and commit Phase 4.

---

## Phase 5 — RAG Chatbot (Google Gemini API + `pgvector`) & Enhancements

> **Stop Gate:** Before implementing Phase 5, stop to request/confirm the user's `GEMINI_API_KEY` and confirm enabling the `pgvector` extension on Neon PostgreSQL.

### Objectives
1. **PostgreSQL `pgvector` Setup:**
   - Enable `CREATE EXTENSION IF NOT EXISTS vector;` in Neon PostgreSQL and add embedding columns/table for `Scholarship` and `MentorProfile` documents (via Prisma raw SQL / `Unsupported("vector(768)")` or `vector` table).
2. **Embedding & Retrieval Pipeline (Gemini API):**
   - Use `@google/genai` (or official Gemini REST/SDK) embedding model (`text-embedding-004` / `gemini-embedding-001`) to index scholarships (title, provider, country, eligibility, funding, official link, deadline) and mentors (name, university, scholarship, bio, services, rating).
   - On user chat query (`POST /api/chat`), embed the query, run cosine similarity search (`<=>`) in `pgvector` to retrieve top-$k$ scholarships/mentors (optionally combined with student profile context), and generate a grounded response via Gemini with clickable links to matching scholarships and mentors.
3. **Frontend RAG Assistant UI:**
   - Build a clean slide-over / floating academic advisor drawer or `/assistant` view grounded in real retrieved records with cited sources and zero hallucinated links.
4. **Approved Polish Enhancements (if helpful & aligned):**
   - Multi-filter & sorting on scholarships (`Open` / `Closing Soon` / `Upcoming`, GPA eligibility toggle, deadline sort).
   - Profile completion indicator on student profile & sidebar.
5. Test end-to-end, update `PROGRESS.md`, update `README.md`, and commit Phase 5.

---

## Final Verification & Delivery
- Run full regression verification across Student, Mentor, and Admin flows, Demo logins, "Feedback Verified" logic, Raise a Query, and Gemini + `pgvector` RAG chatbot.
- Ensure `README.md`, `DESIGN.md`, and `PROGRESS.md` are up to date.
- Deliver a clear final summary listing everything completed and anything still incomplete or pending external keys.
