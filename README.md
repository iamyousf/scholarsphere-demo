# ScholarSphere

> **AI-Powered Scholarship Discovery & Alumni Mentorship Marketplace**  
> University Final Year Project (FYP) Demonstration System

---

## Overview

**ScholarSphere** bridges the gap between ambitious international applicants and alumni mentors who hold prestigious international scholarships (DAAD, Chevening, Fulbright, Erasmus Mundus, Gates Cambridge, and more).

### Key Features
- **Warm Campus Commons Design System** (`DESIGN.md`): Serious, accessible academic UI featuring warm off-white surfaces (`#FAF9F6`), deep forest green (`#14532D`) accents, editorial serif headings (`Source Serif 4`), sans-serif UI (`Plus Jakarta Sans`), crisp `1px` borders, and `prefers-reduced-motion`-compliant transitions.
- **Explainable Scholarship Recommendations**: Evaluates and scores scholarships from `0` to `100` against student profiles (`Field +30`, `Preferred Country +25`, `GPA +20`, `Degree Level +15`, `Full Funding +10`) with a criterion-by-criterion breakdown on detail pages.
- **Real Scholarships & Application Windows**: 40 international scholarships across 10 countries with campus photography, official program apply links (`official_url`), and **Open**, **Closing Soon**, and **Upcoming** status filters.
- **Connection-Gated Mentorship & 1st Call Free**: Students connect with mentors before scheduling 1:1 live calls; the backend enforces that a student's first call with any mentor is `$0.00`.
- **Completed-Session Review Trust & "Feedback Verified"**: Only students with a `completed` `LiveSession` with a mentor can submit a review (`POST /api/mentors/:id/reviews`). Mentors earn the **Feedback Verified** indicator upon reaching **5+ non-demo student reviews** with a **4.3+ average rating**.
- **Clear Demo Labeling**: Seeded profiles, sample reviews, service requests, and simulated checkout/call rooms are clearly labeled **Demo**.
- **Reverse Service Marketplace**: Students can post custom service requests (`/post-request`) and accept mentor bids (`/my-requests`), while mentors browse open requests (`/browse-requests`) and track proposals (`/my-applications`).

---

## Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS, React Router v6, Axios, Lucide React
- **Backend:** Node.js, Express REST API, CORS, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`
- **Database & ORM:** PostgreSQL (Neon) + Prisma ORM (`v5.22.0`)

---

## Quick Start Guide

### Prerequisites
- Node.js `v18+` and `npm`
- PostgreSQL connection string in `backend/.env` (see `backend/.env.example`)

### 1. Backend Setup & Run
```bash
cd backend
npm install
npx prisma generate
npx prisma db push
npm run dev
```
> Backend runs on **`http://localhost:5000`**.  
> *(Only run `npm run seed` on an empty database; do not run on an already-populated database unless you intend to reset seeded tables.)*

### 2. Frontend Setup & Run
```bash
cd frontend
npm install
npm run dev
```
> Frontend runs on **`http://localhost:3000`**.

---

## Demo Login Credentials

On the **Sign In page (`/login`)**, use the **Demo Accounts (1-Click Sign In)** cards or enter credentials manually:

| Account Type | Name | Email | Password | Highlights |
| :--- | :--- | :--- | :--- | :--- |
| **Student** | Ahmed Khan | `student.ahmed@demo.com` | `Demo1234` | CS @ FAST-NUCES, GPA 3.60, Germany/Canada. Completed session with Sara Chen (eligible to submit a review). |
| **Student** | Dr. Fatima Zahra | `student.fatima@demo.com` | `Demo1234` | Medicine @ KEMU, GPA 3.90, UK Chevening track. |
| **Student** | Ali Raza | `student.ali@demo.com` | `Demo1234` | Business @ IBA, GPA 3.10. **0 sessions booked** (ideal for testing the 1st Free Call flow and review restriction). |
| **Mentor** | Sara Chen | `mentor.sara@demo.com` | `Demo1234` | DAAD Scholar @ TU Berlin. Services: SOP Review, Visa Guidance, Application Audit. |
| **Mentor** | Hassan Tariq | `mentor.hassan@demo.com` | `Demo1234` | Chevening Scholar @ LSE. Services: Essay Review, Mock Interview. |

---

## Project Documentation
- [`PLAN.md`](./PLAN.md) — Project roadmap and phase breakdown
- [`DESIGN.md`](./DESIGN.md) — Warm Campus Commons color, typography, and motion system
- [`PROGRESS.md`](./PROGRESS.md) — Phase-by-phase engineering and verification log
