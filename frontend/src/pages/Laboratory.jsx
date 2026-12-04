import { useEffect, useState, useCallback } from 'react';
import { laboratoryApi, patientApi, doctorApi } from '../services/api';
import CBHero from '../components/ui/CBHero';
import CBBadge from '../components/ui/CBBadge';
import CBModal from '../components/ui/CBModal';
import CBPagination from '../components/ui/CBPagination';
import { CBPageSpinner } from '../components/ui/CBSpinner';
import CBSpinner from '../components/ui/CBSpinner';
import CBEmpty from '../components/ui/CBEmpty';
import { useCBToast } from '../components/ui/CBToast';

const PAGE_SIZE = 10;
const TEST_CATEGORIES = ['Hematology', 'Biochemistry', 'Microbiology', 'Immunology', 'Radiology', 'Pathology', 'Urine', 'Other'];

const CAT_COLORS = {
  Hematology:   'bg-peach text-on-surface',
  Biochemistry: 'bg-soft-sky text-on-tertiary-container',
  Microbiology: 'bg-soft-mint text-on-primary-container',
  Immunology:   'bg-lavender text-on-surface',
  Radiology:    'bg-butter-yellow text-on-warning-container',
  Pathology:    'bg-powder-pink text-on-surface',
  Urine:        'bg-primary-container text-on-primary-container',
  Other:        'bg-primary-container text-on-primary-container',
};

