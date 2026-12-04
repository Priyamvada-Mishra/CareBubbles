import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { patientApi } from '../services/api';
import { useCBToast } from '../components/ui/CBToast';
import CBModal from '../components/ui/CBModal';
import CBBadge from '../components/ui/CBBadge';
import CBPagination from '../components/ui/CBPagination';
import { CBPageSpinner } from '../components/ui/CBSpinner';
import CBEmpty from '../components/ui/CBEmpty';
import CBHero from '../components/ui/CBHero';
import CBStatCard from '../components/ui/CBStatCard';
import PatientForm from '../components/forms/PatientForm';

export default function Patients() {
  const toast = useCBToast();
  const navigate = useNavigate();
  const [data, setData]       = useState({ patients: [], total: 0 });
  const [loading, setLoading] = useState(true);
  const [page, setPage]       = useState(1);
  const [search, setSearch]   = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing]  = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const LIMIT = 15;

  function refresh() { setRefreshKey(k => k + 1); }

  const load = useCallback(async () => {
    setLoading(true);
    try { const r = await patientApi.getAll({ search, page, limit: LIMIT }); setData(r.data); }
    catch (err) { toast(err.message, 'error'); }
    finally { setLoading(false); }
  }, [search, page, refreshKey]);

  useEffect(() => { load(); }, [load]);

  async function handleDelete(p) {
    try { await patientApi.delete(p.patient_id); toast('Patient deleted','success'); setDeleting(null); refresh(); }
    catch (err) { toast(err.message,'error'); }
  }

  return (
    <div className="flex flex-col gap-7">
      <CBHero
        title="Patients Management"
        subtitle="Every patient deserves a little extra care ♥"
        gradient="from-soft-mint/50 via-warm-ivory to-soft-sky/50"
        icon={
          <svg width="88" height="88" viewBox="0 0 88 88" fill="none" aria-hidden="true">
            <circle cx="44" cy="44" r="40" fill="#C9E9D8" opacity="0.6"/>
            <path d="M24 76C24 64 31 59 44 59C57 59 64 64 64 76H24Z" fill="#A8DCD5"/>
            <circle cx="44" cy="38" r="18" fill="#FFFCF7" stroke="#E8EEEC" strokeWidth="2"/>
            <circle cx="44" cy="21" r="5.5" fill="#C8E7F9" stroke="#345E5A" strokeWidth="1.5"/>
            <circle cx="37.5" cy="37" r="2.5" fill="#345E5A"/>
            <circle cx="50.5" cy="37" r="2.5" fill="#345E5A"/>
            <circle cx="33" cy="41" r="3.5" fill="#F6B7AE" opacity="0.65"/>
            <circle cx="55" cy="41" r="3.5" fill="#F6B7AE" opacity="0.65"/>
            <path d="M39 44.5C41 47 47 47 49 44.5" stroke="#345E5A" strokeWidth="2" strokeLinecap="round"/>
            <rect x="40" y="56" width="8" height="14" rx="2" fill="#A8DCD5"/>
            <rect x="36" y="60" width="16" height="8" rx="2" fill="#C8E7F9"/>
          </svg>
        }
      >
        <button onClick={() => { setEditing(null); setShowForm(true); }} className="cb-btn-primary">
          <span className="material-symbols-outlined text-title-md">person_add</span> Register Patient
        </button>
      </CBHero>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <CBStatCard icon="groups"       label="Total Patients"    value={data.total}  bg="bg-peach"            />
        <CBStatCard icon="favorite"     label="Active"            value="—"           bg="bg-soft-mint"        />
        <CBStatCard icon="health_and_safety" label="Recovered"   value="—"           bg="bg-soft-sky"         />
        <CBStatCard icon="person_add"   label="New This Month"    value="—"           bg="bg-butter-yellow"    />
      </div>

      {/* Search + Table */}
      <div className="cb-card overflow-hidden">
        <div className="px-5 py-4 border-b border-outline-variant flex flex-col sm:flex-row gap-3 items-start sm:items-center">
          <label className="relative flex-1 max-w-sm">
            <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-grey text-title-md">search</span>
            <input className="cb-search" placeholder="Search patients…" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
          </label>
          <div className="flex gap-2 ml-auto">
            <button onClick={load} className="cb-btn-icon w-10 h-10"><span className="material-symbols-outlined text-title-md">refresh</span></button>
            <button onClick={() => { setEditing(null); setShowForm(true); }} className="cb-btn-primary">
              <span className="material-symbols-outlined text-title-md">add</span> New
            </button>
          </div>
        </div>

        {loading ? <CBPageSpinner /> : data.patients.length === 0 ? (
          <CBEmpty title="No patients found" description="Register the first patient to get started."
            action={<button onClick={() => setShowForm(true)} className="cb-btn-primary"><span className="material-symbols-outlined">person_add</span> Register</button>} />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-outline-variant bg-surface-low">
                  <tr>
                    {['Patient','Date of Birth','Gender','Contact','Email','Actions'].map(h => (
                      <th key={h} className="cb-th">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.patients.map(p => (
                    <tr key={p.patient_id} className="cb-tr">
                      <td className="cb-td">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-primary-container flex items-center justify-center font-headline text-label-lg text-primary shrink-0">
                            {p.first_name[0]}{p.last_name[0]}
                          </div>
                          <div>
                            <p className="font-label text-label-lg text-deep-teal">{p.first_name} {p.last_name}</p>
                            <p className="font-mono text-mono-md text-muted-grey">#{p.patient_id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="cb-td">{p.date_of_birth}</td>
                      <td className="cb-td"><CBBadge>{p.gender}</CBBadge></td>
                      <td className="cb-td font-mono text-mono-md text-muted-grey">{p.phones || '—'}</td>
                      <td className="cb-td text-muted-grey">{p.email || '—'}</td>
                      <td className="cb-td">
                        <div className="flex gap-1">
                          <button onClick={() => navigate(`/admin/patients/${p.patient_id}`)} className="cb-btn-ghost py-1 px-2.5 gap-1"><span className="material-symbols-outlined text-body-md">visibility</span>View</button>
                          <button onClick={() => { setEditing(p); setShowForm(true); }} className="cb-btn-ghost py-1 px-2.5 gap-1"><span className="material-symbols-outlined text-body-md">edit</span>Edit</button>
                          <button onClick={() => setDeleting(p)} className="cb-btn-ghost py-1 px-2.5 gap-1 text-error hover:bg-error-container"><span className="material-symbols-outlined text-body-md">delete</span></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <CBPagination page={page} total={data.total} limit={LIMIT} onPageChange={setPage} />
          </>
        )}
      </div>

      <CBModal open={showForm} onClose={() => setShowForm(false)} title={editing ? 'Edit Patient' : 'Register Patient'} size="lg">
        <PatientForm patient={editing} onSave={() => { setShowForm(false); refresh(); }} onCancel={() => setShowForm(false)} />
      </CBModal>

      <CBModal open={!!deleting} onClose={() => setDeleting(null)} title="Delete Patient" size="sm">
        <p className="font-body text-body-md text-on-surface-variant mb-5">
          Delete <strong className="text-deep-teal">{deleting?.first_name} {deleting?.last_name}</strong>? This will permanently remove all their records.
        </p>
        <div className="flex justify-end gap-3">
          <button onClick={() => setDeleting(null)} className="cb-btn-secondary">Keep</button>
          <button onClick={() => handleDelete(deleting)} className="cb-btn-danger">
            <span className="material-symbols-outlined text-title-md">delete</span> Delete
          </button>
        </div>
      </CBModal>
    </div>
  );
}
