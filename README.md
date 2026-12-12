# HireTrack – Smart Recruitment & Applicant Tracking System

## 1. Project Description

HireTrack is a full-stack recruitment and applicant tracking application developed using the MERN stack. It provides a common platform for job seekers, recruiters, and administrators to manage the recruitment process.

Job seekers can explore job opportunities, apply for suitable positions, and track their applications. Recruiters can publish job openings, review candidates, and manage the hiring process. Administrators can monitor users, companies, jobs, and applications through a centralized dashboard.

The main goal of HireTrack is to make recruitment easier by bringing job searching, candidate management, and application tracking into one platform.

## 2. Features and Functionality

### Job Seeker
- Register and log in securely.
- Create and update personal profiles.
- Add skills, education, and work experience.
- Upload and manage resumes in PDF, DOC, or DOCX format.
- Search and filter job openings by keyword, location, job type, work mode, and experience level.
- View job descriptions and company information.
- Apply for jobs with a cover letter and resume.
- Track application status and interview details.
- Receive notifications about application updates.

### Recruiter
- Register and manage company profiles.
- Create, update, pause, and delete job postings.
- View applicants for published jobs.
- Search and filter applicants.
- Download candidate resumes.
- Shortlist or reject candidates.
- Update application status.
- Schedule interviews and manage interview details.
- View recruitment statistics through the dashboard.

### Administrator
- View overall platform statistics.
- Manage job seekers and recruiters.
- Activate or deactivate user accounts.
- Verify company profiles.
- Monitor job postings and applications.
- View analytics through dashboard charts.

### Other Features
- JWT-based authentication.
- Role-based access control.
- Password hashing using bcrypt.
- Resume upload validation using Multer.
- Prevention of duplicate job applications.
- Application status history.
- In-app notification system.
- Dashboard charts using Recharts.

## 3. Technologies Used

| Area | Technologies |
|---|---|
| Frontend | React.js, React Router DOM, Vite |
| Styling | Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| Database ODM | Mongoose |
| Authentication | JWT, bcrypt |
| API Communication | Axios |
| File Upload | Multer |
| Security | Helmet, CORS |
| Charts | Recharts |
| Icons | Lucide React |
| Version Control | Git and GitHub |
| AI Development Tools | Antigravity and CodeZero |

## 4. Application Architecture

HireTrack follows a client-server architecture using the MERN stack.

### Frontend
The frontend is developed using React and Vite. It contains reusable components, separate pages for each user role, and authentication context for managing user sessions. Axios is used to communicate with backend APIs.

### Backend
The backend is developed using Node.js and Express.js. It handles authentication, user requests, business logic, file uploads, and database operations.

### Database
MongoDB is used to store application data. Mongoose is used to define schemas and interact with the database.

The application uses the following main models:

- **User:** Stores user details, login credentials, and roles.
- **Company:** Stores company profile information.
- **Job:** Stores job posting details.
- **Application:** Stores candidate applications and their status history.
- **Notification:** Stores notifications for users.

### Project Structure

```text
hiretrack/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── seed/
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/
│   └── uploads/
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── utils/
│   └── package.json
├── .gitignore
├── package.json
└── README.md
```

### Application Workflow

User Interface → React Frontend → Express API → Controllers → Mongoose Models → MongoDB

The backend uses authentication and role-based authorization middleware to control access to protected operations.

## 5. Setup and Installation Instructions

### Prerequisites

- Node.js (v18 or later)
- npm
- MongoDB (local installation or MongoDB Atlas)
- Git
- Visual Studio Code or another code editor

### Clone the Repository

```bash
git clone https://github.com/santhiya-m24/HireTrack.git
cd HireTrack
```

### Install Dependencies

From the project root, run:

```bash
npm run install:all
```

### Configure Environment Variables

Create the environment files using the example files provided in the project.

Backend: `backend/.env`

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/hiretrack
JWT_SECRET=your_strong_secret_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

Frontend: `frontend/.env`

