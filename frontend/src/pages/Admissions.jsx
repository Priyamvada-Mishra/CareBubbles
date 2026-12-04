import { useEffect, useState, useCallback } from 'react';
import { admissionApi, patientApi, roomApi, doctorApi } from '../services/api';
import CBHero from '../components/ui/CBHero';
import CBStatCard from '../components/ui/CBStatCard';
import CBBadge from '../components/ui/CBBadge';
import CBModal from '../components/ui/CBModal';
import CBPagination from '../components/ui/CBPagination';
import { CBPageSpinner } from '../components/ui/CBSpinner';
import CBSpinner from '../components/ui/CBSpinner';
import CBEmpty from '../components/ui/CBEmpty';
import { useCBToast } from '../components/ui/CBToast';

const PAGE_SIZE = 10;

function AdmitForm({ onSave, patients, rooms, doctors }) {
  const toast = useCBToast();
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    patient_id: '', room_id: '', doctor_id: '',
    admission_date: new Date().toISOString().slice(0, 10),
    expected_discharge_date: '', reason: '',
  });

  function set(k, v) { setForm(f => ({ ...f, [k]: v })); }

  async function submit(e) {
    e.preventDefault();
    if (!form.patient_id || !form.admission_date || !form.reason) {
      toast('Patient, date and reason are required', 'warning'); return;
    }
    setSubmitting(true);
    try {
      await admissionApi.create(form);
      toast('Patient admitted successfully', 'success');
      setForm({ patient_id: '', room_id: '', doctor_id: '', admission_date: new Date().toISOString().slice(0, 10), expected_discharge_date: '', reason: '' });
      onSave();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  }

  const availRooms = rooms.filter(r => r.availability_status === 'Available');

  return (
    <form onSubmit={submit} className="space-y-4">
      <h3 className="font-headline text-title-sm text-deep-teal">Admit Patient</h3>
      <div>
        <label className="cb-label">Patient <span className="text-error">*</span></label>
        <select className="cb-select" value={form.patient_id} onChange={e => set('patient_id', e.target.value)}>
          <option value="">Select patient</option>
          {patients.map(p => <option key={p.patient_id} value={p.patient_id}>{p.first_name} {p.last_name}</option>)}
        </select>
      </div>
      <div>
        <label className="cb-label">Room (Available only)</label>
        <select className="cb-select" value={form.room_id} onChange={e => set('room_id', e.target.value)}>
          <option value="">No room yet</option>
          {availRooms.map(r => (
            <option key={r.room_id} value={r.room_id}>
              {r.room_number} — {r.room_type} (₹{Number(r.daily_charge || 0).toLocaleString('en-IN')}/day)
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="cb-label">Attending Doctor</label>
        <select className="cb-select" value={form.doctor_id} onChange={e => set('doctor_id', e.target.value)}>
          <option value="">Select doctor</option>
          {doctors.map(d => <option key={d.doctor_id} value={d.doctor_id}>{d.full_name} — {d.department_name}</option>)}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="cb-label">Admission Date <span className="text-error">*</span></label>
          <input className="cb-input" type="date" value={form.admission_date} onChange={e => set('admission_date', e.target.value)} />
        </div>
        <div>
          <label className="cb-label">Expected Discharge</label>
          <input className="cb-input" type="date" value={form.expected_discharge_date} onChange={e => set('expected_discharge_date', e.target.value)} />
        </div>
      </div>
      <div>
        <label className="cb-label">Reason for Admission <span className="text-error">*</span></label>
        <textarea className="cb-input resize-none" rows={3} value={form.reason} onChange={e => set('reason', e.target.value)} placeholder="Describe the reason…" />
      </div>
      <button type="submit" disabled={submitting} className="cb-btn-primary w-full justify-center">
        {submitting && <CBSpinner />}
        Admit Patient
      </button>
    </form>
  );
}

export default function Admissions() {
  const toast = useCBToast();
  const [admissions, setAdmissions] = useState([]);
  const [patients, setPatients] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  function refresh() { setRefreshKey(k => k + 1); }

  const [detailOpen, setDetailOpen] = useState(false);
  const [detailAdm, setDetailAdm] = useState(null);

  const [dischargeOpen, setDischargeOpen] = useState(false);
  const [dischargeTarget, setDischargeTarget] = useState(null);
  const [dischargeDate, setDischargeDate] = useState('');
  const [dischargeNotes, setDischargeNotes] = useState('');
  const [discharging, setDischarging] = useState(false);

  const [allocateOpen, setAllocateOpen] = useState(false);
  const [allocateTarget, setAllocateTarget] = useState(null);
  const [allocateRoom, setAllocateRoom] = useState('');
  const [allocateDate, setAllocateDate] = useState(new Date().toISOString().slice(0, 10));
  const [allocating, setAllocating] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await admissionApi.getAll({ page, limit: PAGE_SIZE });
      setAdmissions(res.data?.admissions || []);
      setTotal(res.data?.total || 0);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    Promise.all([
      patientApi.getAll({ limit: 200 }),
      roomApi.getAll({ limit: 200 }),
      doctorApi.getAll({ limit: 200 }),
    ]).then(([p, r, d]) => {
      setPatients(p.data?.patients || []);
      // rooms API returns {rooms, stats}
      setRooms(Array.isArray(r.data) ? r.data : (r.data?.rooms || []));
      setDoctors(d.data?.doctors || []);
    }).catch(() => {});
  }, []);

  async function openDetail(adm) {
    setDetailAdm(adm);
    setDetailOpen(true);
    try {
      const res = await admissionApi.getById(adm.admission_id);
      setDetailAdm(res.data?.admission || adm);
    } catch {}
  }

  async function confirmDischarge() {
    if (!dischargeTarget) return;
    setDischarging(true);
    try {
      await admissionApi.discharge(dischargeTarget.admission_id, {
        actual_discharge_date: dischargeDate || new Date().toISOString().slice(0, 10),
        discharge_notes: dischargeNotes,
      });
      toast('Patient discharged', 'success');
      setDischargeOpen(false);
      refresh();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setDischarging(false);
    }
  }

  async function confirmAllocate() {
    if (!allocateTarget || !allocateRoom) { toast('Select a room', 'warning'); return; }
    setAllocating(true);
    try {
      await roomApi.allocate({
        admission_id: allocateTarget.admission_id,
        room_id: allocateRoom,
        allocation_date: allocateDate,
      });
      toast('Room allocated', 'success');
      setAllocateOpen(false);
      refresh();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setAllocating(false);
    }
  }

  const activeCount = admissions.filter(a => a.admission_status === 'Active').length;
  const dischargedCount = admissions.filter(a => a.admission_status === 'Discharged').length;
  const availRooms = rooms.filter(r => r.availability_status === 'Available');

  return (
    <div className="flex flex-col gap-6">
      <CBHero
        title="Admissions"
        subtitle="Manage in-patient admissions, rooms and discharges."
        gradient="from-peach/45 via-warm-ivory to-soft-sky/45"
        icon={
          <div className="w-16 h-16 rounded-2xl bg-peach flex items-center justify-center">
            <span className="material-symbols-outlined text-display-sm text-deep-teal" style={{ fontVariationSettings: "'FILL' 1" }}>airline_seat_individual_suite</span>
          </div>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <CBStatCard icon="airline_seat_individual_suite" label="Total Admissions" value={total} bg="bg-peach" iconColor="text-primary" />
        <CBStatCard icon="personal_injury" label="Active" value={activeCount} bg="bg-soft-sky" iconColor="text-primary" />
        <CBStatCard icon="check_circle" label="Discharged" value={dischargedCount} bg="bg-soft-mint" iconColor="text-primary" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Table */}
        <div className="lg:col-span-8 cb-card overflow-hidden">
          <div className="px-5 py-4 border-b border-outline-variant">
            <h3 className="font-headline text-title-md text-deep-teal">All Admissions</h3>
          </div>
          {loading ? <CBPageSpinner /> : admissions.length === 0 ? (
            <CBEmpty title="No admissions yet" description="Admit the first patient using the form." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr>
                    <th className="cb-th">Patient</th>
                    <th className="cb-th">Admission Date</th>
                    <th className="cb-th">Reason</th>
                    <th className="cb-th">Room</th>
                    <th className="cb-th">Status</th>
                    <th className="cb-th text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {admissions.map(adm => (
                    <tr key={adm.admission_id} className="cb-tr">
                      <td className="cb-td">
                        <p className="font-label text-label-lg text-deep-teal">{adm.patient_name}</p>
                        <p className="font-mono text-mono-sm text-muted-grey">P{adm.patient_id}</p>
                      </td>
                      <td className="cb-td font-body text-body-md text-on-surface-variant">{adm.admission_date?.slice(0, 10)}</td>
                      <td className="cb-td max-w-[180px]">
                        <p className="font-body text-body-sm text-on-surface-variant truncate">{adm.reason || '—'}</p>
                      </td>
                      <td className="cb-td">
                        {adm.room_number
                          ? <span className="font-mono text-mono-md text-deep-teal">{adm.room_number}</span>
                          : <span className="font-body text-body-sm text-muted-grey">Not assigned</span>}
                      </td>
                      <td className="cb-td"><CBBadge>{adm.admission_status}</CBBadge></td>
                      <td className="cb-td text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => openDetail(adm)}
                            className="cb-btn-ghost p-1.5 h-auto"
                            title="View Detail"
                          >
                            <span className="material-symbols-outlined text-body-md">visibility</span>
                          </button>
                          {adm.admission_status === 'Active' && (
                            <>
                              <button
                                onClick={() => { setAllocateTarget(adm); setAllocateRoom(''); setAllocateDate(new Date().toISOString().slice(0, 10)); setAllocateOpen(true); }}
                                className="cb-btn-ghost p-1.5 h-auto"
                                title="Allocate Room"
                              >
                                <span className="material-symbols-outlined text-body-md">bed</span>
                              </button>
                              <button
                                onClick={() => { setDischargeTarget(adm); setDischargeDate(new Date().toISOString().slice(0, 10)); setDischargeNotes(''); setDischargeOpen(true); }}
                                className="cb-btn-secondary p-1.5 h-auto text-label-sm"
                                title="Discharge"
                              >
                                <span className="material-symbols-outlined text-body-md">logout</span>
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <CBPagination page={page} total={total} limit={PAGE_SIZE} onPageChange={setPage} />
        </div>

        {/* Admit Form */}
        <div className="lg:col-span-4 cb-card p-5">
          <AdmitForm
            onSave={load}
            patients={patients}
            rooms={rooms}
            doctors={doctors}
          />
        </div>
      </div>

      {/* Detail Modal */}
      <CBModal open={detailOpen} onClose={() => setDetailOpen(false)} title="Admission Detail" size="lg">
        {!detailAdm ? <CBPageSpinner /> : (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: 'Patient', value: detailAdm.patient_name },
                { label: 'Status', badge: detailAdm.admission_status },
                { label: 'Admission Date', value: detailAdm.admission_date?.slice(0, 10) },
                { label: 'Expected Discharge', value: detailAdm.expected_discharge_date?.slice(0, 10) || '—' },
                { label: 'Actual Discharge', value: detailAdm.actual_discharge_date?.slice(0, 10) || '—' },
                { label: 'Room', value: detailAdm.room_number || 'Not assigned', mono: true },
              ].map(item => (
                <div key={item.label} className="p-3 bg-surface-low rounded-lg">
                  <p className="font-label text-label-sm text-muted-grey uppercase tracking-wide">{item.label}</p>
                  {item.badge
                    ? <div className="mt-1"><CBBadge>{item.badge}</CBBadge></div>
                    : <p className={`mt-1 font-body text-body-md text-deep-teal ${item.mono ? 'font-mono' : ''}`}>{item.value}</p>}
                </div>
              ))}
            </div>
            {detailAdm.reason && (
              <div className="p-3 bg-surface-low rounded-lg">
                <p className="font-label text-label-sm text-muted-grey uppercase tracking-wide">Reason</p>
                <p className="mt-1 font-body text-body-md text-deep-teal">{detailAdm.reason}</p>
              </div>
            )}
          </div>
        )}
      </CBModal>

      {/* Discharge Modal */}
      <CBModal open={dischargeOpen} onClose={() => setDischargeOpen(false)} title="Discharge Patient" size="sm">
        <div className="space-y-4">
          <p className="font-body text-body-md text-on-surface">
            Discharging <strong>{dischargeTarget?.patient_name}</strong>
          </p>
          <div>
            <label className="cb-label">Discharge Date</label>
            <input className="cb-input" type="date" value={dischargeDate} onChange={e => setDischargeDate(e.target.value)} />
          </div>
          <div>
            <label className="cb-label">Discharge Notes</label>
            <textarea className="cb-input resize-none" rows={3} value={dischargeNotes} onChange={e => setDischargeNotes(e.target.value)} placeholder="Optional notes…" />
          </div>
          <div className="flex justify-end gap-3">
            <button onClick={() => setDischargeOpen(false)} className="cb-btn-secondary">Cancel</button>
            <button onClick={confirmDischarge} disabled={discharging} className="cb-btn-primary">
              {discharging && <CBSpinner />} Discharge
            </button>
          </div>
        </div>
      </CBModal>

      {/* Allocate Room Modal */}
      <CBModal open={allocateOpen} onClose={() => setAllocateOpen(false)} title="Allocate Room" size="sm">
        <div className="space-y-4">
          <p className="font-body text-body-md text-on-surface">
            Allocating room for <strong>{allocateTarget?.patient_name}</strong>
          </p>
          <div>
            <label className="cb-label">Available Room <span className="text-error">*</span></label>
            <select className="cb-select" value={allocateRoom} onChange={e => setAllocateRoom(e.target.value)}>
              <option value="">Select room</option>
              {availRooms.map(r => (
                <option key={r.room_id} value={r.room_id}>
                  {r.room_number} — {r.room_type} (₹{Number(r.daily_charge || 0).toLocaleString('en-IN')}/day)
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="cb-label">Allocation Date</label>
            <input className="cb-input" type="date" value={allocateDate} onChange={e => setAllocateDate(e.target.value)} />
          </div>
          <div className="flex justify-end gap-3">
            <button onClick={() => setAllocateOpen(false)} className="cb-btn-secondary">Cancel</button>
            <button onClick={confirmAllocate} disabled={allocating} className="cb-btn-primary">
              {allocating && <CBSpinner />} Allocate
            </button>
          </div>
        </div>
      </CBModal>
    </div>
  );
}
