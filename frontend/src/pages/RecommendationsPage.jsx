import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Bookmark,
  BrainCircuit,
  Briefcase,
  CheckCircle2,
  MapPin,
  RefreshCw,
  Sparkles,
  Target,
  XCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { applicationApi, extractErrorMessage, recommendationApi } from '../services/api';

export default function RecommendationsPage() {
  const [recommendations, setRecommendations] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const loadExisting = async () => {
    setLoading(true);
    try {
      const res = await recommendationApi.getSaved();
      setRecommendations(res.data || []);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadExisting();
  }, []);

  const runAiMatching = async () => {
    setGenerating(true);
    setErrorMsg('');
    try {
      const res = await recommendationApi.generate();
      setMeta(res.data);
      setRecommendations(res.data?.recommendations || []);
      toast.success(`Analyzed ${res.data?.totalEvaluated || 0} internships via Python AI engine!`);
    } catch (err) {
      const msg = extractErrorMessage(
        err,
        'Could not reach the Python AI recommendation engine. Make sure ai-engine is running on port 8000.'
      );
      setErrorMsg(msg);
      toast.error('AI Engine unavailable');
    } finally {
      setGenerating(false);
    }
  };

  const handleSaveToggle = async (item) => {
    try {
      if (item.saved) {
        await applicationApi.unsaveInternship(item.internshipId);
        toast.success('Removed from saved internships.');
      } else {
        await applicationApi.saveInternship(item.internshipId);
        toast.success('Saved internship!');
      }
      setRecommendations((prev) =>
        prev.map((r) => (r.internshipId === item.internshipId ? { ...r, saved: !r.saved } : r))
      );
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const handleApply = async (item) => {
    try {
      await applicationApi.apply({
        internshipId: item.internshipId,
        coverNote: `Applied via AI Recommendations (${item.compatibilityScore}% compatibility).`,
      });
      toast.success('Application recorded in your demo tracker!');
      setRecommendations((prev) =>
        prev.map((r) => (r.internshipId === item.internshipId ? { ...r, applied: true } : r))
      );
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900">
            <BrainCircuit className="h-7 w-7 text-indigo-600" /> AI Internship Recommendations
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Weighted scoring: Skills (40%) · Education (20%) · Career Interests (15%) · Location (10%) · Projects (10%) · Other (5%)
          </p>
        </div>
        <button type="button" onClick={runAiMatching} disabled={generating} className="btn-gradient shrink-0">
          <RefreshCw className={`h-4 w-4 ${generating ? 'animate-spin' : ''}`} />
          {generating ? 'Running Python AI Engine...' : 'Run AI Matching'}
        </button>
      </div>

      {errorMsg && (
        <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
          <div>
            <p className="font-bold">AI Recommendation Engine Unreachable</p>
            <p className="mt-1 text-xs">{errorMsg}</p>
            <p className="mt-2 font-mono text-[11px] text-rose-700">
              Start command: cd ai-engine &amp;&amp; .\.venv\Scripts\uvicorn.exe app:app --port 8000
            </p>
          </div>
        </div>
      )}

      {meta && (
        <div className="rounded-2xl border border-indigo-100 bg-gradient-to-r from-blue-50 via-indigo-50 to-purple-50 p-4 text-xs text-indigo-900">
          <strong>Algorithm:</strong> {meta.algorithm} &nbsp;•&nbsp;
          <strong>Evaluated:</strong> {meta.totalEvaluated} active internships &nbsp;•&nbsp;
          <strong>Normalized Skills:</strong>{' '}
          {meta.normalizedStudentSkills?.length ? meta.normalizedStudentSkills.join(', ') : 'None yet'}
        </div>
      )}

      {loading || generating ? (
        <LoadingSpinner label={generating ? 'Computing TF-IDF vectors & cosine similarity scores...' : 'Loading recommendations...'} />
      ) : recommendations.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title="No AI Recommendations Generated Yet"
          description="Click 'Run AI Matching' to analyze your profile against all active internships using the Python Scikit-learn recommendation service."
          action={
            <button type="button" onClick={runAiMatching} className="btn-gradient">
              <Sparkles className="h-4 w-4" /> Generate Recommendations
            </button>
          }
        />
      ) : (
        <div className="space-y-5">
          {recommendations.map((item, idx) => {
            const score = Number(item.compatibilityScore);
            const scoreBadge =
              score >= 80
                ? 'from-emerald-500 to-teal-500'
                : score >= 60
                ? 'from-blue-600 to-indigo-600'
                : 'from-purple-500 to-indigo-500';
            return (
              <div key={item.internshipId} className="card p-6 hover:border-indigo-200">
                <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
                  {/* Score Dial */}
                  <div className={`flex h-24 w-24 shrink-0 flex-col items-center justify-center rounded-2xl bg-gradient-to-br ${scoreBadge} text-white shadow-soft`}>
                    <span className="text-[11px] font-semibold uppercase opacity-85">Rank #{idx + 1}</span>
                    <span className="text-2xl font-extrabold">{score.toFixed(1)}%</span>
                    <span className="text-[10px] font-medium opacity-90">Compatibility</span>
                  </div>

                  {/* Details */}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="badge bg-indigo-50 text-indigo-700">{item.category}</span>
                      <span className="badge bg-slate-100 text-slate-600">{item.workMode}</span>
                      <span className="badge bg-purple-50 text-purple-700">
                        TF-IDF sim: {Number(item.tfidfSimilarity).toFixed(3)}
                      </span>
                    </div>
                    <Link
                      to={`/internships/${item.internshipId}`}
                      className="mt-2 block text-xl font-bold text-slate-900 hover:text-indigo-600"
                    >
                      {item.title}
                    </Link>
                    <div className="mt-1 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                      <span className="font-semibold text-slate-700">{item.companyName}</span>
                      <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {item.location}</span>
                      <span>₹{Number(item.stipendMonthly).toLocaleString('en-IN')}/mo</span>
                      <span>{item.durationLabel}</span>
                    </div>

                    {/* Explanation Box */}
                    <div className="mt-3 rounded-xl border border-indigo-100 bg-indigo-50/60 p-3.5 text-sm text-slate-700">
                      <strong className="text-indigo-700">Why it matches: </strong>
                      {item.explanation}
                    </div>

                    {/* Skill Chips */}
                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      <div>
                        <p className="mb-1.5 flex items-center gap-1 text-xs font-semibold text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Matching Skills
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {item.matchingSkills?.length ? (
                            item.matchingSkills.map((s) => (
                              <span key={s} className="badge bg-emerald-50 text-emerald-700 border border-emerald-200">{s}</span>
                            ))
                          ) : (
                            <span className="text-xs text-slate-400">No direct overlap yet</span>
                          )}
                        </div>
                      </div>
                      <div>
                        <p className="mb-1.5 flex items-center gap-1 text-xs font-semibold text-amber-700">
                          <XCircle className="h-3.5 w-3.5" /> Missing Skills to Learn
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {item.missingSkills?.length ? (
                            item.missingSkills.map((s) => (
                              <span key={s} className="badge bg-amber-50 text-amber-800 border border-amber-200">{s}</span>
                            ))
                          ) : (
                            <span className="text-xs text-emerald-600 font-medium">All core skills covered!</span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* 6-Factor Mini Bars */}
                    <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-3 lg:grid-cols-6">
                      {[
                        { label: 'Skills (40%)', val: item.technicalScore },
                        { label: 'Education (20%)', val: item.educationScore },
                        { label: 'Interest (15%)', val: item.interestScore },
                        { label: 'Location (10%)', val: item.locationScore },
                        { label: 'Projects (10%)', val: item.experienceScore },
                        { label: 'Other (5%)', val: item.otherScore },
                      ].map((f) => (
                        <div key={f.label}>
                          <div className="flex justify-between text-[10px] font-semibold text-slate-500">
                            <span>{f.label}</span>
                            <span>{Math.round(Number(f.val))}%</span>
                          </div>
                          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-blue-600 to-purple-600"
                              style={{ width: `${Math.min(100, Number(f.val))}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex shrink-0 flex-row gap-2 lg:flex-col">
                    {item.applied ? (
                      <span className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-700">
                        <CheckCircle2 className="h-4 w-4" /> Applied
                      </span>
                    ) : (
                      <button type="button" onClick={() => handleApply(item)} className="btn-gradient !py-2.5 !text-xs">
                        <Briefcase className="h-4 w-4" /> Apply
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleSaveToggle(item)}
                      className="btn-secondary !py-2.5 !text-xs"
                    >
                      <Bookmark className={`h-4 w-4 ${item.saved ? 'fill-purple-600 text-purple-600' : ''}`} />
                      {item.saved ? 'Saved' : 'Save'}
                    </button>
                    <Link to={`/skill-gap?internshipId=${item.internshipId}`} className="btn-secondary !py-2.5 !text-xs">
                      <Target className="h-4 w-4 text-indigo-600" /> Skill Gap
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
