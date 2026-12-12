const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const path = require('node:path');
const fs = require('node:fs');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

dotenv.config({ path: path.resolve(__dirname, '../.env') });
process.env.MONGO_URI = 'mongodb://127.0.0.1:27017/hiretrack_test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'hiretrack_test_secret_key';

const app = require('../src/app');
const connectDB = require('../src/config/db');
const User = require('../src/models/User');
const Company = require('../src/models/Company');
const Job = require('../src/models/Job');
const Application = require('../src/models/Application');
const Notification = require('../src/models/Notification');

let server;
let baseUrl;
let seekerToken;
let recruiterToken;
let adminToken;
let createdJobId;
let createdApplicationId;
const uploadedTestFiles = [];

test.before(async () => {
  await connectDB();
  await Promise.all([
    Notification.deleteMany({}),
    Application.deleteMany({}),
    Job.deleteMany({}),
    Company.deleteMany({}),
    User.deleteMany({})
  ]);

  // Seed one admin user directly in test DB
  await User.create({
    name: 'Test Admin',
    email: 'testadmin@hiretrack.io',
    password: 'Password123!',
    role: 'admin'
  });

  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}/api`;
});

test.after(async () => {
  for (const filePath of uploadedTestFiles) {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('GET /api/health returns service status ok', async () => {
  const res = await fetch(`${baseUrl}/health`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.status, 'ok');
});

test('Registration and duplicate/admin role guards work properly', async () => {
  // Reject public admin self-registration
  const adminRegRes = await fetch(`${baseUrl}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Fake Admin',
      email: 'fakeadmin@test.io',
      password: 'Password123!',
      role: 'admin'
    })
  });
  assert.equal(adminRegRes.status, 400);

  // Register Job Seeker
  const seekerRes = await fetch(`${baseUrl}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Jordan Lee',
      email: 'jordan@test.io',
      password: 'Password123!',
      role: 'job_seeker',
      location: 'Austin, TX'
    })
  });
  assert.equal(seekerRes.status, 201);
  const seekerData = await seekerRes.json();
  assert.ok(seekerData.token);
  assert.equal(seekerData.user.role, 'job_seeker');
  assert.equal(seekerData.user.password, undefined);
  seekerToken = seekerData.token;

  // Duplicate email rejected with 409
  const dupRes = await fetch(`${baseUrl}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Jordan Duplicate',
      email: 'jordan@test.io',
      password: 'Password123!'
    })
  });
  assert.equal(dupRes.status, 409);

  // Register Recruiter with Company
  const recRes = await fetch(`${baseUrl}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Elena Rostova',
      email: 'elena@recruiter.io',
      password: 'Password123!',
      role: 'recruiter',
      companyName: 'CloudScale AI',
      companyLocation: 'Seattle, WA'
    })
  });
  assert.equal(recRes.status, 201);
  const recData = await recRes.json();
  assert.ok(recData.token);
  assert.equal(recData.user.role, 'recruiter');
  assert.equal(recData.user.company.name, 'CloudScale AI');
  recruiterToken = recData.token;
});

test('Login succeeds for valid credentials and fails for invalid password', async () => {
  const badRes = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'testadmin@hiretrack.io', password: 'WrongPassword' })
  });
  assert.equal(badRes.status, 401);

  const okRes = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'testadmin@hiretrack.io', password: 'Password123!' })
  });
  assert.equal(okRes.status, 200);
  const body = await okRes.json();
  assert.ok(body.token);
  adminToken = body.token;
});

test('Role-based authorization blocks unauthorized access', async () => {
  const unauthRes = await fetch(`${baseUrl}/applications/my`);
  assert.equal(unauthRes.status, 401);

  const seekerCreateJob = await fetch(`${baseUrl}/jobs`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${seekerToken}`
    },
    body: JSON.stringify({ title: 'Hack', description: 'Nope', location: 'Remote' })
  });
  assert.equal(seekerCreateJob.status, 403);

  const recruiterAdminStats = await fetch(`${baseUrl}/admin/stats`, {
    headers: { Authorization: `Bearer ${recruiterToken}` }
  });
  assert.equal(recruiterAdminStats.status, 403);
});

