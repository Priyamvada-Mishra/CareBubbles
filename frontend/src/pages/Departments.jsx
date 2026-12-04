import { useEffect, useState, useCallback } from 'react';
import { departmentApi } from '../services/api';
import CBHero from '../components/ui/CBHero';
import CBBadge from '../components/ui/CBBadge';
import CBModal from '../components/ui/CBModal';
import { CBPageSpinner } from '../components/ui/CBSpinner';
import CBEmpty from '../components/ui/CBEmpty';
import CBSpinner from '../components/ui/CBSpinner';
import { useCBToast } from '../components/ui/CBToast';

function DeptForm({ dept, onSave, onCancel }) {
  const toast = useCBToast();
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    department_name: '', location: '', description: '', avg_consultation_fee: '',
  });

  useEffect(() => {
    if (dept) setForm({
      department_name:    dept.department_name || '',
      location:           dept.location || '',
      description:        dept.description || '',
      avg_consultation_fee: dept.avg_consultation_fee || '',
    });
    else setForm({ department_name: '', location: '', description: '', avg_consultation_fee: '' });
  }, [dept]);

  function set(k, v) { setForm(f => ({ ...f, [k]: v })); }

  async function submit(e) {
    e.preventDefault();
    if (!form.department_name) { toast('Department name is required', 'warning'); return; }
    setSubmitting(true);
    try {
      if (dept) {
        await departmentApi.update(dept.department_id, form);
        toast('Department updated', 'success');
      } else {
        await departmentApi.create(form);
        toast('Department created', 'success');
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
      <div>
        <label className="cb-label">Department Name <span className="text-error">*</span></label>
        <input className="cb-input" value={form.department_name} onChange={e => set('department_name', e.target.value)} placeholder="e.g. Cardiology" />
      </div>
      <div>
        <label className="cb-label">Location</label>
        <input className="cb-input" value={form.location} onChange={e => set('location', e.target.value)} placeholder="e.g. Block A, Floor 2" />
      </div>
      <div>
        <label className="cb-label">Avg. Consultation Fee (₹)</label>
        <input className="cb-input" type="number" min="0" value={form.avg_consultation_fee} onChange={e => set('avg_consultation_fee', e.target.value)} placeholder="0.00" />
      </div>
      <div>
        <label className="cb-label">Description</label>
        <textarea className="cb-input resize-none" rows={3} value={form.description} onChange={e => set('description', e.target.value)} placeholder="Brief department overview…" />
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel} className="cb-btn-secondary">Cancel</button>
        <button type="submit" disabled={submitting} className="cb-btn-primary">
          {submitting && <CBSpinner />}
          {dept ? 'Update' : 'Create Department'}
        </button>
      </div>
    </form>
  );
}

