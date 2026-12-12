import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Download, Eye, FileText, Search } from 'lucide-react';
import api, { downloadAuthorizedFile } from '../../api/axios';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import { APPLICATION_STATUSES, formatDate, formatDateTime } from '../../utils/formatters';

const MyApplicationsPage = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [selectedApp, setSelectedApp] = useState(null);

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (search.trim()) params.set('search', search.trim());
      const { data } = await api.get(`/applications/my?${params.toString()}`);
      setApplications(data.applications || []);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">My Applications</h1>
            <p className="mt-1 text-sm text-slate-500">
              Monitor application status history, recruiter feedback, and interview details.
            </p>
          </div>
          <Link to="/jobs" className="btn-primary">
            Find More Jobs
          </Link>
        </div>

        {/* Filters */}
        <div className="card flex flex-wrap items-center gap-3 p-4">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by job title or company..."
              className="input-field pl-9"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-field w-auto min-w-[180px]"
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
          <LoadingSpinner label="Loading your applications..." />
        ) : applications.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="No applications found"
            description="Start exploring open positions and submit your first application."
            action={
              <Link to="/jobs" className="btn-primary">
                Browse Jobs
              </Link>
            }
          />
        ) : (
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                  <tr>
                    <th className="px-6 py-3">Job Role</th>
                    <th className="px-6 py-3">Company</th>
                    <th className="px-6 py-3">Applied</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3">Interview</th>
                    <th className="px-6 py-3 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {applications.map((app) => (
                    <tr key={app._id} className="hover:bg-slate-50">
                      <td className="px-6 py-4">
                        <Link
                          to={`/jobs/${app.job?._id}`}
                          className="font-semibold text-slate-900 hover:text-violet-700"
                        >
                          {app.job?.title || 'Job Unavailable'}
                        </Link>
                        <p className="text-xs text-slate-500">
                          {app.job?.location} • {app.job?.workMode}
                        </p>
                      </td>
                      <td className="px-6 py-4 text-slate-700">{app.company?.name || '—'}</td>
                      <td className="px-6 py-4 text-slate-500">{formatDate(app.createdAt)}</td>
                      <td className="px-6 py-4">
                        <StatusBadge status={app.status} />
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-600">
                        {app.interviewStage?.scheduledAt ? (
                          <span className="inline-flex items-center gap-1 font-medium text-violet-700">
                            <Calendar className="h-3.5 w-3.5" />
                            {formatDate(app.interviewStage.scheduledAt)}
                          </span>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedApp(app)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Track
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Application Timeline Modal */}
      <Modal
        isOpen={Boolean(selectedApp)}
        onClose={() => setSelectedApp(null)}
        title={selectedApp?.job?.title || 'Application Details'}
        subtitle={`${selectedApp?.company?.name || ''} • Applied ${formatDate(selectedApp?.createdAt)}`}
      >
        {selectedApp && (
          <div className="space-y-5 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div>
                <p className="text-xs font-semibold uppercase text-slate-500">Current Status</p>
                <div className="mt-1">
                  <StatusBadge status={selectedApp.status} />
                </div>
              </div>
              {selectedApp.resumeSnapshot?.filename && (
                <button
                  type="button"
                  onClick={() =>
                    downloadAuthorizedFile(
                      `/applications/${selectedApp._id}/resume`,
                      selectedApp.resumeSnapshot.originalName || 'resume.pdf'
                    )
                  }
                  className="btn-secondary py-1.5 text-xs"
                >
                  <Download className="h-3.5 w-3.5" />
                  Submitted Resume
                </button>
              )}
            </div>

            {selectedApp.interviewStage?.stageName && (
              <div className="rounded-xl border border-violet-200 bg-violet-50/50 p-4 space-y-1.5">
                <p className="text-xs font-bold uppercase tracking-wider text-violet-700">
                  Interview Stage
                </p>
                <p className="font-bold text-slate-900">
                  {selectedApp.interviewStage.stageName} ({selectedApp.interviewStage.mode})
                </p>
                {selectedApp.interviewStage.scheduledAt && (
                  <p className="text-xs text-slate-700">
                    Scheduled: {formatDateTime(selectedApp.interviewStage.scheduledAt)}
                  </p>
                )}
                {selectedApp.interviewStage.interviewerName && (
                  <p className="text-xs text-slate-700">
                    Interviewer: {selectedApp.interviewStage.interviewerName}
                  </p>
                )}
                {selectedApp.interviewStage.meetingLinkOrLocation && (
                  <p className="text-xs text-violet-800 break-all">
                    Location / Link: {selectedApp.interviewStage.meetingLinkOrLocation}
                  </p>
                )}
                {selectedApp.interviewStage.notes && (
                  <p className="text-xs text-slate-600">Notes: {selectedApp.interviewStage.notes}</p>
                )}
              </div>
            )}

            {selectedApp.coverLetter && (
              <div>
                <p className="text-xs font-bold uppercase text-slate-500">Your Cover Letter</p>
                <p className="mt-1 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed text-slate-700">
                  {selectedApp.coverLetter}
                </p>
              </div>
            )}

            <div>
              <p className="text-xs font-bold uppercase text-slate-500">Status History</p>
              <ol className="mt-3 space-y-3 border-l-2 border-slate-200 pl-4">
                {(selectedApp.statusHistory || []).map((entry, idx) => (
                  <li key={entry._id || idx} className="relative">
                    <span className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full bg-violet-700" />
                    <div className="flex items-center gap-2">
                      <StatusBadge status={entry.status} />
                      <span className="text-xs text-slate-400">
                        {formatDateTime(entry.changedAt)}
                      </span>
                    </div>
                    {entry.note && <p className="mt-1 text-xs text-slate-600">{entry.note}</p>}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
};

export default MyApplicationsPage;
