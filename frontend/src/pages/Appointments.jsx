import { useEffect, useState, useCallback } from 'react';
import { appointmentApi, departmentApi } from '../services/api';
import CBHero from '../components/ui/CBHero';
import CBStatCard from '../components/ui/CBStatCard';
import CBBadge from '../components/ui/CBBadge';
import CBModal from '../components/ui/CBModal';
import CBPagination from '../components/ui/CBPagination';
import { CBPageSpinner } from '../components/ui/CBSpinner';
import CBEmpty from '../components/ui/CBEmpty';
import { useCBToast } from '../components/ui/CBToast';
import AppointmentForm from '../components/forms/AppointmentForm';

const PAGE_SIZE = 10;
const STATUSES = ['Scheduled', 'Completed', 'Cancelled', 'No-Show'];

export default function Appointments() {
  const toast = useCBToast();
  const [appointments, setAppointments] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  function refresh() { setRefreshKey(k => k + 1); }
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editAppt, setEditAppt] = useState(null);
  const [statusTarget, setStatusTarget] = useState(null);
  const [statusValue, setStatusValue] = useState('');
  const [statusUpdating, setStatusUpdating] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: PAGE_SIZE };
      if (search) params.search = search;
      if (statusFilter) params.status = statusFilter;
      if (deptFilter) params.department_id = deptFilter;
      if (dateFilter) params.date = dateFilter;
      const res = await appointmentApi.getAll(params);
      setAppointments(res.data?.appointments || []);
      setTotal(res.data?.total || 0);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter, deptFilter, dateFilter]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    departmentApi.getAll()
      .then(r => {
        const list = Array.isArray(r.data) ? r.data : (r.data?.departments || []);
        setDepartments(list);
      })
      .catch(() => {});
  }, []);

  async function quickStatus(appt, newStatus) {
    try {
      await appointmentApi.updateStatus(appt.appointment_id, newStatus);
      toast(`Marked as ${newStatus}`, 'success');
      refresh();
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  function openEdit(appt) { setEditAppt(appt); setFormOpen(true); }

  const today = new Date().toISOString().slice(0, 10);
  const todayCount = appointments.filter(a => a.appointment_date?.slice(0, 10) === today).length;
  const scheduledCount = appointments.filter(a => a.appointment_status === 'Scheduled').length;
  const completedCount = appointments.filter(a => a.appointment_status === 'Completed').length;
  const cancelledCount = appointments.filter(a => a.appointment_status === 'Cancelled').length;

  return (
    <div className="flex flex-col gap-6">
      <CBHero
        title="Appointments"
        subtitle="Schedule, track and manage patient appointments."
        gradient="from-butter-yellow/45 via-warm-ivory to-soft-mint/45"
        icon={
          <div className="w-16 h-16 rounded-2xl bg-butter-yellow flex items-center justify-center">
            <span className="material-symbols-outlined text-display-sm text-deep-teal" style={{ fontVariationSettings: "'FILL' 1" }}>calendar_month</span>
          </div>
        }
      >
        <button onClick={() => { setEditAppt(null); setFormOpen(true); }} className="cb-btn-primary">
          <span className="material-symbols-outlined text-title-md">add</span>
          Schedule Appointment
        </button>
      </CBHero>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
        <CBStatCard icon="event_note" label="Total" value={total} bg="bg-primary-container" iconColor="text-primary" />
        <CBStatCard icon="today" label="Today" value={todayCount} bg="bg-soft-sky" iconColor="text-primary" />
        <CBStatCard icon="schedule" label="Scheduled" value={scheduledCount} bg="bg-butter-yellow" iconColor="text-primary" />
        <CBStatCard icon="check_circle" label="Completed" value={completedCount} bg="bg-soft-mint" iconColor="text-primary" />
        <CBStatCard icon="cancel" label="Cancelled" value={cancelledCount} bg="bg-error-container" iconColor="text-error" />
      </div>

      <div className="cb-card overflow-hidden">
        <div className="p-4 border-b border-outline-variant flex flex-col sm:flex-row gap-3 flex-wrap">
          <div className="relative flex-1 min-w-48">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-body-md text-muted-grey">search</span>
            <input
              className="cb-input pl-9"
              placeholder="Search patient or doctor…"
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
          <select className="cb-select sm:w-44" value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}>
            <option value="">All Statuses</option>
            {STATUSES.map(s => <option key={s}>{s}</option>)}
          </select>
          <select className="cb-select sm:w-44" value={deptFilter} onChange={e => { setDeptFilter(e.target.value); setPage(1); }}>
            <option value="">All Departments</option>
            {departments.map(d => <option key={d.department_id} value={d.department_id}>{d.department_name}</option>)}
          </select>
          <input
            className="cb-input sm:w-44"
            type="date"
            value={dateFilter}
            onChange={e => { setDateFilter(e.target.value); setPage(1); }}
          />
        </div>

        {loading ? <CBPageSpinner /> : appointments.length === 0 ? (
          <CBEmpty title="No appointments found" description="Adjust filters or schedule a new appointment." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr>
                  <th className="cb-th">Patient</th>
                  <th className="cb-th">Doctor</th>
                  <th className="cb-th">Department</th>
                  <th className="cb-th">Date &amp; Time</th>
                  <th className="cb-th">Type</th>
                  <th className="cb-th">Status</th>
                  <th className="cb-th">Fee</th>
                  <th className="cb-th text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map(appt => (
                  <tr key={appt.appointment_id} className="cb-tr">
                    <td className="cb-td">
                      <div>
                        <p className="font-label text-label-lg text-deep-teal">{appt.patient_name}</p>
                        <p className="font-mono text-mono-sm text-muted-grey">P{appt.patient_id}</p>
                      </div>
                    </td>
                    <td className="cb-td font-body text-body-md text-on-surface-variant">{appt.doctor_name}</td>
                    <td className="cb-td font-body text-body-sm text-muted-grey">{appt.department_name}</td>
                    <td className="cb-td">
                      <p className="font-body text-body-md text-deep-teal">{appt.appointment_date?.slice(0, 10)}</p>
                      <p className="font-body text-body-sm text-muted-grey">{appt.appointment_time?.slice(0, 5)}</p>
                    </td>
                    <td className="cb-td font-body text-body-sm text-on-surface-variant">{appt.consultation_type || '—'}</td>
                    <td className="cb-td"><CBBadge>{appt.appointment_status}</CBBadge></td>
                    <td className="cb-td font-body text-body-md tabular-nums text-deep-teal">
                      {appt.consultation_fee ? `₹${Number(appt.consultation_fee).toLocaleString('en-IN')}` : '—'}
                    </td>
                    <td className="cb-td text-right">
                      <div className="flex items-center justify-end gap-1">
                        {appt.appointment_status === 'Scheduled' && (
                          <>
                            <button
                              onClick={() => quickStatus(appt, 'Completed')}
                              className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-soft-mint text-on-primary-container hover:opacity-80 transition-opacity"
                              title="Mark Completed"
                            >
                              <span className="material-symbols-outlined text-body-sm" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                            </button>
                            <button
                              onClick={() => quickStatus(appt, 'No-Show')}
                              className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-butter-yellow text-on-warning-container hover:opacity-80 transition-opacity"
                              title="Mark No-Show"
                            >
                              <span className="material-symbols-outlined text-body-sm" style={{ fontVariationSettings: "'FILL' 1" }}>schedule</span>
                            </button>
                            <button
                              onClick={() => quickStatus(appt, 'Cancelled')}
                              className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-error-container text-on-error-container hover:opacity-80 transition-opacity"
                              title="Cancel"
                            >
                              <span className="material-symbols-outlined text-body-sm" style={{ fontVariationSettings: "'FILL' 1" }}>cancel</span>
                            </button>
                          </>
                        )}
                        <button onClick={() => openEdit(appt)} className="cb-btn-ghost p-1.5 h-auto" title="Edit">
                          <span className="material-symbols-outlined text-body-md">edit</span>
                        </button>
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

      <CBModal open={formOpen} onClose={() => setFormOpen(false)} title={editAppt ? 'Edit Appointment' : 'Schedule Appointment'} size="lg">
        <AppointmentForm
          appointment={editAppt}
          onSave={() => { setFormOpen(false); refresh(); }}
          onCancel={() => setFormOpen(false)}
        />
      </CBModal>
    </div>
  );
}
