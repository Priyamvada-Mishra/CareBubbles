import { useEffect, useState, useCallback } from 'react';
import { medicineApi } from '../services/api';
import CBHero from '../components/ui/CBHero';
import CBBadge from '../components/ui/CBBadge';
import CBModal from '../components/ui/CBModal';
import CBPagination from '../components/ui/CBPagination';
import { CBPageSpinner } from '../components/ui/CBSpinner';
import CBSpinner from '../components/ui/CBSpinner';
import CBEmpty from '../components/ui/CBEmpty';
import { useCBToast } from '../components/ui/CBToast';

const PAGE_SIZE = 12;
const CATEGORIES = ['Tablet', 'Capsule', 'Syrup', 'Injection', 'Topical', 'Inhaler', 'Drops', 'Powder', 'Other'];

const CATEGORY_COLORS = {
  Tablet: 'bg-soft-sky text-on-tertiary-container',
  Capsule: 'bg-lavender text-on-surface',
  Syrup: 'bg-soft-mint text-on-primary-container',
  Injection: 'bg-peach text-on-surface',
  Topical: 'bg-powder-pink text-on-surface',
  Inhaler: 'bg-butter-yellow text-on-warning-container',
  Drops: 'bg-primary-container text-on-primary-container',
  Powder: 'bg-soft-sky text-on-tertiary-container',
  Other: 'bg-primary-container text-on-primary-container',
};

function MedicineForm({ medicine, onSave, onCancel }) {
  const toast = useCBToast();
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    medicine_name: '', manufacturer: '', category: 'Tablet', unit_price: '', description: '',
  });

  useEffect(() => {
    if (medicine) setForm({
      medicine_name: medicine.medicine_name || '',
      manufacturer:  medicine.manufacturer || '',
      category:      medicine.category || 'Tablet',
      unit_price:    medicine.unit_price || '',
      description:   medicine.description || '',
    });
    else setForm({ medicine_name: '', manufacturer: '', category: 'Tablet', unit_price: '', description: '' });
  }, [medicine]);

  function set(k, v) { setForm(f => ({ ...f, [k]: v })); }

  async function submit(e) {
    e.preventDefault();
    if (!form.medicine_name) { toast('Medicine name is required', 'warning'); return; }
    setSubmitting(true);
    try {
      if (medicine) { await medicineApi.update(medicine.medicine_id, form); toast('Medicine updated', 'success'); }
      else          { await medicineApi.create(form); toast('Medicine added', 'success'); }
      onSave();
    } catch (err) { toast(err.message, 'error'); }
    finally { setSubmitting(false); }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="cb-label">Medicine Name <span className="text-error">*</span></label>
        <input className="cb-input" value={form.medicine_name} onChange={e => set('medicine_name', e.target.value)} placeholder="e.g. Paracetamol 500mg" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="cb-label">Manufacturer</label>
          <input className="cb-input" value={form.manufacturer} onChange={e => set('manufacturer', e.target.value)} placeholder="Company name" />
        </div>
        <div>
          <label className="cb-label">Category</label>
          <select className="cb-select" value={form.category} onChange={e => set('category', e.target.value)}>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
      </div>
      <div>
        <label className="cb-label">Unit Price (₹)</label>
        <input className="cb-input" type="number" min="0" step="0.01" value={form.unit_price} onChange={e => set('unit_price', e.target.value)} placeholder="0.00" />
      </div>
      <div>
        <label className="cb-label">Description</label>
        <textarea className="cb-input resize-none" rows={2} value={form.description} onChange={e => set('description', e.target.value)} placeholder="Optional notes…" />
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel} className="cb-btn-secondary">Cancel</button>
        <button type="submit" disabled={submitting} className="cb-btn-primary">
          {submitting && <CBSpinner />}{medicine ? 'Update' : 'Add Medicine'}
        </button>
      </div>
    </form>
  );
}