export default function Laboratory() {
  const toast = useCBToast();
  const [tab, setTab] = useState('records');

  // Records state
  const [records, setRecords] = useState([]);
  const [recTotal, setRecTotal] = useState(0);
  const [recPage, setRecPage] = useState(1);
  const [recLoading, setRecLoading] = useState(true);

  // Catalogue state
  const [tests, setTests] = useState([]);
  const [testTotal, setTestTotal] = useState(0);
  const [testPage, setTestPage] = useState(1);
  const [testLoading, setTestLoading] = useState(true);

  // Refresh counter
  const [refreshKey, setRefreshKey] = useState(0);
  function refresh() { setRefreshKey(k => k + 1); }

  // Shared
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);

  // Order modal
  const [orderOpen, setOrderOpen] = useState(false);
  const [orderForm, setOrderForm] = useState({ patient_id: '', doctor_id: '', test_id: '', test_date: new Date().toISOString().slice(0, 10) });
  const [ordering, setOrdering] = useState(false);

  // Update result modal
  const [updateOpen, setUpdateOpen] = useState(false);
  const [updateTarget, setUpdateTarget] = useState(null);
  const [updateForm, setUpdateForm] = useState({ status: 'Completed', result: '' });
  const [updating, setUpdating] = useState(false);

  // Catalogue edit modal
  const [catEditOpen, setCatEditOpen] = useState(false);
  const [catEditTarget, setCatEditTarget] = useState(null);
  const [catForm, setCatForm] = useState({ test_name: '', category: 'Hematology', charge: '' });
  const [catSubmitting, setCatSubmitting] = useState(false);

  const loadRecords = useCallback(async () => {
    setRecLoading(true);
    try {
      const res = await laboratoryApi.getRecords({ page: recPage, limit: PAGE_SIZE });
      setRecords(res.data?.records || []);
      setRecTotal(res.data?.total || 0);
    } catch (err) { toast(err.message, 'error'); }
    finally { setRecLoading(false); }
  }, [recPage, refreshKey]);

  const loadTests = useCallback(async () => {
    setTestLoading(true);
    try {
      const res = await laboratoryApi.getTests({ page: testPage, limit: PAGE_SIZE });
      // tests API returns flat array
      const list = Array.isArray(res.data) ? res.data : (res.data?.tests || []);
      setTests(list);
      setTestTotal(res.data?.total || list.length);
    } catch (err) { toast(err.message, 'error'); }
    finally { setTestLoading(false); }
  }, [testPage, refreshKey]);

  useEffect(() => { loadRecords(); }, [loadRecords]);
  useEffect(() => { loadTests(); }, [loadTests]);
  useEffect(() => {
    Promise.all([
      patientApi.getAll({ limit: 200 }),
      doctorApi.getAll({ limit: 200 }),
    ]).then(([p, d]) => {
      setPatients(p.data?.patients || []);
      setDoctors(d.data?.doctors || []);
    }).catch(() => {});
  }, []);

  async function submitOrder(e) {
    e.preventDefault();
    if (!orderForm.patient_id || !orderForm.test_id) { toast('Patient and test are required', 'warning'); return; }
    setOrdering(true);
    try {
      await laboratoryApi.createRecord(orderForm);
      toast('Test ordered', 'success');
      setOrderOpen(false);
      setOrderForm({ patient_id: '', doctor_id: '', test_id: '', test_date: new Date().toISOString().slice(0, 10) });
      refresh();
    } catch (err) { toast(err.message, 'error'); }
    finally { setOrdering(false); }
  }

  async function submitUpdate(e) {
    e.preventDefault();
    setUpdating(true);
    try {
      await laboratoryApi.updateRecord(updateTarget.lab_record_id, updateForm);
      toast('Result updated', 'success');
      setUpdateOpen(false);
      refresh();
    } catch (err) { toast(err.message, 'error'); }
    finally { setUpdating(false); }
  }

  async function submitCatEdit(e) {
    e.preventDefault();
    if (!catForm.test_name) { toast('Test name required', 'warning'); return; }
    setCatSubmitting(true);
    try {
      if (catEditTarget) {
        await laboratoryApi.updateTest(catEditTarget.test_id, catForm);
        toast('Test updated', 'success');
      } else {
        await laboratoryApi.createTest(catForm);
        toast('Test added', 'success');
      }
      setCatEditOpen(false);
      refresh();
    } catch (err) { toast(err.message, 'error'); }
    finally { setCatSubmitting(false); }
  }

  function oset(k, v) { setOrderForm(f => ({ ...f, [k]: v })); }
  function uset(k, v) { setUpdateForm(f => ({ ...f, [k]: v })); }
  function cset(k, v) { setCatForm(f => ({ ...f, [k]: v })); }

  return (
    <div className="flex flex-col gap-6">
      <CBHero
        title="Laboratory"
        subtitle="Manage lab test orders, results and test catalogue."
        gradient="from-soft-sky/45 via-warm-ivory to-lavender/45"
        icon={
          <div className="w-16 h-16 rounded-2xl bg-soft-sky flex items-center justify-center">
            <span className="material-symbols-outlined text-display-sm text-deep-teal" style={{ fontVariationSettings: "'FILL' 1" }}>biotech</span>
          </div>
        }
      >
        <div className="flex gap-2">
          <button onClick={() => { setCatEditTarget(null); setCatForm({ test_name: '', category: 'Hematology', charge: '' }); setCatEditOpen(true); }} className="cb-btn-secondary">
            <span className="material-symbols-outlined text-title-md">add_circle</span>
            Add Test
          </button>
          <button onClick={() => setOrderOpen(true)} className="cb-btn-primary">
            <span className="material-symbols-outlined text-title-md">science</span>
            Order Test
          </button>
        </div>
      </CBHero>

      {/* Tab Switcher */}
      <div className="flex gap-1 p-1 bg-surface-low rounded-full self-start border border-outline-variant">
        {[
          { key: 'records', label: 'Test Records', icon: 'assignment' },
          { key: 'catalogue', label: 'Test Catalogue', icon: 'library_books' },
        ].map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex items-center gap-2 px-5 py-2 rounded-full font-label text-label-md transition-all duration-state-change ${
              tab === t.key
                ? 'bg-surface-card text-primary cb-card-shadow'
                : 'text-muted-grey hover:text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-body-md" style={{ fontVariationSettings: tab === t.key ? "'FILL' 1" : "'FILL' 0" }}>{t.icon}</span>
            {t.label}
          </button>
        ))}
      </div>

      {/* Records Tab */}
      {tab === 'records' && (
        <div className="cb-card overflow-hidden">
          <div className="px-5 py-4 border-b border-outline-variant">
            <h3 className="font-headline text-title-md text-deep-teal">Test Records</h3>
          </div>
          {recLoading ? <CBPageSpinner /> : records.length === 0 ? (
            <CBEmpty title="No test records yet" description="Order the first test to get started." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr>
                    <th className="cb-th">Patient</th>
                    <th className="cb-th">Test</th>
                    <th className="cb-th">Category</th>
                    <th className="cb-th">Doctor</th>
                    <th className="cb-th">Date</th>
                    <th className="cb-th">Result</th>
                    <th className="cb-th">Status</th>
                    <th className="cb-th text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {records.map(rec => (
                    <tr key={rec.lab_record_id} className="cb-tr">
                      <td className="cb-td">
                        <p className="font-label text-label-lg text-deep-teal">{rec.patient_name}</p>
                        <p className="font-mono text-mono-sm text-muted-grey">P{rec.patient_id}</p>
                      </td>
                      <td className="cb-td font-body text-body-md text-on-surface-variant">{rec.test_name}</td>
                      <td className="cb-td">
                        <span className={`cb-badge ${CAT_COLORS[rec.category] || 'bg-primary-container text-on-primary-container'}`}>
                          {rec.category || '—'}
                        </span>
                      </td>
                      <td className="cb-td font-body text-body-sm text-muted-grey">{rec.doctor_name || '—'}</td>
                      <td className="cb-td font-body text-body-md text-on-surface-variant">{rec.test_date?.slice(0, 10)}</td>
                      <td className="cb-td max-w-[160px]">
                        <p className="font-body text-body-sm text-on-surface truncate">{rec.result || '—'}</p>
                      </td>
                      <td className="cb-td"><CBBadge>{rec.status}</CBBadge></td>
                      <td className="cb-td text-right">
                        <button
                          onClick={() => { setUpdateTarget(rec); setUpdateForm({ status: rec.status || 'In Progress', result: rec.result || '' }); setUpdateOpen(true); }}
                          className="cb-btn-ghost p-1.5 h-auto"
                          title="Update Result"
                        >
                          <span className="material-symbols-outlined text-body-md">edit_note</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <CBPagination page={recPage} total={recTotal} limit={PAGE_SIZE} onPageChange={setRecPage} />
        </div>
      )}

      {/* Catalogue Tab */}
      {tab === 'catalogue' && (
        <div className="cb-card overflow-hidden">
          <div className="px-5 py-4 border-b border-outline-variant">
            <h3 className="font-headline text-title-md text-deep-teal">Test Catalogue</h3>
          </div>
          {testLoading ? <CBPageSpinner /> : tests.length === 0 ? (
            <CBEmpty title="No tests in catalogue" description="Add lab tests to the catalogue." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr>
                    <th className="cb-th">ID</th>
                    <th className="cb-th">Test Name</th>
                    <th className="cb-th">Category</th>
                    <th className="cb-th">Charge</th>
                    <th className="cb-th text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {tests.map(test => (
                    <tr key={test.test_id} className="cb-tr">
                      <td className="cb-td font-mono text-mono-sm text-muted-grey">T{test.test_id}</td>
                      <td className="cb-td font-label text-label-lg text-deep-teal">{test.test_name}</td>
                      <td className="cb-td">
                        <span className={`cb-badge ${CAT_COLORS[test.category] || 'bg-primary-container text-on-primary-container'}`}>
                          {test.category || '—'}
                        </span>
                      </td>
                      <td className="cb-td font-body text-body-md tabular-nums text-deep-teal">
                        {test.charge ? `₹${Number(test.charge).toLocaleString('en-IN')}` : '—'}
                      </td>
                      <td className="cb-td text-right">
                        <button
                          onClick={() => { setCatEditTarget(test); setCatForm({ test_name: test.test_name, category: test.category || 'Hematology', charge: test.charge || '' }); setCatEditOpen(true); }}
                          className="cb-btn-ghost p-1.5 h-auto"
                          title="Edit"
                        >
                          <span className="material-symbols-outlined text-body-md">edit</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <CBPagination page={testPage} total={testTotal} limit={PAGE_SIZE} onPageChange={setTestPage} />
        </div>
      )}

      {/* Order Test Modal */}
      <CBModal open={orderOpen} onClose={() => setOrderOpen(false)} title="Order Lab Test" size="md">
        <form onSubmit={submitOrder} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="cb-label">Patient <span className="text-error">*</span></label>
              <select className="cb-select" value={orderForm.patient_id} onChange={e => oset('patient_id', e.target.value)}>
                <option value="">Select patient</option>
                {patients.map(p => <option key={p.patient_id} value={p.patient_id}>{p.first_name} {p.last_name}</option>)}
              </select>
            </div>
            <div>
              <label className="cb-label">Doctor</label>
              <select className="cb-select" value={orderForm.doctor_id} onChange={e => oset('doctor_id', e.target.value)}>
                <option value="">Select doctor</option>
                {doctors.map(d => <option key={d.doctor_id} value={d.doctor_id}>{d.full_name}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="cb-label">Test <span className="text-error">*</span></label>
              <select className="cb-select" value={orderForm.test_id} onChange={e => oset('test_id', e.target.value)}>
                <option value="">Select test</option>
                {tests.map(t => <option key={t.test_id} value={t.test_id}>{t.test_name}</option>)}
              </select>
            </div>
            <div>
              <label className="cb-label">Test Date</label>
              <input className="cb-input" type="date" value={orderForm.test_date} onChange={e => oset('test_date', e.target.value)} />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setOrderOpen(false)} className="cb-btn-secondary">Cancel</button>
            <button type="submit" disabled={ordering} className="cb-btn-primary">
              {ordering && <CBSpinner />} Order Test
            </button>
          </div>
        </form>
      </CBModal>

      {/* Update Result Modal */}
      <CBModal open={updateOpen} onClose={() => setUpdateOpen(false)} title="Update Test Result" size="md">
        <form onSubmit={submitUpdate} className="space-y-4">
          <p className="font-body text-body-md text-on-surface-variant">
            Test: <strong className="text-deep-teal">{updateTarget?.test_name}</strong> for {updateTarget?.patient_name}
          </p>
          <div>
            <label className="cb-label">Status</label>
            <select className="cb-select" value={updateForm.status} onChange={e => uset('status', e.target.value)}>
              <option>Requested</option>
              <option>In Progress</option>
              <option>Completed</option>
            </select>
          </div>
          <div>
            <label className="cb-label">Result</label>
            <textarea className="cb-input resize-none" rows={4} value={updateForm.result} onChange={e => uset('result', e.target.value)} placeholder="Enter test results…" />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setUpdateOpen(false)} className="cb-btn-secondary">Cancel</button>
            <button type="submit" disabled={updating} className="cb-btn-primary">
              {updating && <CBSpinner />} Save Result
            </button>
          </div>
        </form>
      </CBModal>

      {/* Catalogue Edit/Add Modal */}
      <CBModal open={catEditOpen} onClose={() => setCatEditOpen(false)} title={catEditTarget ? 'Edit Test' : 'Add Test'} size="sm">
        <form onSubmit={submitCatEdit} className="space-y-4">
          <div>
            <label className="cb-label">Test Name <span className="text-error">*</span></label>
            <input className="cb-input" value={catForm.test_name} onChange={e => cset('test_name', e.target.value)} placeholder="e.g. Complete Blood Count" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="cb-label">Category</label>
              <select className="cb-select" value={catForm.category} onChange={e => cset('category', e.target.value)}>
                {TEST_CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="cb-label">Charge (₹)</label>
              <input className="cb-input" type="number" min="0" value={catForm.charge} onChange={e => cset('charge', e.target.value)} placeholder="0.00" />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setCatEditOpen(false)} className="cb-btn-secondary">Cancel</button>
            <button type="submit" disabled={catSubmitting} className="cb-btn-primary">
              {catSubmitting && <CBSpinner />}{catEditTarget ? 'Update' : 'Add Test'}
            </button>
          </div>
        </form>
      </CBModal>
    </div>
  );
}
