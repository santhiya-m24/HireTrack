import { useEffect, useState, useCallback } from 'react';
import { Download, Search } from 'lucide-react';
import api, { downloadAuthorizedFile } from '../../api/axios';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { APPLICATION_STATUSES, formatDate } from '../../utils/formatters';

const AdminApplicationsPage = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');

  const fetchApps = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (search.trim()) params.set('search', search.trim());
      const { data } = await api.get(`/admin/applications?${params.toString()}`);
      setApplications(data.applications || []);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    fetchApps();
  }, [fetchApps]);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Monitor Applications</h1>
          <p className="mt-1 text-sm text-slate-500">
            Platform-wide audit view of all candidate submissions and hiring stages.
          </p>
        </div>

        <div className="card flex flex-wrap gap-3 p-4">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search candidate, job title, or company..."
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
          <LoadingSpinner label="Loading applications..." />
        ) : (
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                  <tr>
                    <th className="px-6 py-3">Applicant</th>
                    <th className="px-6 py-3">Job Title</th>
                    <th className="px-6 py-3">Company</th>
                    <th className="px-6 py-3">Applied On</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3 text-right">Resume</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {applications.map((app) => (
                    <tr key={app._id} className="hover:bg-slate-50">
                      <td className="px-6 py-4">
                        <p className="font-semibold text-slate-900">{app.applicant?.name}</p>
                        <p className="text-xs text-slate-500">{app.applicant?.email}</p>
                      </td>
                      <td className="px-6 py-4 font-medium text-slate-800">{app.job?.title}</td>
                      <td className="px-6 py-4 text-slate-600">{app.company?.name}</td>
                      <td className="px-6 py-4 text-xs text-slate-500">
                        {formatDate(app.createdAt)}
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={app.status} />
                      </td>
                      <td className="px-6 py-4 text-right">
                        {app.resumeSnapshot?.filename ? (
                          <button
                            type="button"
                            onClick={() =>
                              downloadAuthorizedFile(
                                `/applications/${app._id}/resume`,
                                app.resumeSnapshot.originalName || 'resume.pdf'
                              )
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                          >
                            <Download className="h-3.5 w-3.5" />
                            PDF
                          </button>
                        ) : (
                          '—'
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default AdminApplicationsPage;
