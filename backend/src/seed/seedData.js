const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const connectDB = require('../config/db');
const User = require('../models/User');
const Company = require('../models/Company');
const Job = require('../models/Job');
const Application = require('../models/Application');
const Notification = require('../models/Notification');
const { UPLOAD_DIR } = require('../middleware/uploadMiddleware');

const seedDatabase = async () => {
  try {
    await connectDB();

    await Promise.all([
      Notification.deleteMany({}),
      Application.deleteMany({}),
      Job.deleteMany({}),
      Company.deleteMany({}),
      User.deleteMany({})
    ]);

    // Create sample PDF resume files on disk so demo resume downloads work immediately
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
    const samplePdfBytes = Buffer.from(
      '%PDF-1.4\n1 0 obj<<>>endobj\n2 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n',
      'utf8'
    );
    const seekerResumeFile = 'demo_alex_rivera_resume.pdf';
    fs.writeFileSync(path.join(UPLOAD_DIR, seekerResumeFile), samplePdfBytes);

    // 1. Admin user
    await User.create({
      name: 'System Admin',
      email: 'admin@hiretrack.io',
      password: 'Password123!',
      role: 'admin',
      location: 'San Francisco, CA',
      headline: 'Platform Administrator'
    });

    // 2. Recruiters & Companies
    const recruiter1 = await User.create({
      name: 'Sarah Jenkins',
      email: 'recruiter@novatech.io',
      password: 'Password123!',
      role: 'recruiter',
      phone: '+1 (415) 555-0142',
      location: 'San Francisco, CA',
      headline: 'Talent Acquisition Lead at NovaTech'
    });

    const company1 = await Company.create({
      name: 'NovaTech Systems',
      industry: 'Cloud & SaaS',
      size: '201-500',
      website: 'https://novatech.example.com',
      location: 'San Francisco, CA',
      description:
        'NovaTech Systems builds developer infrastructure and real-time analytics platforms trusted by modern engineering teams.',
      recruiter: recruiter1._id,
      isVerified: true
    });
    recruiter1.company = company1._id;
    await recruiter1.save();

    const recruiter2 = await User.create({
      name: 'Marcus Vance',
      email: 'talent@finpulse.io',
      password: 'Password123!',
      role: 'recruiter',
      phone: '+1 (212) 555-0199',
      location: 'New York, NY',
      headline: 'Engineering Recruiter at FinPulse'
    });

    const company2 = await Company.create({
      name: 'FinPulse Labs',
      industry: 'FinTech',
      size: '51-200',
      website: 'https://finpulse.example.com',
      location: 'New York, NY',
      description:
        'FinPulse Labs delivers real-time treasury, payments orchestration, and fraud prevention tooling for digital businesses.',
      recruiter: recruiter2._id,
      isVerified: true
    });
    recruiter2.company = company2._id;
    await recruiter2.save();

    // 3. Job Seekers
    const seeker1 = await User.create({
      name: 'Alex Rivera',
      email: 'alex@seeker.io',
      password: 'Password123!',
      role: 'job_seeker',
      phone: '+1 (650) 555-0118',
      location: 'Austin, TX',
      headline: 'Full-Stack MERN Engineer | React, Node.js, MongoDB',
      bio: 'Product-focused software engineer with 4 years of experience building scalable web applications and REST APIs.',
      skills: ['React', 'Node.js', 'Express', 'MongoDB', 'Tailwind CSS', 'JWT', 'REST APIs'],
      experience: [
        {
          title: 'Software Engineer',
          company: 'BrightWave Digital',
          location: 'Austin, TX',
          startDate: '2023-03',
          endDate: 'Present',
          description: 'Built customer analytics dashboards in React and Node.js microservices.'
        }
      ],
      education: [
        {
          degree: 'B.S. in Computer Science',
          institution: 'University of Texas at Austin',
          year: '2022'
        }
      ],
      resume: {
        filename: seekerResumeFile,
        originalName: 'Alex_Rivera_Resume.pdf',
        mimeType: 'application/pdf',
        size: samplePdfBytes.length,
        path: `/uploads/resumes/${seekerResumeFile}`,
        uploadedAt: new Date()
      }
    });

    const seeker2 = await User.create({
      name: 'Priya Nair',
      email: 'priya@seeker.io',
      password: 'Password123!',
      role: 'job_seeker',
      phone: '+1 (206) 555-0174',
      location: 'Seattle, WA',
      headline: 'Frontend & UI Engineer | Design Systems & Data Visualization',
      bio: 'Frontend specialist passionate about accessible SaaS interfaces and interactive analytics.',
      skills: ['React', 'JavaScript', 'Tailwind CSS', 'Recharts', 'Figma', 'Vite'],
      resume: {
        filename: seekerResumeFile,
        originalName: 'Priya_Nair_Resume.pdf',
        mimeType: 'application/pdf',
        size: samplePdfBytes.length,
        path: `/uploads/resumes/${seekerResumeFile}`,
        uploadedAt: new Date()
      }
    });

    // 4. Jobs
    const jobs = await Job.insertMany([
      {
        title: 'Senior Full-Stack Engineer (MERN)',
        description:
          'Lead end-to-end product features across our React + Vite frontend and Node.js/MongoDB backend services. Collaborate with product designers and platform engineers to ship reliable, high-throughput SaaS workflows.',
        requirements: [
          '4+ years of production experience with React, Node.js, Express, and MongoDB',
          'Strong understanding of REST API design, JWT authentication, and query optimization',
          'Experience with Tailwind CSS and modern state management'
        ],
        responsibilities: [
          'Architect modular backend services and responsive frontend views',
          'Conduct code reviews and mentor mid-level engineers',
          'Improve observability, automated testing, and API latency'
        ],
        skills: ['React', 'Node.js', 'Express', 'MongoDB', 'Tailwind CSS'],
        category: 'Engineering',
        location: 'San Francisco, CA',
        workMode: 'Hybrid',
        jobType: 'Full-time',
        experienceLevel: 'Senior',
        salaryMin: 135000,
        salaryMax: 170000,
        currency: 'USD',
        openings: 2,
        status: 'Open',
        company: company1._id,
        recruiter: recruiter1._id,
        applicantsCount: 2
      },
      {
        title: 'Frontend React Developer',
        description:
          'Craft fast, accessible B2B dashboards and data visualizations using React, Tailwind CSS, and Recharts.',
        requirements: [
          '2+ years building React single-page applications',
          'Proficiency with modern JavaScript (ES6+), Vite, and REST APIs',
          'Eye for clean SaaS typography, spacing, and responsive layouts'
        ],
        responsibilities: [
          'Build reusable UI components and interactive analytics charts',
          'Partner with backend engineers on API contracts'
        ],
        skills: ['React', 'JavaScript', 'Tailwind CSS', 'Recharts', 'Vite'],
        category: 'Engineering',
        location: 'Remote (US)',
        workMode: 'Remote',
        jobType: 'Full-time',
        experienceLevel: 'Mid',
        salaryMin: 105000,
        salaryMax: 130000,
        currency: 'USD',
        openings: 1,
        status: 'Open',
        company: company1._id,
        recruiter: recruiter1._id,
        applicantsCount: 1
      },
      {
        title: 'Backend Node.js Engineer',
        description:
          'Design and scale payment webhook pipelines, ledger APIs, and role-based access control services using Node.js and MongoDB.',
        requirements: [
          '3+ years with Node.js and Express.js',
          'Deep familiarity with MongoDB indexing and aggregation pipelines',
          'Strong security mindset around authentication and data validation'
        ],
        responsibilities: [
          'Own API endpoints, data models, and automated integration tests',
          'Ensure high availability and clean error handling'
        ],
        skills: ['Node.js', 'Express', 'MongoDB', 'JWT', 'REST APIs'],
        category: 'Engineering',
        location: 'New York, NY',
        workMode: 'Hybrid',
        jobType: 'Full-time',
        experienceLevel: 'Mid',
        salaryMin: 120000,
        salaryMax: 150000,
        currency: 'USD',
        openings: 2,
        status: 'Open',
        company: company2._id,
        recruiter: recruiter2._id,
        applicantsCount: 1
      },
      {
        title: 'Product Designer (SaaS Workflows)',
        description:
          'Shape intuitive candidate pipelines, recruitment analytics, and hiring manager workflows for FinPulse.',
        requirements: [
          'Portfolio showcasing enterprise or B2B SaaS web applications',
          'Fluency in Figma and design system governance'
        ],
        responsibilities: [
          'Lead user research and end-to-end UX flows',
          'Deliver polished prototypes and collaborate with frontend engineers'
        ],
        skills: ['Figma', 'Design Systems', 'UX Research', 'Prototyping'],
        category: 'Design',
        location: 'New York, NY',
        workMode: 'On-site',
        jobType: 'Full-time',
        experienceLevel: 'Mid',
        salaryMin: 110000,
        salaryMax: 135000,
        currency: 'USD',
        openings: 1,
        status: 'Open',
        company: company2._id,
        recruiter: recruiter2._id,
        applicantsCount: 0
      },
      {
        title: 'Software Engineering Intern',
        description:
          'Join NovaTech for a 12-week summer internship working alongside senior engineers on full-stack web features.',
        requirements: [
          'Currently pursuing a degree in Computer Science or related field',
          'Familiarity with JavaScript, React, or Node.js'
        ],
        responsibilities: [
          'Ship production pull requests with mentorship',
          'Write unit and integration tests for new endpoints'
        ],
        skills: ['JavaScript', 'React', 'Node.js', 'Git'],
        category: 'Engineering',
        location: 'San Francisco, CA',
        workMode: 'On-site',
        jobType: 'Internship',
        experienceLevel: 'Entry',
        salaryMin: 45000,
        salaryMax: 60000,
        currency: 'USD',
        openings: 3,
        status: 'Open',
        company: company1._id,
        recruiter: recruiter1._id,
        applicantsCount: 0
      }
    ]);

    // 5. Sample Applications across statuses
    const app1 = await Application.create({
      job: jobs[0]._id,
      applicant: seeker1._id,
      recruiter: recruiter1._id,
      company: company1._id,
      status: 'Interview Scheduled',
      coverLetter:
        'Excited to bring 4 years of MERN stack experience building scalable SaaS dashboards to NovaTech.',
      resumeSnapshot: seeker1.resume,
      recruiterNotes: 'Strong MERN background and clean API project history.',
      interviewStage: {
        stageName: 'Technical System Design Round',
        scheduledAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        mode: 'Video',
        meetingLinkOrLocation: 'https://meet.novatech.example.com/alex-round-2',
        interviewerName: 'Daniel Cho (Staff Engineer)',
        notes: 'Focus on MongoDB schema design and React performance.',
        outcome: 'Pending'
      },
      statusHistory: [
        { status: 'Applied', changedBy: seeker1._id, note: 'Application submitted by candidate' },
        { status: 'Under Review', changedBy: recruiter1._id, note: 'Initial resume screen passed' },
        { status: 'Shortlisted', changedBy: recruiter1._id, note: 'Shortlisted by hiring manager' },
        {
          status: 'Interview Scheduled',
          changedBy: recruiter1._id,
          note: 'Technical System Design Round scheduled'
        }
      ]
    });

    const app2 = await Application.create({
      job: jobs[1]._id,
      applicant: seeker1._id,
      recruiter: recruiter1._id,
      company: company1._id,
      status: 'Shortlisted',
      coverLetter: 'I specialize in React, Tailwind CSS, and Recharts analytics views.',
      resumeSnapshot: seeker1.resume,
      recruiterNotes: 'Great UI/data visualization experience.',
      statusHistory: [
        { status: 'Applied', changedBy: seeker1._id, note: 'Application submitted by candidate' },
        { status: 'Shortlisted', changedBy: recruiter1._id, note: 'Shortlisted for hiring manager review' }
      ]
    });

    const app3 = await Application.create({
      job: jobs[2]._id,
      applicant: seeker1._id,
      recruiter: recruiter2._id,
      company: company2._id,
      status: 'Under Review',
      coverLetter: 'Interested in building high-reliability Node.js backend APIs at FinPulse.',
      resumeSnapshot: seeker1.resume,
      statusHistory: [
        { status: 'Applied', changedBy: seeker1._id, note: 'Application submitted by candidate' },
        { status: 'Under Review', changedBy: recruiter2._id, note: 'Moved to engineering review' }
      ]
    });

    await Application.create({
      job: jobs[0]._id,
      applicant: seeker2._id,
      recruiter: recruiter1._id,
      company: company1._id,
      status: 'Applied',
      coverLetter: 'Looking forward to contributing to NovaTech frontend and full-stack initiatives.',
      resumeSnapshot: seeker2.resume,
      statusHistory: [
        { status: 'Applied', changedBy: seeker2._id, note: 'Application submitted by candidate' }
      ]
    });

    // 6. Notifications
    await Notification.insertMany([
      {
        recipient: seeker1._id,
        title: 'Interview Stage Updated',
        message: 'Technical System Design Round scheduled for Senior Full-Stack Engineer (MERN).',
        type: 'interview_scheduled',
        relatedApplication: app1._id,
        relatedJob: jobs[0]._id,
        isRead: false
      },
      {
        recipient: seeker1._id,
        title: 'Application Status: Shortlisted',
        message: 'Your application for Frontend React Developer is now Shortlisted.',
        type: 'status_updated',
        relatedApplication: app2._id,
        relatedJob: jobs[1]._id,
        isRead: false
      },
      {
        recipient: seeker1._id,
        title: 'Application Status: Under Review',
        message: 'Your application for Backend Node.js Engineer is now Under Review.',
        type: 'status_updated',
        relatedApplication: app3._id,
        relatedJob: jobs[2]._id,
        isRead: true
      },
      {
        recipient: recruiter1._id,
        title: 'New Job Application',
        message: 'Priya Nair applied for Senior Full-Stack Engineer (MERN)',
        type: 'application_submitted',
        relatedJob: jobs[0]._id,
        isRead: false
      }
    ]);

    console.log('HireTrack database seeded successfully!');
    console.log('Demo Accounts (Password: Password123!):');
    console.log('  Admin:     admin@hiretrack.io');
    console.log('  Recruiter: recruiter@novatech.io | talent@finpulse.io');
    console.log('  Seeker:    alex@seeker.io | priya@seeker.io');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedDatabase();
