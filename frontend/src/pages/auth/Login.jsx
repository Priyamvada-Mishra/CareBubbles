import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

/* ── Role cards data ─────────────────────────────────────── */
const ROLES = [
  {
    id: 'patient',
    label: 'Patient',
    desc: 'View appointments, prescriptions & health records',
    icon: (
      <svg width="52" height="52" viewBox="0 0 52 52" fill="none">
        <circle cx="26" cy="26" r="23" fill="#FFD8C8" opacity="0.7"/>
        <path d="M14 46C14 38 18.5 34 26 34C33.5 34 38 38 38 46H14Z" fill="#A8DCD5"/>
        <circle cx="26" cy="22" r="11" fill="#FFFCF7" stroke="#E8EEEC" strokeWidth="1.5"/>
        <circle cx="22" cy="21.5" r="1.6" fill="#345E5A"/>
        <circle cx="30" cy="21.5" r="1.6" fill="#345E5A"/>
        <circle cx="19" cy="24" r="2" fill="#F6B7AE" opacity="0.65"/>
        <circle cx="33" cy="24" r="2" fill="#F6B7AE" opacity="0.65"/>
        <path d="M23 26C24 27.8 28 27.8 29 26" stroke="#345E5A" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
    gradient: 'from-peach/50 to-powder-pink/40',
    activeBorder: 'border-soft-coral',
    activeBg: 'bg-peach/20',
    hint: 'Use your registered email & password',
  },
  {
    id: 'doctor',
    label: 'Doctor',
    desc: 'Manage patients, appointments & prescriptions',
    icon: (
      <svg width="52" height="52" viewBox="0 0 52 52" fill="none">
        <circle cx="26" cy="26" r="23" fill="#C8E7F9" opacity="0.7"/>
        <path d="M14 46C14 38 18.5 34 26 34C33.5 34 38 38 38 46H14Z" fill="#A8DCD5"/>
        <path d="M19 35C19 39 22 41 26 41C30 41 33 39 33 35" stroke="#345E5A" strokeWidth="1.5" strokeLinecap="round"/>
        <circle cx="26" cy="45" r="2.5" fill="#FFF0B5" stroke="#345E5A" strokeWidth="1.2"/>
        <circle cx="26" cy="22" r="11" fill="#FFFCF7" stroke="#E8EEEC" strokeWidth="1.5"/>
        <circle cx="26" cy="13" r="4" fill="#C8E7F9" stroke="#345E5A" strokeWidth="1.2"/>
        <circle cx="22" cy="21.5" r="1.6" fill="#345E5A"/>
        <circle cx="30" cy="21.5" r="1.6" fill="#345E5A"/>
        <path d="M23 26C24 27.8 28 27.8 29 26" stroke="#345E5A" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
    gradient: 'from-soft-sky/50 to-pastel-teal/30',
    activeBorder: 'border-pastel-teal',
    activeBg: 'bg-soft-sky/20',
    hint: 'Use credentials provided by hospital admin',
  },
  {
    id: 'admin',
    label: 'Management',
    desc: 'Full hospital administration & analytics',
    icon: (
      <svg width="52" height="52" viewBox="0 0 52 52" fill="none">
        <circle cx="26" cy="26" r="23" fill="#C9E9D8" opacity="0.7"/>
        <circle cx="26" cy="26" r="17" fill="#FFFCF7" stroke="#E8EEEC" strokeWidth="1.5"/>
        <rect x="23" y="16" width="6" height="20" rx="3" fill="#345E5A"/>
        <rect x="16" y="23" width="20" height="6" rx="3" fill="#345E5A"/>
        <circle cx="40" cy="12" r="5" fill="#C8E7F9" stroke="#fff" strokeWidth="1.5"/>
        <circle cx="12" cy="38" r="3.5" fill="#FFF0B5" stroke="#fff" strokeWidth="1.2"/>
      </svg>
    ),
    gradient: 'from-soft-mint/50 to-primary-container/40',
    activeBorder: 'border-primary',
    activeBg: 'bg-soft-mint/20',
    hint: 'Admin credentials required',
  },
];

const ROLE_REDIRECT = {
  patient: '/patient/dashboard',
  doctor:  '/doctor/dashboard',
  admin:   '/admin/dashboard',
};

export default function Login() {
  const { login }    = useAuth();
  const navigate     = useNavigate();
  const location     = useLocation();
  const from         = location.state?.from?.pathname;

  // step 1 = choose role, step 2 = enter credentials
  const [step, setStep]       = useState(1);
  const [role, setRole]       = useState(null);
  const [form, setForm]       = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  function set(k, v) { setForm(f => ({ ...f, [k]: v })); setError(''); }

  function chooseRole(r) {
    setRole(r);
    setForm({ email: '', password: '' });
    setError('');
    setStep(2);
  }

  function goBack() { setStep(1); setRole(null); setError(''); }

  async function submit(e) {
    e.preventDefault();
    if (!form.email || !form.password) { setError('Please enter your email and password'); return; }
    setLoading(true);
    try {
      const user = await login(form.email, form.password, role);
      const dest = from && from !== '/login' ? from : (ROLE_REDIRECT[user.role] || '/admin/dashboard');
      navigate(dest, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const activeRole = ROLES.find(r => r.id === role);

  return (
    <div className="min-h-screen bg-warm-ivory flex items-center justify-center p-4 relative overflow-hidden">

      {/* Background bubbles */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <svg className="absolute -top-10 -right-10 w-80 h-80 opacity-70 animate-cb-float" viewBox="0 0 300 300" fill="none">
          <circle cx="210" cy="95" r="75" fill="#C8E7F9" fillOpacity="0.4" stroke="#A8DCD5" strokeWidth="1.5"/>
          <path d="M174 61C186 46 210 40 228 48" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.9"/>
          <circle cx="246" cy="58" r="6" fill="#fff" opacity="0.85"/>
          <circle cx="90" cy="68" r="34" fill="#C9E9D8" fillOpacity="0.5" stroke="#fff" strokeWidth="1.5"/>
          <path d="M62 52L65 44L68 52L76 55L68 58L65 66L62 58L54 55Z" fill="#FFF0B5"/>
          <ellipse cx="258" cy="200" rx="20" ry="25" fill="#F6D5E6" fillOpacity="0.65"/>
        </svg>
        <svg className="absolute -bottom-20 -left-10 w-80 h-80 opacity-65 animate-cb-drift" viewBox="0 0 300 300" fill="none">
          <circle cx="100" cy="180" r="65" fill="#C9E9D8" fillOpacity="0.5" stroke="#A8DCD5" strokeWidth="1.2"/>
          <path d="M72 152C84 139 100 136 116 142" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" opacity="0.9"/>
          <circle cx="180" cy="124" r="34" fill="#FFF0B5" fillOpacity="0.6"/>
          <circle cx="196" cy="214" r="20" fill="#C8E7F9" fillOpacity="0.65"/>
          <path d="M54 100C54 95.6 60 94.4 62 97.9C64 94.4 70 95.6 70 100C70 106 62 111 62 111C62 111 54 106 54 100Z" fill="#F6B7AE" fillOpacity="0.7"/>
        </svg>
      </div>

      <div className="relative z-10 w-full max-w-md">

        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-3">
            <div className="w-12 h-12 rounded-2xl bg-primary-container flex items-center justify-center">
              <svg width="28" height="28" viewBox="0 0 44 44" fill="none">
                <circle cx="22" cy="22" r="19" fill="#C9E9D8" stroke="#A8DCD5" strokeWidth="1.5"/>
                <circle cx="35" cy="9"  r="5.5" fill="#C8E7F9" stroke="#fff" strokeWidth="1.5"/>
                <circle cx="9"  cy="34" r="4"   fill="#FFF0B5" stroke="#fff" strokeWidth="1.2"/>
                <rect x="19" y="12" width="6"  height="20" rx="3" fill="#345E5A"/>
                <rect x="12" y="19" width="20" height="6"  rx="3" fill="#345E5A"/>
              </svg>
            </div>
            <div className="text-left">
              <p className="font-headline text-title-lg text-deep-teal leading-tight">CareBubbles</p>
              <p className="font-body text-body-sm text-on-surface-variant">A little care goes a long way.</p>
            </div>
          </div>
          <h1 className="font-headline text-headline-md text-deep-teal">
            {step === 1 ? 'Welcome back! Who are you?' : `Sign in as ${activeRole?.label}`}
          </h1>
          <p className="font-body text-body-md text-on-surface-variant mt-1">
            {step === 1 ? 'Choose your role to continue' : activeRole?.hint}
          </p>
        </div>

        {/* ── STEP 1: Role selector ── */}
        {step === 1 && (
          <div className="space-y-3 animate-fade-up">
            {ROLES.map(r => (
              <button
                key={r.id}
                onClick={() => chooseRole(r.id)}
                className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 bg-gradient-to-r ${r.gradient} border-outline-variant
                  hover:${r.activeBorder} hover:${r.activeBg} hover:shadow-card
                  transition-all duration-state-change group text-left`}
              >
                <div className="shrink-0 group-hover:animate-cb-float">
                  {r.icon}
                </div>
                <div className="flex-1">
                  <p className="font-headline text-title-md text-deep-teal">{r.label}</p>
                  <p className="font-body text-body-sm text-on-surface-variant mt-0.5">{r.desc}</p>
                </div>
                <span className="material-symbols-outlined text-muted-grey group-hover:text-primary transition-colors shrink-0">
                  arrow_forward_ios
                </span>
              </button>
            ))}

            <div className="pt-3 text-center">
              <p className="font-body text-body-md text-on-surface-variant">
                New patient?{' '}
                <Link to="/register" className="font-label text-label-lg text-primary hover:text-secondary transition-colors">
                  Create an account
                </Link>
              </p>
            </div>
          </div>
        )}

        {/* ── STEP 2: Credentials form ── */}
        {step === 2 && (
          <div className="animate-fade-up">
            {/* Role chip */}
            <div className={`flex items-center gap-3 p-3.5 rounded-xl mb-5 bg-gradient-to-r ${activeRole?.gradient} border border-outline-variant`}>
              <div className="shrink-0">{activeRole?.icon}</div>
              <div className="flex-1">
                <p className="font-label text-label-lg text-deep-teal">Signing in as: <strong>{activeRole?.label}</strong></p>
              </div>
              <button onClick={goBack} className="font-label text-label-md text-primary hover:text-secondary transition-colors flex items-center gap-1 shrink-0">
                <span className="material-symbols-outlined" style={{ fontSize: 16 }}>swap_horiz</span>
                Change
              </button>
            </div>

            <div className="cb-card p-7">
              <form onSubmit={submit} className="space-y-5" noValidate>

                {error && (
                  <div className="flex items-start gap-3 p-3.5 bg-error-container rounded-xl border border-error-container">
                    <span className="material-symbols-outlined text-error text-title-md mt-0.5" style={{ fontVariationSettings: "'FILL' 1" }}>error</span>
                    <p className="font-label text-label-md text-error">{error}</p>
                  </div>
                )}

                <div>
                  <label className="cb-label">Email address</label>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-grey" style={{ fontSize: 18 }}>mail</span>
                    <input
                      type="email"
                      className="cb-input pl-10"
                      placeholder="you@email.com"
                      value={form.email}
                      onChange={e => set('email', e.target.value)}
                      autoComplete="email"
                      autoFocus
                    />
                  </div>
                </div>

                <div>
                  <label className="cb-label">Password</label>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-grey" style={{ fontSize: 18 }}>lock</span>
                    <input
                      type={showPass ? 'text' : 'password'}
                      className="cb-input pl-10 pr-10"
                      placeholder="Your password"
                      value={form.password}
                      onChange={e => set('password', e.target.value)}
                      autoComplete="current-password"
                    />
                    <button type="button" onClick={() => setShowPass(v => !v)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-grey hover:text-primary transition-colors">
                      <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
                        {showPass ? 'visibility_off' : 'visibility'}
                      </span>
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-end">
                  <Link to="/forgot-password" className="font-label text-label-md text-primary hover:text-secondary transition-colors">
                    Forgot password?
                  </Link>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="cb-btn-primary w-full justify-center py-3 text-base"
                >
                  {loading ? (
                    <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>Signing in…</>
                  ) : (
                    <><span className="material-symbols-outlined text-title-md">login</span>Sign in as {activeRole?.label}</>
                  )}
                </button>

              </form>

              {role === 'patient' && (
                <div className="mt-5 pt-4 border-t border-outline-variant text-center">
                  <p className="font-body text-body-md text-on-surface-variant">
                    New here?{' '}
                    <Link to="/register" className="font-label text-label-lg text-primary hover:text-secondary transition-colors">
                      Create a Patient account
                    </Link>
                  </p>
                </div>
              )}
            </div>

            <button onClick={goBack} className="mt-4 w-full flex items-center justify-center gap-2 font-label text-label-md text-on-surface-variant hover:text-primary transition-colors">
              <span className="material-symbols-outlined" style={{ fontSize: 18 }}>arrow_back</span>
              Back to role selection
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
