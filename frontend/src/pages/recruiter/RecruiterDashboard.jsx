import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Calendar, CheckCircle2, Sparkles, Users } from 'lucide-react';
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
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatDate } from '../../utils/formatters';

const RecruiterDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/jobs/recruiter/dashboard')
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout>
      {loading ? (
        <LoadingSpinner label="Loading recruiter analytics..." />
      ) : (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Recruiter Dashboard</h1>
              <p className="mt-1 text-sm text-slate-500">
                {data?.company
                  ? `Managing talent pipeline for ${data.company.name}`
                  : 'Complete your company profile to start posting vacancies'}
              </p>
            </div>
            <div className="flex gap-2">
              <Link to="/recruiter/applicants" className="btn-secondary">
                Review Applicants
              </Link>
              <Link to="/recruiter/jobs" className="btn-primary">
                Manage Jobs
              </Link>
            </div>
          </div>

          {!data?.company && (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-amber-200 bg-amber-50 px-5 py-4">
              <div>
                <p className="text-sm font-bold text-amber-900">Company profile required</p>
                <p className="text-xs text-amber-700">
                  Add your company details before creating your first job posting.
                </p>
              </div>
              <Link to="/recruiter/company" className="btn-secondary text-xs">
                Set Up Company
              </Link>
            </div>
          )}

          {/* KPI Stat Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              title="Open Jobs"
              value={data?.stats?.openJobs ?? 0}
              subtitle={`${data?.stats?.totalJobs ?? 0} total posted`}
              icon={Briefcase}
              accent="navy"
            />
            <StatCard
              title="Total Applicants"
              value={data?.stats?.totalApplications ?? 0}
              icon={Users}
              accent="violet"
            />
            <StatCard
              title="Shortlisted"
              value={data?.stats?.shortlisted ?? 0}
              icon={Sparkles}
              accent="amber"
            />
            <StatCard
              title="Interviews / Selected"
              value={`${data?.stats?.interviews ?? 0} / ${data?.stats?.selected ?? 0}`}
              icon={Calendar}
              accent="emerald"
            />
          </div>

          {/* Charts */}
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="card p-6">
              <h2 className="text-base font-bold text-slate-900">Candidate Pipeline by Stage</h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Applicant count across each ATS status
              </p>
              <div className="mt-4 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={data?.statusBreakdown || []}
                    margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="status" tick={{ fontSize: 10, fill: '#475569' }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#475569' }} />
                    <Tooltip />
                    <Bar dataKey="count" name="Candidates" fill="#1e3a8a" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card p-6">
              <h2 className="text-base font-bold text-slate-900">Applicants per Job Posting</h2>
              <p className="mt-0.5 text-xs text-slate-500">Top active roles by candidate volume</p>
              <div className="mt-4 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={data?.applicantsPerJob || []}
                    margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="jobTitle" tick={{ fontSize: 10, fill: '#475569' }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#475569' }} />
                    <Tooltip />
                    <Bar
                      dataKey="applicants"
                      name="Applicants"
                      fill="#7c3aed"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Recent Applicants */}
          <div className="card overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h2 className="text-base font-bold text-slate-900">Recent Applicants</h2>
              <Link
                to="/recruiter/applicants"
                className="text-xs font-semibold text-violet-700 hover:underline"
              >
                Manage All
              </Link>
            </div>
            {!data?.recentApplications?.length ? (
              <div className="p-8 text-center text-sm text-slate-500">
                <CheckCircle2 className="mx-auto mb-2 h-6 w-6 text-slate-400" />
                No applications received yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                    <tr>
                      <th className="px-6 py-3">Candidate</th>
                      <th className="px-6 py-3">Applied Role</th>
                      <th className="px-6 py-3">Date</th>
                      <th className="px-6 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {data.recentApplications.map((app) => (
                      <tr key={app._id} className="hover:bg-slate-50">
                        <td className="px-6 py-3.5">
                          <p className="font-semibold text-slate-900">{app.applicant?.name}</p>
                          <p className="text-xs text-slate-500">{app.applicant?.email}</p>
                        </td>
                        <td className="px-6 py-3.5 text-slate-700">{app.job?.title}</td>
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

export default RecruiterDashboard;
