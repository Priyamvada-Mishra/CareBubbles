import { useState, useEffect } from 'react';
import { patientPortalApi } from '../../services/api';
import CBBadge from '../../components/ui/CBBadge';
import { CBPageSpinner } from '../../components/ui/CBSpinner';
import CBEmpty from '../../components/ui/CBEmpty';

export default function PatientPayments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    patientPortalApi.getPayments()
      .then(r => setPayments(Array.isArray(r.data) ? r.data : []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const total   = payments.reduce((s, p) => p.payment_status === 'Paid'    ? s + Number(p.amount) : s, 0);
  const pending = payments.reduce((s, p) => p.payment_status === 'Pending' ? s + Number(p.amount) : s, 0);

  if (loading) return <CBPageSpinner />;

  return (
    <div className="max-w-3xl space-y-5">
      <h2 className="font-headline text-headline-md text-deep-teal">Payments</h2>

      <div className="grid grid-cols-2 gap-4">
        <div className="cb-card p-5">
          <p className="font-label text-label-md text-on-surface-variant mb-1">Total Paid</p>
          <p className="font-headline text-headline-md text-deep-teal tabular-nums">₹{total.toLocaleString('en-IN')}</p>
        </div>
        <div className="cb-card p-5">
          <p className="font-label text-label-md text-on-surface-variant mb-1">Pending</p>
          <p className="font-headline text-headline-md text-error tabular-nums">₹{pending.toLocaleString('en-IN')}</p>
        </div>
      </div>

      <div className="cb-card overflow-hidden">
        {payments.length === 0 ? <CBEmpty title="No payment records" /> : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-outline-variant bg-surface-low">
                <tr>{['Service','Date','Amount','Mode','Status'].map(h=><th key={h} className="cb-th">{h}</th>)}</tr>
              </thead>
              <tbody>
                {payments.map(p => (
                  <tr key={p.payment_id} className="cb-tr">
                    <td className="cb-td font-label text-label-lg text-deep-teal">{p.service_type}</td>
                    <td className="cb-td text-muted-grey">{p.payment_date?.slice(0,10)}</td>
                    <td className="cb-td tabular-nums font-label text-label-lg text-deep-teal">₹{Number(p.amount).toLocaleString()}</td>
                    <td className="cb-td text-muted-grey">{p.payment_mode}</td>
                    <td className="cb-td"><CBBadge>{p.payment_status}</CBBadge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
