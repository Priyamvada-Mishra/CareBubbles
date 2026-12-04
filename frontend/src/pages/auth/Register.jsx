import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function Register() {
  const navigate = useNavigate();
  const { refreshUser } = useAuth();

  const [form, setForm] = useState({
    first_name: '', last_name: '', email: '', phone: '',
    password: '', confirm_password: '',
    date_of_birth: '', gender: '', address: '',
  });
  const [showPass, setShowPass]   = useState(false);
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  function set(k, v) { setForm(f => ({ ...f, [k]: v })); setFieldErrors(e => ({ ...e, [k]: '' })); setError(''); }

  function validate() {
    const errs = {};
    if (!form.first_name) errs.first_name = 'First name is required';
    if (!form.last_name)  errs.last_name  = 'Last name is required';
    if (!form.email)      errs.email      = 'Email is required';
    if (!form.password)   errs.password   = 'Password is required';
    else if (form.password.length < 8) errs.password = 'At least 8 characters';
    if (form.password !== form.confirm_password) errs.confirm_password = 'Passwords do not match';
    if (!form.date_of_birth) errs.date_of_birth = 'Date of birth is required';
    if (!form.gender)     errs.gender     = 'Gender is required';
    return errs;
  }

  async function submit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setFieldErrors(errs); return; }
    setLoading(true);
    try {
      await authApi.register(form);
      await refreshUser();
      navigate('/patient/dashboard', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function Field({ name, label, type = 'text', placeholder, required, half }) {
    return (
      <div className={half ? '' : 'col-span-2'}>
        <label className="cb-label">{label}{required && <span className="text-error ml-0.5">*</span>}</label>
        <input
          type={type}
          className={`cb-input ${fieldErrors[name] ? 'border-error' : ''}`}
          placeholder={placeholder}
          value={form[name]}
          onChange={e => set(name, e.target.value)}
        />
        {fieldErrors[name] && <p className="font-body text-body-sm text-error mt-1">{fieldErrors[name]}</p>}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-warm-ivory flex items-center justify-center p-4 py-10 relative overflow-hidden">
      {/* Background bubbles */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <svg className="absolute -top-8 -right-8 w-64 h-64 opacity-60 animate-cb-float" viewBox="0 0 260 260" fill="none">
          <circle cx="160" cy="90" r="62" fill="#C9E9D8" fillOpacity="0.45" stroke="#A8DCD5" strokeWidth="1.5"/>
          <circle cx="68" cy="58" r="28" fill="#C8E7F9" fillOpacity="0.5" stroke="#fff" strokeWidth="1.5"/>
          <path d="M56 44L58 38L60 44L66 46L60 48L58 54L56 48L50 46Z" fill="#FFF0B5"/>
        </svg>
        <svg className="absolute bottom-0 -left-8 w-56 h-56 opacity-60" viewBox="0 0 240 240" fill="none">
          <circle cx="80" cy="150" r="50" fill="#DDD5F7" fillOpacity="0.45"/>
          <circle cx="150" cy="88" r="28" fill="#FFD8C8" fillOpacity="0.6"/>
        </svg>
      </div>

      <div className="relative z-10 w-full max-w-lg">
        {/* Logo */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary-container mb-3 mx-auto">
            <svg width="30" height="30" viewBox="0 0 44 44" fill="none"><circle cx="22" cy="22" r="19" fill="#C9E9D8" stroke="#A8DCD5" strokeWidth="1.5"/><rect x="19" y="12" width="6" height="20" rx="3" fill="#345E5A"/><rect x="12" y="19" width="20" height="6" rx="3" fill="#345E5A"/></svg>
          </div>
          <h1 className="font-headline text-headline-md text-deep-teal">Join CareBubbles</h1>
          <p className="font-body text-body-md text-on-surface-variant mt-1">Create your patient account</p>
        </div>

        <div className="cb-card p-7 animate-fade-up">
          <form onSubmit={submit} className="space-y-4" noValidate>

            {error && (
              <div className="flex items-center gap-3 p-3 bg-error-container rounded-xl">
                <span className="material-symbols-outlined text-error text-title-md" style={{fontVariationSettings:"'FILL' 1"}}>error</span>
                <p className="font-label text-label-md text-error">{error}</p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="cb-label">First Name <span className="text-error">*</span></label>
                <input className={`cb-input ${fieldErrors.first_name?'border-error':''}`} placeholder="First" value={form.first_name} onChange={e=>set('first_name',e.target.value)}/>
                {fieldErrors.first_name && <p className="font-body text-body-sm text-error mt-1">{fieldErrors.first_name}</p>}
              </div>
              <div>
                <label className="cb-label">Last Name <span className="text-error">*</span></label>
                <input className={`cb-input ${fieldErrors.last_name?'border-error':''}`} placeholder="Last" value={form.last_name} onChange={e=>set('last_name',e.target.value)}/>
                {fieldErrors.last_name && <p className="font-body text-body-sm text-error mt-1">{fieldErrors.last_name}</p>}
              </div>
            </div>

            <div>
              <label className="cb-label">Email <span className="text-error">*</span></label>
              <input type="email" className={`cb-input ${fieldErrors.email?'border-error':''}`} placeholder="you@email.com" value={form.email} onChange={e=>set('email',e.target.value)}/>
              {fieldErrors.email && <p className="font-body text-body-sm text-error mt-1">{fieldErrors.email}</p>}
            </div>

            <div>
              <label className="cb-label">Phone Number</label>
              <input type="tel" className="cb-input" placeholder="+91 XXXXX XXXXX" value={form.phone} onChange={e=>set('phone',e.target.value)}/>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="cb-label">Date of Birth <span className="text-error">*</span></label>
                <input type="date" className={`cb-input ${fieldErrors.date_of_birth?'border-error':''}`} value={form.date_of_birth} onChange={e=>set('date_of_birth',e.target.value)}/>
                {fieldErrors.date_of_birth && <p className="font-body text-body-sm text-error mt-1">{fieldErrors.date_of_birth}</p>}
              </div>
              <div>
                <label className="cb-label">Gender <span className="text-error">*</span></label>
                <select className={`cb-select ${fieldErrors.gender?'border-error':''}`} value={form.gender} onChange={e=>set('gender',e.target.value)}>
                  <option value="">Select…</option>
                  <option>Male</option><option>Female</option><option>Other</option>
                </select>
                {fieldErrors.gender && <p className="font-body text-body-sm text-error mt-1">{fieldErrors.gender}</p>}
              </div>
            </div>

            <div>
              <label className="cb-label">Address</label>
              <textarea className="cb-input resize-none" rows={2} placeholder="Your address" value={form.address} onChange={e=>set('address',e.target.value)}/>
            </div>

            <div>
              <label className="cb-label">Password <span className="text-error">*</span></label>
              <div className="relative">
                <input type={showPass?'text':'password'} className={`cb-input pr-10 ${fieldErrors.password?'border-error':''}`}
                  placeholder="Min. 8 characters" value={form.password} onChange={e=>set('password',e.target.value)}/>
                <button type="button" onClick={()=>setShowPass(v=>!v)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-grey hover:text-primary">
                  <span className="material-symbols-outlined" style={{fontSize:18}}>{showPass?'visibility_off':'visibility'}</span>
                </button>
              </div>
              {fieldErrors.password && <p className="font-body text-body-sm text-error mt-1">{fieldErrors.password}</p>}
            </div>

            <div>
              <label className="cb-label">Confirm Password <span className="text-error">*</span></label>
              <input type="password" className={`cb-input ${fieldErrors.confirm_password?'border-error':''}`}
                placeholder="Re-enter password" value={form.confirm_password} onChange={e=>set('confirm_password',e.target.value)}/>
              {fieldErrors.confirm_password && <p className="font-body text-body-sm text-error mt-1">{fieldErrors.confirm_password}</p>}
            </div>

            <button type="submit" disabled={loading} className="cb-btn-primary w-full justify-center py-3 mt-2">
              {loading ? (
                <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>Creating Account…</>
              ) : (
                <><span className="material-symbols-outlined text-title-md">person_add</span>Create Account</>
              )}
            </button>

          </form>

          <div className="mt-5 pt-4 border-t border-outline-variant text-center">
            <p className="font-body text-body-md text-on-surface-variant">
              Already have an account?{' '}
              <Link to="/login" className="font-label text-label-lg text-primary hover:text-secondary transition-colors">Sign in</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
