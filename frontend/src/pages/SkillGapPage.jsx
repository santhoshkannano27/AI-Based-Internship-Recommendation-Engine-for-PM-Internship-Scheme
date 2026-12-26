import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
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
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Target,
  XCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/LoadingSpinner';
import { extractErrorMessage, internshipApi, recommendationApi } from '../services/api';

export default function SkillGapPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedId = searchParams.get('internshipId') || '';

  const [internships, setInternships] = useState([]);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    internshipApi.search({ size: 50 }).then((res) => setInternships(res.data?.content || [])).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    setErrorMsg('');
    recommendationApi
      .getSkillGap(selectedId || undefined)
      .then((res) => setAnalysis(res.data))
      .catch((err) => {
        const msg = extractErrorMessage(err, 'Could not connect to Python AI engine for skill gap analysis.');
        setErrorMsg(msg);
        toast.error('Skill gap analysis unavailable');
      })
      .finally(() => setLoading(false));
  }, [selectedId]);

  const handleSelectChange = (val) => {
    if (val) setSearchParams({ internshipId: val });
    else setSearchParams({});
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900">
            <Target className="h-7 w-7 text-purple-600" /> AI Skill Gap Analysis &amp; Learning Roadmap
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Compare your current skillset against market demand or a specific target internship.
          </p>
        </div>
        <select
          value={selectedId}
          onChange={(e) => handleSelectChange(e.target.value)}
          className="input-field !w-full sm:!w-72"
        >
          <option value="">All Active Internships (Overall Gap)</option>
          {internships.map((i) => (
            <option key={i.id} value={i.id}>
              {i.title} — {i.companyName}
            </option>
          ))}
        </select>
      </div>

      {errorMsg && (
        <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
          <div>
            <p className="font-bold">AI Engine Required</p>
            <p className="mt-1 text-xs">{errorMsg}</p>
          </div>
        </div>
      )}

      {loading ? (
        <LoadingSpinner label="Analyzing skill gaps via Python AI engine..." />
      ) : analysis ? (
        <>
          {/* Readiness Banner */}
          <div className="card grid gap-6 p-6 md:grid-cols-3 md:items-center">
            <div className="md:col-span-2">
              <span className="badge bg-indigo-50 text-indigo-700">
                {analysis.mode === 'TARGET_INTERNSHIP' ? `Target: ${analysis.target_title}` : `Analyzed ${analysis.internships_analyzed} Internships`}
              </span>
              <h2 className="mt-2 text-xl font-extrabold text-slate-900">Skill Readiness Score</h2>
              <p className="mt-1 text-sm text-slate-600">{analysis.summary}</p>
              <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 transition-all duration-500"
                  style={{ width: `${Math.min(100, Number(analysis.skill_readiness_percentage || 0))}%` }}
                />
              </div>
            </div>
            <div className="flex flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-purple-600 p-6 text-white shadow-soft">
              <span className="text-4xl font-extrabold">{Number(analysis.skill_readiness_percentage || 0).toFixed(1)}%</span>
              <span className="mt-1 text-xs font-medium opacity-90">Demand Coverage</span>
            </div>
          </div>

          {/* Matching vs Missing */}
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="card p-6">
              <h3 className="flex items-center gap-2 text-base font-bold text-emerald-700">
                <CheckCircle2 className="h-5 w-5" /> Matching Skills ({analysis.matching_skills?.length || 0})
              </h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {analysis.matching_skills?.length ? (
                  analysis.matching_skills.map((s) => (
                    <span key={s} className="badge bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1">{s}</span>
                  ))
                ) : (
                  <p className="text-xs text-slate-500">No matching skills detected yet for this scope.</p>
                )}
              </div>
            </div>

            <div className="card p-6">
              <h3 className="flex items-center gap-2 text-base font-bold text-amber-700">
                <XCircle className="h-5 w-5" /> Missing Skills ({analysis.missing_skills?.length || 0})
              </h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {analysis.missing_skills?.length ? (
                  analysis.missing_skills.map((s) => (
                    <span key={s} className="badge bg-amber-50 text-amber-800 border border-amber-200 px-3 py-1">{s}</span>
                  ))
                ) : (
                  <p className="text-xs font-medium text-emerald-600">Great job! No missing skills in this scope.</p>
                )}
              </div>
            </div>
          </div>

          {/* Demand Chart */}
          {analysis.gap_frequency?.length > 0 && (
            <div className="card p-6">
              <h3 className="text-base font-bold text-slate-900">Top Missing Skills by Weighted Demand</h3>
              <p className="text-xs text-slate-500">Required skills carry 2x weight over preferred skills</p>
              <div className="mt-4 h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analysis.gap_frequency} margin={{ top: 10, right: 20, left: -10, bottom: 25 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="skill" tick={{ fontSize: 11 }} angle={-15} textAnchor="end" interval={0} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="demand_weight" name="Demand Weight" fill="#7c3aed" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Learning Roadmap */}
          {analysis.learning_roadmap?.length > 0 && (
            <div className="space-y-4">
              <h3 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
                <BookOpen className="h-5 w-5 text-indigo-600" /> Personalized Learning Roadmap
              </h3>
              <div className="grid gap-4 md:grid-cols-2">
                {analysis.learning_roadmap.map((step) => (
                  <div key={step.skill} className="card p-5 hover:border-indigo-200">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 text-xs font-extrabold text-white">
                          #{step.step}
                        </span>
                        <div>
                          <h4 className="font-bold text-slate-900">{step.skill}</h4>
                          <p className="text-[11px] text-slate-500">
                            {step.difficulty} · Est. {step.estimated_weeks} week{step.estimated_weeks > 1 ? 's' : ''}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`badge ${
                          step.priority === 'HIGH'
                            ? 'bg-rose-50 text-rose-700'
                            : step.priority === 'MEDIUM'
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {step.priority} Priority
                      </span>
                    </div>
                    <p className="mt-3 text-xs text-slate-600">{step.focus_tip}</p>
                    <a
                      href={step.resource_url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-purple-600"
                    >
                      {step.resource_title} <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      ) : null}
    </div>
  );
}
