import { useState, useEffect, useCallback } from 'react';
import { doctorPortalApi, laboratoryApi } from '../../services/api';
import { useCBToast } from '../../components/ui/CBToast';
import CBModal from '../../components/ui/CBModal';
import CBBadge from '../../components/ui/CBBadge';
import { CBPageSpinner } from '../../components/ui/CBSpinner';
import CBEmpty from '../../components/ui/CBEmpty';
import CBSpinner from '../../components/ui/CBSpinner';

function OrderTestForm({ onSave, onCancel }) {
  const toast = useCBToast();
  const [sub, setSub] = useState(false);
  const [patients, setPatients] = useState([]);
  const [tests, setTests] = useState([]);
  const [f, setF] = useState({ patient_id: '', test_id: '', test_date: new Date().toISOString().slice(0,10) });

  useEffect(() => {
    doctorPortalApi.getPatients().then(r => setPatients(Array.isArray(r.data)?r.data:[]));
    laboratoryApi.getTests().then(r => setTests(Array.isArray(r.data)?r.data:(r.data?.tests||[])));
  }, []);

  async function submit(e) {
    e.preventDefault();
    if (!f.patient_id || !f.test_id) { toast('Patient and test required','warning'); return; }
    setSub(true);
    try {
      await doctorPortalApi.orderLabTest(f);
      toast('Lab test ordered','success');
      onSave();
    } catch (err) { toast(err.message,'error'); }
    finally { setSub(false); }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="cb-label">Patient <span className="text-error">*</span></label>
        <select className="cb-select" value={f.patient_id} onChange={e=>setF(x=>({...x,patient_id:e.target.value}))}>
          <option value="">Select…</option>
          {patients.map(p=><option key={p.patient_id} value={p.patient_id}>{p.patient_name}</option>)}
        </select>
      </div>
      <div>
        <label className="cb-label">Test <span className="text-error">*</span></label>
        <select className="cb-select" value={f.test_id} onChange={e=>setF(x=>({...x,test_id:e.target.value}))}>
          <option value="">Select…</option>
          {tests.map(t=><option key={t.test_id} value={t.test_id}>{t.test_name} — ₹{t.standard_charge}</option>)}
        </select>
      </div>
      <div>
        <label className="cb-label">Test Date</label>
        <input type="date" className="cb-input" value={f.test_date} onChange={e=>setF(x=>({...x,test_date:e.target.value}))}/>
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel} className="cb-btn-secondary">Cancel</button>
        <button type="submit" disabled={sub} className="cb-btn-primary">{sub&&<CBSpinner/>}Order Test</button>
      </div>
    </form>
  );
}

export default function DoctorLaboratory() {
  const toast = useCBToast();
  const [records, setRecords]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [showOrder, setShowOrder] = useState(false);
  const [statusFilter, setStatusFilter] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    try { const r = await doctorPortalApi.getMyLabs(); setRecords(Array.isArray(r.data)?r.data:[]); }
    catch (err) { toast(err.message,'error'); }
    finally { setLoading(false); }
  }, [refreshKey]);

  useEffect(() => { load(); }, [load]);

  const filtered = statusFilter ? records.filter(r => r.result_status === statusFilter) : records;

  return (
    <div className="max-w-4xl">
      <div className="flex items-center justify-between mb-5">
        <h2 className="font-headline text-headline-md text-deep-teal">Laboratory</h2>
        <button onClick={()=>setShowOrder(true)} className="cb-btn-primary">
          <span className="material-symbols-outlined text-title-md">science</span> Order Test
        </button>
      </div>

      <div className="flex gap-2 mb-5 flex-wrap">
        {['','Requested','In Progress','Completed','Cancelled'].map(s => (
          <button key={s} onClick={()=>setStatusFilter(s)}
            className={`px-4 py-2 rounded-full font-label text-label-md transition-colors
              ${statusFilter===s ? 'bg-primary text-on-primary' : 'bg-surface-card border border-outline-variant text-on-surface-variant hover:bg-primary-container'}`}>
            {s||'All'}
          </button>
        ))}
      </div>

      <div className="cb-card overflow-hidden">
        {loading ? <CBPageSpinner/> : filtered.length===0 ? <CBEmpty title="No lab records"/> : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-outline-variant bg-surface-low">
                <tr>{['Patient','Test','Date','Charge','Status'].map(h=><th key={h} className="cb-th">{h}</th>)}</tr>
              </thead>
              <tbody>
                {filtered.map(r => (
                  <tr key={r.lab_record_id} className="cb-tr">
                    <td className="cb-td font-label text-label-lg text-deep-teal">{r.patient_name}</td>
                    <td className="cb-td">{r.test_name}</td>
                    <td className="cb-td text-muted-grey">{r.test_date?.slice(0,10)}</td>
                    <td className="cb-td tabular-nums">₹{Number(r.standard_charge).toLocaleString()}</td>
                    <td className="cb-td"><CBBadge>{r.result_status}</CBBadge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <CBModal open={showOrder} onClose={()=>setShowOrder(false)} title="Order Lab Test" size="sm">
        <OrderTestForm onSave={()=>{setShowOrder(false); setRefreshKey(k=>k+1);}} onCancel={()=>setShowOrder(false)}/>
      </CBModal>
    </div>
  );
}
