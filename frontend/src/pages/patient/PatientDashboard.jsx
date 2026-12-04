import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { patientPortalApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import CBBadge from '../../components/ui/CBBadge';
import { CBPageSpinner } from '../../components/ui/CBSpinner';

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

function StatCard({ icon, label, value, bg, to }) {
  const content = (
    <div className={`cb-card p-5 flex flex-col gap-2 ${to ? 'cursor-pointer hover:shadow-card-hover transition-shadow' : ''}`}>
      <div className={`w-10 h-10 rounded-full ${bg} flex items-center justify-center`}>
        <span className="material-symbols-outlined text-primary text-title-md" style={{fontVariationSettings:"'FILL' 1"}}>{icon}</span>
      </div>
      <p className="font-headline text-headline-md text-deep-teal tabular-nums">{value ?? '—'}</p>
      <p className="font-label text-label-md text-on-surface-variant">{label}</p>
    </div>
  );
  return to ? <Link to={to}>{content}</Link> : content;
}

export default function PatientDashboard() {
  const { user } = useAuth();
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  useEffect(() => {
    patientPortalApi.getDashboard()
      .then(r => setData(r.data))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <CBPageSpinner />;
  if (error)   return (
    <div className="cb-card p-10 text-center">
      <p className="text-error font-label text-label-lg mb-3">{error}</p>
      <button onClick={() => window.location.reload()} className="cb-btn-primary">Retry</button>
    </div>
  );

  const { stats, nextAppt, diagnoses, prescriptions, labRecords, payments } = data;
  const firstName = user?.full_name?.split(' ')[0] || 'there';

  return (
    <div className="flex flex-col gap-6 max-w-4xl">

      {/* Hero greeting */}
      <div className="rounded-xl bg-gradient-to-br from-powder-pink/50 via-warm-ivory to-soft-mint/40 border border-outline-variant p-6 cb-card-shadow flex items-center gap-6 relative overflow-hidden">
        <div className="pointer-events-none absolute -right-4 -bottom-4 opacity-60" aria-hidden="true">
          <svg width="140" height="90" viewBox="0 0 140 90" fill="none">
            <circle cx="70" cy="60" r="35" fill="#fff" fillOpacity="0.7"/>
            <circle cx="40" cy="68" r="25" fill="#fff" fillOpacity="0.7"/>
            <circle cx="100" cy="66" r="28" fill="#fff" fillOpacity="0.7"/>
            <circle cx="64" cy="55" r="1.6" fill="#345E5A"/>
            <circle cx="74" cy="55" r="1.6" fill="#345E5A"/>
            <path d="M66 61C68 63.5 72 63.5 74 61" stroke="#345E5A" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        </div>
        <div className="relative z-10 animate-cb-float shrink-0">
          <svg width="72" height="72" viewBox="0 0 72 72" fill="none" aria-hidden="true">
            <circle cx="36" cy="36" r="32" fill="#F6D5E6" opacity="0.7"/>
            <path d="M20 62C20 52 25.5 47 36 47C46.5 47 52 52 52 62H20Z" fill="#A8DCD5"/>
            <circle cx="36" cy="30" r="14" fill="#FFFCF7" stroke="#E8EEEC" strokeWidth="1.5"/>
            <circle cx="31" cy="29.5" r="2" fill="#345E5A"/>
            <circle cx="41" cy="29.5" r="2" fill="#345E5A"/>
            <circle cx="27" cy="33" r="2.5" fill="#F6B7AE" opacity="0.65"/>
            <circle cx="45" cy="33" r="2.5" fill="#F6B7AE" opacity="0.65"/>
            <path d="M32 35C33.5 37 38.5 37 40 35" stroke="#345E5A" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        </div>
        <div className="relative z-10">
          <h2 className="font-headline text-headline-md text-deep-teal">{greeting()}, {firstName}! 👋</h2>
          <p className="font-body text-body-md text-on-surface-variant mt-1">Here's your personal health space. Take care of yourself!</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon="calendar_month" label="Upcoming"       value={stats?.upcoming}        bg="bg-soft-sky"      to="/patient/appointments" />
        <StatCard icon="check_circle"   label="Completed"      value={stats?.completed}       bg="bg-soft-mint"     to="/patient/appointments" />
        <StatCard icon="prescriptions"  label="Prescriptions"  value={stats?.active_prescriptions} bg="bg-lavender" to="/patient/prescriptions"/>
        <StatCard icon="payments"       label="Pending (₹)"    value={stats?.pending_amount ? `₹${Number(stats.pending_amount).toLocaleString('en-IN')}` : '₹0'} bg="bg-butter-yellow" to="/patient/payments"/>
      </div>

      {/* Next appointment */}
      <div className="cb-card overflow-hidden">
        <div className="px-5 py-4 border-b border-outline-variant flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-title-md" style={{fontVariationSettings:"'FILL' 1"}}>upcoming</span>
            <h3 className="font-headline text-title-md text-deep-teal">Next Appointments</h3>
          </div>
          <Link to="/patient/appointments" className="font-label text-label-md text-primary hover:text-secondary transition-colors">View all →</Link>
        </div>
        {nextAppt?.length > 0 ? nextAppt.map(a => (
          <div key={a.appointment_id} className="px-5 py-4 flex items-center justify-between gap-4 border-b border-outline-variant last:border-0">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-soft-sky flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-primary text-title-md" style={{fontVariationSettings:"'FILL' 1"}}>stethoscope</span>
              </div>
              <div>
                <p className="font-label text-label-lg text-deep-teal">{a.doctor_name}</p>
                <p className="font-body text-body-sm text-muted-grey">{a.department_name} · {a.consultation_type}</p>
              </div>
            </div>
            <div className="text-right shrink-0">
              <p className="font-label text-label-lg text-deep-teal">{a.appointment_date}</p>
              <p className="font-body text-body-sm text-muted-grey">{a.appointment_time?.slice(0,5)}</p>
              <CBBadge className="mt-1">{a.appointment_status}</CBBadge>
            </div>
          </div>
        )) : (
          <div className="px-5 py-10 text-center">
            <p className="font-body text-body-md text-muted-grey mb-3">No upcoming appointments</p>
            <Link to="/patient/book" className="cb-btn-primary inline-flex">
              <span className="material-symbols-outlined text-title-md">add</span> Book Now
            </Link>
          </div>
        )}
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {[
          { to: '/patient/book',           icon: 'add_circle',    label: 'Book Appointment',    bg: 'bg-soft-mint' },
          { to: '/patient/history',        icon: 'clinical_notes',label: 'Medical History',     bg: 'bg-soft-sky' },
          { to: '/patient/prescriptions',  icon: 'prescriptions', label: 'View Prescriptions',  bg: 'bg-lavender' },
          { to: '/patient/lab',            icon: 'biotech',       label: 'Lab Reports',          bg: 'bg-butter-yellow' },
          { to: '/patient/payments',       icon: 'payments',      label: 'Payments',             bg: 'bg-peach' },
          { to: '/patient/profile',        icon: 'person',        label: 'My Profile',           bg: 'bg-powder-pink' },
        ].map(q => (
          <Link key={q.to} to={q.to}
            className="cb-card p-4 flex items-center gap-3 hover:shadow-card-hover transition-shadow">
            <div className={`w-10 h-10 rounded-full ${q.bg} flex items-center justify-center shrink-0`}>
              <span className="material-symbols-outlined text-primary text-title-md" style={{fontVariationSettings:"'FILL' 1"}}>{q.icon}</span>
            </div>
            <span className="font-label text-label-lg text-deep-teal">{q.label}</span>
          </Link>
        ))}
      </div>

      {/* Recent diagnoses + prescriptions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="cb-card overflow-hidden">
          <div className="px-5 py-4 border-b border-outline-variant flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-title-md" style={{fontVariationSettings:"'FILL' 1"}}>clinical_notes</span>
            <h3 className="font-headline text-title-md text-deep-teal">Recent Diagnoses</h3>
          </div>
          {diagnoses?.length > 0 ? diagnoses.map(d => (
            <div key={d.diagnosis_id} className="px-5 py-3 flex items-start justify-between border-b border-outline-variant last:border-0">
              <div>
                <p className="font-label text-label-lg text-deep-teal">{d.diagnosis_description}</p>
                <p className="font-body text-body-sm text-muted-grey">{d.doctor_name} · {d.diagnosis_date?.slice(0,10)}</p>
              </div>
              <CBBadge>{d.severity}</CBBadge>
            </div>
          )) : <p className="px-5 py-6 text-center font-body text-body-md text-muted-grey">No diagnoses yet</p>}
        </div>

        <div className="cb-card overflow-hidden">
          <div className="px-5 py-4 border-b border-outline-variant flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-title-md" style={{fontVariationSettings:"'FILL' 1"}}>prescriptions</span>
            <h3 className="font-headline text-title-md text-deep-teal">Active Prescriptions</h3>
          </div>
          {prescriptions?.length > 0 ? prescriptions.map(p => (
            <div key={p.prescription_id} className="px-5 py-3 border-b border-outline-variant last:border-0">
              <p className="font-label text-label-lg text-deep-teal">{p.doctor_name}</p>
              <p className="font-body text-body-sm text-muted-grey">{p.prescription_date?.slice(0,10)}</p>
              {p.items && (
                <div className="mt-1 space-y-0.5">
                  {p.items.split(';;').slice(0,2).map((item, i) => {
                    const [name, dosage, freq] = item.split('|');
                    return <p key={i} className="font-body text-body-sm text-on-surface-variant">{name} — {dosage} · {freq}</p>;
                  })}
                </div>
              )}
            </div>
          )) : <p className="px-5 py-6 text-center font-body text-body-md text-muted-grey">No prescriptions</p>}
        </div>
      </div>

      {/* Lab + Payments */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="cb-card overflow-hidden">
          <div className="px-5 py-4 border-b border-outline-variant flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-title-md" style={{fontVariationSettings:"'FILL' 1"}}>biotech</span>
            <h3 className="font-headline text-title-md text-deep-teal">Lab Reports</h3>
          </div>
          {labRecords?.length > 0 ? labRecords.map(r => (
            <div key={r.lab_record_id} className="px-5 py-3 flex items-center justify-between border-b border-outline-variant last:border-0">
              <div>
                <p className="font-label text-label-lg text-deep-teal">{r.test_name}</p>
                <p className="font-body text-body-sm text-muted-grey">{r.test_date?.slice(0,10)} · ₹{Number(r.standard_charge).toLocaleString()}</p>
              </div>
              <CBBadge>{r.result_status}</CBBadge>
            </div>
          )) : <p className="px-5 py-6 text-center font-body text-body-md text-muted-grey">No lab reports</p>}
        </div>

        <div className="cb-card overflow-hidden">
          <div className="px-5 py-4 border-b border-outline-variant flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-title-md" style={{fontVariationSettings:"'FILL' 1"}}>payments</span>
            <h3 className="font-headline text-title-md text-deep-teal">Recent Payments</h3>
          </div>
          {payments?.length > 0 ? payments.map(p => (
            <div key={p.payment_id} className="px-5 py-3 flex items-center justify-between border-b border-outline-variant last:border-0">
              <div>
                <p className="font-label text-label-lg text-deep-teal">{p.service_type} · {p.payment_mode}</p>
                <p className="font-body text-body-sm text-muted-grey">{p.payment_date?.slice(0,10)}</p>
              </div>
              <div className="text-right">
                <p className="font-label text-label-lg text-deep-teal tabular-nums">₹{Number(p.amount).toLocaleString()}</p>
                <CBBadge>{p.payment_status}</CBBadge>
              </div>
            </div>
          )) : <p className="px-5 py-6 text-center font-body text-body-md text-muted-grey">No payments</p>}
        </div>
      </div>

    </div>
  );
}
