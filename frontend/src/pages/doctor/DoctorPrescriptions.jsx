import { useState, useEffect, useCallback } from 'react';
import { doctorPortalApi, medicineApi } from '../../services/api';
import { useCBToast } from '../../components/ui/CBToast';
import CBModal from '../../components/ui/CBModal';
import CBBadge from '../../components/ui/CBBadge';
import { CBPageSpinner } from '../../components/ui/CBSpinner';
import CBEmpty from '../../components/ui/CBEmpty';
import CBSpinner from '../../components/ui/CBSpinner';

function PrescriptionForm({ onSave, onCancel }) {
  const toast = useCBToast();
  const [sub, setSub] = useState(false);
  const [patients, setPatients] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [f, setF] = useState({ patient_id: '', prescription_date: new Date().toISOString().slice(0,10), notes: '' });
  const [items, setItems] = useState([{ medicine_id:'', dosage:'', frequency:'', duration:'' }]);

  useEffect(() => {
    doctorPortalApi.getPatients().then(r => setPatients(Array.isArray(r.data) ? r.data : []));
    medicineApi.getAll().then(r => setMedicines(Array.isArray(r.data) ? r.data : (r.data?.medicines||[])));
  }, []);

  async function submit(e) {
    e.preventDefault();
    if (!f.patient_id) { toast('Patient is required','warning'); return; }
    setSub(true);
    try {
      await doctorPortalApi.createPrescription({ ...f, items });
      toast('Prescription created','success');
      onSave();
    } catch (err) { toast(err.message,'error'); }
    finally { setSub(false); }
  }

  function setItem(i, k, v) { setItems(x => x.map((it,idx) => idx===i ? {...it,[k]:v} : it)); }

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
        <label className="cb-label">Date</label>
        <input type="date" className="cb-input" value={f.prescription_date} onChange={e=>setF(x=>({...x,prescription_date:e.target.value}))}/>
      </div>
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="cb-label mb-0">Medicines</label>
          <button type="button" onClick={()=>setItems(x=>[...x,{medicine_id:'',dosage:'',frequency:'',duration:''}])}
            className="font-label text-label-md text-primary hover:text-secondary">+ Add</button>
        </div>
        {items.map((item, i) => (
          <div key={i} className="bg-surface-low rounded-xl p-3 mb-2 space-y-2">
            <div className="flex justify-between">
              <span className="font-label text-label-sm text-muted-grey">Item {i+1}</span>
              {items.length>1 && <button type="button" onClick={()=>setItems(x=>x.filter((_,idx)=>idx!==i))} className="text-error text-sm">Remove</button>}
            </div>
            <select className="cb-select" value={item.medicine_id} onChange={e=>setItem(i,'medicine_id',e.target.value)}>
              <option value="">Select medicine…</option>
              {medicines.map(m=><option key={m.medicine_id} value={m.medicine_id}>{m.medicine_name}</option>)}
            </select>
            <div className="grid grid-cols-3 gap-2">
              <input className="cb-input" placeholder="Dosage (500mg)" value={item.dosage} onChange={e=>setItem(i,'dosage',e.target.value)}/>
              <input className="cb-input" placeholder="Frequency" value={item.frequency} onChange={e=>setItem(i,'frequency',e.target.value)}/>
              <input className="cb-input" placeholder="Duration" value={item.duration} onChange={e=>setItem(i,'duration',e.target.value)}/>
            </div>
          </div>
        ))}
      </div>
      <div>
        <label className="cb-label">Notes</label>
        <textarea className="cb-input resize-none" rows={2} value={f.notes} onChange={e=>setF(x=>({...x,notes:e.target.value}))}/>
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel} className="cb-btn-secondary">Cancel</button>
        <button type="submit" disabled={sub} className="cb-btn-primary">{sub&&<CBSpinner/>}Create</button>
      </div>
    </form>
  );
}

export default function DoctorPrescriptions() {
  const toast = useCBToast();
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    try { const r = await doctorPortalApi.getMyPrescriptions(); setPrescriptions(Array.isArray(r.data)?r.data:[]); }
    catch (err) { toast(err.message,'error'); }
    finally { setLoading(false); }
  }, [refreshKey]);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="max-w-4xl">
      <div className="flex items-center justify-between mb-5">
        <h2 className="font-headline text-headline-md text-deep-teal">My Prescriptions</h2>
        <button onClick={()=>setShowForm(true)} className="cb-btn-primary">
          <span className="material-symbols-outlined text-title-md">add</span> New
        </button>
      </div>

      <div className="cb-card overflow-hidden">
        {loading ? <CBPageSpinner/> : prescriptions.length===0 ? <CBEmpty title="No prescriptions"/> : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-outline-variant bg-surface-low">
                <tr>{['Patient','Date','Medicines'].map(h=><th key={h} className="cb-th">{h}</th>)}</tr>
              </thead>
              <tbody>
                {prescriptions.map(p => (
                  <tr key={p.prescription_id} className="cb-tr">
                    <td className="cb-td font-label text-label-lg text-deep-teal">{p.patient_name}</td>
                    <td className="cb-td text-muted-grey">{p.prescription_date?.slice(0,10)}</td>
                    <td className="cb-td"><CBBadge variant="info">{p.item_count} medicine(s)</CBBadge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <CBModal open={showForm} onClose={()=>setShowForm(false)} title="Create Prescription" size="lg">
        <PrescriptionForm onSave={()=>{setShowForm(false); setRefreshKey(k=>k+1);}} onCancel={()=>setShowForm(false)}/>
      </CBModal>
    </div>
  );
}
