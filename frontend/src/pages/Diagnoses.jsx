import { useEffect, useState, useCallback } from 'react';
import { diagnosisApi, patientApi, doctorApi } from '../services/api';
import CBHero from '../components/ui/CBHero';
import CBBadge from '../components/ui/CBBadge';
import CBModal from '../components/ui/CBModal';
import CBPagination from '../components/ui/CBPagination';
import { CBPageSpinner } from '../components/ui/CBSpinner';
import CBSpinner from '../components/ui/CBSpinner';
import CBEmpty from '../components/ui/CBEmpty';
import { useCBToast } from '../components/ui/CBToast';

const SEVERITIES = ['Mild', 'Moderate', 'Severe', 'Critical'];
const PAGE_SIZE = 10;

function DiagnosisForm({ diagnosis, patients, doctors, onSave, onCancel }) {
  const toast = useCBToast();
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    patient_id: '', doctor_id: '', diagnosis_date: new Date().toISOString().slice(0, 10),
    description: '', severity: 'Mild',
  });

  useEffect(() => {
    if (diagnosis) setForm({
      patient_id:     diagnosis.patient_id || '',
      doctor_id:      diagnosis.doctor_id || '',
      diagnosis_date: diagnosis.diagnosis_date?.slice(0, 10) || new Date().toISOString().slice(0, 10),
      description:    diagnosis.description || '',
      severity:       diagnosis.severity || 'Mild',
    });
    else setForm({ patient_id: '', doctor_id: '', diagnosis_date: new Date().toISOString().slice(0, 10), description: '', severity: 'Mild' });
  }, [diagnosis]);

  function set(k, v) { setForm(f => ({ ...f, [k]: v })); }

  async function submit(e) {
    e.preventDefault();
    if (!form.patient_id || !form.doctor_id || !form.description) {
      toast('Patient, doctor and description are required', 'warning'); return;
    }
    setSubmitting(true);
    try {
      if (diagnosis) { await diagnosisApi.update(diagnosis.diagnosis_id, form); toast('Diagnosis updated', 'success'); }
      else           { await diagnosisApi.create(form); toast('Diagnosis recorded', 'success'); }
      onSave();
    } catch (err) { toast(err.message, 'error'); }
    finally { setSubmitting(false); }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="cb-label">Patient <span className="text-error">*</span></label>
          <select className="cb-select" value={form.patient_id} onChange={e => set('patient_id', e.target.value)} disabled={!!diagnosis}>
            <option value="">Select patient</option>
            {patients.map(p => <option key={p.patient_id} value={p.patient_id}>{p.first_name} {p.last_name}</option>)}
          </select>
        </div>
        <div>
          <label className="cb-label">Doctor <span className="text-error">*</span></label>
          <select className="cb-select" value={form.doctor_id} onChange={e => set('doctor_id', e.target.value)} disabled={!!diagnosis}>
            <option value="">Select doctor</option>
            {doctors.map(d => <option key={d.doctor_id} value={d.doctor_id}>{d.full_name} — {d.department_name}</option>)}
          </select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="cb-label">Diagnosis Date</label>
          <input className="cb-input" type="date" value={form.diagnosis_date} onChange={e => set('diagnosis_date', e.target.value)} />
        </div>
        <div>
          <label className="cb-label">Severity</label>
          <select className="cb-select" value={form.severity} onChange={e => set('severity', e.target.value)}>
            {SEVERITIES.map(s => <option key={s}>{s}</option>)}
          </select>
        </div>
      </div>
      <div>
        <label className="cb-label">Description / Diagnosis <span className="text-error">*</span></label>
        <textarea className="cb-input resize-none" rows={4} value={form.description} onChange={e => set('description', e.target.value)} placeholder="Describe the diagnosis…" />
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel} className="cb-btn-secondary">Cancel</button>
        <button type="submit" disabled={submitting} className="cb-btn-primary">
          {submitting && <CBSpinner />}{diagnosis ? 'Update' : 'Record Diagnosis'}
        </button>
      </div>
    </form>
  );
}

