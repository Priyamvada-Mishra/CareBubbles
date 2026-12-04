import { useState, useCallback } from 'react';
import { dbmsApi } from '../services/api';
import CBHero from '../components/ui/CBHero';
import CBBadge from '../components/ui/CBBadge';
import CBSpinner from '../components/ui/CBSpinner';
import CBEmpty from '../components/ui/CBEmpty';
import { useCBToast } from '../components/ui/CBToast';

const QUERIES = [
  {
    id: 1,
    key: 'q1',
    label: 'Q1',
    title: 'Doctor–Patient Encounter Count',
    description: 'Counts distinct patients each doctor has treated via completed appointments, ordered by most patients.',
    sql: `SELECT
  d.doctor_id,
  d.full_name AS doctor_name,
  d.specialization,
  dept.department_name,
  COUNT(DISTINCT a.patient_id) AS distinct_patients_treated
FROM doctors d
JOIN appointments a
  ON d.doctor_id = a.doctor_id
  AND a.appointment_status = 'Completed'
JOIN departments dept
  ON d.department_id = dept.department_id
GROUP BY d.doctor_id, d.full_name, d.specialization, dept.department_name
ORDER BY distinct_patients_treated DESC;`,
    columns: [
      { key: 'doctor_id',               label: 'ID',                       mono: true, prefix: 'D' },
      { key: 'doctor_name',             label: 'Doctor Name' },
      { key: 'specialization',          label: 'Specialization' },
      { key: 'department_name',         label: 'Department' },
      { key: 'distinct_patients_treated', label: 'Distinct Patients Treated', numeric: true },
    ],
  },
  {
    id: 2,
    key: 'q2',
    label: 'Q2',
    title: 'Highest Avg Consultation Fee by Department',
    description: 'Ranks departments by average consultation fee across completed appointments.',
    sql: `SELECT
  dept.department_id,
  dept.department_name,
  AVG(a.consultation_fee) AS avg_consultation_fee,
  COUNT(a.appointment_id) AS completed_appointments
FROM departments dept
JOIN doctors d
  ON dept.department_id = d.department_id
JOIN appointments a
  ON d.doctor_id = a.doctor_id
  AND a.appointment_status = 'Completed'
GROUP BY dept.department_id, dept.department_name
ORDER BY avg_consultation_fee DESC;`,
    columns: [
      { key: 'department_id',          label: 'ID',                      mono: true, prefix: 'Dept' },
      { key: 'department_name',        label: 'Department Name' },
      { key: 'avg_consultation_fee',   label: 'Avg Consultation Fee (₹)', numeric: true, currency: true },
      { key: 'completed_appointments', label: 'Completed Appointments',   numeric: true },
    ],
  },
  {
    id: 3,
    key: 'q3',
    label: 'Q3',
    title: 'Patients with 3+ Department Consultations',
    description: 'Finds patients who have had appointments in three or more distinct departments.',
    sql: `SELECT
  p.patient_id,
  CONCAT(p.first_name, ' ', p.last_name) AS patient_name,
  p.gender,
  p.email,
  COUNT(DISTINCT d.department_id) AS departments_consulted
FROM patients p
JOIN appointments a
  ON p.patient_id = a.patient_id
JOIN doctors d
  ON a.doctor_id = d.doctor_id
GROUP BY p.patient_id, p.first_name, p.last_name, p.gender, p.email
HAVING COUNT(DISTINCT d.department_id) >= 3
ORDER BY departments_consulted DESC;`,
    columns: [
      { key: 'patient_id',           label: 'ID',                    mono: true, prefix: 'P' },
      { key: 'patient_name',         label: 'Patient Name' },
      { key: 'gender',               label: 'Gender',                badge: true },
      { key: 'email',                label: 'Email',                 muted: true },
      { key: 'departments_consulted', label: 'Departments Consulted', numeric: true },
    ],
  },
];

const API_FNS = {
  q1: () => dbmsApi.doctorPatientCount(),
  q2: () => dbmsApi.highestAvgConsultationFee(),
  q3: () => dbmsApi.threeDepartments(),
};

