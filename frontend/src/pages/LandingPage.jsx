import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Users
} from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import api from '../api/axios';
import { formatCurrencyRange, getDashboardPathForRole } from '../utils/formatters';
import { useAuth } from '../context/AuthContext';

const LandingPage = () => {
  const [featuredJobs, setFeaturedJobs] = useState([]);
  const { user, isAuthenticated } = useAuth();

  useEffect(() => {
    api
      .get('/jobs?limit=4&status=Open')
      .then(({ data }) => setFeaturedJobs(data.jobs || []))
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-violet-200 bg-violet-50 px-3.5 py-1 text-xs font-semibold text-violet-700">
                <Sparkles className="h-3.5 w-3.5" />
                Smart Recruitment &amp; Applicant Tracking System
              </div>
              <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
                Hire faster. Track every stage.{' '}
                <span className="bg-gradient-to-r from-blue-900 to-violet-700 bg-clip-text text-transparent">
                  Land your next role.
                </span>
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                HireTrack connects ambitious job seekers with modern hiring teams through structured
                application tracking, interview stage scheduling, resume management, and real-time
                recruitment analytics.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/jobs" className="btn-primary px-6 py-3 text-base">
                  <Search className="h-4 w-4" />
                  Explore Open Jobs
                </Link>
                {isAuthenticated ? (
                  <Link
                    to={getDashboardPathForRole(user.role)}
                    className="btn-secondary px-6 py-3 text-base"
                  >
                    Go to Dashboard
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                ) : (
                  <Link to="/register" className="btn-secondary px-6 py-3 text-base">
                    Create Free Account
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                )}
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-6 text-sm text-slate-500">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  6-Stage Application Tracking
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Resume Upload &amp; Preview
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Role-Based Dashboards
                </span>
              </div>
            </div>

            {/* Pipeline Preview Card */}
            <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-900 via-blue-950 to-violet-950 p-6 text-white shadow-xl">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-violet-300">
                    Live ATS Pipeline
                  </p>
                  <p className="mt-0.5 text-lg font-bold">End-to-End Hiring Workflow</p>
                </div>
                <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300">
                  Real-time Sync
                </span>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {[
                  { label: 'Applied', desc: 'Resume & cover letter captured' },
                  { label: 'Under Review', desc: 'Recruiter screening in progress' },
                  { label: 'Shortlisted', desc: 'Top matches highlighted' },
                  { label: 'Interview Scheduled', desc: 'Round, link & interviewer set' },
                  { label: 'Selected', desc: 'Offer-ready candidate' },
                  { label: 'Notifications', desc: 'Instant candidate alerts' }
                ].map((step, idx) => (
                  <div
                    key={step.label}
                    className="rounded-xl border border-white/10 bg-white/5 p-3.5 backdrop-blur-sm"
                  >
                    <p className="text-[11px] font-bold text-violet-300">0{idx + 1}</p>
                    <p className="mt-1 text-sm font-semibold">{step.label}</p>
                    <p className="mt-1 text-xs text-slate-300">{step.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Role Capabilities */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Built for Every Role in the Hiring Lifecycle
          </h2>
          <p className="mt-2 text-sm text-slate-600 sm:text-base">
            Dedicated workflows and Recharts analytics tailored to candidates, recruiters, and admins.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          <div className="card p-6">
            <div className="inline-flex rounded-xl bg-blue-50 p-3 text-blue-900">
              <Briefcase className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-slate-900">For Job Seekers</h3>
            <p className="mt-2 text-sm text-slate-600">
              Build your profile, upload PDF/DOCX resumes, filter opportunities, and track every
              status change and scheduled interview in real time.
            </p>
          </div>
          <div className="card p-6">
            <div className="inline-flex rounded-xl bg-violet-50 p-3 text-violet-700">
              <Users className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-slate-900">For Recruiters</h3>
            <p className="mt-2 text-sm text-slate-600">
              Manage company branding, publish vacancies, review candidate resumes, shortlist or
              reject applicants, and schedule interview rounds.
            </p>
          </div>
          <div className="card p-6">
            <div className="inline-flex rounded-xl bg-emerald-50 p-3 text-emerald-700">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-slate-900">For Administrators</h3>
            <p className="mt-2 text-sm text-slate-600">
              Monitor platform-wide hiring velocity, verify companies, manage user accounts, and
              oversee job postings and applications.
            </p>
          </div>
        </div>
      </section>

      {/* Featured Open Jobs */}
      <section className="border-t border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Latest Open Positions</h2>
              <p className="mt-1 text-sm text-slate-600">
                Live roles directly from the HireTrack MongoDB database.
              </p>
            </div>
            <Link to="/jobs" className="btn-secondary">
              View All Jobs <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {featuredJobs.length === 0 ? (
              <p className="text-sm text-slate-500">
                No open jobs found yet. Sign up as a recruiter to post the first role.
              </p>
            ) : (
              featuredJobs.map((job) => (
                <Link
                  key={job._id}
                  to={`/jobs/${job._id}`}
                  className="card group p-5 transition hover:border-violet-300 hover:shadow-md"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-violet-700">
                        {job.company?.name || 'Company'}
                      </p>
                      <h3 className="mt-1 text-lg font-bold text-slate-900 group-hover:text-violet-700">
                        {job.title}
                      </h3>
                    </div>
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                      {job.jobType}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {job.location} ({job.workMode})
                    </span>
                    <span className="font-semibold text-slate-700">
                      {formatCurrencyRange(job.salaryMin, job.salaryMax, job.currency)}
                    </span>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {(job.skills || []).slice(0, 4).map((skill) => (
                      <span
                        key={skill}
                        className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-slate-50 py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <p className="font-semibold text-slate-700">
            HireTrack – Smart Recruitment &amp; Applicant Tracking System
          </p>
          <p>Built with React, Vite, Tailwind CSS, Express.js &amp; MongoDB</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
