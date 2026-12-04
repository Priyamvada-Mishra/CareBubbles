import { useEffect, useState, useCallback } from 'react';
import { roomApi, departmentApi, admissionApi } from '../services/api';
import CBHero from '../components/ui/CBHero';
import CBStatCard from '../components/ui/CBStatCard';
import CBBadge from '../components/ui/CBBadge';
import CBModal from '../components/ui/CBModal';
import { CBPageSpinner } from '../components/ui/CBSpinner';
import CBSpinner from '../components/ui/CBSpinner';
import CBEmpty from '../components/ui/CBEmpty';
import { useCBToast } from '../components/ui/CBToast';

const ROOM_TYPES = ['General', 'Private', 'ICU', 'Semi-Private', 'Emergency', 'Isolation'];

function RoomForm({ room, departments, onSave, onCancel }) {
  const toast = useCBToast();
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    room_number: '', room_type: 'General', department_id: '',
    daily_charge: '', availability_status: 'Available',
  });

  useEffect(() => {
    if (room) setForm({
      room_number:         room.room_number || '',
      room_type:           room.room_type || 'General',
      department_id:       room.department_id || '',
      daily_charge:        room.daily_charge || '',
      availability_status: room.availability_status || 'Available',
    });
    else setForm({ room_number: '', room_type: 'General', department_id: '', daily_charge: '', availability_status: 'Available' });
  }, [room]);

  function set(k, v) { setForm(f => ({ ...f, [k]: v })); }

  async function submit(e) {
    e.preventDefault();
    if (!form.room_number || !form.room_type) { toast('Room number and type are required', 'warning'); return; }
    setSubmitting(true);
    try {
      if (room) { await roomApi.update(room.room_id, form); toast('Room updated', 'success'); }
      else       { await roomApi.create(form); toast('Room added', 'success'); }
      onSave();
    } catch (err) { toast(err.message, 'error'); }
    finally { setSubmitting(false); }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="cb-label">Room Number <span className="text-error">*</span></label>
          <input className="cb-input font-mono" value={form.room_number} onChange={e => set('room_number', e.target.value)} placeholder="e.g. A-101" />
        </div>
        <div>
          <label className="cb-label">Room Type <span className="text-error">*</span></label>
          <select className="cb-select" value={form.room_type} onChange={e => set('room_type', e.target.value)}>
            {ROOM_TYPES.map(t => <option key={t}>{t}</option>)}
          </select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="cb-label">Department</label>
          <select className="cb-select" value={form.department_id} onChange={e => set('department_id', e.target.value)}>
            <option value="">No specific dept</option>
            {departments.map(d => <option key={d.department_id} value={d.department_id}>{d.department_name}</option>)}
          </select>
        </div>
        <div>
          <label className="cb-label">Daily Charge (₹)</label>
          <input className="cb-input" type="number" min="0" value={form.daily_charge} onChange={e => set('daily_charge', e.target.value)} placeholder="0.00" />
        </div>
      </div>
      <div>
        <label className="cb-label">Status</label>
        <select className="cb-select" value={form.availability_status} onChange={e => set('availability_status', e.target.value)}>
          <option>Available</option>
          <option>Occupied</option>
          <option>Under Maintenance</option>
        </select>
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel} className="cb-btn-secondary">Cancel</button>
        <button type="submit" disabled={submitting} className="cb-btn-primary">
          {submitting && <CBSpinner />}{room ? 'Update Room' : 'Add Room'}
        </button>
      </div>
    </form>
  );
}

