import { useEffect, useState, useCallback } from 'react';
import { paymentApi, patientApi } from '../services/api';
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
const PAYMENT_STATUSES = ['Paid', 'Pending', 'Failed', 'Refunded'];
const PAYMENT_MODES = ['Cash', 'Card', 'UPI', 'Net Banking', 'Insurance', 'Cheque'];
const SERVICE_TYPES = ['Consultation', 'Admission', 'Laboratory', 'Pharmacy', 'Surgery', 'Radiology', 'Other'];

const SERVICE_COLORS = {
  Consultation: 'bg-soft-sky text-on-tertiary-container',
  Admission:    'bg-peach text-on-surface',
  Laboratory:   'bg-soft-mint text-on-primary-container',
  Pharmacy:     'bg-lavender text-on-surface',
  Surgery:      'bg-butter-yellow text-on-warning-container',
  Radiology:    'bg-powder-pink text-on-surface',
  Other:        'bg-primary-container text-on-primary-container',
};

function fmt(n) { return `₹${Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 0 })}`; }

function RecordForm({ patients, onSave, onCancel }) {
  const toast = useCBToast();
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    patient_id: '', payment_date: new Date().toISOString().slice(0, 10), amount: '',
    payment_mode: 'Cash', payment_status: 'Paid', service_type: 'Consultation', description: '',
  });

  function set(k, v) { setForm(f => ({ ...f, [k]: v })); }

  async function submit(e) {
    e.preventDefault();
    if (!form.patient_id || !form.amount) { toast('Patient and amount are required', 'warning'); return; }
    setSubmitting(true);
    try {
      await paymentApi.create(form);
      toast('Payment recorded', 'success');
      setForm({ patient_id: '', payment_date: new Date().toISOString().slice(0, 10), amount: '', payment_mode: 'Cash', payment_status: 'Paid', service_type: 'Consultation', description: '' });
      onSave();
    } catch (err) { toast(err.message, 'error'); }
    finally { setSubmitting(false); }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <h3 className="font-headline text-title-sm text-deep-teal">Record Payment</h3>
      <div>
        <label className="cb-label">Patient <span className="text-error">*</span></label>
        <select className="cb-select" value={form.patient_id} onChange={e => set('patient_id', e.target.value)}>
          <option value="">Select patient</option>
          {patients.map(p => <option key={p.patient_id} value={p.patient_id}>{p.first_name} {p.last_name}</option>)}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="cb-label">Date</label>
          <input className="cb-input" type="date" value={form.payment_date} onChange={e => set('payment_date', e.target.value)} />
        </div>
        <div>
          <label className="cb-label">Amount (₹) <span className="text-error">*</span></label>
          <input className="cb-input" type="number" min="0" step="0.01" value={form.amount} onChange={e => set('amount', e.target.value)} placeholder="0.00" />
        </div>
      </div>
      <div>
        <label className="cb-label">Service Type</label>
        <select className="cb-select" value={form.service_type} onChange={e => set('service_type', e.target.value)}>
          {SERVICE_TYPES.map(s => <option key={s}>{s}</option>)}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="cb-label">Mode</label>
          <select className="cb-select" value={form.payment_mode} onChange={e => set('payment_mode', e.target.value)}>
            {PAYMENT_MODES.map(m => <option key={m}>{m}</option>)}
          </select>
        </div>
        <div>
          <label className="cb-label">Status</label>
          <select className="cb-select" value={form.payment_status} onChange={e => set('payment_status', e.target.value)}>
            {PAYMENT_STATUSES.map(s => <option key={s}>{s}</option>)}
          </select>
        </div>
      </div>
      <div>
        <label className="cb-label">Description</label>
        <input className="cb-input" value={form.description} onChange={e => set('description', e.target.value)} placeholder="Optional notes…" />
      </div>
      <button type="submit" disabled={submitting} className="cb-btn-primary w-full justify-center">
        {submitting && <CBSpinner />} Record Payment
      </button>
    </form>
  );
}

