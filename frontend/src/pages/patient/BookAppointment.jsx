import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { patientPortalApi, departmentApi, doctorApi } from '../../services/api';
import { useCBToast } from '../../components/ui/CBToast';
import CBSpinner from '../../components/ui/CBSpinner';

export default function BookAppointment() {
  const toast = useCBToast();
  const navigate = useNavigate();
  const [departments, setDepartments] = useState([]);
  const [doctors, setDoctors]         = useState([]);
  const [loading, setLoading]         = useState(false);
  const [form, setForm] = useState({
    doctor_id: '', appointment_date: '', appointment_time: '',
    consultation_type: 'General', notes: ''
  });
  const [deptFilter, setDeptFilter] = useState('');

  useEffect(() => {
    departmentApi.getAll().then(r => {
      const list = Array.isArray(r.data) ? r.data : (r.data?.departments || []);
      setDepartments(list);
    }).catch(()=>{});
  }, []);

  useEffect(() => {
    const params = { limit: 200 };
    if (deptFilter) params.department_id = deptFilter;
    doctorApi.getAll(params).then(r => setDoctors(r.data?.doctors || [])).catch(()=>{});
  }, [deptFilter]);

  function set(k, v) { setForm(f => ({ ...f, [k]: v })); }

  async function submit(e) {
    e.preventDefault();
    if (!form.doctor_id || !form.appointment_date || !form.appointment_time) {
      toast('Doctor, date and time are required', 'warning'); return;
    }
    setLoading(true);
    try {
      await patientPortalApi.bookAppointment(form);
      toast('Appointment booked successfully!', 'success');
      navigate('/patient/appointments');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-lg">
      <div className="mb-6">
        <h2 className="font-headline text-headline-md text-deep-teal">Book an Appointment</h2>
        <p className="font-body text-body-md text-on-surface-variant mt-1">Choose a doctor and schedule your visit</p>
      </div>

      <div className="cb-card p-6">
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="cb-label">Filter by Department</label>
            <select className="cb-select" value={deptFilter} onChange={e => setDeptFilter(e.target.value)}>
              <option value="">All Departments</option>
              {departments.map(d => <option key={d.department_id} value={d.department_id}>{d.department_name}</option>)}
            </select>
          </div>
          <div>
            <label className="cb-label">Doctor <span className="text-error">*</span></label>
            <select className="cb-select" value={form.doctor_id} onChange={e => set('doctor_id', e.target.value)}>
              <option value="">Select doctor…</option>
              {doctors.map(d => <option key={d.doctor_id} value={d.doctor_id}>{d.full_name} — {d.department_name}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="cb-label">Date <span className="text-error">*</span></label>
              <input type="date" className="cb-input" min={new Date().toISOString().slice(0,10)}
                value={form.appointment_date} onChange={e => set('appointment_date', e.target.value)} />
            </div>
            <div>
              <label className="cb-label">Time <span className="text-error">*</span></label>
              <input type="time" className="cb-input" value={form.appointment_time} onChange={e => set('appointment_time', e.target.value)} />
            </div>
          </div>
          <div>
            <label className="cb-label">Visit Type</label>
            <select className="cb-select" value={form.consultation_type} onChange={e => set('consultation_type', e.target.value)}>
              {['General','Follow-up','Specialist','Teleconsultation'].map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="cb-label">Notes / Symptoms</label>
            <textarea className="cb-input resize-none" rows={3} value={form.notes}
              onChange={e => set('notes', e.target.value)} placeholder="Describe your symptoms…" />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => navigate(-1)} className="cb-btn-secondary flex-1 justify-center">Cancel</button>
            <button type="submit" disabled={loading} className="cb-btn-primary flex-1 justify-center">
              {loading ? <CBSpinner /> : <span className="material-symbols-outlined text-title-md">add_circle</span>}
              Book Appointment
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
