import { useState, useEffect } from 'react';
import { patientApi } from '../../services/api';
import { useCBToast } from '../ui/CBToast';
import CBSpinner from '../ui/CBSpinner';

export default function PatientForm({ patient, onSave, onCancel }) {
  const toast = useCBToast();
  const [submitting, setSubmitting] = useState(false);
  const [phones, setPhones] = useState(['']);
  const [form, setForm] = useState({
    first_name: '', last_name: '', date_of_birth: '', gender: '', address: '', email: ''
  });

  useEffect(() => {
    if (patient) {
      setForm({
        first_name:    patient.first_name || '',
        last_name:     patient.last_name || '',
        date_of_birth: patient.date_of_birth?.slice(0,10) || '',
        gender:        patient.gender || '',
        address:       patient.address || '',
        email:         patient.email || '',
      });
      setPhones(patient.phones?.split(', ').filter(Boolean) || ['']);
    }
  }, [patient]);

  function set(k, v) { setForm(f => ({ ...f, [k]: v })); }

  async function submit(e) {
    e.preventDefault();
    if (!form.first_name || !form.last_name || !form.date_of_birth || !form.gender) {
      toast('Please fill all required fields', 'warning'); return;
    }
    setSubmitting(true);
    try {
      const payload = { ...form, phones: phones.filter(Boolean) };
      if (patient) {
        await patientApi.update(patient.patient_id, payload);
        toast('Patient updated successfully', 'success');
      } else {
        await patientApi.create(payload);
        toast('Patient registered successfully', 'success');
      }
      onSave();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="cb-label">First Name <span className="text-error">*</span></label>
          <input className="cb-input" value={form.first_name} onChange={e => set('first_name', e.target.value)} placeholder="First name" />
        </div>
        <div>
          <label className="cb-label">Last Name <span className="text-error">*</span></label>
          <input className="cb-input" value={form.last_name} onChange={e => set('last_name', e.target.value)} placeholder="Last name" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="cb-label">Date of Birth <span className="text-error">*</span></label>
          <input className="cb-input" type="date" value={form.date_of_birth} onChange={e => set('date_of_birth', e.target.value)} />
        </div>
        <div>
          <label className="cb-label">Gender <span className="text-error">*</span></label>
          <select className="cb-select" value={form.gender} onChange={e => set('gender', e.target.value)}>
            <option value="">Select gender</option>
            <option>Male</option><option>Female</option><option>Other</option>
          </select>
        </div>
      </div>
      <div>
        <label className="cb-label">Email</label>
        <input className="cb-input" type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="patient@email.com" />
      </div>
      <div>
        <label className="cb-label">Address</label>
        <textarea className="cb-input resize-none" rows={2} value={form.address} onChange={e => set('address', e.target.value)} placeholder="Full address" />
      </div>
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="cb-label mb-0">Phone Numbers</label>
          <button type="button" onClick={() => setPhones(p => [...p, ''])}
            className="font-label text-label-md text-primary hover:text-secondary flex items-center gap-1">
            <span className="material-symbols-outlined text-body-md">add</span> Add
          </button>
        </div>
        {phones.map((ph, i) => (
          <div key={i} className="flex gap-2 mb-2">
            <input className="cb-input" value={ph} onChange={e => setPhones(p => p.map((x,idx) => idx===i?e.target.value:x))} placeholder="Phone number" />
            {phones.length > 1 && (
              <button type="button" onClick={() => setPhones(p => p.filter((_,idx) => idx !== i))}
                className="cb-btn-icon w-10 h-10 shrink-0 text-error">
                <span className="material-symbols-outlined text-body-md">remove</span>
              </button>
            )}
          </div>
        ))}
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel} className="cb-btn-secondary">Cancel</button>
        <button type="submit" disabled={submitting} className="cb-btn-primary">
          {submitting && <CBSpinner />}
          {patient ? 'Update Patient' : 'Register Patient'}
        </button>
      </div>
    </form>
  );
}
