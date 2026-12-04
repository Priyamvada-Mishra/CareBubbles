import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { patientPortalApi } from '../../services/api';
import CBBadge from '../../components/ui/CBBadge';
import { CBPageSpinner } from '../../components/ui/CBSpinner';
import CBEmpty from '../../components/ui/CBEmpty';
import CBPagination from '../../components/ui/CBPagination';

export default function PatientAppointments() {
  const [data, setData]       = useState({ appointments: [], total: 0 });
  const [loading, setLoading] = useState(true);
  const [page, setPage]       = useState(1);
  const [status, setStatus]   = useState('');
  const LIMIT = 15;

  useEffect(() => {
    setLoading(true);
    patientPortalApi.getAppointments({ page, limit: LIMIT, status: status || undefined })
      .then(r => setData(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [page, status]);

  return (
    <div className="max-w-4xl">
      <div className="flex items-center justify-between mb-5">
        <h2 className="font-headline text-headline-md text-deep-teal">My Appointments</h2>
        <Link to="/patient/book" className="cb-btn-primary">
          <span className="material-symbols-outlined text-title-md">add</span> Book New
        </Link>
      </div>

      <div className="flex gap-2 mb-5 flex-wrap">
        {['', 'Scheduled', 'Completed', 'Cancelled', 'No-Show'].map(s => (
          <button key={s} onClick={() => { setStatus(s); setPage(1); }}
            className={`px-4 py-2 rounded-full font-label text-label-md transition-colors duration-state-change
              ${status === s ? 'bg-primary text-on-primary' : 'bg-surface-card border border-outline-variant text-on-surface-variant hover:bg-primary-container'}`}>
            {s || 'All'}
          </button>
        ))}
      </div>

      <div className="cb-card overflow-hidden">
        {loading ? <CBPageSpinner /> : data.appointments.length === 0 ? (
          <CBEmpty title="No appointments found" action={<Link to="/patient/book" className="cb-btn-primary inline-flex"><span className="material-symbols-outlined text-title-md">add</span>Book Appointment</Link>} />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-outline-variant bg-surface-low">
                  <tr>
                    {['Doctor','Department','Date & Time','Type','Status','Fee'].map(h=><th key={h} className="cb-th">{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {data.appointments.map(a => (
                    <tr key={a.appointment_id} className="cb-tr">
                      <td className="cb-td font-label text-label-lg text-deep-teal">{a.doctor_name}</td>
                      <td className="cb-td text-muted-grey">{a.department_name}</td>
                      <td className="cb-td"><p>{a.appointment_date}</p><p className="text-muted-grey text-body-sm">{a.appointment_time?.slice(0,5)}</p></td>
                      <td className="cb-td text-muted-grey">{a.consultation_type}</td>
                      <td className="cb-td"><CBBadge>{a.appointment_status}</CBBadge></td>
                      <td className="cb-td tabular-nums">₹{Number(a.consultation_fee||0).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <CBPagination page={page} total={data.total} limit={LIMIT} onPageChange={setPage} />
          </>
        )}
      </div>
    </div>
  );
}
