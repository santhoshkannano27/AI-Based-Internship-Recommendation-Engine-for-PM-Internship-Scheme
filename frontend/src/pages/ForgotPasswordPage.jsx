import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import Logo from '../components/Logo';
import { authApi, extractErrorMessage } from '../services/api';

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRequestToken = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authApi.forgotPassword(email);
      toast.success('Reset token generated for demo.');
      if (res.data?.detail) setToken(res.data.detail);
      setStep(2);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authApi.resetPassword({ token, newPassword });
      toast.success('Password updated successfully! Please sign in.');
      navigate('/login');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-6 flex justify-center"><Link to="/"><Logo /></Link></div>
        <div className="card p-8">
          <h1 className="text-2xl font-extrabold text-slate-900">Reset Password</h1>
          <p className="mt-1 text-sm text-slate-500">
            {step === 1
              ? 'Enter your account email to generate a demo reset token.'
              : 'Enter the reset token and choose a strong new password.'}
          </p>

          {step === 1 ? (
            <form onSubmit={handleRequestToken} className="mt-6 space-y-4">
              <div>
                <label className="label-text">Email Address</label>
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="input-field" />
              </div>
              <button type="submit" disabled={loading} className="btn-gradient w-full">
                {loading ? 'Generating...' : 'Generate Reset Token'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleReset} className="mt-6 space-y-4">
              <div>
                <label className="label-text">Reset Token</label>
                <input required value={token} onChange={(e) => setToken(e.target.value)} className="input-field font-mono text-xs" />
                <p className="mt-1 text-[11px] text-amber-700">
                  Demo note: In production, this token is emailed to the user rather than pre-filled.
                </p>
              </div>
              <div>
                <label className="label-text">New Password</label>
                <input type="password" required minLength={8} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Min 8 chars, Aa1" className="input-field" />
              </div>
              <button type="submit" disabled={loading} className="btn-gradient w-full">
                {loading ? 'Resetting...' : 'Reset Password'}
              </button>
            </form>
          )}

          <p className="mt-6 text-center text-sm">
            <Link to="/login" className="font-semibold text-indigo-600 hover:text-purple-600">← Back to Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
