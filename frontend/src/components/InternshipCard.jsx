import React from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  Briefcase,
  Calendar,
  CheckCircle2,
  IndianRupee,
  MapPin,
  Sparkles,
} from 'lucide-react';

export const StatusBadge = ({ status }) => {
  const map = {
    PENDING: 'bg-amber-50 text-amber-700 border border-amber-200',
    UNDER_REVIEW: 'bg-blue-50 text-blue-700 border border-blue-200',
    SHORTLISTED: 'bg-indigo-50 text-indigo-700 border border-indigo-200',
    SELECTED: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    REJECTED: 'bg-rose-50 text-rose-700 border border-rose-200',
  };
  return (
    <span className={`badge ${map[status] || 'bg-slate-100 text-slate-600'}`}>
      {(status || '').replace('_', ' ')}
    </span>
  );
};

export default function InternshipCard({ internship, onSaveToggle, onApply, compact = false }) {
  const score = internship.compatibilityScore;
  const scoreColor =
    score >= 80
      ? 'from-emerald-500 to-teal-500'
      : score >= 60
      ? 'from-blue-600 to-indigo-600'
      : 'from-purple-500 to-indigo-500';

  return (
    <div className="card group flex flex-col p-5 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-soft">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            <span className="badge bg-indigo-50 text-indigo-700">{internship.category}</span>
            <span className="badge bg-slate-100 text-slate-600">{internship.workMode}</span>
            {internship.sampleData && (
              <span className="badge bg-purple-50 text-purple-700">Demo Listing</span>
            )}
          </div>
          <Link
            to={`/internships/${internship.id}`}
            className="block truncate text-base font-bold text-slate-900 transition group-hover:text-indigo-600"
          >
            {internship.title}
          </Link>
          <p className="mt-0.5 text-sm font-medium text-slate-500">{internship.companyName}</p>
        </div>

        {score !== null && score !== undefined && (
          <div className={`flex shrink-0 flex-col items-center rounded-xl bg-gradient-to-br ${scoreColor} px-3 py-1.5 text-white shadow-sm`}>
            <span className="flex items-center gap-0.5 text-sm font-extrabold">
              <Sparkles className="h-3 w-3" />
              {Math.round(score)}%
            </span>
            <span className="text-[10px] font-medium opacity-90">Match</span>
          </div>
        )}
      </div>

      {!compact && (
        <p className="mt-3 line-clamp-2 text-sm text-slate-600">{internship.description}</p>
      )}

      <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-slate-600 sm:grid-cols-3">
        <span className="flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 text-indigo-500 shrink-0" />
          <span className="truncate">{internship.location}</span>
        </span>
        <span className="flex items-center gap-1.5">
          <IndianRupee className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
          <span>{Number(internship.stipendMonthly).toLocaleString('en-IN')}/mo</span>
        </span>
        <span className="flex items-center gap-1.5">
          <Calendar className="h-3.5 w-3.5 text-purple-500 shrink-0" />
          <span>{internship.durationLabel}</span>
        </span>
      </div>

      {internship.requiredSkills?.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {internship.requiredSkills.slice(0, 5).map((skill) => (
            <span
              key={skill}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-700"
            >
              {skill}
            </span>
          ))}
          {internship.requiredSkills.length > 5 && (
            <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500">
              +{internship.requiredSkills.length - 5}
            </span>
          )}
        </div>
      )}

      <div className="mt-auto flex items-center justify-between gap-2 border-t border-slate-100 pt-4 mt-4">
        <Link
          to={`/internships/${internship.id}`}
          className="text-xs font-semibold text-indigo-600 hover:text-purple-600"
        >
          View Details →
        </Link>
        <div className="flex items-center gap-2">
          {onSaveToggle && (
            <button
              type="button"
              onClick={() => onSaveToggle(internship)}
              className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border transition ${
                internship.saved
                  ? 'border-purple-200 bg-purple-50 text-purple-600'
                  : 'border-slate-200 text-slate-500 hover:border-indigo-200 hover:text-indigo-600'
              }`}
              title={internship.saved ? 'Remove bookmark' : 'Save internship'}
            >
              <Bookmark className={`h-4 w-4 ${internship.saved ? 'fill-current' : ''}`} />
            </button>
          )}
          {internship.applied ? (
            <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Applied
            </span>
          ) : onApply ? (
            <button
              type="button"
              onClick={() => onApply(internship)}
              className="btn-gradient !px-3.5 !py-2 !text-xs"
            >
              <Briefcase className="h-3.5 w-3.5" />
              Apply Now
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