export default function Rooms() {
  const toast = useCBToast();
  const [rooms, setRooms] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [activeAdmissions, setActiveAdmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  function refresh() { setRefreshKey(k => k + 1); }
  const [filterStatus, setFilterStatus] = useState('');
  const [filterType, setFilterType] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editRoom, setEditRoom] = useState(null);

  const [transferOpen, setTransferOpen] = useState(false);
  const [transferForm, setTransferForm] = useState({ admission_id: '', new_room_id: '', transfer_date: new Date().toISOString().slice(0, 10), transfer_reason: '' });
  const [transferring, setTransferring] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filterStatus) params.status = filterStatus;
      if (filterType) params.type = filterType;
      const res = await roomApi.getAll({ ...params, limit: 200 });
      setRooms(res.data?.rooms || []);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [filterStatus, filterType]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    departmentApi.getAll().then(r => {
      const list = Array.isArray(r.data) ? r.data : (r.data?.departments || []);
      setDepartments(list);
    }).catch(() => {});
    admissionApi.getAll({ limit: 200, status: 'Active' }).then(r => setActiveAdmissions(r.data?.admissions || [])).catch(() => {});
  }, []);

  async function doTransfer() {
    if (!transferForm.admission_id || !transferForm.new_room_id) { toast('Admission and room are required', 'warning'); return; }
    setTransferring(true);
    try {
      await roomApi.transfer(transferForm);
      toast('Patient transferred', 'success');
      setTransferOpen(false);
      setTransferForm({ admission_id: '', new_room_id: '', transfer_date: new Date().toISOString().slice(0, 10), transfer_reason: '' });
      refresh();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setTransferring(false);
    }
  }

  const totalRooms = rooms.length;
  const availableCount = rooms.filter(r => r.availability_status === 'Available').length;
  const occupiedCount = rooms.filter(r => r.availability_status === 'Occupied').length;
  const availableForTransfer = rooms.filter(r => r.availability_status === 'Available');

  function cardBg(status) {
    if (status === 'Available') return 'bg-soft-mint/30 border-soft-mint';
    if (status === 'Occupied') return 'bg-peach/30 border-peach';
    return 'bg-butter-yellow/30 border-butter-yellow';
  }

  function tset(k, v) { setTransferForm(f => ({ ...f, [k]: v })); }

  return (
    <div className="flex flex-col gap-6">
      <CBHero
        title="Rooms"
        subtitle="Manage room inventory, availability and patient transfers."
        gradient="from-soft-sky/45 via-warm-ivory to-lavender/45"
        icon={
          <div className="w-16 h-16 rounded-2xl bg-soft-sky flex items-center justify-center">
            <span className="material-symbols-outlined text-display-sm text-deep-teal" style={{ fontVariationSettings: "'FILL' 1" }}>bed</span>
          </div>
        }
      >
        <div className="flex gap-2">
          <button onClick={() => setTransferOpen(true)} className="cb-btn-secondary">
            <span className="material-symbols-outlined text-title-md">transfer_within_a_station</span>
            Transfer
          </button>
          <button onClick={() => { setEditRoom(null); setFormOpen(true); }} className="cb-btn-primary">
            <span className="material-symbols-outlined text-title-md">add</span>
            Add Room
          </button>
        </div>
      </CBHero>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <CBStatCard icon="meeting_room" label="Total Rooms" value={totalRooms} bg="bg-soft-sky" iconColor="text-primary" />
        <CBStatCard icon="check_circle" label="Available" value={availableCount} bg="bg-soft-mint" iconColor="text-primary" />
        <CBStatCard icon="personal_injury" label="Occupied" value={occupiedCount} bg="bg-peach" iconColor="text-primary" />
      </div>

      <div className="flex gap-3 flex-wrap">
        <select className="cb-select w-44" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="">All Statuses</option>
          <option>Available</option>
          <option>Occupied</option>
          <option>Under Maintenance</option>
        </select>
        <select className="cb-select w-44" value={filterType} onChange={e => setFilterType(e.target.value)}>
          <option value="">All Types</option>
          {ROOM_TYPES.map(t => <option key={t}>{t}</option>)}
        </select>
      </div>

      {loading ? <CBPageSpinner /> : rooms.length === 0 ? (
        <CBEmpty title="No rooms found" description="Add your first room to get started." />
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {rooms.map(room => (
            <div key={room.room_id} className={`cb-card p-4 border ${cardBg(room.availability_status)} flex flex-col gap-3`}>
              <div className="flex items-center justify-between">
                <span className="font-mono text-mono-lg text-deep-teal font-bold">{room.room_number}</span>
                <CBBadge>{room.availability_status}</CBBadge>
              </div>
              <div>
                <p className="font-label text-label-md text-on-surface-variant">{room.room_type}</p>
                {room.department_name && (
                  <p className="font-body text-body-sm text-muted-grey mt-0.5">{room.department_name}</p>
                )}
              </div>
              <p className="font-headline text-title-sm text-deep-teal tabular-nums">
                {room.daily_charge ? `₹${Number(room.daily_charge).toLocaleString('en-IN')}/day` : '—'}
              </p>
              <button
                onClick={() => { setEditRoom(room); setFormOpen(true); }}
                className="cb-btn-ghost w-full justify-center text-label-sm h-8"
              >
                <span className="material-symbols-outlined text-body-sm">edit</span>
                Edit
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      <CBModal open={formOpen} onClose={() => setFormOpen(false)} title={editRoom ? 'Edit Room' : 'Add Room'} size="md">
        <RoomForm
          room={editRoom}
          departments={departments}
          onSave={() => { setFormOpen(false); refresh(); }}
          onCancel={() => setFormOpen(false)}
        />
      </CBModal>

      {/* Transfer Modal */}
      <CBModal open={transferOpen} onClose={() => setTransferOpen(false)} title="Transfer Patient" size="md">
        <div className="space-y-4">
          <div>
            <label className="cb-label">Active Admission <span className="text-error">*</span></label>
            <select className="cb-select" value={transferForm.admission_id} onChange={e => tset('admission_id', e.target.value)}>
              <option value="">Select admission</option>
              {activeAdmissions.map(a => (
                <option key={a.admission_id} value={a.admission_id}>
                  {a.patient_name} — Room {a.room_number || 'unassigned'}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="cb-label">New Room <span className="text-error">*</span></label>
            <select className="cb-select" value={transferForm.new_room_id} onChange={e => tset('new_room_id', e.target.value)}>
              <option value="">Select available room</option>
              {availableForTransfer.map(r => (
                <option key={r.room_id} value={r.room_id}>
                  {r.room_number} — {r.room_type} (₹{Number(r.daily_charge || 0).toLocaleString('en-IN')}/day)
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="cb-label">Transfer Date</label>
            <input className="cb-input" type="date" value={transferForm.transfer_date} onChange={e => tset('transfer_date', e.target.value)} />
          </div>
          <div>
            <label className="cb-label">Reason</label>
            <textarea className="cb-input resize-none" rows={2} value={transferForm.transfer_reason} onChange={e => tset('transfer_reason', e.target.value)} placeholder="Reason for transfer…" />
          </div>
          <div className="flex justify-end gap-3 pt-1">
            <button onClick={() => setTransferOpen(false)} className="cb-btn-secondary">Cancel</button>
            <button onClick={doTransfer} disabled={transferring} className="cb-btn-primary">
              {transferring && <CBSpinner />} Transfer
            </button>
          </div>
        </div>
      </CBModal>
    </div>
  );
}
