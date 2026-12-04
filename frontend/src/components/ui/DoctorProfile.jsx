import { useEffect, useState } from 'react';
import { doctorApi } from '../../services/api';
import Badge from './Badge';
import { PageSpinner } from './Spinner';

export default function DoctorProfile({ doctorId }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    doctorApi.getById(doctorId)
      .then(r => setData(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [doctorId]);

  if (loading) return <PageSpinner />;
  if (!data) return <p className="text-sm text-slate-500">Could not load doctor profile.</p>;

  const { doctor, appointments } = data;
  return (
    <div className="space-y-5">
      <div className="flex gap-4 items-start">
        <div className="w-14 h-14 rounded-2xl bg-blue-100 flex items-center justify-center text-xl font-bold text-blue-700">
          {doctor.full_name.split(' ').map(w=>w[0]).slice(0,2).join('')}
        </div>
        <div>
          <h3 className="font-semibold text-navy-800">{doctor.full_name}</h3>
          <p className="text-sm text-slate-500">{doctor.specialization} · {doctor.department_name}</p>
          <p className="text-xs text-slate-400 mt-1">{doctor.qualification}</p>
          <div className="flex gap-3 mt-2 text-xs text-slate-500">
            {doctor.email && <span>{doctor.email}</span>}
            {doctor.phone_number && <span>{doctor.phone_number}</span>}
            {doctor.joining_date && <span>Since {doctor.joining_date?.slice(0,10)}</span>}
          </div>
        </div>
      </div>

      <div>
        <p className="text-xs font-semibold text-slate-500 uppercase mb-3">Recent Appointments</p>
        {appointments.length === 0 ? <p className="text-sm text-slate-400">No appointments yet</p> : (
          <div className="space-y-2">
            {appointments.slice(0,10).map(a => (
              <div key={a.appointment_id} className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0">
                <div>
                  <p className="text-sm text-navy-700">{a.patient_name}</p>
                  <p className="text-xs text-slate-400">{a.appointment_date} · {a.appointment_time?.slice(0,5)}</p>
                </div>
                <Badge>{a.appointment_status}</Badge>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
