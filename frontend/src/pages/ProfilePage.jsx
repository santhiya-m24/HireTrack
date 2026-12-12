import { useState } from 'react';
import { Download, FileText, Lock, Plus, Save, Trash2, Upload } from 'lucide-react';
import api, { downloadAuthorizedFile } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../components/layout/DashboardLayout';
import { formatDate } from '../utils/formatters';

const ProfilePage = () => {
  const { user, setUser } = useAuth();

  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    location: user?.location || '',
    headline: user?.headline || '',
    bio: user?.bio || '',
    skills: (user?.skills || []).join(', ')
  });

  const [experience, setExperience] = useState(user?.experience || []);
  const [education, setEducation] = useState(user?.education || []);
  const [saving, setSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState({ type: '', text: '' });

  const [resumeUploading, setResumeUploading] = useState(false);
  const [resumeMsg, setResumeMsg] = useState({ type: '', text: '' });

  const [pwdForm, setPwdForm] = useState({ currentPassword: '', newPassword: '' });
  const [pwdMsg, setPwdMsg] = useState({ type: '', text: '' });
  const [pwdSaving, setPwdSaving] = useState(false);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setProfileMsg({ type: '', text: '' });
    try {
      const { data } = await api.put('/users/profile', {
        ...form,
        experience,
        education
      });
      setUser(data.user);
      setProfileMsg({ type: 'success', text: 'Profile updated successfully.' });
    } catch (err) {
      setProfileMsg({
        type: 'error',
        text: err.response?.data?.message || 'Failed to update profile'
      });
    } finally {
      setSaving(false);
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setResumeUploading(true);
    setResumeMsg({ type: '', text: '' });
    try {
      const formData = new FormData();
      formData.append('resume', file);
      const { data } = await api.post('/users/resume', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setUser(data.user);
      setResumeMsg({ type: 'success', text: `Uploaded ${data.resume.originalName}` });
    } catch (err) {
      setResumeMsg({
        type: 'error',
        text: err.response?.data?.message || 'Resume upload failed'
      });
    } finally {
      setResumeUploading(false);
      e.target.value = '';
    }
  };

  const handleDownloadResume = async () => {
    try {
      await downloadAuthorizedFile('/users/resume', user?.resume?.originalName || 'resume.pdf');
    } catch (_err) {
      setResumeMsg({ type: 'error', text: 'Failed to download resume' });
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPwdSaving(true);
    setPwdMsg({ type: '', text: '' });
    try {
      const { data } = await api.put('/auth/password', pwdForm);
      setPwdMsg({ type: 'success', text: data.message });
      setPwdForm({ currentPassword: '', newPassword: '' });
    } catch (err) {
      setPwdMsg({
        type: 'error',
        text: err.response?.data?.message || 'Could not update password'
      });
    } finally {
      setPwdSaving(false);
    }
  };

  const addExperience = () =>
    setExperience((prev) => [
      ...prev,
      { title: '', company: '', location: '', startDate: '', endDate: 'Present', description: '' }
    ]);

  const addEducation = () =>
    setEducation((prev) => [...prev, { degree: '', institution: '', year: '' }]);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Profile &amp; Settings</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage your personal details{user?.role === 'job_seeker' ? ', resume, and skills' : ''}.
          </p>
        </div>

        {/* Resume Upload Section for Job Seekers */}
        {user?.role === 'job_seeker' && (
          <div className="card p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="rounded-xl bg-violet-50 p-3 text-violet-700">
                  <FileText className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900">Resume / CV</h2>
                  {user.resume?.originalName ? (
                    <p className="mt-1 text-sm text-slate-600">
                      Current file:{' '}
                      <span className="font-semibold text-slate-900">{user.resume.originalName}</span>{' '}
                      <span className="text-xs text-slate-400">
                        (Uploaded {formatDate(user.resume.uploadedAt)})
                      </span>
                    </p>
                  ) : (
                    <p className="mt-1 text-sm text-amber-700">
                      No resume uploaded yet. Upload a PDF, DOC, or DOCX (max 5 MB).
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {user.resume?.filename && (
                  <button
                    type="button"
                    onClick={handleDownloadResume}
                    className="btn-secondary text-xs"
                  >
                    <Download className="h-4 w-4" />
                    Download
                  </button>
                )}
                <label className="btn-primary cursor-pointer text-xs">
                  <Upload className="h-4 w-4" />
                  {resumeUploading ? 'Uploading...' : user.resume?.filename ? 'Replace Resume' : 'Upload Resume'}
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    className="hidden"
                    disabled={resumeUploading}
                    onChange={handleResumeUpload}
                  />
                </label>
              </div>
            </div>

            {resumeMsg.text && (
              <p
                className={`mt-3 text-sm font-medium ${
                  resumeMsg.type === 'success' ? 'text-emerald-700' : 'text-rose-700'
                }`}
              >
                {resumeMsg.text}
              </p>
            )}
          </div>
        )}

        {/* General Profile Form */}
        <form onSubmit={handleProfileSave} className="card p-6 space-y-5">
          <h2 className="text-base font-bold text-slate-900">Personal Information</h2>

          {profileMsg.text && (
            <div
              className={`rounded-lg border px-4 py-2.5 text-sm ${
                profileMsg.type === 'success'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  : 'border-rose-200 bg-rose-50 text-rose-700'
              }`}
            >
              {profileMsg.text}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Full Name</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Email</label>
              <input
                type="email"
                disabled
                value={user?.email || ''}
                className="input-field bg-slate-100 text-slate-500"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Phone</label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Location</label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Professional Headline
            </label>
            <input
              type="text"
              value={form.headline}
              onChange={(e) => setForm((p) => ({ ...p, headline: e.target.value }))}
              className="input-field"
              placeholder="e.g. Full-Stack JavaScript Developer | React & Node.js"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Bio / Summary</label>
            <textarea
              rows={3}
              value={form.bio}
              onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
              className="input-field"
            />
          </div>

          {user?.role === 'job_seeker' && (
            <>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Skills (comma-separated)
                </label>
                <input
                  type="text"
                  value={form.skills}
                  onChange={(e) => setForm((p) => ({ ...p, skills: e.target.value }))}
                  className="input-field"
                  placeholder="React, Node.js, MongoDB, Tailwind CSS"
                />
              </div>

              {/* Experience */}
              <div className="border-t border-slate-200 pt-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900">Work Experience</h3>
                  <button
                    type="button"
                    onClick={addExperience}
                    className="btn-secondary py-1.5 text-xs"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Experience
                  </button>
                </div>
                <div className="mt-3 space-y-3">
                  {experience.map((exp, idx) => (
                    <div key={idx} className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                      <div className="grid gap-3 sm:grid-cols-2">
                        <input
                          type="text"
                          placeholder="Job Title"
                          value={exp.title}
                          onChange={(e) =>
                            setExperience((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, title: e.target.value } : item
                              )
                            )
                          }
                          className="input-field"
                          required
                        />
                        <input
                          type="text"
                          placeholder="Company"
                          value={exp.company}
                          onChange={(e) =>
                            setExperience((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, company: e.target.value } : item
                              )
                            )
                          }
                          className="input-field"
                          required
                        />
                        <input
                          type="text"
                          placeholder="Start (e.g. 2022-01)"
                          value={exp.startDate}
                          onChange={(e) =>
                            setExperience((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, startDate: e.target.value } : item
                              )
                            )
                          }
                          className="input-field"
                        />
                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder="End (or Present)"
                            value={exp.endDate}
                            onChange={(e) =>
                              setExperience((prev) =>
                                prev.map((item, i) =>
                                  i === idx ? { ...item, endDate: e.target.value } : item
                                )
                              )
                            }
                            className="input-field"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setExperience((prev) => prev.filter((_, i) => i !== idx))
                            }
                            className="rounded-lg border border-rose-200 bg-white p-2 text-rose-600 hover:bg-rose-50"
                            title="Remove"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Education */}
              <div className="border-t border-slate-200 pt-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900">Education</h3>
                  <button
                    type="button"
                    onClick={addEducation}
                    className="btn-secondary py-1.5 text-xs"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Education
                  </button>
                </div>
                <div className="mt-3 space-y-3">
                  {education.map((edu, idx) => (
                    <div key={idx} className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-3">
                      <input
                        type="text"
                        placeholder="Degree"
                        value={edu.degree}
                        onChange={(e) =>
                          setEducation((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, degree: e.target.value } : item
                            )
                          )
                        }
                        className="input-field"
                        required
                      />
                      <input
                        type="text"
                        placeholder="Institution"
                        value={edu.institution}
                        onChange={(e) =>
                          setEducation((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, institution: e.target.value } : item
                            )
                          )
                        }
                        className="input-field"
                        required
                      />
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Year"
                          value={edu.year}
                          onChange={(e) =>
                            setEducation((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, year: e.target.value } : item
                              )
                            )
                          }
                          className="input-field"
                        />
                        <button
                          type="button"
                          onClick={() => setEducation((prev) => prev.filter((_, i) => i !== idx))}
                          className="rounded-lg border border-rose-200 bg-white p-2 text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          <div className="flex justify-end">
            <button type="submit" disabled={saving} className="btn-primary">
              <Save className="h-4 w-4" />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>

        {/* Change Password */}
        <form onSubmit={handlePasswordChange} className="card p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Lock className="h-4 w-4 text-slate-600" />
            <h2 className="text-base font-bold text-slate-900">Security &amp; Password</h2>
          </div>

          {pwdMsg.text && (
            <div
              className={`rounded-lg border px-4 py-2.5 text-sm ${
                pwdMsg.type === 'success'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  : 'border-rose-200 bg-rose-50 text-rose-700'
              }`}
            >
              {pwdMsg.text}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Current Password
              </label>
              <input
                type="password"
                required
                value={pwdForm.currentPassword}
                onChange={(e) => setPwdForm((p) => ({ ...p, currentPassword: e.target.value }))}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">New Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={pwdForm.newPassword}
                onChange={(e) => setPwdForm((p) => ({ ...p, newPassword: e.target.value }))}
                className="input-field"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button type="submit" disabled={pwdSaving} className="btn-secondary">
              {pwdSaving ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
};

export default ProfilePage;
