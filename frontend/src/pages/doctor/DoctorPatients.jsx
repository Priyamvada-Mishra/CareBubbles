import { useState, useEffect } from 'react';
import { doctorPortalApi } from '../../services/api';
import CBBadge from '../../components/ui/CBBadge';
import CBModal from '../../components/ui/CBModal';
import { CBPageSpinner } from '../../components/ui/CBSpinner';
import CBEmpty from '../../components/ui/CBEmpty';

function PatientRecord({ patientId }) {
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    doctorPortalApi.getPatientRecord(patientId)
      .then(r => setData(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [patientId]);

  if (loading) return <CBPageSpinner />;
  if (!data) return <p className="text-muted-grey font-body text-body-md text-center py-8">Could not load record</p>;

  return (
    <div className="space-y-5">
      <div className="p-4 bg-soft-sky/20 rounded-xl border border-outline-variant">
        <p className="font-headline text-title-md text-deep-teal">{data.patient?.first_name} {data.patient?.last_name}</p>
        <p className="font-body text-body-sm text-muted-grey">{data.patient?.gender} · DOB: {data.patient?.date_of_birth?.slice(0,10)}</p>
        {data.patient?.phones && <p className="font-body text-body-sm text-muted-grey">{data.patient.phones}</p>}
      </div>
      <div>
        <p className="font-label text-label-md text-on-surface-variant uppercase tracking-wide mb-2">Diagnoses</p>
        {data.diagnoses?.length > 0 ? data.diagnoses.slice(0,5).map(d => (
          <div key={d.diagnosis_id} className="py-2 border-b border-outline-variant last:border-0 flex items-start justify-between">
            <div>
              <p className="font-label text-label-lg text-deep-teal">{d.diagnosis_description}</p>
              <p className="font-body text-body-sm text-muted-grey">{d.diagnosis_date?.slice(0,10)}</p>
            </div>
            <CBBadge>{d.severity}</CBBadge>
          </div>
        )) : <p className="text-muted-grey font-body text-body-sm">None</p>}
      </div>
      <div>
        <p className="font-label text-label-md text-on-surface-variant uppercase tracking-wide mb-2">Recent Lab Tests</p>
        {data.labRecords?.length > 0 ? data.labRecords.slice(0,5).map(r => (
          <div key={r.lab_record_id} className="py-2 border-b border-outline-variant last:border-0 flex items-center justify-between">
            <p className="font-label text-label-lg text-deep-teal">{r.test_name}</p>
            <CBBadge>{r.result_status}</CBBadge>
          </div>
        )) : <p className="text-muted-grey font-body text-body-sm">None</p>}
      </div>
    </div>
  );
}

export default function DoctorPatients() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [viewing, setViewing]   = useState(null);

  useEffect(() => {
    doctorPortalApi.getPatients()
      .then(r => setPatients(Array.isArray(r.data) ? r.data : []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-4xl">
      <h2 className="font-headline text-headline-md text-deep-teal mb-5">My Patients</h2>

      {loading ? <CBPageSpinner /> : patients.length === 0 ? <CBEmpty title="No patients yet" /> : (
        <div className="cb-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-outline-variant bg-surface-low">
                <tr>{['Patient','Gender','DOB','Last Visit','Contact','Actions'].map(h=><th key={h} className="cb-th">{h}</th>)}</tr>
              </thead>
              <tbody>
                {patients.map(p => (
                  <tr key={p.patient_id} className="cb-tr">
                    <td className="cb-td">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-primary-container flex items-center justify-center font-headline text-label-md text-primary shrink-0">
                          {p.patient_name?.split(' ').map(w=>w[0]).slice(0,2).join('')}
                        </div>
                        <span className="font-label text-label-lg text-deep-teal">{p.patient_name}</span>
                      </div>
                    </td>
                    <td className="cb-td"><CBBadge>{p.gender}</CBBadge></td>
                    <td className="cb-td text-muted-grey">{p.date_of_birth?.slice(0,10)}</td>
                    <td className="cb-td text-muted-grey">{p.last_visit?.slice(0,10)}</td>
                    <td className="cb-td font-mono text-mono-md text-muted-grey">{p.phones || '—'}</td>
                    <td className="cb-td">
                      <button onClick={() => setViewing(p.patient_id)} className="cb-btn-ghost py-1 px-2.5">
                        <span className="material-symbols-outlined text-body-md">person</span> View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <CBModal open={!!viewing} onClose={() => setViewing(null)} title="Patient Record" size="lg">
        {viewing && <PatientRecord patientId={viewing} />}
      </CBModal>
    </div>
  );
}
