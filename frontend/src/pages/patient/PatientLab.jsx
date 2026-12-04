import { useState, useEffect } from 'react';
import { patientPortalApi } from '../../services/api';
import CBBadge from '../../components/ui/CBBadge';
import { CBPageSpinner } from '../../components/ui/CBSpinner';
import CBEmpty from '../../components/ui/CBEmpty';

export default function PatientLab() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    patientPortalApi.getLabRecords()
      .then(r => setRecords(Array.isArray(r.data) ? r.data : []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <CBPageSpinner />;

  return (
    <div className="max-w-3xl">
      <h2 className="font-headline text-headline-md text-deep-teal mb-5">Lab Reports</h2>
      {records.length === 0 ? <CBEmpty title="No lab reports yet" /> : (
        <div className="cb-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-outline-variant bg-surface-low">
                <tr>
                  {['Test','Category','Requested By','Date','Charge','Result','Status'].map(h=><th key={h} className="cb-th">{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {records.map(r => (
                  <tr key={r.lab_record_id} className="cb-tr">
                    <td className="cb-td font-label text-label-lg text-deep-teal">{r.test_name}</td>
                    <td className="cb-td"><CBBadge variant="info">{r.category}</CBBadge></td>
                    <td className="cb-td text-muted-grey">{r.doctor_name}</td>
                    <td className="cb-td text-muted-grey">{r.test_date?.slice(0,10)}</td>
                    <td className="cb-td tabular-nums">₹{Number(r.standard_charge).toLocaleString()}</td>
                    <td className="cb-td text-on-surface-variant text-body-sm">{r.test_result || '—'}</td>
                    <td className="cb-td"><CBBadge>{r.result_status}</CBBadge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
