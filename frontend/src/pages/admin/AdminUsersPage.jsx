import { useEffect, useState, useCallback } from 'react';
import { CheckCircle2, Search, ShieldCheck, Trash2, UserCheck, UserX } from 'lucide-react';
import api from '../../api/axios';
import DashboardLayout from '../../components/layout/DashboardLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatDate } from '../../utils/formatters';

const AdminUsersPage = () => {
  const [users, setUsers] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [tab, setTab] = useState('users');
  const [roleFilter, setRoleFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (roleFilter !== 'all') params.set('role', roleFilter);
      if (search.trim()) params.set('search', search.trim());

      const [usersRes, compRes] = await Promise.all([
        api.get(`/admin/users?${params.toString()}`),
        api.get('/admin/companies')
      ]);
      setUsers(usersRes.data.users || []);
      setCompanies(compRes.data.companies || []);
    } finally {
      setLoading(false);
    }
  }, [roleFilter, search]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const toggleUserStatus = async (userId) => {
    const { data } = await api.patch(`/admin/users/${userId}/toggle-status`);
    setUsers((prev) =>
      prev.map((u) => (u._id === userId ? { ...u, isActive: data.user.isActive } : u))
    );
  };

  const deleteUser = async (userId) => {
    if (!window.confirm('Permanently delete this user and their associated records?')) return;
    await api.delete(`/admin/users/${userId}`);
    setUsers((prev) => prev.filter((u) => u._id !== userId));
  };

  const toggleCompanyVerify = async (companyId) => {
    const { data } = await api.patch(`/admin/companies/${companyId}/verify`);
    setCompanies((prev) =>
      prev.map((c) => (c._id === companyId ? { ...c, isVerified: data.company.isVerified } : c))
    );
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Users &amp; Recruiters</h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage account access, recruiter organizations, and company verification badges.
            </p>
          </div>
          <div className="flex rounded-lg border border-slate-200 bg-white p-1">
            <button
              type="button"
              onClick={() => setTab('users')}
              className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition ${
                tab === 'users' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Users ({users.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('companies')}
              className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition ${
                tab === 'companies'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Companies ({companies.length})
            </button>
          </div>
        </div>

        {tab === 'users' && (
          <div className="card flex flex-wrap gap-3 p-4">
            <div className="relative min-w-[220px] flex-1">
              <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, email, or location..."
                className="input-field pl-9"
              />
            </div>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="input-field w-auto min-w-[160px]"
            >
              <option value="all">All Roles</option>
              <option value="job_seeker">Job Seekers</option>
              <option value="recruiter">Recruiters</option>
              <option value="admin">Admins</option>
            </select>
          </div>
        )}

        {loading ? (
          <LoadingSpinner label="Loading directory..." />
        ) : tab === 'users' ? (
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                  <tr>
                    <th className="px-6 py-3">User</th>
                    <th className="px-6 py-3">Role</th>
                    <th className="px-6 py-3">Company</th>
                    <th className="px-6 py-3">Joined</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {users.map((u) => (
                    <tr key={u._id} className="hover:bg-slate-50">
                      <td className="px-6 py-4">
                        <p className="font-semibold text-slate-900">{u.name}</p>
                        <p className="text-xs text-slate-500">{u.email}</p>
                      </td>
                      <td className="px-6 py-4">
                        <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold uppercase text-slate-700">
                          {u.role.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-600">
                        {u.company?.name || '—'}
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-500">
                        {formatDate(u.createdAt)}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            u.isActive
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {u.isActive ? 'Active' : 'Deactivated'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        {u.role !== 'admin' && (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => toggleUserStatus(u._id)}
                              className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
                              title={u.isActive ? 'Deactivate user' : 'Activate user'}
                            >
                              {u.isActive ? (
                                <UserX className="h-4 w-4 text-amber-600" />
                              ) : (
                                <UserCheck className="h-4 w-4 text-emerald-600" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteUser(u._id)}
                              className="rounded-lg border border-slate-200 p-1.5 text-rose-600 hover:bg-rose-50"
                              title="Delete user"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                  <tr>
                    <th className="px-6 py-3">Company</th>
                    <th className="px-6 py-3">Recruiter</th>
                    <th className="px-6 py-3">Industry &amp; Size</th>
                    <th className="px-6 py-3">Verification</th>
                    <th className="px-6 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {companies.map((c) => (
                    <tr key={c._id} className="hover:bg-slate-50">
                      <td className="px-6 py-4">
                        <p className="font-semibold text-slate-900">{c.name}</p>
                        <p className="text-xs text-slate-500">{c.location}</p>
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-700">
                        <p className="font-medium">{c.recruiter?.name}</p>
                        <p className="text-slate-500">{c.recruiter?.email}</p>
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-600">
                        {c.industry} • {c.size}
                      </td>
                      <td className="px-6 py-4">
                        {c.isVerified ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                            <CheckCircle2 className="h-3.5 w-3.5" /> Verified
                          </span>
                        ) : (
                          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                            Unverified
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => toggleCompanyVerify(c._id)}
                          className="btn-secondary py-1.5 text-xs"
                        >
                          <ShieldCheck className="h-3.5 w-3.5 text-violet-700" />
                          {c.isVerified ? 'Revoke' : 'Verify'}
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
    </DashboardLayout>
  );
};

export default AdminUsersPage;
