# HireTrack – Smart Recruitment & Applicant Tracking System

HireTrack is a full-stack **MERN (MongoDB, Express.js, React, Node.js)** recruitment and applicant tracking platform that connects job seekers, recruiters, and platform administrators through a role-based SaaS interface.

---

## Key Features

### Job Seeker
- Register, log in, and manage personal profile, skills, work experience, and education.
- Upload, replace, and download resumes (`PDF`, `DOC`, `DOCX` up to 5 MB via Multer).
- Search and filter open vacancies by keyword, location, job type, work mode, experience level, and sort order.
- View full job descriptions and company details, and apply with a cover letter and resume.
- Duplicate application prevention (enforced at both API level and MongoDB unique index).
- Track 6-stage application status history (`Applied`, `Under Review`, `Shortlisted`, `Interview Scheduled`, `Selected`, `Rejected`), interview schedules, and notifications.

### Recruiter
- Register and manage organization profile (`Company`).
- Create, edit, pause/close, and delete job postings.
- Filter applicants by job, status, or keyword, and securely download candidate resumes.
- Shortlist or reject candidates with one click, update status with notes, and schedule interview stages (round name, date/time, mode, meeting link/location, interviewer, outcome).
- Analytics dashboard powered by **Recharts**.

### Admin
- Platform-wide overview dashboard with **Recharts** visualizations (application funnel & user role distribution).
- Manage users and recruiters (activate/deactivate or delete accounts) and verify companies.
- Moderate all job postings and monitor all applications across the platform.

---

## Technology Stack

- **Frontend:** React 18, Vite, React Router DOM, Tailwind CSS, Axios, Recharts, Lucide React
- **Backend:** Node.js, Express.js, Mongoose, JWT (`jsonwebtoken`), `bcrypt`, Multer, Helmet, CORS
- **Database:** MongoDB

---

## Project Folder Structure

```text
hiretrack/
├── .env.example
├── .gitignore
├── package.json
├── README.md
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── tests/
│   │   └── api.test.js
│   ├── uploads/
│   │   └── resumes/
│   └── src/
│       ├── app.js
│       ├── server.js
│       ├── config/db.js
│       ├── controllers/
│       ├── middleware/
│       ├── models/
│       ├── routes/
│       ├── seed/seedData.js
│       └── utils/
└── frontend/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── postcss.config.js
    ├── tailwind.config.js
    ├── vite.config.js
    └── src/
        ├── api/axios.js
        ├── components/
        ├── context/AuthContext.jsx
        ├── pages/
        └── utils/formatters.js
```

---

## Installation & Execution Instructions

### Prerequisites
- **Node.js** v18+ (verified on v24.13.0)
- **npm** v9+
- **MongoDB** running locally on `mongodb://127.0.0.1:27017` (or a MongoDB Atlas URI)

### 1. Configure Environment Variables
Copy the example environment files and customize values if needed:

```bash
# Backend
cp backend/.env.example backend/.env

# Frontend
cp frontend/.env.example frontend/.env
```

`backend/.env`:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/hiretrack
JWT_SECRET=replace_with_a_strong_random_secret_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

`frontend/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

### 2. Install Dependencies
```bash
npm run install:all
```

### 3. Seed Sample Data (Recommended for Demo)
```bash
npm run seed
```

### 4. Run Backend & Frontend
Open two terminals in the project root:

```bash
# Terminal 1 – Backend API (http://localhost:5000)
npm run dev:backend

# Terminal 2 – Frontend Vite Dev Server (http://localhost:5173)
npm run dev:frontend
```

---

## Demo Instructions & Seeded Accounts

After running `npm run seed`, open `http://localhost:5173` and use the quick-fill demo buttons on the **Sign In** page (all demo accounts use password `Password123!`):

