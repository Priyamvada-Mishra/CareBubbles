import { useState, useEffect, useCallback } from 'react';
import { doctorPortalApi, appointmentApi } from '../../services/api';
import CBBadge from '../../components/ui/CBBadge';
import { CBPageSpinner } from '../../components/ui/CBSpinner';
import CBEmpty from '../../components/ui/CBEmpty';
import CBPagination from '../../components/ui/CBPagination';
import { useCBToast } from '../../components/ui/CBToast';

export default function DoctorAppointments() {
  const toast = useCBToast();
  const [data, setData]       = useState({ appointments: [], total: 0 });
  const [loading, setLoading] = useState(true);
  const [page, setPage]       = useState(1);
  const [status, setStatus]   = useState('');
  const [date, setDate]       = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  const LIMIT = 15;

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await doctorPortalApi.getAppointments({ page, limit: LIMIT, status: status||undefined, date: date||undefined });
      setData(r.data);
    } catch (err) { toast(err.message, 'error'); }
    finally { setLoading(false); }
  }, [page, status, date, refreshKey]);

  useEffect(() => { load(); }, [load]);

  async function quickStatus(id, newStatus) {
    try {
      await appointmentApi.updateStatus(id, newStatus);
      toast(`Marked as ${newStatus}`, 'success');
      setRefreshKey(k => k + 1);
    } catch (err) { toast(err.message, 'error'); }
  }

  return (
    <div className="max-w-5xl">
      <h2 className="font-headline text-headline-md text-deep-teal mb-5">My Appointments</h2>

      <div className="flex flex-wrap gap-3 mb-5">
        <div className="flex gap-2">
          {['', 'Scheduled', 'Completed', 'Cancelled'].map(s => (
            <button key={s} onClick={() => { setStatus(s); setPage(1); }}
              className={`px-4 py-2 rounded-full font-label text-label-md transition-colors
                ${status === s ? 'bg-primary text-on-primary' : 'bg-surface-card border border-outline-variant text-on-surface-variant hover:bg-primary-container'}`}>
              {s || 'All'}
            </button>
          ))}
        </div>
        <input type="date" className="cb-input w-44" value={date} onChange={e => { setDate(e.target.value); setPage(1); }} />
        {date && <button onClick={() => setDate('')} className="cb-btn-secondary py-1.5 text-sm">Clear Date</button>}
      </div>

      <div className="cb-card overflow-hidden">
        {loading ? <CBPageSpinner /> : data.appointments.length === 0 ? <CBEmpty title="No appointments found" /> : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-outline-variant bg-surface-low">
                  <tr>{['Patient','Date & Time','Type','Status','Fee','Actions'].map(h=><th key={h} className="cb-th">{h}</th>)}</tr>
                </thead>
                <tbody>
                  {data.appointments.map(a => (
                    <tr key={a.appointment_id} className="cb-tr">
                      <td className="cb-td">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-primary-container flex items-center justify-center font-headline text-label-md text-primary shrink-0">
                            {a.patient_name?.split(' ').map(w=>w[0]).slice(0,2).join('')}
                          </div>
                          <span className="font-label text-label-lg text-deep-teal">{a.patient_name}</span>
                        </div>
                      </td>
                      <td className="cb-td"><p>{a.appointment_date}</p><p className="text-muted-grey text-body-sm">{a.appointment_time?.slice(0,5)}</p></td>
                      <td className="cb-td text-muted-grey">{a.consultation_type}</td>
                      <td className="cb-td"><CBBadge>{a.appointment_status}</CBBadge></td>
                      <td className="cb-td tabular-nums">₹{Number(a.consultation_fee||0).toLocaleString()}</td>
                      <td className="cb-td">
                        {a.appointment_status === 'Scheduled' && (
                          <div className="flex gap-1">
                            <button onClick={() => quickStatus(a.appointment_id, 'Completed')}
                              className="px-2.5 py-1.5 rounded-full bg-soft-mint text-on-primary-container font-label text-label-sm hover:opacity-80">Done</button>
                            <button onClick={() => quickStatus(a.appointment_id, 'No-Show')}
                              className="px-2.5 py-1.5 rounded-full bg-butter-yellow text-on-warning-container font-label text-label-sm hover:opacity-80">No-Show</button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <CBPagination page={page} total={data.total} limit={LIMIT} onPageChange={setPage}/>
          </>
        )}
      </div>
    </div>
  );
}
