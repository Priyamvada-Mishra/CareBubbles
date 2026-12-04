import { useState, useEffect } from 'react';
import { patientPortalApi } from '../../services/api';
import CBBadge from '../../components/ui/CBBadge';
import { CBPageSpinner } from '../../components/ui/CBSpinner';
import CBEmpty from '../../components/ui/CBEmpty';

export default function PatientHistory() {
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    patientPortalApi.getMedicalHistory()
      .then(r => setData(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <CBPageSpinner />;

  return (
    <div className="max-w-3xl space-y-6">
      <h2 className="font-headline text-headline-md text-deep-teal">Medical History</h2>

      {/* Diagnoses */}
      <div className="cb-card overflow-hidden">
        <div className="px-5 py-4 border-b border-outline-variant flex items-center gap-2">
          <span className="material-symbols-outlined text-primary text-title-md" style={{fontVariationSettings:"'FILL' 1"}}>clinical_notes</span>
          <h3 className="font-headline text-title-md text-deep-teal">Diagnoses</h3>
        </div>
        {data?.diagnoses?.length > 0 ? data.diagnoses.map(d => (
          <div key={d.diagnosis_id} className="px-5 py-4 flex items-start justify-between gap-4 border-b border-outline-variant last:border-0">
            <div>
              <p className="font-label text-label-lg text-deep-teal">{d.diagnosis_description}</p>
              <p className="font-body text-body-sm text-muted-grey">{d.doctor_name} · {d.department_name} · {d.diagnosis_date?.slice(0,10)}</p>
            </div>
            <CBBadge>{d.severity}</CBBadge>
          </div>
        )) : <CBEmpty title="No diagnoses on record" />}
      </div>

      {/* Admissions */}
      <div className="cb-card overflow-hidden">
        <div className="px-5 py-4 border-b border-outline-variant flex items-center gap-2">
          <span className="material-symbols-outlined text-primary text-title-md" style={{fontVariationSettings:"'FILL' 1"}}>airline_seat_individual_suite</span>
          <h3 className="font-headline text-title-md text-deep-teal">Admissions</h3>
        </div>
        {data?.admissions?.length > 0 ? data.admissions.map(a => (
          <div key={a.admission_id} className="px-5 py-4 flex items-start justify-between gap-4 border-b border-outline-variant last:border-0">
            <div>
              <p className="font-label text-label-lg text-deep-teal">{a.reason_for_admission || 'Admitted'}</p>
              <p className="font-body text-body-sm text-muted-grey">
                From {a.admission_date?.slice(0,10)}{a.actual_discharge_date ? ` to ${a.actual_discharge_date?.slice(0,10)}` : ' (ongoing)'}
                {a.room_number && ` · Room ${a.room_number}`}
              </p>
            </div>
            <CBBadge>{a.admission_status}</CBBadge>
          </div>
        )) : <CBEmpty title="No admission history" />}
      </div>
    </div>
  );
}