export default function Diagnoses() {
  const toast = useCBToast();
  const [diagnoses, setDiagnoses] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  function refresh() { setRefreshKey(k => k + 1); }
  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editDiag, setEditDiag] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: PAGE_SIZE };
      if (search) params.search = search;
      if (severityFilter) params.severity = severityFilter;
      const res = await diagnosisApi.getAll(params);
      setDiagnoses(res.data?.diagnoses || []);
      setTotal(res.data?.total || 0);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [page, search, severityFilter]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    Promise.all([
      patientApi.getAll({ limit: 200 }),
      doctorApi.getAll({ limit: 200 }),
    ]).then(([p, d]) => {
      setPatients(p.data?.patients || []);
      setDoctors(d.data?.doctors || []);
    }).catch(() => {});
  }, []);

  return (
    <div className="flex flex-col gap-6">
      <CBHero
        title="Diagnoses"
        subtitle="Record and review patient diagnoses and severity levels."
        gradient="from-lavender/45 via-warm-ivory to-soft-mint/45"
        icon={
          <div className="w-16 h-16 rounded-2xl bg-lavender flex items-center justify-center">
            <span className="material-symbols-outlined text-display-sm text-deep-teal" style={{ fontVariationSettings: "'FILL' 1" }}>clinical_notes</span>
          </div>
        }
      >
        <button onClick={() => { setEditDiag(null); setFormOpen(true); }} className="cb-btn-primary">
          <span className="material-symbols-outlined text-title-md">add</span>
          Record Diagnosis
        </button>
      </CBHero>

      <div className="cb-card overflow-hidden">
        <div className="p-4 border-b border-outline-variant flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-body-md text-muted-grey">search</span>
            <input
              className="cb-input pl-9"
              placeholder="Search patient or description…"
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
          <select className="cb-select sm:w-44" value={severityFilter} onChange={e => { setSeverityFilter(e.target.value); setPage(1); }}>
            <option value="">All Severities</option>
            {SEVERITIES.map(s => <option key={s}>{s}</option>)}
          </select>
        </div>

        {loading ? <CBPageSpinner /> : diagnoses.length === 0 ? (
          <CBEmpty title="No diagnoses found" description="Record your first diagnosis to get started." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr>
                  <th className="cb-th">Patient</th>
                  <th className="cb-th">Doctor</th>
                  <th className="cb-th">Department</th>
                  <th className="cb-th">Date</th>
                  <th className="cb-th">Description</th>
                  <th className="cb-th">Severity</th>
                  <th className="cb-th text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {diagnoses.map(diag => (
                  <tr key={diag.diagnosis_id} className="cb-tr">
                    <td className="cb-td">
                      <p className="font-label text-label-lg text-deep-teal">{diag.patient_name}</p>
                      <p className="font-mono text-mono-sm text-muted-grey">P{diag.patient_id}</p>
                    </td>
                    <td className="cb-td font-body text-body-md text-on-surface-variant">{diag.doctor_name}</td>
                    <td className="cb-td font-body text-body-sm text-muted-grey">{diag.department_name || '—'}</td>
                    <td className="cb-td font-body text-body-md text-on-surface-variant">{diag.diagnosis_date?.slice(0, 10)}</td>
                    <td className="cb-td max-w-[220px]">
                      <p className="font-body text-body-sm text-on-surface truncate">{diag.description}</p>
                    </td>
                    <td className="cb-td"><CBBadge>{diag.severity}</CBBadge></td>
                    <td className="cb-td text-right">
                      <button
                        onClick={() => { setEditDiag(diag); setFormOpen(true); }}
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
        <CBPagination page={page} total={total} limit={PAGE_SIZE} onPageChange={setPage} />
      </div>

      <CBModal open={formOpen} onClose={() => setFormOpen(false)} title={editDiag ? 'Edit Diagnosis' : 'Record Diagnosis'} size="lg">
        <DiagnosisForm
          diagnosis={editDiag}
          patients={patients}
          doctors={doctors}
          onSave={() => { setFormOpen(false); refresh(); }}
          onCancel={() => setFormOpen(false)}
        />
      </CBModal>
    </div>
  );
}