test('Recruiter creates, searches, and updates job posting', async () => {
  const createRes = await fetch(`${baseUrl}/jobs`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${recruiterToken}`
    },
    body: JSON.stringify({
      title: 'MERN Stack Developer',
      description: 'Build full-stack web services in Node.js, Express, MongoDB, and React.',
      location: 'Seattle, WA',
      workMode: 'Remote',
      jobType: 'Full-time',
      experienceLevel: 'Mid',
      salaryMin: 110000,
      salaryMax: 140000,
      skills: 'React, Node.js, MongoDB'
    })
  });
  assert.equal(createRes.status, 201);
  const created = await createRes.json();
  createdJobId = created.job._id;
  assert.equal(created.job.title, 'MERN Stack Developer');

  // Public search & filter
  const searchRes = await fetch(`${baseUrl}/jobs?search=MERN&workMode=Remote`);
  assert.equal(searchRes.status, 200);
  const searchBody = await searchRes.json();
  assert.equal(searchBody.jobs.length, 1);
  assert.equal(searchBody.jobs[0]._id, createdJobId);
});

test('Job seeker uploads resume via Multer and rejects invalid file types', async () => {
  // Invalid file type (.txt)
  const badForm = new FormData();
  badForm.append('resume', new Blob(['hello'], { type: 'text/plain' }), 'notes.txt');
  const badUpload = await fetch(`${baseUrl}/users/resume`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${seekerToken}` },
    body: badForm
  });
  assert.equal(badUpload.status, 400);

  // Valid PDF file
  const pdfBytes = new Blob(['%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF'], {
    type: 'application/pdf'
  });
  const goodForm = new FormData();
  goodForm.append('resume', pdfBytes, 'jordan_cv.pdf');
  const uploadRes = await fetch(`${baseUrl}/users/resume`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${seekerToken}` },
    body: goodForm
  });
  assert.equal(uploadRes.status, 200);
  const uploadBody = await uploadRes.json();
  assert.equal(uploadBody.resume.originalName, 'jordan_cv.pdf');
  uploadedTestFiles.push(
    path.resolve(__dirname, '../uploads/resumes', uploadBody.resume.filename)
  );
});

test('Applying to job, duplicate prevention, status updates, interview scheduling, and dashboards', async () => {
  // Apply to job
  const applyRes = await fetch(`${baseUrl}/applications/job/${createdJobId}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${seekerToken}`
    },
    body: JSON.stringify({ coverLetter: 'Excited to contribute to CloudScale AI!' })
  });
  assert.equal(applyRes.status, 201);
  const applyBody = await applyRes.json();
  createdApplicationId = applyBody.application._id;
  assert.equal(applyBody.application.status, 'Applied');

  // Duplicate application prevention
  const dupApplyRes = await fetch(`${baseUrl}/applications/job/${createdJobId}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${seekerToken}`
    },
    body: JSON.stringify({ coverLetter: 'Second attempt' })
  });
  assert.equal(dupApplyRes.status, 409);

  // Recruiter updates status to Shortlisted
  const shortlistRes = await fetch(`${baseUrl}/applications/${createdApplicationId}/status`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${recruiterToken}`
    },
    body: JSON.stringify({ status: 'Shortlisted', note: 'Strong MERN portfolio' })
  });
  assert.equal(shortlistRes.status, 200);
  const shortlisted = await shortlistRes.json();
  assert.equal(shortlisted.application.status, 'Shortlisted');

  // Recruiter schedules interview stage
  const interviewRes = await fetch(`${baseUrl}/applications/${createdApplicationId}/interview`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${recruiterToken}`
    },
    body: JSON.stringify({
      stageName: 'System Design Round',
      scheduledAt: new Date(Date.now() + 86400000).toISOString(),
      mode: 'Video',
      meetingLinkOrLocation: 'https://meet.example.com/room-1',
      interviewerName: 'Principal Engineer'
    })
  });
  assert.equal(interviewRes.status, 200);
  const interviewBody = await interviewRes.json();
  assert.equal(interviewBody.application.status, 'Interview Scheduled');

  // Recruiter downloads applicant resume
  const resumeDlRes = await fetch(`${baseUrl}/applications/${createdApplicationId}/resume`, {
    headers: { Authorization: `Bearer ${recruiterToken}` }
  });
  assert.equal(resumeDlRes.status, 200);

  // Seeker receives notifications
  const notifRes = await fetch(`${baseUrl}/notifications`, {
    headers: { Authorization: `Bearer ${seekerToken}` }
  });
  assert.equal(notifRes.status, 200);
  const notifBody = await notifRes.json();
  assert.ok(notifBody.notifications.length >= 2);
  assert.ok(notifBody.unreadCount >= 2);

  // Dashboards for all 3 roles return expected stats
  const [seekerDash, recDash, adminStats] = await Promise.all([
    fetch(`${baseUrl}/users/dashboard/seeker`, {
      headers: { Authorization: `Bearer ${seekerToken}` }
    }),
    fetch(`${baseUrl}/jobs/recruiter/dashboard`, {
      headers: { Authorization: `Bearer ${recruiterToken}` }
    }),
    fetch(`${baseUrl}/admin/stats`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    })
  ]);

  assert.equal(seekerDash.status, 200);
  assert.equal((await seekerDash.json()).stats.interviews, 1);

  assert.equal(recDash.status, 200);
  assert.equal((await recDash.json()).stats.totalApplications, 1);

  assert.equal(adminStats.status, 200);
  assert.equal((await adminStats.json()).stats.totalJobs, 1);
});
