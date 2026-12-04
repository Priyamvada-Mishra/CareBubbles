import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { CBLogo } from '../ui/CBIllustrations';

const NAV = [
  { label: 'Overview',       path: '/doctor/dashboard',    icon: 'dashboard' },
  { label: 'My Appointments',path: '/doctor/appointments', icon: 'calendar_month' },
  { label: 'My Patients',    path: '/doctor/patients',     icon: 'groups' },
  { label: 'Diagnoses',      path: '/doctor/diagnoses',    icon: 'clinical_notes' },
  { label: 'Prescriptions',  path: '/doctor/prescriptions',icon: 'prescriptions' },
  { label: 'Laboratory',     path: '/doctor/laboratory',   icon: 'biotech' },
  { label: 'My Profile',     path: '/doctor/profile',      icon: 'person' },
];

export default function DoctorLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  async function handleLogout() { await logout(); navigate('/login', { replace: true }); }
  const initials = user?.full_name?.split(' ').map(w=>w[0]).slice(0,2).join('') || 'D';

  return (
    <div className="flex h-screen overflow-hidden bg-warm-ivory">
      {sidebarOpen && <div className="fixed inset-0 bg-dark-charcoal/20 z-30 lg:hidden" onClick={()=>setSidebarOpen(false)}/>}

      <aside className={`fixed inset-y-0 left-0 z-40 w-64
        bg-gradient-to-b from-soft-sky/40 via-warm-ivory to-soft-mint/30
        border-r border-outline-variant flex flex-col overflow-hidden
        transition-transform duration-surface-enter
        ${sidebarOpen?'translate-x-0':'-translate-x-full'} lg:translate-x-0 lg:relative lg:shrink-0`}>

        <svg className="pointer-events-none absolute top-24 -right-5 w-24 h-24 opacity-40" viewBox="0 0 100 100" fill="none">
          <circle cx="56" cy="48" r="28" fill="#C8E7F9" opacity="0.5"/>
          <circle cx="26" cy="76" r="10" fill="#A8DCD5" opacity="0.7"/>
        </svg>

        <div className="p-5 flex flex-col gap-5 relative z-10 overflow-y-auto flex-1">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <CBLogo />
              <div>
                <p className="font-headline text-title-md text-deep-teal leading-tight">CareBubbles</p>
                <p className="font-body text-body-sm text-on-surface-variant">Doctor Portal</p>
              </div>
            </div>
            <button onClick={()=>setSidebarOpen(false)} className="lg:hidden text-muted-grey hover:text-primary">
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>

          <div className="flex items-center gap-3 p-3 bg-soft-sky/40 rounded-xl border border-outline-variant">
            <div className="w-9 h-9 rounded-full bg-soft-sky flex items-center justify-center font-headline text-label-lg text-primary shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="font-label text-label-md text-deep-teal truncate">{user?.full_name}</p>
              <p className="font-body text-body-sm text-on-surface-variant">Doctor</p>
            </div>
          </div>

          <nav className="flex flex-col gap-0.5">
            {NAV.map(({ label, path, icon }) => (
              <NavLink key={path} to={path} end={path==='/doctor/dashboard'} onClick={()=>setSidebarOpen(false)}
                className={({isActive}) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-full font-label transition-colors duration-state-change
                   ${isActive ? 'bg-soft-sky/70 text-primary text-label-lg' : 'text-on-surface text-label-md hover:bg-surface-card hover:text-deep-teal'}`
                }>
                {({isActive}) => (
                  <>
                    <span className="material-symbols-outlined text-title-lg text-deep-teal" style={isActive?{fontVariationSettings:"'FILL' 1"}:{}}>{icon}</span>
                    {label}
                  </>
                )}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="p-4 border-t border-outline-variant flex-shrink-0">
          <button onClick={handleLogout}
            className="flex items-center gap-3 w-full px-3.5 py-2.5 rounded-full text-on-surface hover:bg-error-container hover:text-error font-label text-label-md transition-colors">
            <span className="material-symbols-outlined text-title-lg">logout</span> Logout
          </button>
        </div>
      </aside>

      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <header className="h-14 bg-warm-ivory/90 border-b border-outline-variant px-5 flex items-center gap-3 sticky top-0 z-20 backdrop-blur-sm">
          <button onClick={()=>setSidebarOpen(true)} className="lg:hidden cb-btn-icon w-9 h-9">
            <span className="material-symbols-outlined">menu</span>
          </button>
          <div className="font-headline text-title-md text-deep-teal">Doctor Portal</div>
        </header>
        <main className="flex-1 overflow-y-auto p-5 lg:p-7"><Outlet /></main>
      </div>
    </div>
  );
}
