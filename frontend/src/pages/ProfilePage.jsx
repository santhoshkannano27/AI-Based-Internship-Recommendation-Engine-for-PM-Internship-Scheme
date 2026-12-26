import React, { useEffect, useState } from 'react';
import { Download, Plus, Save, Trash2, UploadCloud } from 'lucide-react';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import { extractErrorMessage, studentApi } from '../services/api';

const csvToArray = (str) =>
  str
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

export default function ProfilePage() {
  const { refreshUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [completion, setCompletion] = useState(0);
  const [resumeInfo, setResumeInfo] = useState({ hasResume: false, resumeFilename: '' });

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    collegeName: '',
    department: '',
    location: '',
    degree: '',
    specialization: '',
    cgpa: '',
    graduationYear: 2027,
    educationLevel: 'UNDERGRADUATE',
    previousExperience: '',
    preferredRole: '',
    preferredLocation: '',
    preferredWorkMode: 'ANY',
    careerInterests: '',
    bio: '',
    programmingLanguagesText: '',
    technicalSkillsText: '',
    frameworksText: '',
    databasesText: '',
    toolsText: '',
    certifications: [],
    projects: [],
  });

  const hydrate = (p) => {
    setCompletion(p.profileCompletion || 0);
    setResumeInfo({ hasResume: p.hasResume, resumeFilename: p.resumeFilename || '' });
    setForm({
      fullName: p.fullName || '',
      email: p.email || '',
      phone: p.phone || '',
      collegeName: p.collegeName || '',
      department: p.department || '',
      location: p.location || '',
      degree: p.degree || '',
      specialization: p.specialization || '',
      cgpa: p.cgpa ?? '',
      graduationYear: p.graduationYear || 2027,
      educationLevel: p.educationLevel || 'UNDERGRADUATE',
      previousExperience: p.previousExperience || '',
      preferredRole: p.preferredRole || '',
      preferredLocation: p.preferredLocation || '',
      preferredWorkMode: p.preferredWorkMode || 'ANY',
      careerInterests: p.careerInterests || '',
      bio: p.bio || '',
      programmingLanguagesText: (p.programmingLanguages || []).join(', '),
      technicalSkillsText: (p.technicalSkills || []).join(', '),
      frameworksText: (p.frameworks || []).join(', '),
      databasesText: (p.databases || []).join(', '),
      toolsText: (p.tools || []).join(', '),
      certifications: p.certifications || [],
      projects: p.projects || [],
    });
  };

  useEffect(() => {
    studentApi
      .getProfile()
      .then((res) => hydrate(res.data))
      .catch((err) => toast.error(extractErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        fullName: form.fullName,
        phone: form.phone,
        collegeName: form.collegeName,
        department: form.department,
        location: form.location,
        degree: form.degree,
        specialization: form.specialization,
        cgpa: form.cgpa === '' ? null : Number(form.cgpa),
        graduationYear: form.graduationYear ? Number(form.graduationYear) : null,
        educationLevel: form.educationLevel,
        previousExperience: form.previousExperience,
        preferredRole: form.preferredRole,
        preferredLocation: form.preferredLocation,
        preferredWorkMode: form.preferredWorkMode,
        careerInterests: form.careerInterests,
        bio: form.bio,
        programmingLanguages: csvToArray(form.programmingLanguagesText),
        technicalSkills: csvToArray(form.technicalSkillsText),
        frameworks: csvToArray(form.frameworksText),
        databases: csvToArray(form.databasesText),
        tools: csvToArray(form.toolsText),
        certifications: form.certifications.filter((c) => c.title?.trim()),
        projects: form.projects.filter((p) => p.title?.trim()),
      };
      const res = await studentApi.updateProfile(payload);
      hydrate(res.data);
      await refreshUser();
      toast.success('Profile updated! Run AI Matching to refresh your scores.');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await studentApi.uploadResume(file);
      hydrate(res.data);
      await refreshUser();
      toast.success('Resume uploaded successfully!');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setUploading(false);
    }
  };

  const handleDownloadResume = async () => {
    try {
      const res = await studentApi.downloadResume();
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = resumeInfo.resumeFilename || 'resume.pdf';
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not download resume.'));
    }
  };

  if (loading) return <LoadingSpinner label="Loading your profile..." />;

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Header + Completion */}
      <div className="card flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
        <div className="flex-1">
          <h1 className="text-2xl font-extrabold text-slate-900">Student Profile</h1>
          <p className="mt-1 text-sm text-slate-500">
            The AI recommendation engine uses every field here to calculate accurate compatibility scores.
          </p>
          <div className="mt-3 flex items-center gap-3">
            <div className="h-2.5 w-full max-w-sm overflow-hidden rounded-full bg-slate-100">
              <div className="h-full rounded-full bg-gradient-to-r from-blue-600 to-purple-600 transition-all" style={{ width: `${completion}%` }} />
            </div>
            <span className="text-xs font-bold text-indigo-700">{completion}% Complete</span>
          </div>
        </div>
        <button type="submit" disabled={saving} className="btn-gradient shrink-0">
          <Save className="h-4 w-4" />
          {saving ? 'Saving...' : 'Save Profile'}
        </button>
      </div>

      {/* Personal Info */}
      <div className="card p-6">
        <h2 className="text-base font-bold text-slate-900">Personal Information</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="label-text">Full Name</label>
            <input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="label-text">Email (Read-Only)</label>
            <input value={form.email} disabled className="input-field bg-slate-50 text-slate-500" />
          </div>
          <div>
            <label className="label-text">Phone Number</label>
            <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="label-text">College Name</label>
            <input value={form.collegeName} onChange={(e) => setForm({ ...form, collegeName: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="label-text">Department</label>
            <input value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="label-text">Current Location</label>
            <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="e.g. Bengaluru, Karnataka" className="input-field" />
          </div>
        </div>
      </div>

      {/* Academic Info */}
      <div className="card p-6">
        <h2 className="text-base font-bold text-slate-900">Academic Information</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label className="label-text">Education Level</label>
            <select value={form.educationLevel} onChange={(e) => setForm({ ...form, educationLevel: e.target.value })} className="input-field">
              <option value="DIPLOMA">Diploma</option>
              <option value="UNDERGRADUATE">Undergraduate</option>
              <option value="POSTGRADUATE">Postgraduate</option>
              <option value="PHD">PhD</option>
            </select>
          </div>
          <div>
            <label className="label-text">Degree</label>
            <input value={form.degree} onChange={(e) => setForm({ ...form, degree: e.target.value })} placeholder="e.g. B.Tech" className="input-field" />
          </div>
          <div>
            <label className="label-text">Specialization</label>
            <input value={form.specialization} onChange={(e) => setForm({ ...form, specialization: e.target.value })} placeholder="e.g. Computer Science" className="input-field" />
          </div>
          <div>
            <label className="label-text">CGPA (0–10)</label>
            <input type="number" step="0.01" min="0" max="10" value={form.cgpa} onChange={(e) => setForm({ ...form, cgpa: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="label-text">Graduation Year</label>
            <input type="number" min="2020" max="2035" value={form.graduationYear} onChange={(e) => setForm({ ...form, graduationYear: e.target.value })} className="input-field" />
          </div>
        </div>
      </div>

      {/* Technical Skills */}
      <div className="card p-6">
        <h2 className="text-base font-bold text-slate-900">Technical Skills</h2>
        <p className="text-xs text-slate-500">Enter comma-separated values. Our AI engine automatically normalizes aliases (e.g. ReactJS → React, JS → JavaScript).</p>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div>
            <label className="label-text">Programming Languages</label>
            <input value={form.programmingLanguagesText} onChange={(e) => setForm({ ...form, programmingLanguagesText: e.target.value })} placeholder="Java, Python, JavaScript" className="input-field" />
          </div>
          <div>
            <label className="label-text">Core Technical Skills</label>
            <input value={form.technicalSkillsText} onChange={(e) => setForm({ ...form, technicalSkillsText: e.target.value })} placeholder="REST API, Machine Learning, DSA, OOP" className="input-field" />
          </div>
          <div>
            <label className="label-text">Frameworks & Libraries</label>
            <input value={form.frameworksText} onChange={(e) => setForm({ ...form, frameworksText: e.target.value })} placeholder="React, Spring Boot, Pandas, Tailwind CSS" className="input-field" />
          </div>
          <div>
            <label className="label-text">Databases</label>
            <input value={form.databasesText} onChange={(e) => setForm({ ...form, databasesText: e.target.value })} placeholder="MySQL, PostgreSQL, MongoDB" className="input-field" />
          </div>
          <div className="md:col-span-2">
            <label className="label-text">Tools & Technologies</label>
            <input value={form.toolsText} onChange={(e) => setForm({ ...form, toolsText: e.target.value })} placeholder="Git, Docker, Postman, Power BI, Figma" className="input-field" />
          </div>
        </div>
      </div>

      {/* Preferences & Experience */}
      <div className="card p-6">
        <h2 className="text-base font-bold text-slate-900">Career Preferences &amp; Experience</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <label className="label-text">Preferred Internship Role</label>
            <input value={form.preferredRole} onChange={(e) => setForm({ ...form, preferredRole: e.target.value })} placeholder="e.g. Java Backend Developer" className="input-field" />
          </div>
          <div>
            <label className="label-text">Preferred Location</label>
            <input value={form.preferredLocation} onChange={(e) => setForm({ ...form, preferredLocation: e.target.value })} placeholder="e.g. Bengaluru, Remote" className="input-field" />
          </div>
          <div>
            <label className="label-text">Preferred Work Mode</label>
            <select value={form.preferredWorkMode} onChange={(e) => setForm({ ...form, preferredWorkMode: e.target.value })} className="input-field">
              <option value="ANY">Any Work Mode</option>
              <option value="REMOTE">Remote</option>
              <option value="HYBRID">Hybrid</option>
              <option value="ONSITE">Onsite</option>
            </select>
          </div>
          <div className="sm:col-span-3">
            <label className="label-text">Career Interests</label>
            <textarea rows={2} value={form.careerInterests} onChange={(e) => setForm({ ...form, careerInterests: e.target.value })} placeholder="e.g. Cloud backend engineering, AI/ML products, fintech analytics" className="input-field" />
          </div>
          <div className="sm:col-span-3">
            <label className="label-text">Previous Internship Experience</label>
            <textarea rows={2} value={form.previousExperience} onChange={(e) => setForm({ ...form, previousExperience: e.target.value })} placeholder="Summarize any prior internships, research assistantships, or leadership roles" className="input-field" />
          </div>
        </div>
      </div>

      {/* Projects */}
      <div className="card p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">Academic Projects</h2>
          <button
            type="button"
            onClick={() => setForm({ ...form, projects: [...form.projects, { title: '', description: '', techStack: '', projectUrl: '', durationLabel: '' }] })}
            className="btn-secondary !py-1.5 !px-3 !text-xs"
          >
            <Plus className="h-3.5 w-3.5" /> Add Project
          </button>
        </div>
        <div className="mt-4 space-y-4">
          {form.projects.map((proj, idx) => (
            <div key={idx} className="rounded-xl border border-slate-200 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-indigo-600">Project #{idx + 1}</span>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, projects: form.projects.filter((_, i) => i !== idx) })}
                  className="text-rose-500 hover:text-rose-700"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  value={proj.title || ''}
                  onChange={(e) => {
                    const updated = [...form.projects];
                    updated[idx] = { ...proj, title: e.target.value };
                    setForm({ ...form, projects: updated });
                  }}
                  placeholder="Project Title"
                  className="input-field"
                />
                <input
                  value={proj.techStack || ''}
                  onChange={(e) => {
                    const updated = [...form.projects];
                    updated[idx] = { ...proj, techStack: e.target.value };
                    setForm({ ...form, projects: updated });
                  }}
                  placeholder="Tech Stack (e.g. Java, Spring Boot, MySQL)"
                  className="input-field"
                />
                <textarea
                  rows={2}
                  value={proj.description || ''}
                  onChange={(e) => {
                    const updated = [...form.projects];
                    updated[idx] = { ...proj, description: e.target.value };
                    setForm({ ...form, projects: updated });
                  }}
                  placeholder="Brief description of what you built"
                  className="input-field sm:col-span-2"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Certifications */}
      <div className="card p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">Certifications</h2>
          <button
            type="button"
            onClick={() => setForm({ ...form, certifications: [...form.certifications, { title: '', issuer: '', credentialUrl: '' }] })}
            className="btn-secondary !py-1.5 !px-3 !text-xs"
          >
            <Plus className="h-3.5 w-3.5" /> Add Certification
          </button>
        </div>
        <div className="mt-4 space-y-3">
          {form.certifications.map((cert, idx) => (
            <div key={idx} className="grid gap-3 rounded-xl border border-slate-200 p-3 sm:grid-cols-12 sm:items-center">
              <input
                value={cert.title || ''}
                onChange={(e) => {
                  const updated = [...form.certifications];
                  updated[idx] = { ...cert, title: e.target.value };
                  setForm({ ...form, certifications: updated });
                }}
                placeholder="Certification Title"
                className="input-field sm:col-span-5"
              />
              <input
                value={cert.issuer || ''}
                onChange={(e) => {
                  const updated = [...form.certifications];
                  updated[idx] = { ...cert, issuer: e.target.value };
                  setForm({ ...form, certifications: updated });
                }}
                placeholder="Issuer (e.g. Oracle, Coursera)"
                className="input-field sm:col-span-6"
              />
              <button
                type="button"
                onClick={() => setForm({ ...form, certifications: form.certifications.filter((_, i) => i !== idx) })}
                className="flex justify-center text-rose-500 hover:text-rose-700 sm:col-span-1"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Resume Upload */}
      <div className="card p-6">
        <h2 className="text-base font-bold text-slate-900">Resume Upload</h2>
        <p className="text-xs text-slate-500">Accepted formats: PDF, DOC, DOCX (max 5 MB).</p>
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <label className="btn-secondary cursor-pointer">
            <UploadCloud className="h-4 w-4 text-indigo-600" />
            {uploading ? 'Uploading...' : 'Choose Resume File'}
            <input type="file" accept=".pdf,.doc,.docx" onChange={handleResumeUpload} className="hidden" />
          </label>
          {resumeInfo.hasResume && (
            <button type="button" onClick={handleDownloadResume} className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700 hover:underline">
              <Download className="h-4 w-4" /> Download {resumeInfo.resumeFilename}
            </button>
          )}
        </div>
      </div>
    </form>
  );
}
