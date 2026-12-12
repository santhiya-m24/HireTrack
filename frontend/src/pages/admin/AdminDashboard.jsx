import { useEffect, useState } from 'react';
import { Briefcase, Building2, FileText, Users } from 'lucide-react';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend
} from 'recharts';
import api from '../../api/axios';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatDate } from '../../utils/formatters';

const PIE_COLORS = ['#1e3a8a', '#7c3aed', '#10b981'];

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/stats')
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout>
      {loading ? (
        <LoadingSpinner label="Loading platform telemetry..." />
      ) : (
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Admin Platform Overview</h1>
            <p className="mt-1 text-sm text-slate-500">
              Monitor users, companies, job postings, and overall hiring activity.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              title="Total Users"
              value={data?.stats?.totalUsers ?? 0}
              subtitle={`${data?.stats?.jobSeekersCount ?? 0} seekers • ${data?.stats?.recruitersCount ?? 0} recruiters`}
              icon={Users}
              accent="navy"
            />
            <StatCard
              title="Companies"
              value={data?.stats?.totalCompanies ?? 0}
              icon={Building2}
              accent="violet"
            />
            <StatCard
              title="Job Postings"
              value={data?.stats?.totalJobs ?? 0}
              subtitle={`${data?.stats?.openJobsCount ?? 0} currently open`}
              icon={Briefcase}
              accent="amber"
            />
            <StatCard
              title="Total Applications"
              value={data?.stats?.totalApplications ?? 0}
              icon={FileText}
              accent="emerald"
            />
          </div>

          {/* Analytics Charts */}
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="card p-6 lg:col-span-2">
              <h2 className="text-base font-bold text-slate-900">Applications by Stage</h2>
              <p className="mt-0.5 text-xs text-slate-500">Platform-wide conversion funnel</p>
              <div className="mt-4 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={data?.applicationStatusChart || []}
                    margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                  >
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
              <h2 className="text-base font-bold text-slate-900">User Distribution</h2>
              <p className="mt-0.5 text-xs text-slate-500">Accounts by platform role</p>
              <div className="mt-4 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data?.userDistribution || []}
                      dataKey="count"
                      nameKey="role"
                      cx="50%"
                      cy="45%"
                      outerRadius={70}
                      label
                    >
                      {(data?.userDistribution || []).map((entry, idx) => (
                        <Cell key={entry.role} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend verticalAlign="bottom" height={36} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Recent Activity Tables */}
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="card overflow-hidden">
              <div className="border-b border-slate-200 px-6 py-4">
                <h2 className="text-base font-bold text-slate-900">Recent Users</h2>
              </div>
              <div className="divide-y divide-slate-200">
                {(data?.recentUsers || []).map((u) => (
                  <div key={u._id} className="flex items-center justify-between px-6 py-3.5 text-sm">
                    <div>
                      <p className="font-semibold text-slate-900">{u.name}</p>
                      <p className="text-xs text-slate-500">{u.email}</p>
                    </div>
                    <div className="text-right">
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold uppercase text-slate-700">
                        {u.role.replace('_', ' ')}
                      </span>
                      <p className="mt-0.5 text-[11px] text-slate-400">{formatDate(u.createdAt)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="card overflow-hidden">
              <div className="border-b border-slate-200 px-6 py-4">
                <h2 className="text-base font-bold text-slate-900">Recent Applications</h2>
              </div>
              <div className="divide-y divide-slate-200">
                {(data?.recentApplications || []).map((app) => (
                  <div
                    key={app._id}
                    className="flex items-center justify-between gap-3 px-6 py-3.5 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-slate-900">
                        {app.applicant?.name} → {app.job?.title}
                      </p>
                      <p className="text-xs text-slate-500">{app.company?.name}</p>
                    </div>
                    <StatusBadge status={app.status} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default AdminDashboard;
