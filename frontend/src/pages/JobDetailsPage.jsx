import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  Calendar,
  CheckCircle2,
  DollarSign,
  Globe,
  MapPin,
  Upload,
  Users
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/layout/Navbar';
import DashboardLayout from '../components/layout/DashboardLayout';
import LoadingSpinner from '../components/common/LoadingSpinner';
import StatusBadge from '../components/common/StatusBadge';
import Modal from '../components/common/Modal';
import { formatCurrencyRange, formatDate } from '../utils/formatters';

const JobDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, refreshUser } = useAuth();

  const [job, setJob] = useState(null);
  const [hasApplied, setHasApplied] = useState(false);
  const [myApplication, setMyApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [resumeFile, setResumeFile] = useState(null);
  const [applying, setApplying] = useState(false);
  const [applyError, setApplyError] = useState('');
  const [applySuccess, setApplySuccess] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get(`/jobs/${id}`)
      .then(({ data }) => {
        if (!active) return;
        setJob(data.job);
        setHasApplied(Boolean(data.hasApplied));
        setMyApplication(data.myApplication || null);
      })
      .catch((err) => {
        if (active) setError(err.response?.data?.message || 'Job not found');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const handleApplySubmit = async (e) => {
    e.preventDefault();
    setApplyError('');
    setApplying(true);
    try {
      const formData = new FormData();
      formData.append('coverLetter', coverLetter);
      if (resumeFile) {
        formData.append('resume', resumeFile);
      }

      const { data } = await api.post(`/applications/job/${job._id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setHasApplied(true);
      setMyApplication(data.application);
      setJob((prev) => ({ ...prev, applicantsCount: (prev.applicantsCount || 0) + 1 }));
      setApplySuccess('Application submitted successfully!');
      setApplyModalOpen(false);
      refreshUser();
    } catch (err) {
      setApplyError(
        err.response?.data?.message || 'Could not submit application. Please check your resume.'
      );
    } finally {
      setApplying(false);
    }
  };

  const innerContent = loading ? (
    <LoadingSpinner label="Loading job details..." />
  ) : error || !job ? (
    <div className="card p-8 text-center">
      <p className="text-base font-semibold text-rose-700">{error || 'Job not found'}</p>
      <Link to="/jobs" className="btn-secondary mt-4">
        Back to Job Listings
      </Link>
    </div>
  ) : (
    <div className="space-y-6">
      <Link
        to="/jobs"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Open Positions
      </Link>

      {applySuccess && (
        <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <span className="flex items-center gap-2 font-medium">
            <CheckCircle2 className="h-4 w-4" />
            {applySuccess}
          </span>
          <Link to="/seeker/applications" className="font-semibold underline">
            Track Application
          </Link>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Job Details */}
        <div className="space-y-6 lg:col-span-2">
          <div className="card p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-violet-700">
                    {job.company?.name}
                  </span>
                  <StatusBadge status={job.status} />
                </div>
                <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">{job.title}</h1>
              </div>

              {!isAuthenticated ? (
                <button
                  type="button"
                  onClick={() => navigate('/login')}
                  className="btn-primary"
                >
                  Sign In to Apply
                </button>
              ) : user.role === 'job_seeker' ? (
                hasApplied ? (
                  <div className="flex flex-col items-end gap-1">
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-sm font-semibold text-emerald-700">
                      <CheckCircle2 className="h-4 w-4" />
                      Applied ({myApplication?.status || 'Applied'})
                    </span>
                    <Link
                      to="/seeker/applications"
                      className="text-xs font-semibold text-violet-700 hover:underline"
                    >
                      View Application Status
                    </Link>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={job.status !== 'Open'}
                    onClick={() => {
                      setApplyError('');
                      setApplyModalOpen(true);
                    }}
                    className="btn-primary"
                  >
                    {job.status === 'Open' ? 'Apply Now' : 'Applications Closed'}
                  </button>
                )
              ) : null}
            </div>

            <div className="mt-5 grid gap-3 border-y border-slate-200 py-4 text-sm text-slate-600 sm:grid-cols-2 lg:grid-cols-4">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-slate-400" />
                <span>
                  {job.location} ({job.workMode})
                </span>
              </div>
              <div className="flex items-center gap-2">
                <DollarSign className="h-4 w-4 text-slate-400" />
                <span className="font-semibold text-slate-800">
                  {formatCurrencyRange(job.salaryMin, job.salaryMax, job.currency)}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-slate-400" />
                <span>
                  {job.openings} opening{job.openings > 1 ? 's' : ''} • {job.applicantsCount}{' '}
                  applied
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-slate-400" />
                <span>Posted {formatDate(job.createdAt)}</span>
              </div>
            </div>

            <div className="mt-6 space-y-6">
              <div>
                <h2 className="text-base font-bold text-slate-900">Role Overview</h2>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                  {job.description}
                </p>
              </div>

              {job.responsibilities?.length > 0 && (
                <div>
                  <h2 className="text-base font-bold text-slate-900">Key Responsibilities</h2>
                  <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-slate-600">
                    {job.responsibilities.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}

              {job.requirements?.length > 0 && (
                <div>
                  <h2 className="text-base font-bold text-slate-900">Requirements</h2>
                  <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-slate-600">
                    {job.requirements.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}

              {job.skills?.length > 0 && (
                <div>
                  <h2 className="text-base font-bold text-slate-900">Required Skills</h2>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {job.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Company Sidebar */}
        <div className="space-y-6">
          <div className="card p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-900">
                <Building2 className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">{job.company?.name}</h2>
                <p className="text-xs text-slate-500">
                  {job.company?.industry} • {job.company?.size} employees
                </p>
              </div>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-slate-600">
              {job.company?.description || 'No company bio provided yet.'}
            </p>

            <div className="mt-4 space-y-2 border-t border-slate-200 pt-4 text-xs text-slate-600">
              <p className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-slate-400" />
                {job.company?.location}
              </p>
              {job.company?.website && (
                <a
                  href={job.company.website}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 font-medium text-violet-700 hover:underline"
                >
                  <Globe className="h-3.5 w-3.5" />
                  {job.company.website}
                </a>
              )}
            </div>
          </div>

          <div className="card p-6 text-sm">
            <h3 className="font-bold text-slate-900">Job Summary</h3>
            <dl className="mt-3 space-y-2.5 text-xs">
              <div className="flex justify-between">
                <dt className="text-slate-500">Department</dt>
                <dd className="font-semibold text-slate-800">{job.category}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Employment Type</dt>
                <dd className="font-semibold text-slate-800">{job.jobType}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Experience</dt>
                <dd className="font-semibold text-slate-800">{job.experienceLevel}</dd>
              </div>
              {job.deadline && (
                <div className="flex justify-between">
                  <dt className="text-slate-500">Deadline</dt>
                  <dd className="font-semibold text-slate-800">{formatDate(job.deadline)}</dd>
                </div>
              )}
            </dl>
          </div>
        </div>
      </div>

      {/* Apply Modal */}
      <Modal
        isOpen={applyModalOpen}
        onClose={() => setApplyModalOpen(false)}
        title={`Apply for ${job.title}`}
        subtitle={`${job.company?.name} • ${job.location}`}
      >
        <form onSubmit={handleApplySubmit} className="space-y-4">
          {applyError && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
              {applyError}
            </div>
          )}

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
            <p className="font-semibold text-slate-800">Resume Attachment</p>
            {user?.resume?.originalName ? (
              <p className="mt-1 text-xs text-slate-600">
                Profile resume on file:{' '}
                <span className="font-semibold text-emerald-700">{user.resume.originalName}</span>.
                You can apply with this file or upload a different one below.
              </p>
            ) : (
              <p className="mt-1 text-xs text-amber-700">
                No resume found in your profile. Please upload a PDF, DOC, or DOCX file below.
              </p>
            )}
            <label className="mt-3 flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 bg-white px-4 py-3 text-xs font-semibold text-slate-700 hover:border-violet-400">
              <Upload className="h-4 w-4 text-violet-700" />
              <span>{resumeFile ? resumeFile.name : 'Upload New Resume (PDF/DOC/DOCX, max 5MB)'}</span>
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                className="hidden"
                onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
              />
            </label>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Cover Letter / Note to Recruiter (Optional)
            </label>
            <textarea
              rows={4}
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
              className="input-field"
              placeholder="Briefly highlight your relevant experience and why you are a great fit..."
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setApplyModalOpen(false)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" disabled={applying} className="btn-primary">
              {applying ? 'Submitting...' : 'Submit Application'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );

  if (isAuthenticated) {
    return <DashboardLayout>{innerContent}</DashboardLayout>;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">{innerContent}</main>
    </div>
  );
};

export default JobDetailsPage;
