import { useEffect, useState } from 'react';
import { Building2, CheckCircle2, Save } from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import DashboardLayout from '../../components/layout/DashboardLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const COMPANY_SIZES = ['1-10', '11-50', '51-200', '201-500', '501-1000', '1000+'];

const CompanyProfilePage = () => {
  const { refreshUser } = useAuth();
  const [form, setForm] = useState({
    name: '',
    industry: 'Technology',
    size: '11-50',
    website: '',
    location: '',
    description: ''
  });
  const [isVerified, setIsVerified] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });

  useEffect(() => {
    api
      .get('/companies/my')
      .then(({ data }) => {
        if (data.company) {
          setForm({
            name: data.company.name || '',
            industry: data.company.industry || 'Technology',
            size: data.company.size || '11-50',
            website: data.company.website || '',
            location: data.company.location || '',
            description: data.company.description || ''
          });
          setIsVerified(Boolean(data.company.isVerified));
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg({ type: '', text: '' });
    try {
      const { data } = await api.put('/companies/my', form);
      setMsg({ type: 'success', text: data.message });
      refreshUser();
    } catch (err) {
      setMsg({
        type: 'error',
        text: err.response?.data?.message || 'Failed to save company profile'
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Company Profile</h1>
            <p className="mt-1 text-sm text-slate-500">
              Your company details are shown on every job posting you publish.
            </p>
          </div>
          {isVerified && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="h-4 w-4" />
              Admin Verified Company
            </span>
          )}
        </div>

        {loading ? (
          <LoadingSpinner label="Loading company details..." />
        ) : (
          <form onSubmit={handleSubmit} className="card p-6 space-y-5">
            <div className="flex items-center gap-3 border-b border-slate-200 pb-4">
              <div className="rounded-xl bg-blue-50 p-3 text-blue-900">
                <Building2 className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">Organization Information</h2>
                <p className="text-xs text-slate-500">Keep your company branding accurate.</p>
              </div>
            </div>

            {msg.text && (
              <div
                className={`rounded-lg border px-4 py-2.5 text-sm ${
                  msg.type === 'success'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : 'border-rose-200 bg-rose-50 text-rose-700'
                }`}
              >
                {msg.text}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Company Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  className="input-field"
                  placeholder="NovaTech Systems"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Industry</label>
                <input
                  type="text"
                  value={form.industry}
                  onChange={(e) => setForm((p) => ({ ...p, industry: e.target.value }))}
                  className="input-field"
                  placeholder="Cloud & SaaS"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Headquarters Location *
                </label>
                <input
                  type="text"
                  required
                  value={form.location}
                  onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
                  className="input-field"
                  placeholder="San Francisco, CA"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Company Size
                </label>
                <select
                  value={form.size}
                  onChange={(e) => setForm((p) => ({ ...p, size: e.target.value }))}
                  className="input-field"
                >
                  {COMPANY_SIZES.map((s) => (
                    <option key={s} value={s}>
                      {s} employees
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Website URL</label>
              <input
                type="url"
                value={form.website}
                onChange={(e) => setForm((p) => ({ ...p, website: e.target.value }))}
                className="input-field"
                placeholder="https://company.com"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Company Description
              </label>
              <textarea
                rows={4}
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                className="input-field"
                placeholder="Describe your mission, engineering culture, and products..."
              />
            </div>

            <div className="flex justify-end">
              <button type="submit" disabled={saving} className="btn-primary">
                <Save className="h-4 w-4" />
                {saving ? 'Saving...' : 'Save Company Profile'}
              </button>
            </div>
          </form>
        )}
      </div>
    </DashboardLayout>
  );
};

export default CompanyProfilePage;
