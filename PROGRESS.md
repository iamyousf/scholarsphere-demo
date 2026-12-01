# ScholarSphere Redesign & Feature Expansion Progress

**Active Branch:** `feature/ui-redesign`  
**Plan Reference:** [`PLAN.md`](./PLAN.md)

---

## Phase 0 — Research, Stabilization & 3 Design Directions (Completed — Awaiting Design Selection)

### Changes Implemented
1. **Plan & Branch Setup:**
   - Updated `PLAN.md` with full redesign, real scholarship data, LinkedIn-style `"Demo"` profiles/posts, `"Feedback Verified"` criteria, Raise a Query + Admin Dashboard, and Gemini + `pgvector` RAG chatbot requirements.
   - Created and switched to Git branch `feature/ui-redesign`.
2. **Known Bug Fixes (Frontend):**
   - `frontend/src/pages/MyRequestsPage.jsx`: Fixed broken `/requests/new` links → `/post-request`.
   - `frontend/src/components/LeftProfileCard.jsx`: Fixed profile field mismatches (`university` instead of `current_university`, `field_of_study` instead of `field_of_interest`, safe `service_categories` rendering).
   - `frontend/src/pages/LiveSessionsPage.jsx` & `frontend/src/components/VideoCallRoom.jsx`: Fixed `onLeave` → `onLeaveCall` prop mismatch and added `streamRef` cleanup on unmount so media tracks always stop cleanly.
   - `frontend/src/pages/LiveSessionsPage.jsx`: Fixed `session.recording_url` → `session.recording?.video_url` check and passed the `recording` prop properly to `RecordingPlayerModal`.
   - `frontend/src/components/Layout.jsx`: Fixed invalid `top-18` sticky offset → `top-16`.
   - `frontend/src/components/ConnectModal.jsx`, `PostRequestPage.jsx`, `BrowseRequestsPage.jsx`, `MyRequestsPage.jsx`: Standardized Axios error parsing (`err.response?.data?.error || err.response?.data?.message`).
3. **API Payload Consistency Fixes (Backend):**
   - `backend/src/routes/auth.js`: Added `service_categories` to `mentor_profile` in `getUserWithStats()` for `/auth/login`, `/auth/signup`, and `/auth/me`.
   - `backend/src/routes/mentors.js`: Added `service_categories` to `GET /api/mentors/:id`.
   - `backend/src/routes/bookings.js`: Added `avatar_url` to formatted mentor/student objects in `/mine` and `/mentor-view`.
   - `backend/src/routes/students.js`: Added `avatar_url` to `PUT /api/students/profile` response.
   - `backend/src/routes/serviceRequests.js`: Added `id`, `avatar_url`, and `avatar_seed` to student projection in `GET /api/service-requests/my-applications`.
4. **UI Audit & Mobbin Research:**
   - Audited current UI weak spots (purple gradients, `backdrop-blur` glassmorphism, emoji icons, duplicate page containers, `window.alert()`, non-touch hover dropdowns).
   - Queried Mobbin MCP (`search_screens`), which returned a paid-plan requirement notice; prepared 3 concrete design directions with Mobbin product benchmarks and `prefers-reduced-motion` motion specs for user selection.

### Verification Results
- **Frontend Production Build:** `npm --prefix frontend run build` succeeded (`1662 modules`, `0` errors).
- **Backend + Neon PostgreSQL Smoke Test:**
  - `GET /api/health` → `200 ok`.
  - All 5 demo logins (`student.ahmed@demo.com`, `student.fatima@demo.com`, `student.ali@demo.com`, `mentor.sara@demo.com`, `mentor.hassan@demo.com`) → `200 OK` with `avatar_url` and `service_categories` populated.
  - `POST /api/scholarships/recommendations` → `200 OK` (`40` scored scholarships).
  - `GET /api/bookings/mine` → verified `mentor.avatar_url`; `GET /api/live-sessions/mine` → verified nested `recording.video_url`.

### Next Gate
- **Stopped after Phase 0** so the user can choose 1 of the 3 design directions (and optionally decide on Mobbin plan upgrade if desired) before starting Phase 1.
