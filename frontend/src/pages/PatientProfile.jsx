import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { patientApi } from '../services/api';
import CBBadge from '../components/ui/CBBadge';
import { CBPageSpinner } from '../components/ui/CBSpinner';
import CBEmpty from '../components/ui/CBEmpty';

function Section({ icon, title, children }) {
  return (
    <div className="cb-card overflow-hidden">
      <div className="px-5 py-4 border-b border-outline-variant flex items-center gap-2">
        <span className="material-symbols-outlined text-title-md text-primary" style={{fontVariationSettings:"'FILL' 1"}}>{icon}</span>
        <h3 className="font-headline text-title-md text-deep-teal">{title}</h3>
      </div>
      <div className="p-5">{children}</div>
    </div>
  );
}

export default function PatientProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  useEffect(() => {
    patientApi.getById(id).then(r => setData(r.data)).catch(e => setError(e.message)).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <CBPageSpinner />;
  if (error)   return <div className="cb-card p-10 text-center text-error font-body text-body-md">{error}</div>;

  const { patient, appointments, admissions, diagnoses, prescriptions, labRecords, payments } = data;

  return (
    <div className="flex flex-col gap-5 max-w-5xl">
      <button onClick={() => navigate('/admin/patients')} className="flex items-center gap-2 font-label text-label-md text-on-surface-variant hover:text-primary transition-colors w-fit">
        <span className="material-symbols-outlined text-title-md">arrow_back</span> Back to Patients
      </button>

      {/* Header card */}
      <div className="cb-card p-6">
        <div className="flex items-start gap-5">
          <div className="w-16 h-16 rounded-xl bg-primary-container flex items-center justify-center font-headline text-headline-md text-primary shrink-0">
            {patient.first_name[0]}{patient.last_name[0]}
          </div>
          <div className="flex-1">
            <h2 className="font-headline text-headline-md text-deep-teal">{patient.first_name} {patient.last_name}</h2>
            <p className="font-mono text-mono-md text-muted-grey mt-0.5">Patient #{patient.patient_id}</p>
            <div className="flex flex-wrap gap-4 mt-3 font-body text-body-md text-on-surface-variant">
              {patient.email     && <span className="flex items-center gap-1.5"><span className="material-symbols-outlined text-body-md text-muted-grey">mail</span>{patient.email}</span>}
              {patient.phones    && <span className="flex items-center gap-1.5"><span className="material-symbols-outlined text-body-md text-muted-grey">call</span>{patient.phones}</span>}
              {patient.date_of_birth && <span className="flex items-center gap-1.5"><span className="material-symbols-outlined text-body-md text-muted-grey">cake</span>{patient.date_of_birth}</span>}
              <CBBadge>{patient.gender}</CBBadge>
            </div>
          </div>
        </div>
      </div>

      <Section icon="calendar_month" title={`Appointments (${appointments.length})`}>
        {appointments.length === 0 ? <CBEmpty title="No appointments" /> : (
          <div className="space-y-2">
            {appointments.map(a => (
              <div key={a.appointment_id} className="flex items-center justify-between py-2.5 border-b border-outline-variant last:border-0">
                <div>
                  <p className="font-label text-label-lg text-deep-teal">{a.doctor_name}</p>
                  <p className="font-body text-body-sm text-muted-grey">{a.department_name} · {a.appointment_date} {a.appointment_time?.slice(0,5)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-label text-label-lg text-deep-teal tabular-nums">₹{Number(a.consultation_fee).toLocaleString()}</span>
                  <CBBadge>{a.appointment_status}</CBBadge>
                </div>
              </div>
            ))}
          </div>
        )}
      </Section>

      <Section icon="airline_seat_individual_suite" title={`Admissions (${admissions.length})`}>
        {admissions.length === 0 ? <CBEmpty title="No admissions" /> : (
          <div className="space-y-2">
            {admissions.map(a => (
              <div key={a.admission_id} className="flex items-center justify-between py-2.5 border-b border-outline-variant last:border-0">
                <div>
                  <p className="font-label text-label-lg text-deep-teal">{a.reason_for_admission || 'Admitted'}</p>
                  <p className="font-body text-body-sm text-muted-grey">From {a.admission_date} · Room {a.room_number || 'Not allocated'}</p>
                </div>
                <CBBadge>{a.admission_status}</CBBadge>
              </div>
            ))}
          </div>
        )}
      </Section>

      <Section icon="clinical_notes" title={`Diagnoses (${diagnoses.length})`}>
        {diagnoses.length === 0 ? <CBEmpty title="No diagnoses" /> : (
          <div className="space-y-2">
            {diagnoses.map(d => (
              <div key={d.diagnosis_id} className="flex items-start justify-between py-2.5 border-b border-outline-variant last:border-0">
                <div>
                  <p className="font-label text-label-lg text-deep-teal">{d.diagnosis_description}</p>
                  <p className="font-body text-body-sm text-muted-grey">{d.doctor_name} · {d.diagnosis_date}</p>
                </div>
                <CBBadge>{d.severity}</CBBadge>
              </div>
            ))}
          </div>
        )}
      </Section>

      <Section icon="prescriptions" title={`Prescriptions (${prescriptions.length})`}>
        {prescriptions.length === 0 ? <CBEmpty title="No prescriptions" /> : (
          <div className="space-y-3">
            {prescriptions.map(p => (
              <div key={p.prescription_id} className="bg-surface-low rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <p className="font-label text-label-lg text-deep-teal">Rx — {p.prescription_date}</p>
                  <span className="font-body text-body-sm text-muted-grey">{p.doctor_name} · {p.item_count} medicine(s)</span>
                </div>
                {p.items && p.items.split(';;').map((item, i) => {
                  const [name, dosage, freq, dur] = item.split('|');
                  return (
                    <div key={i} className="font-body text-body-sm text-on-surface pl-3 border-l-2 border-primary-container mt-1">
                      <span className="font-label text-label-md">{name}</span> — {dosage} · {freq} · {dur}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        )}
      </Section>

      <Section icon="biotech" title={`Lab Records (${labRecords.length})`}>
        {labRecords.length === 0 ? <CBEmpty title="No lab records" /> : (
          <div className="space-y-2">
            {labRecords.map(r => (
              <div key={r.lab_record_id} className="flex items-center justify-between py-2.5 border-b border-outline-variant last:border-0">
                <div>
                  <p className="font-label text-label-lg text-deep-teal">{r.test_name}</p>
                  <p className="font-body text-body-sm text-muted-grey">{r.doctor_name} · {r.test_date}</p>
                  {r.test_result && <p className="font-body text-body-sm text-on-surface-variant mt-0.5">{r.test_result}</p>}
                </div>
                <CBBadge>{r.result_status}</CBBadge>
              </div>
            ))}
          </div>
        )}
      </Section>

      <Section icon="payments" title={`Payments (${payments.length})`}>
        {payments.length === 0 ? <CBEmpty title="No payments" /> : (
          <div className="space-y-2">
            {payments.map(p => (
              <div key={p.payment_id} className="flex items-center justify-between py-2.5 border-b border-outline-variant last:border-0">
                <div>
                  <p className="font-label text-label-lg text-deep-teal">{p.service_type} · {p.payment_mode}</p>
                  <p className="font-body text-body-sm text-muted-grey">{p.payment_date}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-label text-label-lg text-deep-teal tabular-nums">₹{Number(p.amount).toLocaleString()}</span>
                  <CBBadge>{p.payment_status}</CBBadge>
                </div>
              </div>
            ))}
          </div>
        )}
      </Section>
    </div>
  );
}
