import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Calendar, Check, Download, Search, Users, X } from 'lucide-react';
import api, { downloadAuthorizedFile } from '../../api/axios';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import { APPLICATION_STATUSES, formatDate, formatDateTime } from '../../utils/formatters';

const ApplicantsPage = () => {
  const [searchParams] = useSearchParams();
  const [applications, setApplications] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const [jobFilter, setJobFilter] = useState(searchParams.get('jobId') || 'all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');

  // Status modal state
  const [statusModalApp, setStatusModalApp] = useState(null);
  const [newStatus, setNewStatus] = useState('Under Review');
  const [statusNote, setStatusNote] = useState('');
  const [recruiterNotes, setRecruiterNotes] = useState('');
  const [savingStatus, setSavingStatus] = useState(false);

  // Interview modal state
  const [interviewModalApp, setInterviewModalApp] = useState(null);
  const [interviewForm, setInterviewForm] = useState({
    stageName: 'Technical Interview',
    scheduledAt: '',
    mode: 'Video',
    meetingLinkOrLocation: '',
    interviewerName: '',
    notes: '',
    outcome: 'Pending'
  });
  const [savingInterview, setSavingInterview] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (jobFilter !== 'all') params.set('jobId', jobFilter);
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (search.trim()) params.set('search', search.trim());

      const [appsRes, jobsRes] = await Promise.all([
        api.get(`/applications/recruiter?${params.toString()}`),
        api.get('/jobs/recruiter/my')
      ]);
      setApplications(appsRes.data.applications || []);
      setJobs(jobsRes.data.jobs || []);
    } finally {
      setLoading(false);
    }
  }, [jobFilter, statusFilter, search]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const quickUpdateStatus = async (appId, targetStatus) => {
    const { data } = await api.patch(`/applications/${appId}/status`, {
      status: targetStatus,
      note: `Quick action: marked ${targetStatus}`
    });
    setApplications((prev) => prev.map((a) => (a._id === appId ? data.application : a)));
  };

  const openStatusModal = (app) => {
    setStatusModalApp(app);
    setNewStatus(app.status);
    setStatusNote('');
    setRecruiterNotes(app.recruiterNotes || '');
  };

  const handleStatusSave = async (e) => {
    e.preventDefault();
    setSavingStatus(true);
    try {
      const { data } = await api.patch(`/applications/${statusModalApp._id}/status`, {
        status: newStatus,
        note: statusNote || `Status updated to ${newStatus}`,
        recruiterNotes
      });
      setApplications((prev) =>
        prev.map((a) => (a._id === statusModalApp._id ? data.application : a))
      );
      setStatusModalApp(null);
    } finally {
      setSavingStatus(false);
    }
  };

  const openInterviewModal = (app) => {
    setInterviewModalApp(app);
    const stage = app.interviewStage || {};
    setInterviewForm({
      stageName: stage.stageName || 'Technical Interview',
      scheduledAt: stage.scheduledAt ? new Date(stage.scheduledAt).toISOString().slice(0, 16) : '',
      mode: stage.mode || 'Video',
      meetingLinkOrLocation: stage.meetingLinkOrLocation || '',
      interviewerName: stage.interviewerName || '',
      notes: stage.notes || '',
      outcome: stage.outcome || 'Pending'
    });
  };

  const handleInterviewSave = async (e) => {
    e.preventDefault();
    setSavingInterview(true);
    try {
      const { data } = await api.patch(
        `/applications/${interviewModalApp._id}/interview`,
        interviewForm
      );
      setApplications((prev) =>
        prev.map((a) => (a._id === interviewModalApp._id ? data.application : a))
      );
      setInterviewModalApp(null);
    } finally {
      setSavingInterview(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Applicant Management</h1>
          <p className="mt-1 text-sm text-slate-500">
            Review resumes, shortlist or reject candidates, update statuses, and schedule interviews.
          </p>
        </div>

        {/* Filters */}
        <div className="card grid gap-3 p-4 md:grid-cols-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search candidate, skill, or role..."
              className="input-field pl-9"
            />
          </div>
          <select
            value={jobFilter}
            onChange={(e) => setJobFilter(e.target.value)}
            className="input-field"
          >
            <option value="all">All Job Postings</option>
            {jobs.map((job) => (
              <option key={job._id} value={job._id}>
                {job.title}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-field"
          >
            <option value="all">All Statuses</option>
            {APPLICATION_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading applicants..." />
        ) : applications.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No applicants match your filters"
            description="Try selecting a different job or status filter."
          />
        ) : (
          <div className="space-y-4">
            {applications.map((app) => (
              <div key={app._id} className="card p-5">
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="text-base font-bold text-slate-900">{app.applicant?.name}</h3>
                      <StatusBadge status={app.status} />
                      <span className="text-xs text-slate-400">
                        Applied {formatDate(app.createdAt)}
                      </span>
                    </div>

                    <p className="text-xs font-medium text-slate-600">
                      {app.applicant?.email}
                      {app.applicant?.phone ? ` • ${app.applicant.phone}` : ''}
                      {app.applicant?.location ? ` • ${app.applicant.location}` : ''}
                    </p>

                    <p className="text-sm font-semibold text-violet-700">
                      Role: {app.job?.title}
                    </p>

                    {app.applicant?.headline && (
                      <p className="text-xs text-slate-600">{app.applicant.headline}</p>
                    )}

                    {app.applicant?.skills?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {app.applicant.skills.slice(0, 7).map((skill) => (
                          <span
                            key={skill}
                            className="rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    )}

                    {app.coverLetter && (
                      <p className="mt-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
                        <span className="font-semibold text-slate-800">Cover Letter: </span>
                        {app.coverLetter}
                      </p>
                    )}

                    {app.interviewStage?.scheduledAt && (
                      <p className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-800">
                        <Calendar className="h-3.5 w-3.5" />
                        {app.interviewStage.stageName} ({app.interviewStage.mode}):{' '}
                        {formatDateTime(app.interviewStage.scheduledAt)}
                      </p>
                    )}
                  </div>

                  {/* Action Controls */}
                  <div className="flex shrink-0 flex-wrap items-center gap-2 lg:flex-col lg:items-end">
                    <div className="flex flex-wrap gap-2">
                      {(app.resumeSnapshot?.filename || app.applicant?.resume?.filename) && (
                        <button
                          type="button"
                          onClick={() =>
                            downloadAuthorizedFile(
                              `/applications/${app._id}/resume`,
                              app.resumeSnapshot?.originalName || 'candidate_resume.pdf'
                            )
                          }
                          className="btn-secondary py-1.5 text-xs"
                        >
                          <Download className="h-3.5 w-3.5" />
                          Resume
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => openInterviewModal(app)}
                        className="btn-secondary py-1.5 text-xs"
                      >
                        <Calendar className="h-3.5 w-3.5 text-violet-700" />
                        Interview
                      </button>
                      <button
                        type="button"
                        onClick={() => openStatusModal(app)}
                        className="btn-primary py-1.5 text-xs"
                      >
                        Update Status
                      </button>
                    </div>

                    <div className="flex gap-2">
                      {app.status !== 'Shortlisted' && app.status !== 'Selected' && (
                        <button
                          type="button"
                          onClick={() => quickUpdateStatus(app._id, 'Shortlisted')}
                          className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Shortlist
                        </button>
                      )}
                      {app.status !== 'Rejected' && (
                        <button
                          type="button"
                          onClick={() => quickUpdateStatus(app._id, 'Rejected')}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                        >
                          <X className="h-3.5 w-3.5" />
                          Reject
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Update Status Modal */}
      <Modal
        isOpen={Boolean(statusModalApp)}
        onClose={() => setStatusModalApp(null)}
        title="Update Application Status"
        subtitle={`${statusModalApp?.applicant?.name || ''} • ${statusModalApp?.job?.title || ''}`}
      >
        <form onSubmit={handleStatusSave} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">New Status</label>
            <select
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value)}
              className="input-field"
            >
              {APPLICATION_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Timeline Note (visible to candidate)
            </label>
            <input
              type="text"
              value={statusNote}
              onChange={(e) => setStatusNote(e.target.value)}
              className="input-field"
              placeholder="e.g. Moving forward after portfolio review"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Internal Recruiter Notes
            </label>
            <textarea
              rows={3}
              value={recruiterNotes}
              onChange={(e) => setRecruiterNotes(e.target.value)}
              className="input-field"
              placeholder="Evaluation notes for hiring team..."
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setStatusModalApp(null)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" disabled={savingStatus} className="btn-primary">
              {savingStatus ? 'Updating...' : 'Save Status'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Manage Interview Stage Modal */}
      <Modal
        isOpen={Boolean(interviewModalApp)}
        onClose={() => setInterviewModalApp(null)}
        title="Manage Interview Stage"
        subtitle={`${interviewModalApp?.applicant?.name || ''} • ${interviewModalApp?.job?.title || ''}`}
      >
        <form onSubmit={handleInterviewSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Interview Stage / Round *
              </label>
              <input
                type="text"
                required
                value={interviewForm.stageName}
                onChange={(e) => setInterviewForm((p) => ({ ...p, stageName: e.target.value }))}
                className="input-field"
                placeholder="Technical Round 1"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Mode</label>
              <select
                value={interviewForm.mode}
                onChange={(e) => setInterviewForm((p) => ({ ...p, mode: e.target.value }))}
                className="input-field"
              >
                <option value="Video">Video</option>
                <option value="Phone">Phone</option>
                <option value="On-site">On-site</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Date &amp; Time *
              </label>
              <input
                type="datetime-local"
                required
                value={interviewForm.scheduledAt}
                onChange={(e) => setInterviewForm((p) => ({ ...p, scheduledAt: e.target.value }))}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Interviewer Name
              </label>
              <input
                type="text"
                value={interviewForm.interviewerName}
                onChange={(e) =>
                  setInterviewForm((p) => ({ ...p, interviewerName: e.target.value }))
                }
                className="input-field"
                placeholder="Engineering Lead"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Meeting Link or Office Address
            </label>
            <input
              type="text"
              value={interviewForm.meetingLinkOrLocation}
              onChange={(e) =>
                setInterviewForm((p) => ({ ...p, meetingLinkOrLocation: e.target.value }))
              }
              className="input-field"
              placeholder="https://meet.google.com/..."
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Stage Outcome
              </label>
              <select
                value={interviewForm.outcome}
                onChange={(e) => setInterviewForm((p) => ({ ...p, outcome: e.target.value }))}
                className="input-field"
              >
                <option value="Pending">Pending</option>
                <option value="Passed">Passed</option>
                <option value="Failed">Failed</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Candidate Instructions / Notes
            </label>
            <textarea
              rows={3}
              value={interviewForm.notes}
              onChange={(e) => setInterviewForm((p) => ({ ...p, notes: e.target.value }))}
              className="input-field"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setInterviewModalApp(null)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" disabled={savingInterview} className="btn-primary">
              {savingInterview ? 'Saving...' : 'Schedule & Notify Candidate'}
            </button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
};

export default ApplicantsPage;
