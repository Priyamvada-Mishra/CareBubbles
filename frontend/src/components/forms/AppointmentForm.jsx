import { useState, useEffect } from 'react';
import { appointmentApi, patientApi, doctorApi } from '../../services/api';
import { useCBToast } from '../ui/CBToast';
import CBSpinner from '../ui/CBSpinner';

export default function AppointmentForm({ appointment, onSave, onCancel }) {
  const toast = useCBToast();
  const [submitting, setSubmitting] = useState(false);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [form, setForm] = useState({
    patient_id: '', doctor_id: '', appointment_date: '', appointment_time: '',
    consultation_type: 'General', appointment_status: 'Scheduled', consultation_fee: '', notes: ''
  });

  useEffect(() => {
    Promise.all([patientApi.getAll({ limit: 200 }), doctorApi.getAll({ limit: 200 })])
      .then(([p, d]) => { setPatients(p.data?.patients || []); setDoctors(d.data?.doctors || []); })
      .catch(() => {});
    if (appointment) setForm({
      patient_id:        appointment.patient_id || '',
      doctor_id:         appointment.doctor_id || '',
      appointment_date:  appointment.appointment_date?.slice(0,10) || '',
      appointment_time:  appointment.appointment_time?.slice(0,5) || '',
      consultation_type: appointment.consultation_type || 'General',
      appointment_status:appointment.appointment_status || 'Scheduled',
      consultation_fee:  appointment.consultation_fee || '',
      notes:             appointment.notes || '',
    });
  }, [appointment]);

  function set(k,v) { setForm(f=>({...f,[k]:v})); }

  async function submit(e) {
    e.preventDefault();
    if (!form.patient_id||!form.doctor_id||!form.appointment_date||!form.appointment_time) {
      toast('Patient, doctor, date and time are required','warning'); return;
    }
    setSubmitting(true);
    try {
      if (appointment) { await appointmentApi.update(appointment.appointment_id,form); toast('Updated','success'); }
      else             { await appointmentApi.create(form); toast('Appointment scheduled','success'); }
      onSave();
    } catch (err) { toast(err.message,'error'); }
    finally { setSubmitting(false); }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="cb-label">Patient <span className="text-error">*</span></label>
          <select className="cb-select" value={form.patient_id} onChange={e=>set('patient_id',e.target.value)}>
            <option value="">Select patient</option>
            {patients.map(p=><option key={p.patient_id} value={p.patient_id}>{p.first_name} {p.last_name}</option>)}
          </select>
        </div>
        <div>
          <label className="cb-label">Doctor <span className="text-error">*</span></label>
          <select className="cb-select" value={form.doctor_id} onChange={e=>set('doctor_id',e.target.value)}>
            <option value="">Select doctor</option>
            {doctors.map(d=><option key={d.doctor_id} value={d.doctor_id}>{d.full_name} — {d.department_name}</option>)}
          </select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="cb-label">Date <span className="text-error">*</span></label>
          <input className="cb-input" type="date" value={form.appointment_date} onChange={e=>set('appointment_date',e.target.value)} />
        </div>
        <div>
          <label className="cb-label">Time <span className="text-error">*</span></label>
          <input className="cb-input" type="time" value={form.appointment_time} onChange={e=>set('appointment_time',e.target.value)} />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="cb-label">Visit Type</label>
          <select className="cb-select" value={form.consultation_type} onChange={e=>set('consultation_type',e.target.value)}>
            {['General','Follow-up','Emergency','Specialist','Teleconsultation'].map(t=><option key={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label className="cb-label">Fee (₹)</label>
          <input className="cb-input" type="number" min="0" value={form.consultation_fee} onChange={e=>set('consultation_fee',e.target.value)} placeholder="0.00" />
        </div>
      </div>
      {appointment && (
        <div>
          <label className="cb-label">Status</label>
          <select className="cb-select" value={form.appointment_status} onChange={e=>set('appointment_status',e.target.value)}>
            {['Scheduled','Completed','Cancelled','No-Show'].map(s=><option key={s}>{s}</option>)}
          </select>
        </div>
      )}
      <div>
        <label className="cb-label">Notes</label>
        <textarea className="cb-input resize-none" rows={2} value={form.notes} onChange={e=>set('notes',e.target.value)} />
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel} className="cb-btn-secondary">Cancel</button>
        <button type="submit" disabled={submitting} className="cb-btn-primary">
          {submitting&&<CBSpinner/>}{appointment?'Update':'Schedule'}
        </button>
      </div>
    </form>
  );
}
