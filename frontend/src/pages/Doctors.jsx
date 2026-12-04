import { useEffect, useState, useCallback } from 'react';
import { doctorApi, departmentApi, authApi } from '../services/api';
import CBHero from '../components/ui/CBHero';
import CBStatCard from '../components/ui/CBStatCard';
import CBBadge from '../components/ui/CBBadge';
import CBModal from '../components/ui/CBModal';
import CBPagination from '../components/ui/CBPagination';
import { CBPageSpinner } from '../components/ui/CBSpinner';
import CBEmpty from '../components/ui/CBEmpty';
import { useCBToast } from '../components/ui/CBToast';
import DoctorForm from '../components/forms/DoctorForm';

function CBDoctorProfile({ doctorId }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  function refresh() { setRefreshKey(k => k + 1); }

  useEffect(() => {
    doctorApi.getById(doctorId)
      .then(r => setData(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [doctorId]);

  if (loading) return <CBPageSpinner />;
  if (!data) return <p className="font-body text-body-md text-muted-grey text-center py-8">Could not load profile.</p>;

  const { doctor, appointments } = data;
  const initials = doctor.full_name.split(' ').map(w => w[0]).slice(0, 2).join('');

  return (
    <div className="space-y-5">
      <div className="flex gap-4 items-start p-4 bg-soft-mint/20 rounded-xl border border-outline-variant">
        <div className="w-14 h-14 rounded-2xl bg-primary-container flex items-center justify-center font-headline text-title-md text-primary shrink-0">
          {initials}
        </div>
        <div className="min-w-0">
          <h3 className="font-headline text-title-md text-deep-teal">{doctor.full_name}</h3>
          <p className="font-body text-body-md text-on-surface-variant">{doctor.specialization} · {doctor.department_name}</p>
          <p className="font-body text-body-sm text-muted-grey mt-0.5">{doctor.qualification}</p>
          <div className="flex flex-wrap gap-4 mt-2">
            {doctor.email && (
              <span className="flex items-center gap-1 font-body text-body-sm text-muted-grey">
                <span className="material-symbols-outlined text-body-md">mail</span>{doctor.email}
              </span>
            )}
            {doctor.phone_number && (
              <span className="flex items-center gap-1 font-body text-body-sm text-muted-grey">
                <span className="material-symbols-outlined text-body-md">phone</span>{doctor.phone_number}
              </span>
            )}
            {doctor.joining_date && (
              <span className="flex items-center gap-1 font-body text-body-sm text-muted-grey">
                <span className="material-symbols-outlined text-body-md">calendar_month</span>Since {doctor.joining_date?.slice(0, 10)}
              </span>
            )}
          </div>
        </div>
      </div>

      <div>
        <p className="font-label text-label-md text-on-surface-variant uppercase tracking-wide mb-3">Recent Appointments</p>
        {!appointments || appointments.length === 0 ? (
          <CBEmpty title="No appointments yet" description="This doctor has no appointment history." />
        ) : (
          <div className="space-y-1">
            {appointments.slice(0, 10).map(a => (
              <div key={a.appointment_id}
                className="flex items-center justify-between py-2.5 px-3 rounded-lg hover:bg-surface-low transition-colors border-b border-outline-variant last:border-0">
                <div>
                  <p className="font-label text-label-lg text-deep-teal">{a.patient_name}</p>
                  <p className="font-body text-body-sm text-muted-grey">{a.appointment_date?.slice(0, 10)} · {a.appointment_time?.slice(0, 5)}</p>
                </div>
                <CBBadge>{a.appointment_status}</CBBadge>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const PAGE_SIZE = 10;

export default function Doctors() {
  const toast = useCBToast();
  const [doctors, setDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  function refresh() { setRefreshKey(k => k + 1); }
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editDoctor, setEditDoctor] = useState(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [profileId, setProfileId] = useState(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Doctor account creation (Phase 9)
  const [accountOpen, setAccountOpen] = useState(false);
  const [accountTarget, setAccountTarget] = useState(null);
  const [accountForm, setAccountForm] = useState({ email: '', password: '' });
  const [accountBusy, setAccountBusy] = useState(false);
  const [createdCreds, setCreatedCreds] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: PAGE_SIZE };
      if (search) params.search = search;
      if (deptFilter) params.department_id = deptFilter;
      const res = await doctorApi.getAll(params);
      setDoctors(res.data?.doctors || []);
      setTotal(res.data?.total || 0);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [page, search, deptFilter]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    departmentApi.getAll()
      .then(r => {
        // departments API returns flat array
        const list = Array.isArray(r.data) ? r.data : (r.data?.departments || []);
        setDepartments(list);
      })
      .catch(() => {});
  }, []);

  function openAdd() { setEditDoctor(null); setFormOpen(true); }
  function openEdit(doc) { setEditDoctor(doc); setFormOpen(true); }
  function openProfile(id) { setProfileId(id); setProfileOpen(true); }
  function openDelete(doc) { setDeleteTarget(doc); setDeleteOpen(true); }

  // ── Doctor account creation ──
  function genPassword() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789@#$';
    let pwd = '';
    const rand = new Uint32Array(12);
    crypto.getRandomValues(rand);
    for (let i = 0; i < 12; i++) pwd += chars[rand[i] % chars.length];
    return pwd;
  }

  function openAccount(doc) {
    setAccountTarget(doc);
    setAccountForm({ email: doc.email || '', password: genPassword() });
    setCreatedCreds(null);
    setAccountOpen(true);
  }

  async function submitAccount(e) {
    e.preventDefault();
    if (!accountForm.email || !accountForm.password) { toast('Email and password are required', 'warning'); return; }
    setAccountBusy(true);
    try {
      await authApi.createDoctorAccount({
        doctor_id: accountTarget.doctor_id,
        email: accountForm.email,
        password: accountForm.password,
        full_name: accountTarget.full_name,
      });
      setCreatedCreds({ email: accountForm.email, password: accountForm.password });
      toast('Doctor account created', 'success');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setAccountBusy(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await doctorApi.delete(deleteTarget.doctor_id);
      toast('Doctor removed', 'success');
      setDeleteOpen(false);
      setDeleteTarget(null);
      refresh();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setDeleting(false);
    }
  }

  const stats = {
    total: total,
    available: doctors.filter(d => d.status === 'Available').length,
    inConsultation: doctors.filter(d => d.status === 'In Consultation').length,
    onLeave: doctors.filter(d => d.status === 'On Leave').length,
  };

  return (
    <div className="flex flex-col gap-6">
      <CBHero
        title="Doctors"
        subtitle="Manage medical staff, specializations and profiles."
        gradient="from-soft-sky/45 via-warm-ivory to-soft-mint/45"
        icon={
          <div className="w-16 h-16 rounded-2xl bg-soft-sky flex items-center justify-center">
            <span className="material-symbols-outlined text-display-sm text-deep-teal" style={{ fontVariationSettings: "'FILL' 1" }}>stethoscope</span>
          </div>
        }
      >
        <button onClick={openAdd} className="cb-btn-primary">
          <span className="material-symbols-outlined text-title-md">person_add</span>
          Add Doctor
        </button>
      </CBHero>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <CBStatCard icon="groups" label="Total Doctors" value={total} bg="bg-soft-sky" iconColor="text-primary" />
        <CBStatCard icon="check_circle" label="Available" value={stats.available} bg="bg-soft-mint" iconColor="text-primary" />
        <CBStatCard icon="medical_services" label="In Consultation" value={stats.inConsultation} bg="bg-butter-yellow" iconColor="text-primary" />
        <CBStatCard icon="event_busy" label="On Leave" value={stats.onLeave} bg="bg-peach" iconColor="text-primary" />
      </div>

      <div className="cb-card overflow-hidden">
        <div className="p-4 border-b border-outline-variant flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-body-md text-muted-grey">search</span>
            <input
              className="cb-input pl-9"
              placeholder="Search by name, specialization…"
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
          <select
            className="cb-select sm:w-56"
            value={deptFilter}
            onChange={e => { setDeptFilter(e.target.value); setPage(1); }}
          >
            <option value="">All Departments</option>
            {departments.map(d => (
              <option key={d.department_id} value={d.department_id}>{d.department_name}</option>
            ))}
          </select>
        </div>

        {loading ? <CBPageSpinner /> : doctors.length === 0 ? (
          <CBEmpty title="No doctors found" description="Try adjusting your search or department filter." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr>
                  <th className="cb-th">ID</th>
                  <th className="cb-th">Name</th>
                  <th className="cb-th">Department</th>
                  <th className="cb-th">Specialization</th>
                  <th className="cb-th">Qualification</th>
                  <th className="cb-th">Contact</th>
                  <th className="cb-th text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {doctors.map(doc => (
                  <tr key={doc.doctor_id} className="cb-tr">
                    <td className="cb-td font-mono text-mono-sm text-muted-grey">D{doc.doctor_id}</td>
                    <td className="cb-td">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-primary-container flex items-center justify-center font-headline text-label-md text-primary shrink-0">
                          {doc.full_name.split(' ').map(w => w[0]).slice(0, 2).join('')}
                        </div>
                        <span className="font-label text-label-lg text-deep-teal">{doc.full_name}</span>
                      </div>
                    </td>
                    <td className="cb-td font-body text-body-md text-on-surface-variant">{doc.department_name}</td>
                    <td className="cb-td font-body text-body-md text-on-surface-variant">{doc.specialization || '—'}</td>
                    <td className="cb-td font-body text-body-md text-on-surface-variant">{doc.qualification || '—'}</td>
                    <td className="cb-td">
                      <div className="flex flex-col gap-0.5">
                        {doc.phone_number && <span className="font-body text-body-sm text-muted-grey">{doc.phone_number}</span>}
                        {doc.email && <span className="font-body text-body-sm text-muted-grey truncate max-w-[160px]">{doc.email}</span>}
                      </div>
                    </td>
                    <td className="cb-td text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => openProfile(doc.doctor_id)}
                          className="cb-btn-ghost p-1.5 h-auto" title="View Profile">
                          <span className="material-symbols-outlined text-body-md">person</span>
                        </button>
                        <button onClick={() => openEdit(doc)}
                          className="cb-btn-ghost p-1.5 h-auto" title="Edit">
                          <span className="material-symbols-outlined text-body-md">edit</span>
                        </button>
                        <button onClick={() => openAccount(doc)}
                          className="cb-btn-ghost p-1.5 h-auto text-primary hover:bg-primary-container" title="Create Login Account">
                          <span className="material-symbols-outlined text-body-md">key</span>
                        </button>
                        <button onClick={() => openDelete(doc)}
                          className="cb-btn-danger p-1.5 h-auto" title="Delete">
                          <span className="material-symbols-outlined text-body-md">delete</span>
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

      {/* Add/Edit Form Modal */}
      <CBModal open={formOpen} onClose={() => setFormOpen(false)} title={editDoctor ? 'Edit Doctor' : 'Add Doctor'} size="lg">
        <DoctorForm
          doctor={editDoctor}
          departments={departments}
          onSave={() => { setFormOpen(false); refresh(); }}
          onCancel={() => setFormOpen(false)}
        />
      </CBModal>

      {/* Doctor Profile Modal */}
      <CBModal open={profileOpen} onClose={() => setProfileOpen(false)} title="Doctor Profile" size="lg">
        {profileId && <CBDoctorProfile doctorId={profileId} />}
      </CBModal>

      {/* Delete Confirmation Modal */}
      <CBModal open={deleteOpen} onClose={() => setDeleteOpen(false)} title="Remove Doctor" size="sm">
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-4 bg-error-container/40 rounded-xl">
            <span className="material-symbols-outlined text-title-md text-error">warning</span>
            <p className="font-body text-body-md text-on-surface">
              Remove <strong>{deleteTarget?.full_name}</strong>? This cannot be undone.
            </p>
          </div>
          <div className="flex justify-end gap-3 pt-1">
            <button onClick={() => setDeleteOpen(false)} className="cb-btn-secondary">Cancel</button>
            <button onClick={confirmDelete} disabled={deleting} className="cb-btn-danger">
              {deleting ? 'Removing…' : 'Remove Doctor'}
            </button>
          </div>
        </div>
      </CBModal>

      {/* Create Doctor Account Modal (Phase 9) */}
      <CBModal open={accountOpen} onClose={() => { setAccountOpen(false); setCreatedCreds(null); }} title="Create Doctor Login Account" size="sm">
        {createdCreds ? (
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-4 bg-soft-mint rounded-xl border border-outline-variant">
              <span className="material-symbols-outlined text-primary text-title-md" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
              <p className="font-label text-label-lg text-on-primary-container">Account created successfully!</p>
            </div>
            <div className="p-4 bg-butter-yellow/50 rounded-xl border border-outline-variant space-y-3">
              <p className="font-label text-label-md text-on-warning-container">🔐 Provide these credentials to the doctor securely. This window is the only time the password is shown.</p>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-md text-on-surface-variant">Email</span>
                  <span className="font-mono text-mono-md text-deep-teal">{createdCreds.email}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-md text-on-surface-variant">Password</span>
                  <span className="font-mono text-mono-md text-deep-teal">{createdCreds.password}</span>
                </div>
              </div>
            </div>
            <button onClick={() => { setAccountOpen(false); setCreatedCreds(null); }} className="cb-btn-primary w-full justify-center">Done</button>
          </div>
        ) : (
          <form onSubmit={submitAccount} className="space-y-4">
            <div className="p-3 bg-soft-sky/40 rounded-xl border border-outline-variant font-body text-body-sm text-on-tertiary-container">
              Creating login account for <strong>{accountTarget?.full_name}</strong>
            </div>
            <div>
              <label className="cb-label">Email <span className="text-error">*</span></label>
              <input className="cb-input" type="email" value={accountForm.email}
                onChange={e => setAccountForm(f => ({ ...f, email: e.target.value }))} placeholder="doctor@hospital.com" />
            </div>
            <div>
              <label className="cb-label">Temporary Password <span className="text-error">*</span></label>
              <div className="flex gap-2">
                <input className="cb-input font-mono" type="text" value={accountForm.password}
                  onChange={e => setAccountForm(f => ({ ...f, password: e.target.value }))} />
                <button type="button" onClick={() => setAccountForm(f => ({ ...f, password: genPassword() }))}
                  className="cb-btn-secondary shrink-0 px-3" title="Regenerate">
                  <span className="material-symbols-outlined text-title-md">refresh</span>
                </button>
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setAccountOpen(false)} className="cb-btn-secondary">Cancel</button>
              <button type="submit" disabled={accountBusy} className="cb-btn-primary">
                {accountBusy ? 'Creating…' : <><span className="material-symbols-outlined text-title-md">key</span> Create Account</>}
              </button>
            </div>
          </form>
        )}
      </CBModal>
    </div>
  );
}
