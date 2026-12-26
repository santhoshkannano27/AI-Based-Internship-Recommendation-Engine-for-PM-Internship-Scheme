import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  GraduationCap,
  IndianRupee,
  Info,
  MapPin,
  Sparkles,
  Target,
  Users,
} from 'lucide-react';
import toast from 'react-hot-toast';
import Logo from '../components/Logo';
import LoadingSpinner from '../components/LoadingSpinner';
import { StatusBadge } from '../components/InternshipCard';
import { useAuth } from '../context/AuthContext';
import { applicationApi, extractErrorMessage, internshipApi } from '../services/api';

export default function InternshipDetailPage({ standalone = false }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [internship, setInternship] = useState(null);
  const [loading, setLoading] = useState(true);
  const [coverNote, setCoverNote] = useState('');
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    setLoading(true);
    internshipApi
      .getById(id)
      .then((res) => setInternship(res.data))
      .catch((err) => {
        toast.error(extractErrorMessage(err, 'Internship not found.'));
        navigate('/internships');
      })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const handleApply = async () => {
    if (!isAuthenticated) {
      toast.error('Please sign in to apply.');
      navigate('/login');
      return;
    }
    setApplying(true);
    try {
      await applicationApi.apply({ internshipId: internship.id, coverNote });
      toast.success('Application tracked locally!');
      setInternship({ ...internship, applied: true, applicationStatus: 'PENDING' });
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setApplying(false);
    }
  };

  const handleSave = async () => {
    if (!isAuthenticated) {
      toast.error('Please sign in to save internships.');
      return;
    }
    try {
      if (internship.saved) {
        await applicationApi.unsaveInternship(internship.id);
        toast.success('Removed from saved.');
      } else {
        await applicationApi.saveInternship(internship.id);
        toast.success('Saved to your list!');
      }
      setInternship({ ...internship, saved: !internship.saved });
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const content = loading ? (
    <LoadingSpinner label="Loading internship details..." />
  ) : !internship ? null : (
    <div className="mx-auto max-w-5xl space-y-6">
      <Link to="/internships" className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-purple-600">
        <ArrowLeft className="h-4 w-4" /> Back to Internships
      </Link>

      <div className="card p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="badge bg-indigo-50 text-indigo-700">{internship.category}</span>
              <span className="badge bg-slate-100 text-slate-700">{internship.workMode}</span>
              <span className="badge bg-slate-100 text-slate-500 font-mono">{internship.internshipCode}</span>
              {internship.sampleData && <span className="badge bg-purple-50 text-purple-700">Sample Demo Listing</span>}
            </div>
            <h1 className="mt-3 text-2xl font-extrabold text-slate-900 sm:text-3xl">{internship.title}</h1>
            <p className="mt-1 flex items-center gap-2 text-base font-medium text-slate-600">
              <Building2 className="h-4 w-4 text-indigo-500" /> {internship.companyName}
            </p>
          </div>

          {internship.compatibilityScore != null && (
            <div className="flex shrink-0 flex-col items-center rounded-2xl bg-gradient-to-br from-blue-600 to-purple-600 px-5 py-3 text-white shadow-soft">
              <span className="flex items-center gap-1 text-2xl font-extrabold">
                <Sparkles className="h-5 w-5" />
                {Number(internship.compatibilityScore).toFixed(1)}%
              </span>
              <span className="text-[11px] font-medium opacity-90">AI Match Score</span>
            </div>
          )}
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 rounded-2xl bg-slate-50 p-4 text-sm sm:grid-cols-4">
          <div className="flex items-center gap-2.5">
            <MapPin className="h-4 w-4 text-indigo-600 shrink-0" />
            <div><p className="text-[10px] font-bold uppercase text-slate-400">Location</p><p className="font-semibold text-slate-800">{internship.location}</p></div>
          </div>
          <div className="flex items-center gap-2.5">
            <IndianRupee className="h-4 w-4 text-emerald-600 shrink-0" />
            <div><p className="text-[10px] font-bold uppercase text-slate-400">Stipend</p><p className="font-semibold text-slate-800">₹{Number(internship.stipendMonthly).toLocaleString('en-IN')}/mo</p></div>
          </div>
          <div className="flex items-center gap-2.5">
            <Calendar className="h-4 w-4 text-purple-600 shrink-0" />
            <div><p className="text-[10px] font-bold uppercase text-slate-400">Duration</p><p className="font-semibold text-slate-800">{internship.durationLabel}</p></div>
          </div>
          <div className="flex items-center gap-2.5">
            <Users className="h-4 w-4 text-blue-600 shrink-0" />
            <div><p className="text-[10px] font-bold uppercase text-slate-400">Openings</p><p className="font-semibold text-slate-800">{internship.availablePositions} positions</p></div>
          </div>
        </div>

        <div className="mt-6 space-y-5 text-sm text-slate-700">
          <div>
            <h2 className="text-base font-bold text-slate-900">Internship Description</h2>
            <p className="mt-2 leading-relaxed">{internship.description}</p>
          </div>
          {internship.companyDescription && (
            <div>
              <h2 className="text-base font-bold text-slate-900">About {internship.companyName}</h2>
              <p className="mt-2 leading-relaxed">{internship.companyDescription}</p>
            </div>
          )}
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 p-4">
              <h3 className="flex items-center gap-2 font-bold text-slate-900">
                <GraduationCap className="h-4 w-4 text-indigo-600" /> Educational Qualification
              </h3>
              <p className="mt-2 text-slate-600">{internship.educationalQualification}</p>
              {internship.eligibilityCriteria && <p className="mt-2 text-xs text-slate-500">{internship.eligibilityCriteria}</p>}
            </div>
            <div className="rounded-2xl border border-slate-200 p-4">
              <h3 className="font-bold text-slate-900">Required & Preferred Skills</h3>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {internship.requiredSkills?.map((s) => (
                  <span key={s} className="badge bg-indigo-50 text-indigo-700 border border-indigo-200">{s} (Required)</span>
                ))}
                {internship.preferredSkills?.map((s) => (
                  <span key={s} className="badge bg-slate-100 text-slate-600">{s}</span>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-800">
            <Info className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              {internship.sourceNote || 'Demonstration listing for academic evaluation.'} Applying records your application locally in this platform&apos;s database; it does not submit to an external government portal.
            </span>
          </div>
        </div>

        {/* Action Panel */}
        <div className="mt-8 border-t border-slate-100 pt-6">
          {internship.applied ? (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="h-6 w-6 text-emerald-600" />
                <div>
                  <p className="font-bold text-emerald-900">Application Submitted (Demo Tracker)</p>
                  <p className="text-xs text-emerald-700">Current status updated by administrator.</p>
                </div>
              </div>
              <StatusBadge status={internship.applicationStatus} />
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="label-text">Short Cover Note (Optional)</label>
                <textarea
                  rows={3}
                  value={coverNote}
                  onChange={(e) => setCoverNote(e.target.value)}
                  placeholder="Briefly mention relevant projects, skills, or availability..."
                  className="input-field"
                />
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button type="button" onClick={handleApply} disabled={applying} className="btn-gradient !px-6">
                  <Briefcase className="h-4 w-4" />
                  {applying ? 'Submitting...' : 'Apply Now'}
                </button>
                <button type="button" onClick={handleSave} className="btn-secondary">
                  <Bookmark className={`h-4 w-4 ${internship.saved ? 'fill-purple-600 text-purple-600' : ''}`} />
                  {internship.saved ? 'Saved' : 'Save Internship'}
                </button>
                {isAuthenticated && (
                  <Link to={`/skill-gap?internshipId=${internship.id}`} className="btn-secondary">
                    <Target className="h-4 w-4 text-indigo-600" /> Analyze My Skill Gap
                  </Link>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  if (!standalone) return content;

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/"><Logo size="sm" /></Link>
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <Link to="/dashboard" className="btn-gradient !py-2 !text-xs">Dashboard</Link>
            ) : (
              <Link to="/login" className="btn-gradient !py-2 !text-xs">Sign In</Link>
            )}
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">{content}</main>
    </div>
  );
}
