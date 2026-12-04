import { useState, useEffect } from 'react';
import { doctorApi } from '../../services/api';
import { useCBToast } from '../ui/CBToast';
import CBSpinner from '../ui/CBSpinner';

export default function DoctorForm({ doctor, departments, onSave, onCancel }) {
  const toast = useCBToast();
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    full_name: '', specialization: '', qualification: '', email: '',
    phone_number: '', joining_date: '', department_id: ''
  });

  useEffect(() => {
    if (doctor) setForm({
      full_name:     doctor.full_name || '',
      specialization:doctor.specialization || '',
      qualification: doctor.qualification || '',
      email:         doctor.email || '',
      phone_number:  doctor.phone_number || '',
      joining_date:  doctor.joining_date?.slice(0,10) || '',
      department_id: doctor.department_id || '',
    });
  }, [doctor]);

  function set(k,v) { setForm(f => ({...f, [k]: v})); }

  async function submit(e) {
    e.preventDefault();
    if (!form.full_name || !form.department_id) { toast('Name and department required','warning'); return; }
    setSubmitting(true);
    try {
      if (doctor) { await doctorApi.update(doctor.doctor_id, form); toast('Doctor updated','success'); }
      else        { await doctorApi.create(form); toast('Doctor added','success'); }
      onSave();
    } catch (err) { toast(err.message,'error'); }
    finally { setSubmitting(false); }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="cb-label">Full Name <span className="text-error">*</span></label>
        <input className="cb-input" value={form.full_name} onChange={e => set('full_name',e.target.value)} placeholder="Dr. Full Name" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="cb-label">Department <span className="text-error">*</span></label>
          <select className="cb-select" value={form.department_id} onChange={e => set('department_id',e.target.value)}>
            <option value="">Select department</option>
            {departments.map(d => <option key={d.department_id} value={d.department_id}>{d.department_name}</option>)}
          </select>
        </div>
        <div>
          <label className="cb-label">Specialization</label>
          <input className="cb-input" value={form.specialization} onChange={e => set('specialization',e.target.value)} placeholder="e.g. Cardiologist" />
        </div>
      </div>
      <div>
        <label className="cb-label">Qualification</label>
        <input className="cb-input" value={form.qualification} onChange={e => set('qualification',e.target.value)} placeholder="MBBS, MD…" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="cb-label">Email</label>
          <input className="cb-input" type="email" value={form.email} onChange={e => set('email',e.target.value)} />
        </div>
        <div>
          <label className="cb-label">Phone</label>
          <input className="cb-input" value={form.phone_number} onChange={e => set('phone_number',e.target.value)} />
        </div>
      </div>
      <div>
        <label className="cb-label">Joining Date</label>
        <input className="cb-input" type="date" value={form.joining_date} onChange={e => set('joining_date',e.target.value)} />
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel} className="cb-btn-secondary">Cancel</button>
        <button type="submit" disabled={submitting} className="cb-btn-primary">
          {submitting && <CBSpinner />}{doctor ? 'Update' : 'Add Doctor'}
        </button>
      </div>
    </form>
  );
}
