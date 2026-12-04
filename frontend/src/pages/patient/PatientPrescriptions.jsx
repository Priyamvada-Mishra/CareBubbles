import { useState, useEffect } from 'react';
import { patientPortalApi } from '../../services/api';
import { CBPageSpinner } from '../../components/ui/CBSpinner';
import CBEmpty from '../../components/ui/CBEmpty';

export default function PatientPrescriptions() {
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    patientPortalApi.getPrescriptions()
      .then(r => setPrescriptions(Array.isArray(r.data) ? r.data : []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <CBPageSpinner />;

  return (
    <div className="max-w-3xl">
      <h2 className="font-headline text-headline-md text-deep-teal mb-5">My Prescriptions</h2>
      {prescriptions.length === 0 ? <CBEmpty title="No prescriptions yet" /> : (
        <div className="space-y-4">
          {prescriptions.map(p => (
            <div key={p.prescription_id} className="cb-card p-5">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="font-headline text-title-md text-deep-teal">Prescribed by {p.doctor_name}</p>
                  <p className="font-body text-body-sm text-muted-grey">{p.prescription_date?.slice(0,10)}</p>
                </div>
              </div>
              {p.items ? (
                <div className="space-y-2">
                  {p.items.split(';;').map((item, i) => {
                    const [name, dosage, freq, dur] = item.split('|');
                    return (
                      <div key={i} className="flex items-start gap-3 p-3 bg-surface-low rounded-xl">
                        <div className="w-8 h-8 rounded-full bg-primary-container flex items-center justify-center shrink-0">
                          <span className="material-symbols-outlined text-primary" style={{fontSize:16,fontVariationSettings:"'FILL' 1"}}>medication</span>
                        </div>
                        <div>
                          <p className="font-label text-label-lg text-deep-teal">{name}</p>
                          <p className="font-body text-body-sm text-on-surface-variant">{dosage} · {freq} · {dur}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : <p className="font-body text-body-sm text-muted-grey">No medicine details</p>}
              {p.notes && <p className="mt-3 font-body text-body-sm text-on-surface-variant border-t border-outline-variant pt-3">{p.notes}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
