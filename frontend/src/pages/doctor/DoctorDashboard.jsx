import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { doctorPortalApi, diagnosisApi, prescriptionApi, laboratoryApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import CBBadge from '../../components/ui/CBBadge';
import { CBPageSpinner } from '../../components/ui/CBSpinner';

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function DoctorDashboard() {
  const { user } = useAuth();
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  useEffect(() => {
    doctorPortalApi.getDashboard()
      .then(r => setData(r.data))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <CBPageSpinner />;
  if (error) return <div className="cb-card p-10 text-center text-error font-label text-label-lg">{error}</div>;

  const { stats, todayAppts, recentPatients, diagnoses, prescriptions, pendingLabs } = data;
  const firstName = user?.full_name?.split(' ')[1] || user?.full_name?.split(' ')[0] || 'Doctor';

  return (
    <div className="flex flex-col gap-6 max-w-5xl">

      {/* Hero */}
      <div className="rounded-xl bg-gradient-to-br from-soft-sky/50 via-warm-ivory to-soft-mint/40 border border-outline-variant p-6 cb-card-shadow flex items-center gap-6 relative overflow-hidden">
        <div className="pointer-events-none absolute -right-4 -bottom-4 opacity-50">
          <svg width="130" height="85" viewBox="0 0 130 85" fill="none"><circle cx="65" cy="55" r="32" fill="#fff" fillOpacity="0.7"/><circle cx="38" cy="62" r="22" fill="#fff" fillOpacity="0.7"/><circle cx="92" cy="60" r="26" fill="#fff" fillOpacity="0.7"/></svg>
        </div>
        <div className="relative z-10 animate-cb-float shrink-0">
          <svg width="72" height="72" viewBox="0 0 72 72" fill="none" aria-hidden="true">
            <circle cx="36" cy="36" r="32" fill="#C8E7F9" opacity="0.7"/>
            <path d="M20 62C20 52 25.5 47 36 47C46.5 47 52 52 52 62H20Z" fill="#A8DCD5"/>
            <path d="M24 48C24 52 28 54 36 54C44 54 48 52 48 48" stroke="#345E5A" strokeWidth="1.8" strokeLinecap="round"/>
            <circle cx="36" cy="58" r="3.5" fill="#FFF0B5" stroke="#345E5A" strokeWidth="1.5"/>
            <circle cx="36" cy="30" r="14" fill="#FFFCF7" stroke="#E8EEEC" strokeWidth="1.5"/>
            <circle cx="36" cy="17.5" r="4.5" fill="#C8E7F9" stroke="#345E5A" strokeWidth="1.2"/>
            <circle cx="31" cy="29.5" r="2" fill="#345E5A"/>
            <circle cx="41" cy="29.5" r="2" fill="#345E5A"/>
            <path d="M32 35C33.5 37 38.5 37 40 35" stroke="#345E5A" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        </div>
        <div className="relative z-10">
          <h2 className="font-headline text-headline-md text-deep-teal">{greeting()}, Dr. {firstName}!</h2>
          <p className="font-body text-body-md text-on-surface-variant mt-1">Here's your schedule and patient overview for today.</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { icon: 'today',          label: "Today's Appointments", value: stats?.today_count,       bg: 'bg-soft-sky',       to: '/doctor/appointments?date=today' },
          { icon: 'groups',         label: 'Patients Treated',     value: stats?.distinct_patients,  bg: 'bg-soft-mint',      to: '/doctor/patients' },
          { icon: 'pending_actions',label: 'Pending',              value: stats?.pending,            bg: 'bg-butter-yellow',  to: '/doctor/appointments' },
          { icon: 'check_circle',   label: 'Completed',            value: stats?.completed,          bg: 'bg-primary-container', to: '/doctor/appointments' },
        ].map(s => (
          <Link key={s.label} to={s.to} className="cb-card p-5 flex flex-col gap-2 hover:shadow-card-hover transition-shadow">
            <div className={`w-10 h-10 rounded-full ${s.bg} flex items-center justify-center`}>
              <span className="material-symbols-outlined text-primary text-title-md" style={{fontVariationSettings:"'FILL' 1"}}>{s.icon}</span>
            </div>
            <p className="font-headline text-headline-md text-deep-teal tabular-nums">{s.value ?? 0}</p>
            <p className="font-label text-label-md text-on-surface-variant">{s.label}</p>
          </Link>
        ))}
      </div>

      {/* Today's appointments */}
      <div className="cb-card overflow-hidden">
        <div className="px-5 py-4 border-b border-outline-variant flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-title-md" style={{fontVariationSettings:"'FILL' 1"}}>today</span>
            <h3 className="font-headline text-title-md text-deep-teal">Today's Appointments</h3>
          </div>
          <Link to="/doctor/appointments" className="font-label text-label-md text-primary hover:text-secondary">View all →</Link>
        </div>
        {todayAppts?.length > 0 ? todayAppts.map(a => (
          <div key={a.appointment_id} className="px-5 py-3 flex items-center justify-between border-b border-outline-variant last:border-0">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-primary-container flex items-center justify-center font-headline text-label-lg text-primary shrink-0">
                {a.patient_name?.split(' ').map(w=>w[0]).slice(0,2).join('')}
              </div>
              <div>
                <p className="font-label text-label-lg text-deep-teal">{a.patient_name}</p>
                <p className="font-body text-body-sm text-muted-grey">{a.appointment_time?.slice(0,5)} · {a.consultation_type}</p>
              </div>
            </div>
            <CBBadge>{a.appointment_status}</CBBadge>
          </div>
        )) : <p className="px-5 py-8 text-center font-body text-body-md text-muted-grey">No appointments today</p>}
      </div>

      {/* Recent patients + diagnoses */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="cb-card overflow-hidden">
          <div className="px-5 py-4 border-b border-outline-variant flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-title-md" style={{fontVariationSettings:"'FILL' 1"}}>groups</span>
            <h3 className="font-headline text-title-md text-deep-teal">Recent Patients</h3>
          </div>
          {recentPatients?.length > 0 ? recentPatients.map(p => (
            <div key={p.patient_id} className="px-5 py-3 flex items-center justify-between border-b border-outline-variant last:border-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-primary-container flex items-center justify-center font-headline text-label-md text-primary shrink-0">
                  {p.patient_name?.split(' ').map(w=>w[0]).slice(0,2).join('')}
                </div>
                <div>
                  <p className="font-label text-label-lg text-deep-teal">{p.patient_name}</p>
                  <p className="font-body text-body-sm text-muted-grey">Last: {p.last_visit?.slice(0,10)}</p>
                </div>
              </div>
            </div>
          )) : <p className="px-5 py-6 text-center font-body text-body-md text-muted-grey">No patients yet</p>}
        </div>

        <div className="cb-card overflow-hidden">
          <div className="px-5 py-4 border-b border-outline-variant flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-title-md" style={{fontVariationSettings:"'FILL' 1"}}>clinical_notes</span>
            <h3 className="font-headline text-title-md text-deep-teal">Recent Diagnoses</h3>
          </div>
          {diagnoses?.length > 0 ? diagnoses.map(d => (
            <div key={d.diagnosis_id} className="px-5 py-3 flex items-start justify-between border-b border-outline-variant last:border-0">
              <div>
                <p className="font-label text-label-lg text-deep-teal">{d.patient_name}</p>
                <p className="font-body text-body-sm text-muted-grey">{d.diagnosis_description}</p>
              </div>
              <CBBadge>{d.severity}</CBBadge>
            </div>
          )) : <p className="px-5 py-6 text-center font-body text-body-md text-muted-grey">No diagnoses</p>}
        </div>
      </div>

      {/* Pending labs */}
      {pendingLabs?.length > 0 && (
        <div className="cb-card overflow-hidden">
          <div className="px-5 py-4 border-b border-outline-variant flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-title-md" style={{fontVariationSettings:"'FILL' 1"}}>biotech</span>
            <h3 className="font-headline text-title-md text-deep-teal">Pending Lab Requests</h3>
          </div>
          {pendingLabs.map(r => (
            <div key={r.lab_record_id} className="px-5 py-3 flex items-center justify-between border-b border-outline-variant last:border-0">
              <div>
                <p className="font-label text-label-lg text-deep-teal">{r.patient_name}</p>
                <p className="font-body text-body-sm text-muted-grey">{r.test_name} · {r.test_date?.slice(0,10)}</p>
              </div>
              <CBBadge>{r.result_status}</CBBadge>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
