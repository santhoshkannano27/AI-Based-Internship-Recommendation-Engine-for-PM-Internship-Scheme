import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Logo from '../components/Logo';
import { useAuth } from '../context/AuthContext';
import { extractErrorMessage } from '../services/api';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    collegeName: '',
    department: '',
    graduationYear: 2027,
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === 'graduationYear' ? Number(value) : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      toast.error('Password and confirm password do not match.');
      return;
    }
    setSubmitting(true);
    try {
      await register(form);
      toast.success('Account created! Complete your profile to unlock AI matches.');
      navigate('/profile');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Registration failed.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/40 to-purple-50/40 px-4 py-10">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6 flex items-center justify-between">
          <Link to="/"><Logo /></Link>
          <Link to="/login" className="text-sm font-semibold text-indigo-600 hover:text-purple-600">
            Already registered? Sign In
          </Link>
        </div>

        <div className="card p-8">
          <h1 className="text-2xl font-extrabold text-slate-900">Create Student Account</h1>
          <p className="mt-1 text-sm text-slate-500">
            Join InternAI to receive personalized AI internship recommendations and skill gap insights.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="label-text">Full Name *</label>
              <input name="fullName" required value={form.fullName} onChange={handleChange} placeholder="e.g. Aarav Sharma" className="input-field" />
            </div>

            <div>
              <label className="label-text">Email Address *</label>
              <input name="email" type="email" required value={form.email} onChange={handleChange} placeholder="student@college.edu" className="input-field" />
            </div>

            <div>
              <label className="label-text">Phone Number</label>
              <input name="phone" value={form.phone} onChange={handleChange} placeholder="+91 9876543210" className="input-field" />
            </div>

            <div className="sm:col-span-2">
              <label className="label-text">College Name *</label>
              <input name="collegeName" required value={form.collegeName} onChange={handleChange} placeholder="e.g. National Institute of Technology" className="input-field" />
            </div>

            <div>
              <label className="label-text">Department *</label>
              <input name="department" required value={form.department} onChange={handleChange} placeholder="e.g. Computer Science" className="input-field" />
            </div>

            <div>
              <label className="label-text">Graduation Year *</label>
              <input name="graduationYear" type="number" min="2020" max="2035" required value={form.graduationYear} onChange={handleChange} className="input-field" />
            </div>

            <div>
              <label className="label-text">Password *</label>
              <input name="password" type="password" required minLength={8} value={form.password} onChange={handleChange} placeholder="Min 8 chars, Aa1" className="input-field" />
            </div>

            <div>
              <label className="label-text">Confirm Password *</label>
              <input name="confirmPassword" type="password" required value={form.confirmPassword} onChange={handleChange} placeholder="Re-enter password" className="input-field" />
            </div>

            <div className="sm:col-span-2 flex items-center gap-2 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
              Passwords are encrypted with BCrypt and must contain uppercase, lowercase, and at least one number.
            </div>

            <div className="sm:col-span-2 pt-2">
              <button type="submit" disabled={submitting} className="btn-gradient w-full !py-3">
                {submitting ? 'Creating Account...' : 'Register & Start Matching'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
