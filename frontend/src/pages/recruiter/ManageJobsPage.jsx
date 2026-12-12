import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Edit2, Plus, Trash2, Users } from 'lucide-react';
import api from '../../api/axios';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import { formatCurrencyRange, formatDate } from '../../utils/formatters';

const INITIAL_FORM = {
  title: '',
  category: 'Engineering',
  location: '',
  workMode: 'Hybrid',
  jobType: 'Full-time',
  experienceLevel: 'Mid',
  salaryMin: '',
  salaryMax: '',
  openings: 1,
  status: 'Open',
  skills: '',
  requirements: '',
  responsibilities: '',
  description: ''
};

const ManageJobsPage = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/jobs/recruiter/my');
      setJobs(data.jobs || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const openCreateModal = () => {
    setEditingJob(null);
    setForm(INITIAL_FORM);
    setError('');
    setModalOpen(true);
  };

  const openEditModal = (job) => {
    setEditingJob(job);
    setForm({
      title: job.title || '',
      category: job.category || 'Engineering',
      location: job.location || '',
      workMode: job.workMode || 'Hybrid',
      jobType: job.jobType || 'Full-time',
      experienceLevel: job.experienceLevel || 'Mid',
      salaryMin: job.salaryMin || '',
      salaryMax: job.salaryMax || '',
      openings: job.openings || 1,
      status: job.status || 'Open',
      skills: (job.skills || []).join(', '),
      requirements: (job.requirements || []).join('\n'),
      responsibilities: (job.responsibilities || []).join('\n'),
      description: job.description || ''
    });
    setError('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {
        ...form,
        salaryMin: Number(form.salaryMin) || 0,
        salaryMax: Number(form.salaryMax) || 0,
        openings: Number(form.openings) || 1,
        requirements: form.requirements
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        responsibilities: form.responsibilities
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean)
      };

      if (editingJob) {
        const { data } = await api.put(`/jobs/${editingJob._id}`, payload);
        setJobs((prev) => prev.map((j) => (j._id === editingJob._id ? data.job : j)));
      } else {
        const { data } = await api.post('/jobs', payload);
        setJobs((prev) => [data.job, ...prev]);
      }
      setModalOpen(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save job posting');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (jobId) => {
    if (!window.confirm('Delete this job posting and its applications?')) return;
    await api.delete(`/jobs/${jobId}`);
    setJobs((prev) => prev.filter((j) => j._id !== jobId));
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Manage Job Postings</h1>
            <p className="mt-1 text-sm text-slate-500">
              Create, update, pause, or close vacancies for your organization.
            </p>
          </div>
          <button type="button" onClick={openCreateModal} className="btn-primary">
            <Plus className="h-4 w-4" />
            Post New Job
          </button>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading your job postings..." />
        ) : jobs.length === 0 ? (
          <EmptyState
            icon={Briefcase}
            title="No job postings yet"
            description="Publish your first vacancy so candidates can discover and apply."
            action={
              <button type="button" onClick={openCreateModal} className="btn-primary">
                <Plus className="h-4 w-4" /> Create Job Posting
              </button>
            }
          />
        ) : (
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                  <tr>
                    <th className="px-6 py-3">Job Title</th>
                    <th className="px-6 py-3">Compensation</th>
                    <th className="px-6 py-3">Applicants</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3">Posted</th>
                    <th className="px-6 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {jobs.map((job) => (
                    <tr key={job._id} className="hover:bg-slate-50">
                      <td className="px-6 py-4">
                        <Link
                          to={`/jobs/${job._id}`}
                          className="font-semibold text-slate-900 hover:text-violet-700"
                        >
                          {job.title}
                        </Link>
                        <p className="text-xs text-slate-500">
                          {job.location} • {job.workMode} • {job.jobType}
                        </p>
                      </td>
                      <td className="px-6 py-4 text-xs font-medium text-slate-700">
                        {formatCurrencyRange(job.salaryMin, job.salaryMax, job.currency)}
                      </td>
                      <td className="px-6 py-4">
                        <Link
                          to={`/recruiter/applicants?jobId=${job._id}`}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-violet-50 px-2.5 py-1 text-xs font-semibold text-violet-700 hover:bg-violet-100"
                        >
                          <Users className="h-3.5 w-3.5" />
                          {job.applicantsCount}
                        </Link>
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={job.status} />
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-500">
                        {formatDate(job.createdAt)}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(job)}
                            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
                            title="Edit job"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(job._id)}
                            className="rounded-lg border border-slate-200 p-1.5 text-rose-600 hover:bg-rose-50"
                            title="Delete job"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Create/Edit Job Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingJob ? 'Edit Job Posting' : 'Post a New Job'}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
              {error}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Job Title *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                className="input-field"
                placeholder="Senior Backend Engineer"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Category</label>
              <input
                type="text"
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                className="input-field"
                placeholder="Engineering, Design, Product..."
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Location *</label>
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
              <label className="mb-1 block text-xs font-semibold text-slate-700">Work Mode</label>
              <select
                value={form.workMode}
                onChange={(e) => setForm((p) => ({ ...p, workMode: e.target.value }))}
                className="input-field"
              >
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
                <option value="On-site">On-site</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Job Type</label>
              <select
                value={form.jobType}
                onChange={(e) => setForm((p) => ({ ...p, jobType: e.target.value }))}
                className="input-field"
              >
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Contract">Contract</option>
                <option value="Internship">Internship</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Experience Level
              </label>
              <select
                value={form.experienceLevel}
                onChange={(e) => setForm((p) => ({ ...p, experienceLevel: e.target.value }))}
                className="input-field"
              >
                <option value="Entry">Entry</option>
                <option value="Mid">Mid</option>
                <option value="Senior">Senior</option>
                <option value="Lead">Lead</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Min Salary (USD)
              </label>
              <input
                type="number"
                min="0"
                value={form.salaryMin}
                onChange={(e) => setForm((p) => ({ ...p, salaryMin: e.target.value }))}
                className="input-field"
                placeholder="90000"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Max Salary (USD)
              </label>
              <input
                type="number"
                min="0"
                value={form.salaryMax}
                onChange={(e) => setForm((p) => ({ ...p, salaryMax: e.target.value }))}
                className="input-field"
                placeholder="130000"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Openings</label>
              <input
                type="number"
                min="1"
                value={form.openings}
                onChange={(e) => setForm((p) => ({ ...p, openings: e.target.value }))}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
                className="input-field"
              >
                <option value="Open">Open</option>
                <option value="Paused">Paused</option>
                <option value="Closed">Closed</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Skills (comma-separated)
            </label>
            <input
              type="text"
              value={form.skills}
              onChange={(e) => setForm((p) => ({ ...p, skills: e.target.value }))}
              className="input-field"
              placeholder="React, Node.js, MongoDB, Express"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Job Description *
            </label>
            <textarea
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              className="input-field"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Requirements (one per line)
              </label>
              <textarea
                rows={3}
                value={form.requirements}
                onChange={(e) => setForm((p) => ({ ...p, requirements: e.target.value }))}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Responsibilities (one per line)
              </label>
              <textarea
                rows={3}
                value={form.responsibilities}
                onChange={(e) => setForm((p) => ({ ...p, responsibilities: e.target.value }))}
                className="input-field"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : editingJob ? 'Save Changes' : 'Publish Job'}
            </button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
};

export default ManageJobsPage;
