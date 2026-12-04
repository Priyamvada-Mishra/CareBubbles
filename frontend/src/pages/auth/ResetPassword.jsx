import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { authApi } from '../../services/api';

export default function ResetPassword() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [form, setForm]   = useState({ token: searchParams.get('token') || '', new_password: '', confirm_password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading]   = useState(false);
  const [success, setSuccess]   = useState(false);
  const [error, setError]       = useState('');

  function set(k, v) { setForm(f => ({ ...f, [k]: v })); setError(''); }

  async function submit(e) {
    e.preventDefault();
    if (!form.token) { setError('Reset token is required'); return; }
    if (form.new_password !== form.confirm_password) { setError('Passwords do not match'); return; }
    if (form.new_password.length < 8) { setError('Password must be at least 8 characters'); return; }
    setLoading(true);
    try {
      await authApi.resetPassword(form);
      setSuccess(true);
      setTimeout(() => navigate('/login'), 3000);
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
            <span className="material-symbols-outlined text-primary text-headline-md" style={{fontVariationSettings:"'FILL' 1"}}>key</span>
          </div>
          <h1 className="font-headline text-headline-md text-deep-teal">Set a new password</h1>
        </div>

        <div className="cb-card p-8">
          {success ? (
            <div className="text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-soft-mint mx-auto flex items-center justify-center">
                <span className="material-symbols-outlined text-primary text-headline-md" style={{fontVariationSettings:"'FILL' 1"}}>check_circle</span>
              </div>
              <h2 className="font-headline text-title-md text-deep-teal">Password reset!</h2>
              <p className="font-body text-body-md text-on-surface-variant">Redirecting to login…</p>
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
                <label className="cb-label">Reset Token</label>
                <input className="cb-input font-mono text-mono-md" placeholder="Paste your reset token" value={form.token} onChange={e=>set('token',e.target.value)}/>
              </div>
              <div>
                <label className="cb-label">New Password</label>
                <div className="relative">
                  <input type={showPass?'text':'password'} className="cb-input pr-10" placeholder="Min. 8 characters" value={form.new_password} onChange={e=>set('new_password',e.target.value)}/>
                  <button type="button" onClick={()=>setShowPass(v=>!v)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-grey">
                    <span className="material-symbols-outlined" style={{fontSize:18}}>{showPass?'visibility_off':'visibility'}</span>
                  </button>
                </div>
              </div>
              <div>
                <label className="cb-label">Confirm Password</label>
                <input type="password" className="cb-input" placeholder="Re-enter password" value={form.confirm_password} onChange={e=>set('confirm_password',e.target.value)}/>
              </div>
              <button type="submit" disabled={loading} className="cb-btn-primary w-full justify-center py-3">
                {loading ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>Resetting…</> : 'Reset Password'}
              </button>
              <div className="text-center">
                <Link to="/login" className="font-label text-label-md text-on-surface-variant hover:text-primary transition-colors">← Back to Login</Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
