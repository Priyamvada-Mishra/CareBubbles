import { useEffect, useState } from 'react';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { dashboardApi } from '../services/api';
import CBStatCard from '../components/ui/CBStatCard';
import CBBadge from '../components/ui/CBBadge';
import CBHero from '../components/ui/CBHero';
import { CBPageSpinner } from '../components/ui/CBSpinner';

const COLORS = ['#C9E9D8','#A8DCD5','#C8E7F9','#DDD5F7','#FFD8C8','#FFF0B5','#F6B7AE'];
const ACTIVE_COLOR = '#345E5A';

function fmt(n) { return Number(n||0).toLocaleString('en-IN'); }
function fmtRs(n) { return '₹'+Number(n||0).toLocaleString('en-IN'); }

export default function Dashboard() {
  const [stats, setStats]   = useState(null);
  const [charts, setCharts] = useState(null);
  const [recent, setRecent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState(null);

  async function load() {
    setLoading(true); setError(null);
    try {
      const [s, c, r] = await Promise.all([
        dashboardApi.getStats(),
        dashboardApi.getCharts(),
        dashboardApi.getRecent(),
      ]);
      setStats(s.data); setCharts(c.data); setRecent(r.data);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }

  useEffect(() => { load(); }, []);

  if (loading) return <CBPageSpinner />;
  if (error) return (
    <div className="cb-card p-10 text-center">
      <span className="material-symbols-outlined text-display-lg text-soft-coral mb-3 block">error</span>
      <p className="font-label text-label-lg text-error mb-4">{error}</p>
      <button onClick={load} className="cb-btn-primary">
        <span className="material-symbols-outlined text-title-md">refresh</span> Retry
      </button>
    </div>
  );

  return (
    <div className="flex flex-col gap-7">
      {/* Hero */}
      <CBHero
        title="Good day! Hospital Overview"
        subtitle="Here's what's happening across CareBubbles today."
        gradient="from-soft-mint/50 via-warm-ivory to-soft-sky/50"
        icon={
          <svg width="80" height="80" viewBox="0 0 80 80" fill="none" aria-hidden="true">
            <circle cx="40" cy="40" r="36" fill="#C9E9D8" opacity="0.7"/>
            <path d="M22 68C22 56 29 51 40 51C51 51 58 56 58 68H22Z" fill="#A8DCD5"/>
            <circle cx="40" cy="34" r="17" fill="#FFFCF7" stroke="#E8EEEC" strokeWidth="2"/>
            <circle cx="40" cy="17.5" r="5" fill="#C8E7F9" stroke="#345E5A" strokeWidth="1.5"/>
            <circle cx="34" cy="33" r="2.2" fill="#345E5A"/>
            <circle cx="46" cy="33" r="2.2" fill="#345E5A"/>
            <circle cx="30" cy="37" r="3" fill="#F6B7AE" opacity="0.65"/>
            <circle cx="50" cy="37" r="3" fill="#F6B7AE" opacity="0.65"/>
            <path d="M35.5 40.5C37 42.5 43 42.5 44.5 40.5" stroke="#345E5A" strokeWidth="2" strokeLinecap="round"/>
            <path d="M31 52C31 56 34.5 58 40 58C45.5 58 49 56 49 52" stroke="#345E5A" strokeWidth="1.8" strokeLinecap="round"/>
            <circle cx="40" cy="58" r="3.5" fill="#FFF0B5" stroke="#345E5A" strokeWidth="1.5"/>
          </svg>
        }
      >
        <button onClick={load} className="cb-btn-secondary hidden lg:flex">
          <span className="material-symbols-outlined text-title-md">refresh</span> Refresh
        </button>
      </CBHero>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <CBStatCard icon="groups"           label="Total Patients"       value={fmt(stats.total_patients)}     bg="bg-peach"            iconColor="text-primary" />
        <CBStatCard icon="stethoscope"      label="Total Doctors"        value={fmt(stats.total_doctors)}      bg="bg-lavender"         iconColor="text-primary" />
        <CBStatCard icon="calendar_month"   label="Today's Appointments" value={fmt(stats.today_appointments)} bg="bg-soft-sky"         iconColor="text-primary" />
        <CBStatCard icon="airline_seat_individual_suite" label="Active Admissions" value={fmt(stats.active_admissions)} bg="bg-butter-yellow" iconColor="text-primary" />
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <CBStatCard icon="bed"              label="Available Rooms"      value={fmt(stats.available_rooms)}    bg="bg-soft-mint"        iconColor="text-primary" sub={`${fmt(stats.occupied_rooms)} occupied`} />
        <CBStatCard icon="biotech"          label="Pending Lab Tests"    value={fmt(stats.pending_lab_tests)}  bg="bg-soft-coral"       iconColor="text-primary" />
        <CBStatCard icon="payments"         label="Total Revenue"        value={fmtRs(stats.total_revenue)}    bg="bg-primary-container" iconColor="text-primary" sub={`${fmtRs(stats.today_revenue)} today`} />
        <CBStatCard icon="door_open"        label="Occupied Rooms"       value={fmt(stats.occupied_rooms)}     bg="bg-powder-pink"      iconColor="text-primary" />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="cb-card p-5">
          <h3 className="font-headline text-title-md text-deep-teal mb-4">Appointment Trend (30 days)</h3>
          {charts.apptTrend?.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={charts.apptTrend} margin={{ top:2, right:10, left:-20, bottom:0 }}>
                <defs>
                  <linearGradient id="gTeal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#345E5A" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#345E5A" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8EEEC"/>
                <XAxis dataKey="label" tick={{ fontSize:10, fontFamily:'DM Sans' }} tickLine={false}/>
                <YAxis tick={{ fontSize:10 }} tickLine={false} axisLine={false}/>
                <Tooltip contentStyle={{ borderRadius:12, fontSize:12, border:'1px solid #E8EEEC' }}/>
                <Area type="monotone" dataKey="total" stroke="#345E5A" fill="url(#gTeal)" strokeWidth={2} name="Total"/>
                <Area type="monotone" dataKey="completed" stroke="#A8DCD5" strokeWidth={1.5} fill="none" name="Completed"/>
              </AreaChart>
            </ResponsiveContainer>
          ) : <div className="h-56 flex items-center justify-center text-muted-grey text-body-md">No data yet</div>}
        </div>

        <div className="cb-card p-5">
          <h3 className="font-headline text-title-md text-deep-teal mb-4">Revenue Trend (30 days)</h3>
          {charts.revenueTrend?.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={charts.revenueTrend} margin={{ top:2, right:10, left:-10, bottom:0 }}>
                <defs>
                  <linearGradient id="gSky" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#C8E7F9" stopOpacity={0.6}/>
                    <stop offset="95%" stopColor="#C8E7F9" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8EEEC"/>
                <XAxis dataKey="label" tick={{ fontSize:10 }} tickLine={false}/>
                <YAxis tick={{ fontSize:10 }} tickLine={false} axisLine={false} tickFormatter={v=>`₹${v/1000}k`}/>
                <Tooltip contentStyle={{ borderRadius:12, fontSize:12, border:'1px solid #E8EEEC' }}
                  formatter={v=>[`₹${Number(v).toLocaleString()}`,'Revenue']}/>
                <Area type="monotone" dataKey="revenue" stroke="#2D4A59" fill="url(#gSky)" strokeWidth={2}/>
              </AreaChart>
            </ResponsiveContainer>
          ) : <div className="h-56 flex items-center justify-center text-muted-grey text-body-md">No data yet</div>}
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="cb-card p-5">
          <h3 className="font-headline text-title-md text-deep-teal mb-4">By Department</h3>
          {charts.apptByDept?.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={charts.apptByDept} layout="vertical" margin={{ top:0, right:10, left:10, bottom:0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8EEEC" horizontal={false}/>
                <XAxis type="number" tick={{ fontSize:10 }} tickLine={false} axisLine={false}/>
                <YAxis dataKey="name" type="category" tick={{ fontSize:9 }} tickLine={false} width={88}/>
                <Tooltip contentStyle={{ borderRadius:12, fontSize:12, border:'1px solid #E8EEEC' }}/>
                <Bar dataKey="value" fill="#C9E9D8" radius={[0,8,8,0]} name="Appointments">
                  {charts.apptByDept.map((_,i) => <Cell key={i} fill={COLORS[i%COLORS.length]}/>)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : <div className="h-56 flex items-center justify-center text-muted-grey text-body-md">No data</div>}
        </div>

        <div className="cb-card p-5">
          <h3 className="font-headline text-title-md text-deep-teal mb-4">Payment Status</h3>
          {charts.paymentDist?.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={charts.paymentDist} cx="50%" cy="50%" innerRadius={55} outerRadius={80}
                  dataKey="value" nameKey="name" paddingAngle={3}>
                  {charts.paymentDist.map((_,i) => <Cell key={i} fill={COLORS[i%COLORS.length]}/>)}
                </Pie>
                <Tooltip contentStyle={{ borderRadius:12, fontSize:12, border:'1px solid #E8EEEC' }}/>
                <Legend iconSize={10} wrapperStyle={{ fontSize:11, fontFamily:'DM Sans' }}/>
              </PieChart>
            </ResponsiveContainer>
          ) : <div className="h-56 flex items-center justify-center text-muted-grey text-body-md">No data</div>}
        </div>

        <div className="cb-card p-5">
          <h3 className="font-headline text-title-md text-deep-teal mb-4">Revenue by Service</h3>
          {charts.serviceRevenue?.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={charts.serviceRevenue} margin={{ top:0, right:10, left:-20, bottom:0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8EEEC"/>
                <XAxis dataKey="name" tick={{ fontSize:9 }} tickLine={false}/>
                <YAxis tick={{ fontSize:10 }} tickLine={false} axisLine={false} tickFormatter={v=>`₹${v/1000}k`}/>
                <Tooltip contentStyle={{ borderRadius:12, fontSize:12 }}
                  formatter={v=>[`₹${Number(v).toLocaleString()}`,'Revenue']}/>
                <Bar dataKey="value" radius={[8,8,0,0]}>
                  {charts.serviceRevenue.map((_,i) => <Cell key={i} fill={COLORS[i%COLORS.length]}/>)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : <div className="h-56 flex items-center justify-center text-muted-grey text-body-md">No data</div>}
        </div>
      </div>

      {/* Recent tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Today's Appointments */}
        <div className="cb-card overflow-hidden">
          <div className="px-5 py-4 border-b border-outline-variant flex items-center gap-2">
            <span className="material-symbols-outlined text-title-md text-primary" style={{fontVariationSettings:"'FILL' 1"}}>calendar_today</span>
            <h3 className="font-headline text-title-md text-deep-teal">Today's Appointments</h3>
          </div>
          {recent?.todayAppointments?.length > 0 ? recent.todayAppointments.map(a => (
            <div key={a.appointment_id} className="px-5 py-3 flex items-center justify-between gap-3 border-b border-outline-variant last:border-0 hover:bg-surface-low transition-colors">
              <div className="min-w-0">
                <p className="font-label text-label-lg text-deep-teal truncate">{a.patient_name}</p>
                <p className="font-body text-body-sm text-muted-grey">{a.doctor_name} · {a.appointment_time?.slice(0,5)}</p>
              </div>
              <CBBadge>{a.appointment_status}</CBBadge>
            </div>
          )) : <p className="px-5 py-8 font-body text-body-md text-muted-grey text-center">No appointments today</p>}
        </div>

        {/* Recent Payments */}
        <div className="cb-card overflow-hidden">
          <div className="px-5 py-4 border-b border-outline-variant flex items-center gap-2">
            <span className="material-symbols-outlined text-title-md text-primary" style={{fontVariationSettings:"'FILL' 1"}}>payments</span>
            <h3 className="font-headline text-title-md text-deep-teal">Recent Payments</h3>
          </div>
          {recent?.recentPayments?.map(p => (
            <div key={p.payment_id} className="px-5 py-3 flex items-center justify-between gap-3 border-b border-outline-variant last:border-0 hover:bg-surface-low transition-colors">
              <div className="min-w-0">
                <p className="font-label text-label-lg text-deep-teal truncate">{p.patient_name}</p>
                <p className="font-body text-body-sm text-muted-grey">{p.service_type} · {p.payment_mode}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="font-label text-label-lg text-deep-teal tabular-nums">₹{Number(p.amount).toLocaleString()}</p>
                <CBBadge>{p.payment_status}</CBBadge>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Patients + Active Admissions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="cb-card overflow-hidden">
          <div className="px-5 py-4 border-b border-outline-variant flex items-center gap-2">
            <span className="material-symbols-outlined text-title-md text-primary" style={{fontVariationSettings:"'FILL' 1"}}>person_add</span>
            <h3 className="font-headline text-title-md text-deep-teal">Recent Patients</h3>
          </div>
          {recent?.recentPatients?.map(p => (
            <div key={p.patient_id} className="px-5 py-3 flex items-center gap-3 border-b border-outline-variant last:border-0">
              <div className="w-9 h-9 rounded-full bg-primary-container flex items-center justify-center font-headline text-label-lg text-primary shrink-0">
                {p.full_name[0]}
              </div>
              <div>
                <p className="font-label text-label-lg text-deep-teal">{p.full_name}</p>
                <p className="font-body text-body-sm text-muted-grey">{p.gender}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="cb-card overflow-hidden">
          <div className="px-5 py-4 border-b border-outline-variant flex items-center gap-2">
            <span className="material-symbols-outlined text-title-md text-primary" style={{fontVariationSettings:"'FILL' 1"}}>airline_seat_individual_suite</span>
            <h3 className="font-headline text-title-md text-deep-teal">Active Admissions</h3>
          </div>
          {recent?.recentAdmissions?.length > 0 ? recent.recentAdmissions.map(a => (
            <div key={a.admission_id} className="px-5 py-3 flex items-center justify-between gap-3 border-b border-outline-variant last:border-0">
              <div className="min-w-0">
                <p className="font-label text-label-lg text-deep-teal truncate">{a.patient_name}</p>
                <p className="font-body text-body-sm text-muted-grey">Room {a.room_number || 'Not allocated'} · {a.admission_date}</p>
              </div>
              <CBBadge>{a.admission_status}</CBBadge>
            </div>
          )) : <p className="px-5 py-8 font-body text-body-md text-muted-grey text-center">No active admissions</p>}
        </div>
      </div>
    </div>
  );
}