export default function Medicines() {
  const toast = useCBToast();
  const [medicines, setMedicines] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  function refresh() { setRefreshKey(k => k + 1); }
  const [search, setSearch] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editMed, setEditMed] = useState(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: PAGE_SIZE };
      if (search) params.search = search;
      const res = await medicineApi.getAll(params);
      // API returns flat array for medicines
      const list = Array.isArray(res.data) ? res.data : (res.data?.medicines || []);
      setMedicines(list);
      setTotal(res.data?.total || list.length);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => { load(); }, [load]);

  async function confirmDelete() {
    setDeleting(true);
    try {
      await medicineApi.delete(deleteTarget.medicine_id);
      toast('Medicine removed', 'success');
      setDeleteOpen(false);
      refresh();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <CBHero
        title="Medicines"
        subtitle="Manage the hospital medicine and drug catalogue."
        gradient="from-soft-mint/45 via-warm-ivory to-peach/45"
        icon={
          <div className="w-16 h-16 rounded-2xl bg-soft-mint flex items-center justify-center">
            <span className="material-symbols-outlined text-display-sm text-deep-teal" style={{ fontVariationSettings: "'FILL' 1" }}>medication</span>
          </div>
        }
      >
        <button onClick={() => { setEditMed(null); setFormOpen(true); }} className="cb-btn-primary">
          <span className="material-symbols-outlined text-title-md">add</span>
          Add Medicine
        </button>
      </CBHero>

      <div className="cb-card overflow-hidden">
        <div className="p-4 border-b border-outline-variant">
          <div className="relative max-w-sm">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-body-md text-muted-grey">search</span>
            <input
              className="cb-input pl-9"
              placeholder="Search medicines…"
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
        </div>

        {loading ? <CBPageSpinner /> : medicines.length === 0 ? (
          <CBEmpty title="No medicines found" description="Add medicines to the catalogue." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr>
                  <th className="cb-th">ID</th>
                  <th className="cb-th">Medicine Name</th>
                  <th className="cb-th">Manufacturer</th>
                  <th className="cb-th">Category</th>
                  <th className="cb-th">Unit Price</th>
                  <th className="cb-th text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {medicines.map(med => (
                  <tr key={med.medicine_id} className="cb-tr">
                    <td className="cb-td font-mono text-mono-sm text-muted-grey">M{med.medicine_id}</td>
                    <td className="cb-td">
                      <p className="font-label text-label-lg text-deep-teal">{med.medicine_name}</p>
                      {med.description && (
                        <p className="font-body text-body-sm text-muted-grey truncate max-w-[200px]">{med.description}</p>
                      )}
                    </td>
                    <td className="cb-td font-body text-body-md text-on-surface-variant">{med.manufacturer || '—'}</td>
                    <td className="cb-td">
                      <span className={`cb-badge ${CATEGORY_COLORS[med.category] || 'bg-primary-container text-on-primary-container'}`}>
                        {med.category || '—'}
                      </span>
                    </td>
                    <td className="cb-td font-body text-body-md tabular-nums text-deep-teal">
                      {med.unit_price ? `₹${Number(med.unit_price).toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : '—'}
                    </td>
                    <td className="cb-td text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => { setEditMed(med); setFormOpen(true); }}
                          className="cb-btn-ghost p-1.5 h-auto"
                          title="Edit"
                        >
                          <span className="material-symbols-outlined text-body-md">edit</span>
                        </button>
                        <button
                          onClick={() => { setDeleteTarget(med); setDeleteOpen(true); }}
                          className="cb-btn-danger p-1.5 h-auto"
                          title="Delete"
                        >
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

      <CBModal open={formOpen} onClose={() => setFormOpen(false)} title={editMed ? 'Edit Medicine' : 'Add Medicine'} size="md">
        <MedicineForm
          medicine={editMed}
          onSave={() => { setFormOpen(false); refresh(); }}
          onCancel={() => setFormOpen(false)}
        />
      </CBModal>

      <CBModal open={deleteOpen} onClose={() => setDeleteOpen(false)} title="Remove Medicine" size="sm">
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-4 bg-error-container/40 rounded-xl">
            <span className="material-symbols-outlined text-title-md text-error">warning</span>
            <p className="font-body text-body-md text-on-surface">
              Remove <strong>{deleteTarget?.medicine_name}</strong>? This cannot be undone.
            </p>
          </div>
          <div className="flex justify-end gap-3">
            <button onClick={() => setDeleteOpen(false)} className="cb-btn-secondary">Cancel</button>
            <button onClick={confirmDelete} disabled={deleting} className="cb-btn-danger">
              {deleting ? 'Removing…' : 'Remove'}
            </button>
          </div>
        </div>
      </CBModal>
    </div>
  );
}