| Role | Email | Password | Capabilities to Explore |
| :--- | :--- | :--- | :--- |
| **Job Seeker** | `alex@seeker.io` | `Password123!` | Browse/filter jobs, upload resume, apply, view timeline & notifications |
| **Recruiter** | `recruiter@novatech.io` | `Password123!` | Manage NovaTech profile, post/edit jobs, review resumes, schedule interviews |
| **Admin** | `admin@hiretrack.io` | `Password123!` | View platform Recharts analytics, manage users, verify companies, moderate jobs |

### Suggested Walkthrough
1. Sign in as **Job Seeker** (`alex@seeker.io`) → inspect **Dashboard** charts → open **Browse Jobs** → apply to an open job.
2. Try applying to the same job a second time to verify duplicate prevention (`Already Applied` state / `409 Conflict`).
3. Sign in as **Recruiter** (`recruiter@novatech.io`) → open **Applicants** → download the candidate's resume → update status to `Shortlisted` → schedule an interview stage.
4. Sign back in as **Job Seeker** → check **Notifications** and **My Applications → Track** to see the live status timeline and interview schedule.
5. Sign in as **Admin** (`admin@hiretrack.io`) → inspect **Platform Overview**, **Manage Users**, **Manage Jobs**, and **All Applications**.

---

## Running Automated Tests

```bash
cd backend
npm test
```

The test suite (`backend/tests/api.test.js`) runs against a dedicated `hiretrack_test` MongoDB database and verifies health check, registration, duplicate email guards, login, role-based access control, job creation/search, Multer resume upload validation, duplicate application prevention, status transitions, interview scheduling, resume downloads, and role dashboards.

---

## API Overview

- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `PUT /api/auth/password`
- `PUT /api/users/profile`, `POST /api/users/resume`, `GET /api/users/resume`, `GET /api/users/dashboard/seeker`
- `GET /api/companies/my`, `PUT /api/companies/my`, `GET /api/companies/:id`
- `GET /api/jobs`, `GET /api/jobs/:id`, `GET /api/jobs/recruiter/my`, `GET /api/jobs/recruiter/dashboard`, `POST /api/jobs`, `PUT /api/jobs/:id`, `DELETE /api/jobs/:id`
- `POST /api/applications/job/:jobId`, `GET /api/applications/my`, `GET /api/applications/recruiter`, `GET /api/applications/:id`, `GET /api/applications/:id/resume`, `PATCH /api/applications/:id/status`, `PATCH /api/applications/:id/interview`
- `GET /api/notifications`, `PATCH /api/notifications/read-all`, `PATCH /api/notifications/:id/read`, `DELETE /api/notifications/:id`
- `GET /api/admin/stats`, `GET /api/admin/users`, `PATCH /api/admin/users/:id/toggle-status`, `DELETE /api/admin/users/:id`, `GET /api/admin/companies`, `PATCH /api/admin/companies/:id/verify`, `GET /api/admin/jobs`, `GET /api/admin/applications`

---

## Code0 VS Code Extension Development Log

> **Note:** The initial codebase was scaffolded outside VS Code, so **no Code0 extension usage has been claimed yet**. Before final submission, open this repository in VS Code with the **Code0 VS Code Extension by Frigga** active, perform 3–5 real development/review/refactoring sessions, independently verify each change, and record your actual logs below.

### Activity Template (Complete in VS Code with Code0)
1. **Architecture Review with Code0**
   - *How Code0 helped:* `<Describe prompt/session in Code0>`
   - *Independently verified:* `<What files/behaviors you inspected and tested>`
   - *Final outcome:* `<Result>`
2. **React Component Enhancement / Refactoring**
   - *How Code0 helped:* `<Describe>`
   - *Independently verified:* `<Describe>`
   - *Final outcome:* `<Result>`
3. **Express API & MongoDB Integration Check**
   - *How Code0 helped:* `<Describe>`
   - *Independently verified:* `<Describe>`
   - *Final outcome:* `<Result>`
4. **Debugging / Testing Assistance**
   - *How Code0 helped:* `<Describe>`
   - *Independently verified:* `<Describe>`
   - *Final outcome:* `<Result>`