export default function Departments() {
  const toast = useCBToast();
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  function refresh() { setRefreshKey(k => k + 1); }

  const [formOpen, setFormOpen] = useState(false);
  const [editDept, setEditDept] = useState(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailDept, setDetailDept] = useState(null);
  const [detailData, setDetailData] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await departmentApi.getAll({ limit: 100, search: search || undefined });
      // departments API returns flat array
      const list = Array.isArray(res.data) ? res.data : (res.data?.departments || []);
      setDepartments(list);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [search, refreshKey]);

  useEffect(() => { load(); }, [load]);

  async function openDetail(dept) {
    setDetailDept(dept);
    setDetailOpen(true);
    setDetailLoading(true);
    try {
      const res = await departmentApi.getById(dept.department_id);
      setDetailData(res.data);
    } catch {
      setDetailData(null);
    } finally {
      setDetailLoading(false);
    }
  }

  function openAdd() { setEditDept(null); setFormOpen(true); }
  function openEdit(e, dept) { e.stopPropagation(); setEditDept(dept); setFormOpen(true); }
  function openDelete(e, dept) { e.stopPropagation(); setDeleteTarget(dept); setDeleteOpen(true); }

  async function confirmDelete() {
    setDeleting(true);
    try {
      await departmentApi.delete(deleteTarget.department_id);
      toast('Department deleted', 'success');
      setDeleteOpen(false);
      refresh();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setDeleting(false);
    }
  }

  const filtered = departments.filter(d =>
    !search || d.department_name.toLowerCase().includes(search.toLowerCase())
  );

  const DEPT_ICONS = ['local_hospital', 'cardiology', 'biotech', 'neurology', 'orthopedics', 'psychology', 'vaccines', 'emergency'];
  const BG_COLORS = [
    'bg-soft-sky/30', 'bg-soft-mint/30', 'bg-lavender/30', 'bg-peach/30',
    'bg-butter-yellow/30', 'bg-powder-pink/30', 'bg-primary-container/30', 'bg-soft-sky/20',
  ];

  return (
    <div className="flex flex-col gap-6">
      <CBHero
        title="Departments"
        subtitle="Hospital departments, locations and consultation fees."
        gradient="from-primary-container/45 via-warm-ivory to-soft-sky/45"
        icon={
          <div className="w-16 h-16 rounded-2xl bg-primary-container flex items-center justify-center">
            <span className="material-symbols-outlined text-display-sm text-deep-teal" style={{ fontVariationSettings: "'FILL' 1" }}>local_hospital</span>
          </div>
        }
      >
        <button onClick={openAdd} className="cb-btn-primary">
          <span className="material-symbols-outlined text-title-md">add</span>
          Add Department
        </button>
      </CBHero>

      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="relative w-full sm:w-72">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-body-md text-muted-grey">search</span>
          <input
            className="cb-input pl-9"
            placeholder="Search departments…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <p className="font-body text-body-sm text-muted-grey">{filtered.length} departments</p>
      </div>

      {loading ? <CBPageSpinner /> : filtered.length === 0 ? (
        <CBEmpty title="No departments found" description="Add your first department to get started." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((dept, i) => (
            <div
              key={dept.department_id}
              onClick={() => openDetail(dept)}
              className={`cb-card p-5 cursor-pointer hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5 ${BG_COLORS[i % BG_COLORS.length]}`}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="w-11 h-11 rounded-xl bg-surface-card flex items-center justify-center">
                  <span className="material-symbols-outlined text-title-md text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>
                    {DEPT_ICONS[i % DEPT_ICONS.length]}
                  </span>
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={e => openEdit(e, dept)}
                    className="cb-btn-ghost p-1.5 h-auto"
                    title="Edit"
                  >
                    <span className="material-symbols-outlined text-body-md">edit</span>
                  </button>
                  <button
                    onClick={e => openDelete(e, dept)}
                    className="cb-btn-danger p-1.5 h-auto"
                    title="Delete"
                  >
                    <span className="material-symbols-outlined text-body-md">delete</span>
                  </button>
                </div>
              </div>

              <h3 className="font-headline text-title-md text-deep-teal mb-1">{dept.department_name}</h3>
              {dept.location && (
                <p className="font-body text-body-sm text-muted-grey flex items-center gap-1 mb-3">
                  <span className="material-symbols-outlined text-body-sm">location_on</span>
                  {dept.location}
                </p>
              )}

              <div className="flex items-center justify-between pt-3 border-t border-outline-variant">
                <div className="text-center">
                  <p className="font-headline text-title-sm text-deep-teal tabular-nums">{dept.doctor_count ?? 0}</p>
                  <p className="font-body text-body-xs text-muted-grey">Doctors</p>
                </div>
                <div className="w-px h-8 bg-outline-variant" />
                <div className="text-center">
                  <p className="font-headline text-title-sm text-deep-teal tabular-nums">
                    {dept.avg_consultation_fee ? `₹${Number(dept.avg_consultation_fee).toLocaleString('en-IN')}` : '—'}
                  </p>
                  <p className="font-body text-body-xs text-muted-grey">Avg Fee</p>
                </div>
                <div className="w-px h-8 bg-outline-variant" />
                <div className="text-right">
                  <span className="font-label text-label-sm text-primary flex items-center gap-0.5">
                    View details
                    <span className="material-symbols-outlined text-body-sm">chevron_right</span>
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Detail Modal */}
      <CBModal open={detailOpen} onClose={() => setDetailOpen(false)} title={detailDept?.department_name || 'Department'} size="lg">
        {detailLoading ? <CBPageSpinner /> : !detailData ? (
          <CBEmpty title="Could not load department details" />
        ) : (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-soft-sky/20 rounded-xl">
                <p className="font-label text-label-sm text-muted-grey uppercase tracking-wide">Location</p>
                <p className="font-body text-body-md text-deep-teal mt-1">{detailData.department?.location || '—'}</p>
              </div>
              <div className="p-4 bg-soft-mint/20 rounded-xl">
                <p className="font-label text-label-sm text-muted-grey uppercase tracking-wide">Avg Consultation Fee</p>
                <p className="font-headline text-title-md text-deep-teal mt-1">
                  {detailData.department?.avg_consultation_fee
                    ? `₹${Number(detailData.department.avg_consultation_fee).toLocaleString('en-IN')}`
                    : '—'}
                </p>
              </div>
            </div>

            <div>
              <p className="font-label text-label-md text-on-surface-variant uppercase tracking-wide mb-3">
                Doctors ({detailData.doctors?.length || 0})
              </p>
              {!detailData.doctors || detailData.doctors.length === 0 ? (
                <CBEmpty title="No doctors in this department" />
              ) : (
                <div className="space-y-1">
                  {detailData.doctors.map(doc => (
                    <div key={doc.doctor_id} className="flex items-center justify-between p-3 rounded-lg hover:bg-surface-low transition-colors border-b border-outline-variant last:border-0">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary-container flex items-center justify-center font-headline text-label-md text-primary">
                          {doc.full_name.split(' ').map(w => w[0]).slice(0, 2).join('')}
                        </div>
                        <div>
                          <p className="font-label text-label-lg text-deep-teal">{doc.full_name}</p>
                          <p className="font-body text-body-sm text-muted-grey">{doc.specialization}</p>
                        </div>
                      </div>
                      <span className="font-body text-body-sm text-muted-grey">{doc.qualification}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </CBModal>

      {/* Add/Edit Modal */}
      <CBModal open={formOpen} onClose={() => setFormOpen(false)} title={editDept ? 'Edit Department' : 'Add Department'} size="md">
        <DeptForm
          dept={editDept}
          onSave={() => { setFormOpen(false); refresh(); }}
          onCancel={() => setFormOpen(false)}
        />
      </CBModal>

      {/* Delete Confirmation */}
      <CBModal open={deleteOpen} onClose={() => setDeleteOpen(false)} title="Delete Department" size="sm">
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-4 bg-error-container/40 rounded-xl">
            <span className="material-symbols-outlined text-title-md text-error">warning</span>
            <p className="font-body text-body-md text-on-surface">
              Delete <strong>{deleteTarget?.department_name}</strong>? This cannot be undone.
            </p>
          </div>
          <div className="flex justify-end gap-3 pt-1">
            <button onClick={() => setDeleteOpen(false)} className="cb-btn-secondary">Cancel</button>
            <button onClick={confirmDelete} disabled={deleting} className="cb-btn-danger">
              {deleting ? 'Deleting…' : 'Delete'}
            </button>
          </div>
        </div>
      </CBModal>
    </div>
  );
}
