# ScholarSphere

> **AI-Powered Scholarship Discovery & Alumni Mentorship Marketplace**  
> University Final Year Project (FYP) Demonstration System

---

## Overview

**ScholarSphere** bridges ambitious international applicants with alumni mentors holding international scholarships (DAAD, Chevening, Fulbright, Erasmus Mundus, Harvard, Stanford, TU Munich, and more).

### Key Features
- **Meridian Design System** (`DESIGN.md`): Editorial dark night-atlas with accessible light reading mode, Fraunces display typography, Manrope UI text, JetBrains Mono tabular data (`m-*` tokens), high-contrast focus rings (`m-focus`), zero heavy shadows, zero emojis, and full `prefers-reduced-motion` support.
- **Explainable Recommendations, Radar & Tracker**: Evaluates and scores scholarships (`Field +30`, `Country +25`, `GPA +20`, `Degree +15`, `Funding +10`), with an interactive Application Tracker (`/saved`), per-scholarship document checklists, side-by-side comparison modal (up to 3), and deadline calendar.
- **Real Scholarships & Admin-Approved Update Agent**: 42 scholarships with official portal links (`official_url`), `intake` (`Spring` / `Fall` / `Rolling`), campus photography + credits, and **Open / Closing Soon / Upcoming** filters. An admin-only Scholarship Update Agent checks `official_url` respectfully (`robots.txt` + `>= 1s` host rate limit), updates `last_checked`, and proposes before/after diffs that apply only when an Admin clicks **Approve**.
- **Grounded RAG Advisor (`/assistant`)**: Filters eligible scholarships and mentors in PostgreSQL SQL first, then ranks **both scholarships and mentors** via real `pgvector` `<=>` cosine similarity (`rag_embeddings` table). Uses Google Gemini when `GEMINI_API_KEY` is configured in `backend/.env`, or deterministic 768-dim `pgvector` + SQL grounded fallback when unset. Never invents scholarships or promises admission.
- **Connection-Gated Mentorship, Live Calls & Direct Messaging**: Students connect before scheduling live calls (first call `$0.00` enforced on backend) or booking services, share debrief notes/recordings, and message accepted connections (`/messages`).
- **Completed-Session Reviews & "Feedback Verified"**: Students can submit one review per completed `LiveSession` (`403` before completion). **Feedback Verified** requires **5+ non-demo reviews**, **4.3+ average rating**, and **0 upheld complaints** — clearly noted as reflecting completed session reviews rather than proof of university enrollment.
- **Raise a Query & Admin Moderation**: Reachable from every booking (`/bookings`), live session (`/live-sessions`), and Mentor Portal card (`/mentor-dashboard`), with evidence upload, status timeline, mentor replies, admin decisions, simulated refunds, and notifications to every involved party.
- **Clear Demo Labeling**: Seeded profiles, posts, sample reviews, checkout modals, and call previews carry explicit **Demo** indicators.

---

## Tech Stack

- **Frontend:** React 18, Vite 5, Tailwind CSS 3, React Router v6, Framer Motion, Axios, Lucide React
- **Backend:** Node.js, Express REST API, CORS, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`
- **Database & Vector Search:** PostgreSQL (Neon) + `pgvector` extension (`<=>`) + Prisma ORM (`v5.22.0`)

---

## Quick Start Guide

### Prerequisites
- Node.js `v18+` and `npm`
- Configure `backend/.env` using [`backend/.env.example`](./backend/.env.example) (`DATABASE_URL` and `JWT_SECRET` are required; backend refuses to start if `JWT_SECRET` is missing). Optional: add `GEMINI_API_KEY="..."` in `backend/.env` for live Gemini RAG responses.

### 1. Backend Setup & Run
```bash
cd backend
npm install
npx prisma generate
npx prisma db push
npm run dev
```
> Backend runs on **`http://localhost:5000`**.  
> *(Only run `npm run seed` on an empty database; never run on an already-populated database.)*

### 2. Frontend Setup & Run
```bash
cd frontend
npm install
npm run dev
```
> Frontend runs on **`http://localhost:3000`**.

---

## Demo Login Credentials

On **`/login`**, use the **1-Click Demo Sign In** buttons or enter credentials manually (password for all demo accounts: **`Demo1234`**):

| Role | Name | Email | Notes |
| :--- | :--- | :--- | :--- |
| **Student** | Ahmed Khan | `student.ahmed@demo.com` | CS @ FAST-NUCES, GPA 3.60, Germany/Canada track |
| **Student** | Dr. Fatima Zahra | `student.fatima@demo.com` | Medicine @ KEMU, GPA 3.90, UK Chevening track |
| **Student** | Ali Raza | `student.ali@demo.com` | Business @ IBA, GPA 3.10, 0 prior sessions (1st Free Call flow) |
| **Mentor** | Sara Chen | `mentor.sara@demo.com` | DAAD Scholar @ TU Berlin |
| **Mentor** | Hassan Tariq | `mentor.hassan@demo.com` | Chevening Scholar @ LSE |
| **Admin** | Dr. Nadia Mansoor | `admin@demo.com` | Moderation Console, Queries, Mentor Trust & Scholarship Update Agent |

---

## Project Documentation
- [`PLAN.md`](./PLAN.md) — Project roadmap and phase breakdown
- [`DESIGN.md`](./DESIGN.md) — Meridian color tokens, typography, and motion specification
- [`PROGRESS.md`](./PROGRESS.md) — Phase-by-phase engineering and verification log
- [`TEST_REPORT.md`](./TEST_REPORT.md) — Playwright E2E audit and bug tracking report
