import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Info } from 'lucide-react';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { StatusBadge } from '../components/InternshipCard';
import { applicationApi, extractErrorMessage } from '../services/api';

const STEPS = ['PENDING', 'UNDER_REVIEW', 'SHORTLISTED', 'SELECTED'];

export default function ApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    applicationApi
      .getMine()
      .then((res) => setApplications(res.data || []))
      .catch((err) => toast.error(extractErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Loading your applications..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">My Applications</h1>
        <p className="mt-1 text-sm text-slate-500">Track progress across all internships you applied to on this platform.</p>
      </div>

      <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-800">
        <Info className="mt-0.5 h-4 w-4 shrink-0" />
        <span>
          Applications displayed here are stored locally in this demonstration platform. No application is transmitted to an external government portal.
        </span>
      </div>

      {applications.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No Applications Yet"
          description="Explore internships or check your AI Recommendations to start applying."
          action={<Link to="/internships" className="btn-gradient">Browse Internships</Link>}
        />
      ) : (
        <div className="space-y-4">
          {applications.map((app) => {
            const rejected = app.status === 'REJECTED';
            const stepIndex = STEPS.indexOf(app.status);
            return (
              <div key={app.id} className="card p-6">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div>
                    <Link to={`/internships/${app.internshipId}`} className="text-lg font-bold text-slate-900 hover:text-indigo-600">
                      {app.internshipTitle}
                    </Link>
                    <p className="text-sm text-slate-500">
                      {app.companyName} · {app.location} ({app.workMode}) · Applied {new Date(app.appliedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    {app.matchScoreAtApply != null && (
                      <span className="badge bg-indigo-50 text-indigo-700">{Number(app.matchScoreAtApply).toFixed(1)}% AI Match</span>
                    )}
                    <StatusBadge status={app.status} />
                  </div>
                </div>

                {/* Progress Bar */}
                {!rejected ? (
                  <div className="mt-5 grid grid-cols-4 gap-2">
                    {STEPS.map((st, idx) => (
                      <div key={st} className="text-center">
                        <div className={`h-2 rounded-full ${idx <= stepIndex ? 'bg-gradient-to-r from-blue-600 to-purple-600' : 'bg-slate-100'}`} />
                        <span className={`mt-1.5 block text-[10px] font-semibold uppercase ${idx <= stepIndex ? 'text-indigo-700' : 'text-slate-400'}`}>
                          {st.replace('_', ' ')}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="mt-4 rounded-xl bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-700">
                    This application was marked as Rejected. Check Skill Gap Analysis to strengthen future matches!
                  </div>
                )}

                {app.adminRemarks && (
                  <p className="mt-3 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
                    <strong>Admin Note:</strong> {app.adminRemarks}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
