import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import Logo from '../components/Logo';
import { useAuth } from '../context/AuthContext';
import { extractErrorMessage } from '../services/api';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPwd, setShowPwd] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const user = await login(form);
      toast.success(`Welcome back, ${user.fullName}!`);
      navigate(user.role === 'ADMIN' ? '/admin' : '/dashboard');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Invalid email or password.'));
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (email, password) => setForm({ email, password });

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Left branding panel */}
      <div className="hidden flex-col justify-between bg-gradient-to-br from-slate-950 via-indigo-950 to-purple-900 p-12 text-white lg:flex">
        <Link to="/"><Logo light /></Link>
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold text-indigo-200">
            <Sparkles className="h-3.5 w-3.5" /> Personalized AI Matching
          </span>
          <h1 className="mt-5 text-4xl font-extrabold leading-tight">
            Sign in to discover internships tailored to your skills.
          </h1>
          <p className="mt-4 max-w-md text-sm text-indigo-100/80">
            Analyze your academic profile with TF-IDF cosine similarity, spot skill gaps, and track every internship application in one clean dashboard.
          </p>
        </div>
        <p className="text-xs text-indigo-200/70">
          Academic Demo Platform — Not affiliated with any official government portal.
        </p>
      </div>

      {/* Right form panel */}
      <div className="flex items-center justify-center bg-slate-50 px-4 py-12 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-8 flex justify-center lg:hidden"><Logo /></div>
          <div className="card p-8">
            <h2 className="text-2xl font-extrabold text-slate-900">Welcome Back</h2>
            <p className="mt-1 text-sm text-slate-500">Enter your credentials to access your account.</p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="label-text">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@example.com"
                    className="input-field pl-10"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="label-text">Password</label>
                  <Link to="/forgot-password" className="mb-1.5 text-xs font-semibold text-indigo-600 hover:text-purple-600">
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type={showPwd ? 'text' : 'password'}
                    required
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder="••••••••"
                    className="input-field pl-10 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd(!showPwd)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                  >
                    {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={submitting} className="btn-gradient w-full !py-3">
                {submitting ? 'Signing In...' : 'Sign In'}
              </button>
            </form>

            {/* Quick demo helpers */}
            <div className="mt-6 rounded-xl border border-indigo-100 bg-indigo-50/60 p-3.5">
              <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-indigo-700">
                Quick Demo Accounts
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => fillDemo('aarav.sharma@student.demo', 'Student@12345')}
                  className="rounded-lg border border-indigo-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-50"
                >
                  Student Demo
                </button>
                <button
                  type="button"
                  onClick={() => fillDemo('admin@internai.demo', 'Admin@12345')}
                  className="rounded-lg border border-purple-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-purple-700 hover:bg-purple-50"
                >
                  Admin Demo
                </button>
              </div>
            </div>

            <p className="mt-6 text-center text-sm text-slate-600">
              Don&apos;t have an account?{' '}
              <Link to="/register" className="font-semibold text-indigo-600 hover:text-purple-600">
                Create Account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
