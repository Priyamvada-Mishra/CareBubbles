import { useState, useEffect, useCallback } from 'react';
import { doctorPortalApi, patientApi, laboratoryApi } from '../../services/api';
import { useCBToast } from '../../components/ui/CBToast';
import CBModal from '../../components/ui/CBModal';
import CBBadge from '../../components/ui/CBBadge';
import { CBPageSpinner } from '../../components/ui/CBSpinner';
import CBEmpty from '../../components/ui/CBEmpty';
import CBSpinner from '../../components/ui/CBSpinner';

function DiagnosisForm({ onSave, onCancel }) {
  const toast = useCBToast();
  const [sub, setSub] = useState(false);
  const [patients, setPatients] = useState([]);
  const [f, setF] = useState({ patient_id: '', diagnosis_date: new Date().toISOString().slice(0,10), diagnosis_description: '', severity: 'Mild' });

  useEffect(() => {
    doctorPortalApi.getPatients().then(r => setPatients(Array.isArray(r.data) ? r.data : []));
  }, []);

  async function submit(e) {
    e.preventDefault();
    if (!f.patient_id || !f.diagnosis_date || !f.diagnosis_description) {
      toast('All fields are required', 'warning'); return;
    }
    setSub(true);
    try {
      await doctorPortalApi.createDiagnosis(f);
      toast('Diagnosis recorded', 'success');
      onSave();
    } catch (err) { toast(err.message, 'error'); }
    finally { setSub(false); }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="cb-label">Patient <span className="text-error">*</span></label>
        <select className="cb-select" value={f.patient_id} onChange={e=>setF(x=>({...x,patient_id:e.target.value}))}>
          <option value="">Select patient…</option>
          {patients.map(p=><option key={p.patient_id} value={p.patient_id}>{p.patient_name}</option>)}
        </select>
      </div>
      <div>
        <label className="cb-label">Date <span className="text-error">*</span></label>
        <input type="date" className="cb-input" value={f.diagnosis_date} onChange={e=>setF(x=>({...x,diagnosis_date:e.target.value}))}/>
      </div>
      <div>
        <label className="cb-label">Diagnosis Description <span className="text-error">*</span></label>
        <textarea className="cb-input resize-none" rows={3} value={f.diagnosis_description} onChange={e=>setF(x=>({...x,diagnosis_description:e.target.value}))}/>
      </div>
      <div>
        <label className="cb-label">Severity</label>
        <select className="cb-select" value={f.severity} onChange={e=>setF(x=>({...x,severity:e.target.value}))}>
          {['Mild','Moderate','Severe','Critical'].map(s=><option key={s}>{s}</option>)}
        </select>
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel} className="cb-btn-secondary">Cancel</button>
        <button type="submit" disabled={sub} className="cb-btn-primary">{sub&&<CBSpinner/>}Record</button>
      </div>
    </form>
  );
}

export default function DoctorDiagnoses() {
  const toast = useCBToast();
  const [data, setData]       = useState({ diagnoses: [], total: 0 });
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    try { const r = await doctorPortalApi.getMyDiagnoses(); setData(r.data); }
    catch (err) { toast(err.message, 'error'); }
    finally { setLoading(false); }
  }, [refreshKey]);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="max-w-4xl">
      <div className="flex items-center justify-between mb-5">
        <h2 className="font-headline text-headline-md text-deep-teal">My Diagnoses</h2>
        <button onClick={()=>setShowForm(true)} className="cb-btn-primary">
          <span className="material-symbols-outlined text-title-md">add</span> New Diagnosis
        </button>
      </div>

      <div className="cb-card overflow-hidden">
        {loading ? <CBPageSpinner /> : data.diagnoses?.length===0 ? <CBEmpty title="No diagnoses recorded" /> : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-outline-variant bg-surface-low">
                <tr>{['Patient','Date','Description','Severity'].map(h=><th key={h} className="cb-th">{h}</th>)}</tr>
              </thead>
              <tbody>
                {(data.diagnoses||[]).map(d => (
                  <tr key={d.diagnosis_id} className="cb-tr">
                    <td className="cb-td font-label text-label-lg text-deep-teal">{d.patient_name}</td>
                    <td className="cb-td text-muted-grey">{d.diagnosis_date?.slice(0,10)}</td>
                    <td className="cb-td text-on-surface-variant">{d.diagnosis_description}</td>
                    <td className="cb-td"><CBBadge>{d.severity}</CBBadge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <CBModal open={showForm} onClose={()=>setShowForm(false)} title="Record Diagnosis" size="md">
        <DiagnosisForm onSave={()=>{setShowForm(false); setRefreshKey(k=>k+1);}} onCancel={()=>setShowForm(false)}/>
      </CBModal>
    </div>
  );
}
