import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowRight,
  Bell,
  Bookmark,
  Briefcase,
  CalendarClock,
  Compass,
  Sparkles,
  Target,
  UserCheck,
} from 'lucide-react';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/LoadingSpinner';
import { StatusBadge } from '../components/InternshipCard';
import { extractErrorMessage, studentApi } from '../services/api';

const PIE_COLORS = ['#3b82f6', '#6366f1', '#8b5cf6', '#a855f7', '#ec4899'];

export default function StudentDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    studentApi
      .getDashboard()
      .then((res) => setData(res.data))
      .catch((err) => toast.error(extractErrorMessage(err, 'Failed to load dashboard.')))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Loading your career dashboard..." />;
  if (!data) return null;

  const appStatusData = Object.entries(data.applicationsByStatus || {}).map(([name, value]) => ({
    name: name.replace('_', ' '),
    value,
  }));

  const recScoreData = (data.topRecommendations || []).map((r) => ({
    name: r.title.length > 18 ? r.title.slice(0, 18) + '…' : r.title,
    score: Number(r.compatibilityScore),
  }));

  const missingSuggestions = Array.from(
    new Set((data.topRecommendations || []).flatMap((r) => r.missingSkills || []))
  ).slice(0, 6);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 p-6 text-white shadow-soft sm:p-8">
        <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-100">Student Dashboard</p>
            <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">Welcome back, {data.studentName}!</h1>
            <p className="mt-2 max-w-xl text-sm text-indigo-100">
              Your profile is <strong className="text-white">{data.profileCompletion}% complete</strong>. Keep your skills and projects updated for the highest AI recommendation accuracy.
            </p>
            <div className="mt-4 h-2.5 w-full max-w-sm overflow-hidden rounded-full bg-white/20">
              <div
                className="h-full rounded-full bg-emerald-300 transition-all duration-500"
                style={{ width: `${data.profileCompletion}%` }}
              />
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/recommendations"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-indigo-700 shadow-sm transition hover:bg-indigo-50"
            >
              <Sparkles className="h-4 w-4" /> Run AI Matching
            </Link>
            <Link
              to="/profile"
              className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/20"
            >
              Update Profile
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {[
          { label: 'Available Internships', value: data.totalAvailableInternships, icon: Compass, color: 'text-blue-600 bg-blue-50' },
          { label: 'AI Recommended', value: data.recommendedCount, icon: Sparkles, color: 'text-purple-600 bg-purple-50' },
          { label: 'Applied', value: data.appliedCount, icon: Briefcase, color: 'text-emerald-600 bg-emerald-50' },
          { label: 'Saved', value: data.savedCount, icon: Bookmark, color: 'text-indigo-600 bg-indigo-50' },
          { label: 'Profile Strength', value: `${data.profileCompletion}%`, icon: UserCheck, color: 'text-amber-600 bg-amber-50' },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="card p-5">
              <div className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${kpi.color}`}>
                <Icon className="h-5 w-5" />
              </div>
              <div className="mt-3 text-2xl font-extrabold text-slate-900">{kpi.value}</div>
              <div className="text-xs font-medium text-slate-500">{kpi.label}</div>
            </div>
          );
        })}
      </div>

      {/* Charts Row 1 */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <h2 className="text-base font-bold text-slate-900">Recommendation Match Scores</h2>
          <p className="text-xs text-slate-500">Top AI-scored internships from your latest matching run</p>
          <div className="mt-4 h-64">
            {recScoreData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={recScoreData} margin={{ top: 10, right: 16, left: -16, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} angle={-12} textAnchor="end" interval={0} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="score" fill="url(#recGrad)" radius={[8, 8, 0, 0]} />
                  <defs>
                    <linearGradient id="recGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#6366f1" />
                      <stop offset="100%" stopColor="#9333ea" />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full flex-col items-center justify-center text-center text-sm text-slate-500">
                <p>No AI scores generated yet.</p>
                <Link to="/recommendations" className="mt-2 text-xs font-semibold text-indigo-600">
                  Run AI Matching →
                </Link>
              </div>
            )}
          </div>
        </div>

        <div className="card p-6">
          <h2 className="text-base font-bold text-slate-900">Application Statistics</h2>
          <p className="text-xs text-slate-500">Breakdown of your tracked internship applications</p>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={appStatusData} margin={{ top: 10, right: 16, left: -16, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="value" fill="#3b82f6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <h2 className="text-base font-bold text-slate-900">Internship Categories</h2>
          <p className="text-xs text-slate-500">Distribution of active demonstration opportunities</p>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.internshipsByCategory || []} layout="vertical" margin={{ left: 20, right: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                <YAxis dataKey="category" type="category" width={125} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#7c3aed" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-6">
          <h2 className="text-base font-bold text-slate-900">Your Skill Distribution</h2>
          <p className="text-xs text-slate-500">Skills grouped by category on your profile</p>
          <div className="mt-4 h-64">
            {(data.skillDistribution || []).length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.skillDistribution}
                    dataKey="count"
                    nameKey="category"
                    cx="50%"
                    cy="50%"
                    outerRadius={82}
                    label={({ category, count }) => `${category} (${count})`}
                  >
                    {data.skillDistribution.map((entry, idx) => (
                      <Cell key={entry.category} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full flex-col items-center justify-center text-sm text-slate-500">
                <p>Add technical skills in your profile to visualize distribution.</p>
                <Link to="/profile" className="mt-2 text-xs font-semibold text-indigo-600">Edit Skills →</Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom panels */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Upcoming Deadlines */}
        <div className="card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <CalendarClock className="h-4 w-4 text-purple-600" /> Upcoming Deadlines
            </h2>
            <Link to="/internships" className="text-xs font-semibold text-indigo-600">View all</Link>
          </div>
          <div className="space-y-3">
            {(data.upcomingDeadlines || []).length > 0 ? (
              data.upcomingDeadlines.map((i) => (
                <Link key={i.id} to={`/internships/${i.id}`} className="block rounded-xl border border-slate-100 p-3 transition hover:border-indigo-200 hover:bg-indigo-50/40">
                  <p className="text-sm font-semibold text-slate-900">{i.title}</p>
                  <div className="mt-1 flex justify-between text-xs text-slate-500">
                    <span>{i.companyName}</span>
                    <span className="font-medium text-amber-700">Due {i.applicationDeadline}</span>
                  </div>
                </Link>
              ))
            ) : (
              <p className="text-xs text-slate-500">No imminent deadlines in the next 45 days.</p>
            )}
          </div>
        </div>

        {/* Recent Activities / Applications */}
        <div className="card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Briefcase className="h-4 w-4 text-blue-600" /> Recent Applications
            </h2>
            <Link to="/applications" className="text-xs font-semibold text-indigo-600">Track all</Link>
          </div>
          <div className="space-y-3">
            {(data.recentApplications || []).length > 0 ? (
              data.recentApplications.map((a) => (
                <div key={a.id} className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 p-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">{a.internshipTitle}</p>
                    <p className="truncate text-xs text-slate-500">{a.companyName}</p>
                  </div>
                  <StatusBadge status={a.status} />
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-500">You haven&apos;t applied to any internships yet.</p>
            )}
          </div>
        </div>

        {/* Notifications + Skill Suggestions */}
        <div className="space-y-6">
          <div className="card p-6">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <Target className="h-4 w-4 text-emerald-600" /> Skill Suggestions
              </h2>
              <Link to="/skill-gap" className="text-xs font-semibold text-indigo-600">Full Roadmap</Link>
            </div>
            {missingSuggestions.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {missingSuggestions.map((sk) => (
                  <span key={sk} className="badge bg-amber-50 text-amber-800 border border-amber-200">+ {sk}</span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500">
                Run AI Matching or visit Skill Gap Analysis to see recommended skills to learn next.
              </p>
            )}
          </div>

          <div className="card p-6">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <Bell className="h-4 w-4 text-indigo-600" /> Notifications
              </h2>
              <Link to="/notifications" className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600">
                All <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="space-y-2">
              {(data.recentNotifications || []).slice(0, 3).map((n) => (
                <div key={n.id} className={`rounded-xl p-2.5 text-xs ${n.read ? 'bg-slate-50 text-slate-600' : 'bg-indigo-50 text-indigo-900'}`}>
                  <p className="font-semibold">{n.title}</p>
                  <p className="mt-0.5 line-clamp-2 opacity-85">{n.message}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
