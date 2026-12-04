import { useEffect, useState, useCallback } from 'react';
import { prescriptionApi, patientApi, doctorApi, medicineApi } from '../services/api';
import CBHero from '../components/ui/CBHero';
import CBModal from '../components/ui/CBModal';
import CBPagination from '../components/ui/CBPagination';
import { CBPageSpinner } from '../components/ui/CBSpinner';
import CBSpinner from '../components/ui/CBSpinner';
import CBEmpty from '../components/ui/CBEmpty';
import { useCBToast } from '../components/ui/CBToast';

const PAGE_SIZE = 10;

function PrescriptionForm({ patients, doctors, medicines, onSave, onCancel }) {
  const toast = useCBToast();
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    patient_id: '', doctor_id: '', prescription_date: new Date().toISOString().slice(0, 10), notes: '',
  });
  const [items, setItems] = useState([
    { medicine_id: '', dosage: '', frequency: '', duration: '' },
  ]);

  function setF(k, v) { setForm(f => ({ ...f, [k]: v })); }
  function setItem(i, k, v) {
    setItems(arr => arr.map((it, idx) => idx === i ? { ...it, [k]: v } : it));
  }
  function addItem() { setItems(arr => [...arr, { medicine_id: '', dosage: '', frequency: '', duration: '' }]); }
  function removeItem(i) { setItems(arr => arr.filter((_, idx) => idx !== i)); }

  async function submit(e) {
    e.preventDefault();
    if (!form.patient_id || !form.doctor_id) { toast('Patient and doctor are required', 'warning'); return; }
    const validItems = items.filter(it => it.medicine_id);
    if (validItems.length === 0) { toast('Add at least one medicine', 'warning'); return; }
    setSubmitting(true);
    try {
      await prescriptionApi.create({ ...form, items: validItems });
      toast('Prescription created', 'success');
      onSave();
    } catch (err) { toast(err.message, 'error'); }
    finally { setSubmitting(false); }
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="cb-label">Patient <span className="text-error">*</span></label>
          <select className="cb-select" value={form.patient_id} onChange={e => setF('patient_id', e.target.value)}>
            <option value="">Select patient</option>
            {patients.map(p => <option key={p.patient_id} value={p.patient_id}>{p.first_name} {p.last_name}</option>)}
          </select>
        </div>
        <div>
          <label className="cb-label">Doctor <span className="text-error">*</span></label>
          <select className="cb-select" value={form.doctor_id} onChange={e => setF('doctor_id', e.target.value)}>
            <option value="">Select doctor</option>
            {doctors.map(d => <option key={d.doctor_id} value={d.doctor_id}>{d.full_name}</option>)}
          </select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="cb-label">Date</label>
          <input className="cb-input" type="date" value={form.prescription_date} onChange={e => setF('prescription_date', e.target.value)} />
        </div>
        <div>
          <label className="cb-label">Notes</label>
          <input className="cb-input" value={form.notes} onChange={e => setF('notes', e.target.value)} placeholder="Optional notes…" />
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-3">
          <label className="cb-label mb-0">Medicines</label>
          <button type="button" onClick={addItem} className="cb-btn-ghost p-1.5 h-auto text-label-sm gap-1">
            <span className="material-symbols-outlined text-body-md">add</span> Add Row
          </button>
        </div>
        <div className="space-y-2">
          {items.map((item, i) => (
            <div key={i} className="grid grid-cols-12 gap-2 items-start p-3 bg-surface-low rounded-lg">
              <div className="col-span-4">
                <label className="cb-label text-label-xs">Medicine</label>
                <select className="cb-select text-body-sm" value={item.medicine_id} onChange={e => setItem(i, 'medicine_id', e.target.value)}>
                  <option value="">Select</option>
                  {medicines.map(m => <option key={m.medicine_id} value={m.medicine_id}>{m.medicine_name}</option>)}
                </select>
              </div>
              <div className="col-span-2">
                <label className="cb-label text-label-xs">Dosage</label>
                <input className="cb-input text-body-sm" value={item.dosage} onChange={e => setItem(i, 'dosage', e.target.value)} placeholder="e.g. 500mg" />
              </div>
              <div className="col-span-3">
                <label className="cb-label text-label-xs">Frequency</label>
                <input className="cb-input text-body-sm" value={item.frequency} onChange={e => setItem(i, 'frequency', e.target.value)} placeholder="e.g. TDS" />
              </div>
              <div className="col-span-2">
                <label className="cb-label text-label-xs">Duration</label>
                <input className="cb-input text-body-sm" value={item.duration} onChange={e => setItem(i, 'duration', e.target.value)} placeholder="7 days" />
              </div>
              <div className="col-span-1 flex items-end pb-0.5">
                <button type="button" onClick={() => removeItem(i)} className="cb-btn-danger p-1.5 h-auto mt-5" title="Remove">
                  <span className="material-symbols-outlined text-body-sm">close</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel} className="cb-btn-secondary">Cancel</button>
        <button type="submit" disabled={submitting} className="cb-btn-primary">
          {submitting && <CBSpinner />} Create Prescription
        </button>
      </div>
    </form>
  );
}

function PrescriptionDetail({ rx }) {
  if (!rx) return <CBPageSpinner />;
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3">
        {[
          { label: 'Patient', value: rx.patient_name },
          { label: 'Doctor', value: rx.doctor_name },
          { label: 'Date', value: rx.prescription_date?.slice(0, 10) },
          { label: 'Notes', value: rx.notes || '—' },
        ].map(item => (
          <div key={item.label} className="p-3 bg-surface-low rounded-lg">
            <p className="font-label text-label-sm text-muted-grey uppercase tracking-wide">{item.label}</p>
            <p className="mt-1 font-body text-body-md text-deep-teal">{item.value}</p>
          </div>
        ))}
      </div>
      <div>
        <p className="font-label text-label-md text-on-surface-variant uppercase tracking-wide mb-3">
          Prescribed Medicines ({rx.items?.length || 0})
        </p>
        {!rx.items || rx.items.length === 0 ? (
          <CBEmpty title="No medicines in this prescription" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr>
                  <th className="cb-th">Medicine</th>
                  <th className="cb-th">Dosage</th>
                  <th className="cb-th">Frequency</th>
                  <th className="cb-th">Duration</th>
                </tr>
              </thead>
              <tbody>
                {rx.items.map((it, i) => (
                  <tr key={i} className="cb-tr">
                    <td className="cb-td font-label text-label-lg text-deep-teal">{it.medicine_name}</td>
                    <td className="cb-td font-body text-body-md text-on-surface-variant">{it.dosage || '—'}</td>
                    <td className="cb-td font-body text-body-md text-on-surface-variant">{it.frequency || '—'}</td>
                    <td className="cb-td font-body text-body-md text-on-surface-variant">{it.duration || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default function Prescriptions() {
  const toast = useCBToast();
  const [prescriptions, setPrescriptions] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  function refresh() { setRefreshKey(k => k + 1); }

  const [formOpen, setFormOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailRx, setDetailRx] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await prescriptionApi.getAll({ page, limit: PAGE_SIZE });
      setPrescriptions(res.data?.prescriptions || []);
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
      doctorApi.getAll({ limit: 200 }),
      medicineApi.getAll({ limit: 200 }),
    ]).then(([p, d, m]) => {
      setPatients(p.data?.patients || []);
      setDoctors(d.data?.doctors || []);
      // medicines API returns flat array
      setMedicines(Array.isArray(m.data) ? m.data : (m.data?.medicines || []));
    }).catch(() => {});
  }, []);

  async function openDetail(rx) {
    setDetailRx(null);
    setDetailOpen(true);
    setDetailLoading(true);
    try {
      const res = await prescriptionApi.getById(rx.prescription_id);
      setDetailRx(res.data?.prescription || rx);
    } catch {
      setDetailRx(rx);
    } finally {
      setDetailLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <CBHero
        title="Prescriptions"
        subtitle="Create and manage patient prescriptions and medicine orders."
        gradient="from-powder-pink/45 via-warm-ivory to-soft-mint/45"
        icon={
          <div className="w-16 h-16 rounded-2xl bg-powder-pink flex items-center justify-center">
            <span className="material-symbols-outlined text-display-sm text-deep-teal" style={{ fontVariationSettings: "'FILL' 1" }}>prescription</span>
          </div>
        }
      >
        <button onClick={() => setFormOpen(true)} className="cb-btn-primary">
          <span className="material-symbols-outlined text-title-md">add</span>
          New Prescription
        </button>
      </CBHero>

      <div className="cb-card overflow-hidden">
        <div className="px-5 py-4 border-b border-outline-variant">
          <h3 className="font-headline text-title-md text-deep-teal">All Prescriptions</h3>
        </div>

        {loading ? <CBPageSpinner /> : prescriptions.length === 0 ? (
          <CBEmpty title="No prescriptions yet" description="Create the first prescription to get started." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr>
                  <th className="cb-th">ID</th>
                  <th className="cb-th">Patient</th>
                  <th className="cb-th">Doctor</th>
                  <th className="cb-th">Date</th>
                  <th className="cb-th">Medicines</th>
                  <th className="cb-th text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {prescriptions.map(rx => (
                  <tr key={rx.prescription_id} className="cb-tr">
                    <td className="cb-td font-mono text-mono-sm text-muted-grey">Rx{rx.prescription_id}</td>
                    <td className="cb-td">
                      <p className="font-label text-label-lg text-deep-teal">{rx.patient_name}</p>
                      <p className="font-mono text-mono-sm text-muted-grey">P{rx.patient_id}</p>
                    </td>
                    <td className="cb-td font-body text-body-md text-on-surface-variant">{rx.doctor_name}</td>
                    <td className="cb-td font-body text-body-md text-on-surface-variant">{rx.prescription_date?.slice(0, 10)}</td>
                    <td className="cb-td">
                      <span className="cb-badge bg-primary-container text-on-primary-container">
                        {rx.medicine_count ?? rx.items?.length ?? 0} medicines
                      </span>
                    </td>
                    <td className="cb-td text-right">
                      <button
                        onClick={() => openDetail(rx)}
                        className="cb-btn-ghost p-1.5 h-auto"
                        title="View Detail"
                      >
                        <span className="material-symbols-outlined text-body-md">visibility</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <CBPagination page={page} total={total} limit={PAGE_SIZE} onPageChange={setPage} />
      </div>

      <CBModal open={formOpen} onClose={() => setFormOpen(false)} title="New Prescription" size="xl">
        <PrescriptionForm
          patients={patients}
          doctors={doctors}
          medicines={medicines}
          onSave={() => { setFormOpen(false); refresh(); }}
          onCancel={() => setFormOpen(false)}
        />
      </CBModal>

      <CBModal open={detailOpen} onClose={() => setDetailOpen(false)} title="Prescription Detail" size="lg">
        {detailLoading ? <CBPageSpinner /> : <PrescriptionDetail rx={detailRx} />}
      </CBModal>
    </div>
  );
}
