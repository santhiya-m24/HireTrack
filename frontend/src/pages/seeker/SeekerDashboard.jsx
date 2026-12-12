import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
  Sparkles
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid
} from 'recharts';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatDate, formatDateTime } from '../../utils/formatters';

const SeekerDashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/users/dashboard/seeker')
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout>
      {loading ? (
        <LoadingSpinner label="Loading your career dashboard..." />
      ) : (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                Welcome back, {user?.name?.split(' ')[0]}
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Track your applications, upcoming interviews, and profile readiness.
              </p>
            </div>
            <Link to="/jobs" className="btn-primary">
              Browse Open Jobs
            </Link>
          </div>

          {!user?.resume?.filename && (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-amber-200 bg-amber-50 px-5 py-4">
              <div>
                <p className="text-sm font-bold text-amber-900">Upload your resume to apply faster</p>
                <p className="text-xs text-amber-700">
                  Recruiters review your PDF/DOCX resume directly from your profile.
                </p>
              </div>
              <Link to="/profile" className="btn-secondary text-xs">
                Upload Resume
              </Link>
            </div>
          )}

          {/* KPI Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              title="Total Applications"
              value={data?.stats?.totalApplications ?? 0}
              icon={FileText}
              accent="navy"
            />
            <StatCard
              title="Shortlisted"
              value={data?.stats?.shortlisted ?? 0}
              icon={Sparkles}
              accent="violet"
            />
            <StatCard
              title="Interviews"
              value={data?.stats?.interviews ?? 0}
              icon={Calendar}
              accent="amber"
            />
            <StatCard
              title="Selected"
              value={data?.stats?.selected ?? 0}
              icon={CheckCircle2}
              accent="emerald"
            />
          </div>

          {/* Charts + Upcoming Interviews */}
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="card p-6 lg:col-span-2">
              <h2 className="text-base font-bold text-slate-900">Application Pipeline Breakdown</h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Current distribution across all six recruitment stages
              </p>
              <div className="mt-4 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data?.statusBreakdown || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="status" tick={{ fontSize: 11, fill: '#475569' }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#475569' }} />
                    <Tooltip />
                    <Bar dataKey="count" name="Applications" fill="#6d28d9" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900">Upcoming Interviews</h2>
                <Clock className="h-4 w-4 text-violet-700" />
              </div>
              <div className="mt-4 space-y-3">
                {!data?.upcomingInterviews?.length ? (
                  <p className="text-sm text-slate-500">
                    No interviews scheduled yet. Keep applying!
                  </p>
                ) : (
                  data.upcomingInterviews.map((app) => (
                    <div
                      key={app._id}
                      className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs"
                    >
                      <p className="font-bold text-slate-900">{app.job?.title}</p>
                      <p className="text-slate-600">{app.company?.name}</p>
                      <p className="mt-1.5 font-semibold text-violet-700">
                        {app.interviewStage?.stageName} ({app.interviewStage?.mode})
                      </p>
                      <p className="mt-0.5 text-slate-500">
                        {formatDateTime(app.interviewStage?.scheduledAt)}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Recent Applications */}
          <div className="card overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h2 className="text-base font-bold text-slate-900">Recent Applications</h2>
              <Link
                to="/seeker/applications"
                className="text-xs font-semibold text-violet-700 hover:underline"
              >
                View All
              </Link>
            </div>
            {!data?.recentApplications?.length ? (
              <div className="p-8 text-center text-sm text-slate-500">
                <Briefcase className="mx-auto mb-2 h-6 w-6 text-slate-400" />
                You haven&apos;t applied to any jobs yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                    <tr>
                      <th className="px-6 py-3">Role</th>
                      <th className="px-6 py-3">Company</th>
                      <th className="px-6 py-3">Applied On</th>
                      <th className="px-6 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {data.recentApplications.map((app) => (
                      <tr key={app._id} className="hover:bg-slate-50">
                        <td className="px-6 py-3.5 font-semibold text-slate-900">
                          <Link to={`/jobs/${app.job?._id}`} className="hover:text-violet-700">
                            {app.job?.title || 'Deleted Job'}
                          </Link>
                        </td>
                        <td className="px-6 py-3.5 text-slate-600">{app.company?.name || '—'}</td>
                        <td className="px-6 py-3.5 text-slate-500">{formatDate(app.createdAt)}</td>
                        <td className="px-6 py-3.5">
                          <StatusBadge status={app.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default SeekerDashboard;
