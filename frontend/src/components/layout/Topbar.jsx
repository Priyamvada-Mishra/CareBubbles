import { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const PAGE_META = {
  '/admin/dashboard':    { breadcrumb: 'Dashboard',     title: 'Hospital Overview' },
  '/admin/patients':     { breadcrumb: 'Patients',      title: 'Patients Management' },
  '/admin/doctors':      { breadcrumb: 'Doctors',       title: 'Doctors Management' },
  '/admin/departments':  { breadcrumb: 'Departments',   title: 'Departments' },
  '/admin/appointments': { breadcrumb: 'Appointments',  title: 'Appointments' },
  '/admin/admissions':   { breadcrumb: 'Admissions',    title: 'Admissions Register' },
  '/admin/rooms':        { breadcrumb: 'Rooms',         title: 'Rooms Management' },
  '/admin/diagnoses':    { breadcrumb: 'Diagnoses',     title: 'Diagnoses' },
  '/admin/medicines':    { breadcrumb: 'Medicines',     title: 'Medicine Inventory' },
  '/admin/prescriptions': { breadcrumb: 'Prescriptions', title: 'Prescriptions' },
  '/admin/laboratory':   { breadcrumb: 'Laboratory',    title: 'Laboratory' },
  '/admin/payments':     { breadcrumb: 'Payments',      title: 'Payments & Billing' },
  '/admin/dbms-queries': { breadcrumb: 'DBMS Queries',  title: 'Analytics & Query Results' },
  '/admin/settings':     { breadcrumb: 'Settings',      title: 'Settings' },
};

const NOTIFICATIONS = [
  { id: 1, icon: 'calendar_month',  color: 'bg-soft-sky',         title: 'New appointment scheduled',       desc: 'Rahul Sharma with Dr. Arvind Kapoor', time: 'Just now' },
  { id: 2, icon: 'biotech',         color: 'bg-butter-yellow',    title: 'Lab test result ready',            desc: 'CBC for Patient #2 — completed',     time: '5 min ago' },
  { id: 3, icon: 'bed',             color: 'bg-peach',            title: 'Room ICU-04 now occupied',         desc: 'Patient admitted to ICU ward',       time: '12 min ago' },
  { id: 4, icon: 'payments',        color: 'bg-soft-mint',        title: 'Payment received',                 desc: '₹5,000 — Priya Patel, Admission',    time: '1 hr ago' },
];

export default function Topbar({ onMenuClick }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  // For /admin/<page> paths use the full two-segment base; otherwise first segment
  const parts = pathname.split('/').filter(Boolean);
  const base = parts[0] === 'admin' ? '/' + parts.slice(0, 2).join('/') : '/' + (parts[0] || '');
  const meta = PAGE_META[base] || PAGE_META[pathname] || { breadcrumb: 'CareBubbles', title: 'Hospital Management' };

  const [notifOpen, setNotifOpen]   = useState(false);
  const [searchVal, setSearchVal]   = useState('');
  const [unread, setUnread]         = useState(NOTIFICATIONS.length);
  const notifRef = useRef(null);

  // Close notification panel when clicking outside
  useEffect(() => {
    function handler(e) {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  function handleSearchKey(e) {
    if (e.key === 'Enter' && searchVal.trim()) {
      navigate(`/admin/patients?q=${encodeURIComponent(searchVal.trim())}`);
      setSearchVal('');
    }
  }

  function markAllRead() { setUnread(0); }

  return (
    <header className="h-16 bg-warm-ivory/90 border-b border-outline-variant px-6 flex items-center justify-between gap-4 sticky top-0 z-20 backdrop-blur-sm">
      {/* Left — breadcrumb + title */}
      <div className="flex items-center gap-3 min-w-0">
        <button onClick={onMenuClick} aria-label="Open navigation menu"
          className="lg:hidden cb-btn-icon w-10 h-10">
          <span className="material-symbols-outlined text-title-lg">menu</span>
        </button>
        <div className="flex flex-col min-w-0">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 font-label text-label-sm text-on-surface-variant">
            <span>CareBubbles</span>
            <span aria-hidden="true">/</span>
            <span className="text-deep-teal">{meta.breadcrumb}</span>
          </nav>
          <h1 className="font-headline text-title-lg text-deep-teal leading-tight truncate">{meta.title}</h1>
        </div>
      </div>

      {/* Right — search + notifications + profile */}
      <div className="flex items-center gap-3">

        {/* Global search */}
        <label className="relative hidden md:flex items-center w-56 lg:w-72">
          <span className="material-symbols-outlined absolute left-3.5 text-muted-grey" style={{ fontSize: 18 }}>search</span>
          <input
            type="search"
            placeholder="Search patients, doctors…"
            value={searchVal}
            onChange={e => setSearchVal(e.target.value)}
            onKeyDown={handleSearchKey}
            className="cb-search"
          />
        </label>

        {/* Notification bell */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setNotifOpen(v => !v)}
            className="cb-btn-icon"
            aria-label="Notifications"
            aria-expanded={notifOpen}
          >
            <span className="material-symbols-outlined text-title-lg">notifications</span>
          </button>
          {unread > 0 && (
            <span className="absolute -top-1 -right-1 inline-flex items-center justify-center w-5 h-5 rounded-full bg-soft-coral text-on-surface font-label text-label-sm tabular-nums pointer-events-none">
              {unread}
            </span>
          )}

          {/* Notification dropdown panel */}
          {notifOpen && (
            <div className="absolute right-0 top-12 w-80 bg-surface-card border border-outline-variant rounded-xl overflow-hidden animate-fade-up"
                 style={{ boxShadow: '0 16px 32px -8px rgba(52,94,90,0.14)' }}>
              <div className="flex items-center justify-between px-4 py-3 border-b border-outline-variant">
                <h3 className="font-headline text-title-md text-deep-teal">Notifications</h3>
                {unread > 0 && (
                  <button onClick={markAllRead}
                    className="font-label text-label-sm text-primary hover:text-secondary transition-colors">
                    Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-72 overflow-y-auto divide-y divide-outline-variant">
                {NOTIFICATIONS.map((n, i) => (
                  <div key={n.id}
                    className={`flex items-start gap-3 px-4 py-3 hover:bg-surface-low transition-colors cursor-pointer ${i < unread ? 'bg-primary-container/20' : ''}`}>
                    <div className={`w-8 h-8 rounded-full ${n.color} flex items-center justify-center shrink-0 mt-0.5`}>
                      <span className="material-symbols-outlined text-primary" style={{ fontSize: 15, fontVariationSettings: "'FILL' 1" }}>{n.icon}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-label text-label-md text-deep-teal leading-snug">{n.title}</p>
                      <p className="font-body text-body-sm text-muted-grey truncate">{n.desc}</p>
                      <p className="font-body text-body-sm text-muted-grey mt-0.5">{n.time}</p>
                    </div>
                    {i < unread && <div className="w-2 h-2 rounded-full bg-primary shrink-0 mt-1.5" />}
                  </div>
                ))}
              </div>

              <div className="px-4 py-3 border-t border-outline-variant text-center">
                <button onClick={() => setNotifOpen(false)}
                  className="font-label text-label-md text-primary hover:text-secondary transition-colors">
                  Close
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Profile */}
        <div className="flex items-center gap-2.5 pl-2 border-l border-outline-variant">
          <div className="w-9 h-9 rounded-full bg-lavender text-deep-teal font-headline text-label-lg flex items-center justify-center shrink-0">
            AD
          </div>
          <div className="hidden md:flex flex-col">
            <span className="font-label text-label-md text-deep-teal leading-tight">Admin</span>
            <span className="font-body text-body-sm text-on-surface-variant leading-tight">Medical Director</span>
          </div>
        </div>
      </div>
    </header>
  );
}