function QueryCard({ query, results, loading, error, onRun }) {
  return (
    <div className="cb-card overflow-hidden">
      {/* Card header */}
      <div className="px-6 py-4 border-b border-outline-variant flex items-start gap-4">
        <div className="w-10 h-10 rounded-full bg-primary-container flex items-center justify-center shrink-0">
          <span className="font-headline text-label-lg text-primary">{query.label}</span>
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-headline text-title-md text-deep-teal">{query.title}</h3>
          <p className="font-body text-body-sm text-on-surface-variant mt-0.5">{query.description}</p>
        </div>
        <button onClick={onRun} disabled={loading} className="cb-btn-primary shrink-0">
          {loading
            ? <CBSpinner />
            : <span className="material-symbols-outlined text-title-md" style={{ fontVariationSettings: "'FILL' 1" }}>play_arrow</span>
          }
          {loading ? 'Running…' : 'Run Query'}
        </button>
      </div>

      {/* SQL block */}
      <div className="px-6 py-4 border-b border-outline-variant">
        <p className="font-label text-label-sm text-muted-grey uppercase tracking-wide mb-2">SQL</p>
        <div className="bg-surface-low rounded-lg p-4 overflow-x-auto">
          <pre className="font-mono text-mono-sm text-deep-teal whitespace-pre leading-relaxed">{query.sql}</pre>
        </div>
      </div>

      {/* Results */}
      <div className="px-6 py-4">
        {loading ? (
          <div className="flex items-center gap-2 py-4 justify-center">
            <CBSpinner size="md" />
            <span className="font-body text-body-md text-muted-grey">Executing query…</span>
          </div>
        ) : error ? (
          <div className="flex items-center gap-3 p-4 bg-error-container/40 rounded-xl">
            <span className="material-symbols-outlined text-title-md text-error">error</span>
            <p className="font-body text-body-md text-on-error-container">{error}</p>
          </div>
        ) : !results ? (
          <CBEmpty
            title="Query not run yet"
            description="Click Run Query to execute this SQL against the database."
          />
        ) : results.length === 0 ? (
          <CBEmpty title="No results" description="The query returned zero rows." />
        ) : (
          <>
            <div className="flex items-center gap-2 mb-3">
              <span className="material-symbols-outlined text-body-md text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>table_rows</span>
              <p className="font-label text-label-md text-on-surface-variant">
                {results.length} row{results.length !== 1 ? 's' : ''} returned
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr>
                    {query.columns.map(col => (
                      <th key={col.key} className="cb-th">{col.label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {results.map((row, i) => (
                    <tr key={i} className="cb-tr">
                      {query.columns.map(col => (
                        <td key={col.key} className="cb-td">
                          {col.badge ? (
                            <CBBadge>{row[col.key]}</CBBadge>
                          ) : col.currency ? (
                            <span className="font-body text-body-md tabular-nums text-deep-teal">
                              ₹{Number(row[col.key] || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </span>
                          ) : col.mono ? (
                            <span className="font-mono text-mono-sm text-muted-grey">{col.prefix}{row[col.key]}</span>
                          ) : col.numeric ? (
                            <span className="font-body text-body-md tabular-nums text-deep-teal font-semibold">{row[col.key]}</span>
                          ) : col.muted ? (
                            <span className="font-body text-body-sm text-muted-grey">{row[col.key] || '—'}</span>
                          ) : (
                            <span className="font-body text-body-md text-on-surface">{row[col.key] || '—'}</span>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function DBMSQueryResults() {
  const toast = useCBToast();
  const [state, setState] = useState({
    q1: { results: null, loading: false, error: null },
    q2: { results: null, loading: false, error: null },
    q3: { results: null, loading: false, error: null },
  });
  const [runningAll, setRunningAll] = useState(false);

  function setQ(key, patch) {
    setState(s => ({ ...s, [key]: { ...s[key], ...patch } }));
  }

  const runQuery = useCallback(async (key) => {
    setQ(key, { loading: true, error: null });
    try {
      const res = await API_FNS[key]();
      const rows = res.data || [];
      setQ(key, { results: rows, loading: false });
    } catch (err) {
      setQ(key, { error: err.message, loading: false });
      toast(`Query ${key.toUpperCase()} failed: ${err.message}`, 'error');
    }
  }, []);

  async function runAll() {
    setRunningAll(true);
    await Promise.allSettled(QUERIES.map(q => runQuery(q.key)));
    setRunningAll(false);
    toast('All queries executed', 'success');
  }

  return (
    <div className="flex flex-col gap-6">
      <CBHero
        title="DBMS Query Results"
        subtitle="Demonstrating advanced MySQL queries with JOINs, GROUP BY and HAVING."
        gradient="from-lavender/45 via-warm-ivory to-soft-sky/45"
        icon={
          <div className="w-16 h-16 rounded-2xl bg-lavender flex items-center justify-center">
            <span className="material-symbols-outlined text-display-sm text-deep-teal" style={{ fontVariationSettings: "'FILL' 1" }}>database</span>
          </div>
        }
      >
        <div className="flex items-center gap-3">
          <span className="rounded-full bg-soft-sky text-on-tertiary-container px-3 py-1 font-label text-label-md flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            MySQL Backend Ready
          </span>
          <button onClick={runAll} disabled={runningAll} className="cb-btn-primary">
            {runningAll
              ? <CBSpinner />
              : <span className="material-symbols-outlined text-title-md" style={{ fontVariationSettings: "'FILL' 1" }}>play_circle</span>
            }
            {runningAll ? 'Running All…' : 'Run All Queries'}
          </button>
        </div>
      </CBHero>

      <div className="flex flex-col gap-5">
        {QUERIES.map(query => (
          <QueryCard
            key={query.key}
            query={query}
            results={state[query.key].results}
            loading={state[query.key].loading}
            error={state[query.key].error}
            onRun={() => runQuery(query.key)}
          />
        ))}
      </div>
    </div>
  );
}
