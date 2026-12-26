import React, { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Bell,
  Briefcase,
  Edit3,
  Plus,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/LoadingSpinner';
import { StatusBadge } from '../components/InternshipCard';
import { adminApi, extractErrorMessage } from '../services/api';

const EMPTY_FORM = {
  title: '',
  companyName: '',
  companyDescription: '',
  description: '',
  eligibilityCriteria: '',
  educationalQualification: 'B.Tech / B.E / BCA / B.Sc in CS or IT',
  minEducationLevel: 'UNDERGRADUATE',
  durationMonths: 6,
  durationLabel: '6 Months',
  location: 'Bengaluru, Karnataka',
  workMode: 'HYBRID',
  stipendMonthly: 15000,
  applicationDeadline: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
  availablePositions: 5,
  category: 'Software Development',
  active: true,
  sampleData: true,
  requiredSkillsText: 'Java, SQL',
  preferredSkillsText: 'Git',
};

export default function AdminDashboardPage() {
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [internships, setInternships] = useState([]);
  const [students, setStudents] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [notif, setNotif] = useState({ title: '', message: '', type: 'NEW_INTERNSHIP' });

  const loadAll = async () => {
    setLoading(true);
    try {
      const [sRes, iRes, stRes, aRes] = await Promise.all([
        adminApi.getAnalytics(),
        adminApi.getInternships({ size: 50 }),
        adminApi.getStudents(),
        adminApi.getApplications(),
      ]);
      setStats(sRes.data);
      setInternships(iRes.data?.content || []);
      setStudents(stRes.data || []);
      setApplications(aRes.data || []);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (i) => {
    setEditingId(i.id);
    setForm({
      ...EMPTY_FORM,
      ...i,
      requiredSkillsText: (i.requiredSkills || []).join(', '),
      preferredSkillsText: (i.preferredSkills || []).join(', '),
    });
    setModalOpen(true);
  };

  const saveInternship = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      durationMonths: Number(form.durationMonths),
      stipendMonthly: Number(form.stipendMonthly),
      availablePositions: Number(form.availablePositions),
      requiredSkills: form.requiredSkillsText.split(',').map((s) => s.trim()).filter(Boolean),
      preferredSkills: form.preferredSkillsText.split(',').map((s) => s.trim()).filter(Boolean),
    };
    try {
      if (editingId) {
        await adminApi.updateInternship(editingId, payload);
        toast.success('Internship updated!');
      } else {
        await adminApi.createInternship(payload);
        toast.success('Internship created & students notified!');
      }
      setModalOpen(false);
      loadAll();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const deleteInternship = async (id) => {
    if (!window.confirm('Delete this internship listing?')) return;
    try {
      await adminApi.deleteInternship(id);
      toast.success('Internship deleted.');
      loadAll();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const toggleStudent = async (userId) => {
    try {
      await adminApi.toggleStudentActive(userId);
      toast.success('Student account status updated.');
      loadAll();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const updateAppStatus = async (appId, status) => {
    try {
      await adminApi.updateApplicationStatus(appId, { status });
      toast.success(`Status updated to ${status}`);
      loadAll();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const sendBroadcast = async (e) => {
    e.preventDefault();
    try {
      const res = await adminApi.broadcastNotification(notif);
      toast.success(res.data?.message || 'Broadcast sent!');
      setNotif({ title: '', message: '', type: 'SYSTEM' });
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  if (loading) return <LoadingSpinner label="Loading admin console..." />;

  const statusChart = Object.entries(stats?.applicationsByStatus || {}).map(([name, count]) => ({
    name: name.replace('_', ' '),
    count,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900">
            <ShieldCheck className="h-7 w-7 text-indigo-600" /> Admin Control Center
          </h1>
          <p className="mt-1 text-sm text-slate-500">Manage internships, students, applications, analytics &amp; notifications.</p>
        </div>
        <button type="button" onClick={openCreate} className="btn-gradient shrink-0">
          <Plus className="h-4 w-4" /> Add Internship
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {[
          { id: 'overview', label: 'Analytics Overview' },
          { id: 'internships', label: `Internships (${internships.length})` },
          { id: 'students', label: `Students (${students.length})` },
          { id: 'applications', label: `Applications (${applications.length})` },
          { id: 'notifications', label: 'Broadcast Notification' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
              tab === t.id
                ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-sm'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Overview */}
      {tab === 'overview' && stats && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              { label: 'Total Students', value: stats.totalStudents, icon: Users, color: 'text-blue-600 bg-blue-50' },
              { label: 'Active Internships', value: stats.activeInternships, icon: Briefcase, color: 'text-indigo-600 bg-indigo-50' },
              { label: 'Total Applications', value: stats.totalApplications, icon: ShieldCheck, color: 'text-emerald-600 bg-emerald-50' },
              { label: 'AI Scores Generated', value: stats.totalRecommendationsGenerated, icon: Sparkles, color: 'text-purple-600 bg-purple-50' },
            ].map((k) => {
              const Icon = k.icon;
              return (
                <div key={k.label} className="card p-5">
                  <div className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${k.color}`}><Icon className="h-5 w-5" /></div>
                  <div className="mt-3 text-2xl font-extrabold text-slate-900">{k.value}</div>
                  <div className="text-xs font-medium text-slate-500">{k.label}</div>
                </div>
              );
            })}
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="card p-6">
              <h2 className="text-base font-bold text-slate-900">Applications by Status</h2>
              <div className="mt-4 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={statusChart}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#6366f1" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="card p-6">
              <h2 className="text-base font-bold text-slate-900">Internships by Category</h2>
              <div className="mt-4 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.internshipsByCategory || []} layout="vertical" margin={{ left: 25 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                    <YAxis dataKey="category" type="category" width={125} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#7c3aed" radius={[0, 8, 8, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Manage Internships */}
      {tab === 'internships' && (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Title &amp; Company</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Location / Mode</th>
                <th className="px-4 py-3">Stipend</th>
                <th className="px-4 py-3">Deadline</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {internships.map((i) => (
                <tr key={i.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900">{i.title}</p>
                    <p className="text-xs text-slate-500">{i.companyName}</p>
                  </td>
                  <td className="px-4 py-3 text-xs">{i.category}</td>
                  <td className="px-4 py-3 text-xs">{i.location} · {i.workMode}</td>
                  <td className="px-4 py-3 text-xs font-semibold">₹{Number(i.stipendMonthly).toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3 text-xs">{i.applicationDeadline}</td>
                  <td className="px-4 py-3">
                    <span className={`badge ${i.active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                      {i.active ? 'Active' : 'Hidden'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button type="button" onClick={() => openEdit(i)} className="mr-2 rounded-lg p-1.5 text-indigo-600 hover:bg-indigo-50"><Edit3 className="h-4 w-4" /></button>
                    <button type="button" onClick={() => deleteInternship(i.id)} className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"><Trash2 className="h-4 w-4" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Manage Students */}
      {tab === 'students' && (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Profile Completion</th>
                <th className="px-4 py-3">Account</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {students.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900">{s.fullName}</p>
                    <p className="text-xs text-slate-500">{s.email}</p>
                  </td>
                  <td className="px-4 py-3 text-xs">{s.phone || '—'}</td>
                  <td className="px-4 py-3 text-xs font-semibold text-indigo-700">{s.profileCompletion}%</td>
                  <td className="px-4 py-3">
                    <span className={`badge ${s.active ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                      {s.active ? 'Active' : 'Suspended'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button type="button" onClick={() => toggleStudent(s.id)} className="btn-secondary !py-1.5 !px-3 !text-xs">
                      {s.active ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Manage Applications */}
      {tab === 'applications' && (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Internship</th>
                <th className="px-4 py-3">Match Score</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Update Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {applications.map((a) => (
                <tr key={a.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900">{a.studentName}</p>
                    <p className="text-xs text-slate-500">{a.studentEmail}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900">{a.internshipTitle}</p>
                    <p className="text-xs text-slate-500">{a.companyName}</p>
                  </td>
                  <td className="px-4 py-3 text-xs font-bold text-indigo-700">
                    {a.matchScoreAtApply != null ? `${Number(a.matchScoreAtApply).toFixed(1)}%` : '—'}
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={a.status} /></td>
                  <td className="px-4 py-3">
                    <select
                      value={a.status}
                      onChange={(e) => updateAppStatus(a.id, e.target.value)}
                      className="input-field !py-1.5 !text-xs !w-40"
                    >
                      {['PENDING', 'UNDER_REVIEW', 'SHORTLISTED', 'SELECTED', 'REJECTED'].map((st) => (
                        <option key={st} value={st}>{st.replace('_', ' ')}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Broadcast Notification */}
      {tab === 'notifications' && (
        <form onSubmit={sendBroadcast} className="card max-w-2xl space-y-4 p-6">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Bell className="h-5 w-5 text-indigo-600" /> Send Notification to All Students
          </h2>
          <div>
            <label className="label-text">Notification Type</label>
            <select value={notif.type} onChange={(e) => setNotif({ ...notif, type: e.target.value })} className="input-field">
              <option value="NEW_INTERNSHIP">New Internship</option>
              <option value="DEADLINE_REMINDER">Deadline Reminder</option>
              <option value="SKILL_SUGGESTION">Skill Suggestion</option>
              <option value="SYSTEM">System Announcement</option>
            </select>
          </div>
          <div>
            <label className="label-text">Title</label>
            <input required value={notif.title} onChange={(e) => setNotif({ ...notif, title: e.target.value })} placeholder="e.g. Application Deadline Reminder" className="input-field" />
          </div>
          <div>
            <label className="label-text">Message</label>
            <textarea required rows={3} value={notif.message} onChange={(e) => setNotif({ ...notif, message: e.target.value })} placeholder="Write a clear message for all students..." className="input-field" />
          </div>
          <button type="submit" className="btn-gradient">
            <Send className="h-4 w-4" /> Send Broadcast
          </button>
        </form>
      )}

      {/* Create / Edit Internship Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="card max-h-[90vh] w-full max-w-2xl overflow-y-auto p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-slate-900">
                {editingId ? 'Edit Internship' : 'Create New Internship'}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={saveInternship} className="grid gap-3 sm:grid-cols-2">
              <input required placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input-field sm:col-span-2" />
              <input required placeholder="Company Name" value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} className="input-field" />
              <input required placeholder="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="input-field" />
              <textarea required rows={3} placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field sm:col-span-2" />
              <input required placeholder="Educational Qualification" value={form.educationalQualification} onChange={(e) => setForm({ ...form, educationalQualification: e.target.value })} className="input-field sm:col-span-2" />
              <input required placeholder="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="input-field" />
              <select value={form.workMode} onChange={(e) => setForm({ ...form, workMode: e.target.value })} className="input-field">
                <option value="HYBRID">Hybrid</option>
                <option value="REMOTE">Remote</option>
                <option value="ONSITE">Onsite</option>
              </select>
              <input type="number" min="0" required placeholder="Stipend (₹/mo)" value={form.stipendMonthly} onChange={(e) => setForm({ ...form, stipendMonthly: e.target.value })} className="input-field" />
              <input type="number" min="1" max="24" required placeholder="Duration (Months)" value={form.durationMonths} onChange={(e) => setForm({ ...form, durationMonths: e.target.value, durationLabel: `${e.target.value} Months` })} className="input-field" />
              <input type="date" required value={form.applicationDeadline} onChange={(e) => setForm({ ...form, applicationDeadline: e.target.value })} className="input-field" />
              <input type="number" min="0" required placeholder="Available Positions" value={form.availablePositions} onChange={(e) => setForm({ ...form, availablePositions: e.target.value })} className="input-field" />
              <input placeholder="Required Skills (comma-separated)" value={form.requiredSkillsText} onChange={(e) => setForm({ ...form, requiredSkillsText: e.target.value })} className="input-field sm:col-span-2" />
              <input placeholder="Preferred Skills (comma-separated)" value={form.preferredSkillsText} onChange={(e) => setForm({ ...form, preferredSkillsText: e.target.value })} className="input-field sm:col-span-2" />
              <label className="flex items-center gap-2 text-xs font-medium text-slate-700 sm:col-span-2">
                <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} />
                Active (visible to students)
              </label>
              <div className="flex justify-end gap-2 pt-2 sm:col-span-2">
                <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-gradient">{editingId ? 'Save Changes' : 'Publish Internship'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