export default function Payments() {
  const toast = useCBToast();
  const [payments, setPayments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  function refresh() { setRefreshKey(k => k + 1); }
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [modeFilter, setModeFilter] = useState('');
  const [serviceFilter, setServiceFilter] = useState('');

  const [editOpen, setEditOpen] = useState(false);
  const [editPayment, setEditPayment] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [editSubmitting, setEditSubmitting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: PAGE_SIZE };
      if (search) params.search = search;
      if (statusFilter) params.status = statusFilter;
      if (modeFilter) params.mode = modeFilter;
      if (serviceFilter) params.service_type = serviceFilter;
      const res = await paymentApi.getAll(params);
      setPayments(res.data?.payments || []);
      setTotal(res.data?.total || 0);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter, modeFilter, serviceFilter]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    patientApi.getAll({ limit: 200 }).then(r => setPatients(r.data?.patients || [])).catch(() => {});
  }, []);

  function openEdit(pay) {
    setEditPayment(pay);
    setEditForm({
      amount:         pay.amount || '',
      payment_mode:   pay.payment_mode || 'Cash',
      payment_status: pay.payment_status || 'Paid',
      service_type:   pay.service_type || 'Consultation',
      description:    pay.description || '',
      payment_date:   pay.payment_date?.slice(0, 10) || '',
    });
    setEditOpen(true);
  }

  async function submitEdit(e) {
    e.preventDefault();
    setEditSubmitting(true);
    try {
      await paymentApi.update(editPayment.payment_id, editForm);
      toast('Payment updated', 'success');
      setEditOpen(false);
      refresh();
    } catch (err) { toast(err.message, 'error'); }
    finally { setEditSubmitting(false); }
  }

  function eset(k, v) { setEditForm(f => ({ ...f, [k]: v })); }

  const paidPayments = payments.filter(p => p.payment_status === 'Paid');
  const totalRevenue = paidPayments.reduce((s, p) => s + Number(p.amount || 0), 0);
  const pendingAmount = payments.filter(p => p.payment_status === 'Pending').reduce((s, p) => s + Number(p.amount || 0), 0);
  const today = new Date().toISOString().slice(0, 10);
  const todayRevenue = payments.filter(p => p.payment_status === 'Paid' && p.payment_date?.slice(0, 10) === today)
    .reduce((s, p) => s + Number(p.amount || 0), 0);

  return (
    <div className="flex flex-col gap-6">
      <CBHero
        title="Payments"
        subtitle="Track revenue, process payments and manage billing."
        gradient="from-soft-mint/45 via-warm-ivory to-peach/45"
        icon={
          <div className="w-16 h-16 rounded-2xl bg-soft-mint flex items-center justify-center">
            <span className="material-symbols-outlined text-display-sm text-deep-teal" style={{ fontVariationSettings: "'FILL' 1" }}>payments</span>
          </div>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <CBStatCard icon="currency_rupee" label="Total Revenue (Paid)" value={fmt(totalRevenue)} bg="bg-soft-mint" iconColor="text-primary" />
        <CBStatCard icon="pending" label="Pending Amount" value={fmt(pendingAmount)} bg="bg-butter-yellow" iconColor="text-primary" />
        <CBStatCard icon="today" label="Today's Revenue" value={fmt(todayRevenue)} bg="bg-soft-sky" iconColor="text-primary" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Table */}
        <div className="lg:col-span-8 cb-card overflow-hidden">
          <div className="p-4 border-b border-outline-variant flex flex-col sm:flex-row gap-3 flex-wrap">
            <div className="relative flex-1 min-w-40">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-body-md text-muted-grey">search</span>
              <input
                className="cb-input pl-9"
                placeholder="Search patient…"
                value={search}
                onChange={e => { setSearch(e.target.value); setPage(1); }}
              />
            </div>
            <select className="cb-select sm:w-36" value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}>
              <option value="">All Statuses</option>
              {PAYMENT_STATUSES.map(s => <option key={s}>{s}</option>)}
            </select>
            <select className="cb-select sm:w-36" value={modeFilter} onChange={e => { setModeFilter(e.target.value); setPage(1); }}>
              <option value="">All Modes</option>
              {PAYMENT_MODES.map(m => <option key={m}>{m}</option>)}
            </select>
            <select className="cb-select sm:w-40" value={serviceFilter} onChange={e => { setServiceFilter(e.target.value); setPage(1); }}>
              <option value="">All Services</option>
              {SERVICE_TYPES.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>

          {loading ? <CBPageSpinner /> : payments.length === 0 ? (
            <CBEmpty title="No payments found" description="Record the first payment using the form." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr>
                    <th className="cb-th">Patient</th>
                    <th className="cb-th">Service</th>
                    <th className="cb-th">Date</th>
                    <th className="cb-th">Amount</th>
                    <th className="cb-th">Mode</th>
                    <th className="cb-th">Status</th>
                    <th className="cb-th text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map(pay => (
                    <tr key={pay.payment_id} className="cb-tr">
                      <td className="cb-td">
                        <p className="font-label text-label-lg text-deep-teal">{pay.patient_name}</p>
                        <p className="font-mono text-mono-sm text-muted-grey">P{pay.patient_id}</p>
                      </td>
                      <td className="cb-td">
                        <span className={`cb-badge ${SERVICE_COLORS[pay.service_type] || 'bg-primary-container text-on-primary-container'}`}>
                          {pay.service_type || '—'}
                        </span>
                      </td>
                      <td className="cb-td font-body text-body-md text-on-surface-variant">{pay.payment_date?.slice(0, 10)}</td>
                      <td className="cb-td font-body text-body-md tabular-nums text-deep-teal font-semibold">
                        {pay.amount ? `₹${Number(pay.amount).toLocaleString('en-IN')}` : '—'}
                      </td>
                      <td className="cb-td font-body text-body-sm text-muted-grey">{pay.payment_mode}</td>
                      <td className="cb-td"><CBBadge>{pay.payment_status}</CBBadge></td>
                      <td className="cb-td text-right">
                        <button onClick={() => openEdit(pay)} className="cb-btn-ghost p-1.5 h-auto" title="Edit">
                          <span className="material-symbols-outlined text-body-md">edit</span>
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

        {/* Record Form */}
        <div className="lg:col-span-4 cb-card p-5">
          <RecordForm patients={patients} onSave={load} onCancel={() => {}} />
        </div>
      </div>

      {/* Edit Modal */}
      <CBModal open={editOpen} onClose={() => setEditOpen(false)} title="Edit Payment" size="md">
        <form onSubmit={submitEdit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="cb-label">Date</label>
              <input className="cb-input" type="date" value={editForm.payment_date || ''} onChange={e => eset('payment_date', e.target.value)} />
            </div>
            <div>
              <label className="cb-label">Amount (₹)</label>
              <input className="cb-input" type="number" min="0" step="0.01" value={editForm.amount || ''} onChange={e => eset('amount', e.target.value)} />
            </div>
          </div>
          <div>
            <label className="cb-label">Service Type</label>
            <select className="cb-select" value={editForm.service_type || ''} onChange={e => eset('service_type', e.target.value)}>
              {SERVICE_TYPES.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="cb-label">Mode</label>
              <select className="cb-select" value={editForm.payment_mode || ''} onChange={e => eset('payment_mode', e.target.value)}>
                {PAYMENT_MODES.map(m => <option key={m}>{m}</option>)}
              </select>
            </div>
            <div>
              <label className="cb-label">Status</label>
              <select className="cb-select" value={editForm.payment_status || ''} onChange={e => eset('payment_status', e.target.value)}>
                {PAYMENT_STATUSES.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="cb-label">Description</label>
            <input className="cb-input" value={editForm.description || ''} onChange={e => eset('description', e.target.value)} />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setEditOpen(false)} className="cb-btn-secondary">Cancel</button>
            <button type="submit" disabled={editSubmitting} className="cb-btn-primary">
              {editSubmitting && <CBSpinner />} Update
            </button>
          </div>
        </form>
      </CBModal>
    </div>
  );
}
