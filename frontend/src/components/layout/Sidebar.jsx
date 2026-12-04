import { NavLink } from 'react-router-dom';
import { CBLogo, CBSidebarDoctor, CBSidebarBubbles } from '../ui/CBIllustrations';

const NAV = [
  { label: 'Dashboard',       path: '/admin/dashboard',    icon: 'dashboard' },
  { label: 'Patients',        path: '/admin/patients',     icon: 'groups' },
  { label: 'Doctors',         path: '/admin/doctors',      icon: 'stethoscope' },
  { label: 'Departments',     path: '/admin/departments',  icon: 'domain' },
  { label: 'Appointments',    path: '/admin/appointments', icon: 'calendar_month' },
  { label: 'Admissions',      path: '/admin/admissions',   icon: 'airline_seat_individual_suite' },
  { label: 'Rooms',           path: '/admin/rooms',         icon: 'bed' },
  { label: 'Diagnoses',       path: '/admin/diagnoses',    icon: 'clinical_notes' },
  { label: 'Medicines',       path: '/admin/medicines',    icon: 'medication' },
  { label: 'Prescriptions',   path: '/admin/prescriptions', icon: 'prescriptions' },
  { label: 'Laboratory',      path: '/admin/laboratory',   icon: 'biotech' },
  { label: 'Payments',        path: '/admin/payments',      icon: 'payments' },
  { label: 'DBMS Queries',    path: '/admin/dbms-queries', icon: 'database' },
  { label: 'Settings',        path: '/admin/settings',     icon: 'settings' },
];

export default function Sidebar({ open, onClose }) {
  return (
    <>
      {open && (
        <div className="fixed inset-0 z-30 bg-dark-charcoal/20 lg:hidden" onClick={onClose} aria-hidden="true" />
      )}

      <aside
        id="app-sidebar"
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-gradient-to-b from-soft-mint/35 via-warm-ivory to-soft-sky/25
          border-r border-outline-variant flex flex-col justify-between overflow-hidden
          transition-transform duration-surface-enter ease-surface-enter
          ${open ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 lg:relative lg:shrink-0`}
      >
        <CBSidebarBubbles />

        <div className="p-5 flex flex-col gap-6 relative z-10 overflow-y-auto flex-1">
          {/* Logo */}
          <div className="flex items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-3">
              <CBLogo />
              <div className="flex flex-col">
                <span className="font-headline text-title-lg text-deep-teal leading-tight">CareBubbles</span>
                <span className="font-body text-body-sm text-on-surface-variant">A little care goes a long way.</span>
              </div>
            </div>
            <button onClick={onClose} aria-label="Close navigation"
              className="lg:hidden inline-flex items-center justify-center w-8 h-8 rounded-full text-deep-teal hover:bg-primary-container">
              <span className="material-symbols-outlined text-title-md">close</span>
            </button>
          </div>

          {/* Navigation */}
          <nav aria-label="Primary Hospital Navigation" className="flex flex-col gap-1">
            {NAV.map(({ label, path, icon }) => (
              <NavLink
                key={path}
                to={path}
                end={path === '/'}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-full font-label transition-colors duration-state-change
                   ${isActive
                     ? 'bg-primary-container text-on-primary-container text-label-lg shadow-sm'
                     : 'text-on-surface text-label-md hover:bg-surface-card hover:text-deep-teal'
                   }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      className="material-symbols-outlined text-title-lg text-deep-teal"
                      style={isActive ? { fontVariationSettings: "'FILL' 1" } : {}}
                      aria-hidden="true"
                    >
                      {icon}
                    </span>
                    <span>{label}</span>
                  </>
                )}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Bottom doctor widget */}
        <div className="p-4 relative z-10 flex-shrink-0">
          <div className="rounded-xl bg-surface-card border border-outline-variant p-3.5 flex items-center gap-3 cb-card-shadow">
            <CBSidebarDoctor />
            <div className="min-w-0">
              <p className="font-label text-label-md text-deep-teal truncate">All systems calm</p>
              <p className="font-body text-body-sm text-on-surface-variant">CareBubbles HMS</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