```env
VITE_API_URL=http://localhost:5000/api
```

Update the values according to your local MongoDB configuration.

Do not upload `.env` files or private credentials to GitHub.

## 6. Instructions to Run the Application

Make sure MongoDB is running before starting the application.

### Seed Sample Data (Optional)

From the project root:

```bash
npm run seed
```

### Start the Backend

Open a terminal in the project root and run:

```bash
npm run dev:backend
```

The backend API runs at:

`http://localhost:5000`

### Start the Frontend

Open another terminal in the project root and run:

```bash
npm run dev:frontend
```

Open the application in your browser:

`http://localhost:5173`

### Demo Accounts

After running the seed command, the following sample accounts can be used:

| Role | Email | Password |
|---|---|---|
| Job Seeker | alex@seeker.io | Password123! |
| Recruiter | recruiter@novatech.io | Password123! |
| Admin | admin@hiretrack.io | Password123! |

These are sample development accounts, not real user credentials.

## 7. Screenshots and Demonstration

Screenshots of the main application pages will be included here to demonstrate the working application.


1. Home page
2. Login page
3. Job seeker dashboard
4. Job search and job details
5. Recruiter dashboard
6. Admin dashboard
7.codezero demo

 screenshot references:

## 7. Screenshots

### Home Page
![Home Page](screenshots/home.png)

### Login Page
![Login Page](screenshots/login%20page.png)

### Job Seeker Dashboard
![Job Seeker Dashboard](screenshots/seeker%20dashboard.png)

### Job Search
![Job Search](screenshots/job%20search.png)

### Recruiter Dashboard
![Recruiter Dashboard](screenshots/recruiter%20dashboard.png)

### Admin Dashboard
![Admin Dashboard](screenshots/admin%20dashboard.png)
 
 ###codezero demo
 [codezero demo](screenshots/codezero%20demo.png)


## 8. AI Development Experience

AI-assisted development tools were used during the development of HireTrack.

**Antigravity:** Helped with the initial project structure and implementation of the application. Its output was reviewed and the application workflows were tested during development.

**CodeZero:** The CodeZero VS Code extension was used to explore the project structure and understand the existing implementation. It helped review the application architecture, authentication and authorization, backend APIs, and frontend functionality.

The suggestions provided by these tools were used as development assistance. The application was also run and its main workflows were checked independently.

## 9. Specific Tasks Performed Using CodeZero

The following four activities were carried out using CodeZero during the development and review of HireTrack.

Task 1 – Project Architecture Analysis
How CodeZero helped: Explored the frontend and backend folder structure, database models, API routes, and controllers.
Independent verification: Checked the suggested project structure against the actual source files.
Outcome: Understood how the frontend, backend, database, and different user roles are connected.

Task 2 – Authentication and Security Review
How CodeZero helped: Reviewed user registration, login, JWT authentication, password hashing, role-based access control, and protected routes.
Independent verification: Examined the authentication controllers, routes, and middleware in the project.
Outcome: Improved understanding of the authentication process and how access is controlled for different user roles.

Task 3 – Backend API Review
How CodeZero helped: Reviewed Express routes, controllers, request validation, database operations, error handling, and duplicate application prevention.
Independent verification: Checked the backend implementation and tested the major application workflows.
Outcome: Gained a better understanding of API processing, database interactions, and backend error handling.

Task 4 – Frontend Functionality Review
How CodeZero helped: Reviewed React pages, reusable components, routing, authentication context, API integration, and role-based dashboards.
Independent verification: Ran the application and manually checked the main workflows for different user roles.
Outcome: Understood how frontend components communicate with backend APIs and how users navigate through the application.
These activities helped me understand the existing codebase, review important application workflows, and verify the application's functionality.

## Project Status

The main HireTrack workflows have been run and checked during development, including registration, login, job searching, job posting, applying for jobs, recruiter applicant management, and admin operations.

## Author

**M. Santhiya**

MCA Final Year Student
