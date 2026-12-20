# ScholarSphere

> **AI-Powered Scholarship Discovery & Alumni Mentorship Marketplace**  
> University Final Year Project (FYP) Demonstration System

---

## Overview

**ScholarSphere** bridges international applicants with alumni mentors who hold international scholarships (DAAD, Chevening, Fulbright, Erasmus Mundus, Harvard, Stanford, TU Munich, and more).

### Key Features
- **Meridian Design System** ([`DESIGN.md`](./DESIGN.md)): Editorial dark night-atlas with accessible light reading mode, `Fraunces` display typography, `Manrope` UI text, `JetBrains Mono` tabular data, visible focus rings, zero heavy shadows, zero emojis, and full `prefers-reduced-motion` support.
- **Explainable Recommendations, Radar & Tracker**: Evaluates scholarships from `0` to `100` (`Field +30`, `Country +25`, `GPA +20`, `Degree +15`, `Funding +10`), paired with an interactive Application Tracker (`/saved`), per-scholarship document checklists, side-by-side comparison modal (up to 3), and deadline calendar.
- **Official Scholarship Catalog & Admin-Approved Update Agent**: 42 scholarships with official portal links (`official_url`), `intake` (`Spring` / `Fall` / `Rolling`), campus imagery, and **Open / Closing Soon / Upcoming** filters. An admin-only agent respects `robots.txt` and per-host rate limits, checks `official_url`, updates `last_checked`, and proposes before/after diffs that apply only when an Admin clicks **Approve**.
- **Grounded RAG Advisor (`/assistant`)**: Applies PostgreSQL SQL eligibility filtering first, then ranks **both scholarships and alumni mentors** via real `pgvector` `<=>` cosine similarity (`rag_embeddings` table). Uses Google Gemini when `GEMINI_API_KEY` is configured in `backend/.env`, or deterministic 768-dim `pgvector` + SQL grounded fallback when omitted. Never invents scholarships or promises admission.
- **Connection-Gated Mentorship, Live Calls & Direct Messaging**: Students connect before booking live calls (first call `$0.00` enforced on backend) or async services, view debrief notes/recordings, and message accepted connections (`/messages`).
- **Completed-Session Reviews & "Feedback Verified"**: One review per completed `LiveSession` (`403` before completion). **Feedback Verified** requires **5+ non-demo reviews**, **4.3+ average rating**, and **0 upheld complaints** — clearly noted as reflecting session feedback rather than proof of university enrollment.
- **Raise a Query & Admin Moderation**: Reachable from every booking, live session, and Mentor Portal item with evidence attachments, status timeline, mentor replies, admin decisions, simulated refunds, and notifications to every party.
- **Clear Demo Labeling**: Seeded profiles, posts, sample reviews, checkout modals, and call previews carry explicit **Demo** tags.

---

## Requirements

- **Node.js** `v18+` (tested on Node `v24`) and **npm**
- **Git**
- A PostgreSQL database (hosted free on [Neon](https://neon.tech) with `pgvector` support, or shared team `.env`)

---

## Quick Start Setup

### 1. Clone & Install Dependencies

```bash
git clone https://github.com/iamyousf/scholarsphere-demo.git
cd scholarsphere-demo

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
cd ..
```

### 2. Create Environment Files

Copy both example templates to create your local `.env` files (never commit `.env` files):

```bash
# macOS / Linux / Git Bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

```powershell
# Windows PowerShell
Copy-Item backend\.env.example backend\.env
Copy-Item frontend\.env.example frontend\.env
```

Required variables in `backend/.env`:
- `DATABASE_URL` — PostgreSQL connection string (see **Database** options below)
- `JWT_SECRET` — strong random secret string (**the backend refuses to start without it**)
- `PORT` — defaults to `5000`
- `FRONTEND_URL` — defaults to `http://localhost:3000`
- `GEMINI_API_KEY` *(optional)* — enables live Gemini LLM responses and `text-embedding-004` vectors; without it, `/api/chat` runs using local 768-dim `pgvector` `<=>` cosine similarity + SQL grounded responses

In `frontend/.env`:
- `VITE_API_URL` *(optional)* — defaults to `http://localhost:5000`

---

## Database

Choose **either** Option A (fastest) **or** Option B:

### Option A — Use the Shared Database
Ask the project owner to send you the real `backend/.env` privately (containing the shared Neon `DATABASE_URL` and `JWT_SECRET`), save it at `backend/.env`, and run:

```bash
cd backend
npx prisma generate
```

Skip `seed.js` completely — the shared database already has all scholarships, mentors, students, and enriched profiles populated.

### Option B — Use Your Own Free Neon Database
1. Create a free PostgreSQL project at [neon.tech](https://neon.tech) and paste its connection string into `backend/.env` as `DATABASE_URL="..."`, plus set a strong `JWT_SECRET="..."`.
2. Enable `pgvector` in Neon (run `CREATE EXTENSION IF NOT EXISTS vector;` in Neon SQL Editor, or let `/api/chat` initialize it automatically on your first advisor query — Neon supports `pgvector` natively).
3. Run these commands **in this exact order** inside `backend/`:

```bash
cd backend
npx prisma generate
npx prisma db push
npm run seed
node scripts/enrich_phase3_data.js
node scripts/enrich_all_phases.js
```

> **WARNING:** `npm run seed` (`prisma/seed.js`) **wipes and resets database tables**. Only run it once on an empty new database — **never** run `seed.js` on a database that contains real data.

---

## Start Both Servers

Open two terminals in the repo root:

```bash
# Terminal 1 — Backend API (http://localhost:5000)
cd backend
npm run dev
```

```bash
# Terminal 2 — Frontend Vite App (http://localhost:3000)
cd frontend
npm run dev
```

- **Frontend URL:** `http://localhost:3000`
- **Backend Health Check:** `http://localhost:5000/api/health`

---

## Demo Login Credentials

Open **`http://localhost:3000/login`** and click any **1-Click Demo Sign In** card, or sign in manually with password **`Demo1234`**:

| Role | Name | Email | Notes |
| :--- | :--- | :--- | :--- |
| **Student** | Ahmed Khan | `student.ahmed@demo.com` | CS @ FAST-NUCES, GPA 3.60, Germany/Canada track |
| **Student** | Dr. Fatima Zahra | `student.fatima@demo.com` | Medicine @ KEMU, GPA 3.90, UK Chevening track |
| **Student** | Ali Raza | `student.ali@demo.com` | Business @ IBA, GPA 3.10, 0 prior sessions (1st Free Call flow) |
| **Mentor** | Sara Chen | `mentor.sara@demo.com` | DAAD Scholar @ TU Berlin |
| **Mentor** | Hassan Tariq | `mentor.hassan@demo.com` | Chevening Scholar @ LSE |
| **Admin** | Dr. Nadia Mansoor | `admin@demo.com` | Moderation Console, Queries, Mentor Trust & Scholarship Update Agent |

---

## Documentation
- [`DESIGN.md`](./DESIGN.md) — Meridian color tokens, typography, and motion spec
- [`docs/PLAN.md`](./docs/PLAN.md) — Phased project roadmap and guardrails
- [`docs/PROGRESS.md`](./docs/PROGRESS.md) — Step-by-step engineering and verification log
- [`docs/TEST_REPORT.md`](./docs/TEST_REPORT.md) — Playwright E2E audit report
- [`docs/PROJECT_REPORT.md`](./docs/PROJECT_REPORT.md) — Architecture & feature inventory report
