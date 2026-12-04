import { useState } from 'react';
import { Link } from 'react-router-dom';
import { authApi } from '../../services/api';

export default function ForgotPassword() {
  const [email, setEmail]     = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent]       = useState(false);
  const [devToken, setDevToken] = useState('');
  const [error, setError]     = useState('');

  async function submit(e) {
    e.preventDefault();
    if (!email) { setError('Email is required'); return; }
    setLoading(true);
    try {
      const res = await authApi.forgotPassword({ email });
      setSent(true);
      if (res.data?.dev_reset_token) setDevToken(res.data.dev_reset_token);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-warm-ivory flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary-container mb-4">
            <span className="material-symbols-outlined text-primary text-headline-md" style={{fontVariationSettings:"'FILL' 1"}}>lock_reset</span>
          </div>
          <h1 className="font-headline text-headline-md text-deep-teal">Forgot your password?</h1>
          <p className="font-body text-body-md text-on-surface-variant mt-1">Enter your email and we'll send reset instructions.</p>
        </div>

        <div className="cb-card p-8">
          {sent ? (
            <div className="text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-soft-mint mx-auto flex items-center justify-center">
                <span className="material-symbols-outlined text-primary text-headline-md" style={{fontVariationSettings:"'FILL' 1"}}>check_circle</span>
              </div>
              <h2 className="font-headline text-title-md text-deep-teal">Check your email</h2>
              <p className="font-body text-body-md text-on-surface-variant">If this email is registered, you'll receive a password reset link shortly.</p>

              {devToken && (
                <div className="mt-4 p-4 bg-butter-yellow/50 rounded-xl border border-outline-variant text-left">
                  <p className="font-label text-label-md text-on-warning-container mb-2">🛠 Development Mode — Reset Token:</p>
                  <code className="font-mono text-mono-md text-deep-teal break-all">{devToken}</code>
                  <p className="font-body text-body-sm text-muted-grey mt-2">Use this token at /reset-password</p>
                </div>
              )}

              <Link to="/login" className="cb-btn-secondary inline-flex justify-center w-full">
                <span className="material-symbols-outlined text-title-md">arrow_back</span> Back to Login
              </Link>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-5">
              {error && (
                <div className="flex items-center gap-2 p-3 bg-error-container rounded-xl">
                  <span className="material-symbols-outlined text-error text-title-md" style={{fontVariationSettings:"'FILL' 1"}}>error</span>
                  <p className="font-label text-label-md text-error">{error}</p>
                </div>
              )}
              <div>
                <label className="cb-label">Email address</label>
                <input type="email" className="cb-input" placeholder="you@email.com" value={email}
                  onChange={e => { setEmail(e.target.value); setError(''); }} required />
              </div>
              <button type="submit" disabled={loading} className="cb-btn-primary w-full justify-center py-3">
                {loading ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>Sending…</> : 'Send Reset Link'}
              </button>
              <div className="text-center">
                <Link to="/login" className="font-label text-label-md text-on-surface-variant hover:text-primary transition-colors">
                  ← Back to Login
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
