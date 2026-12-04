export default function StatCard({ icon, title, value, subtitle, color = 'primary', trend }) {
  const colors = {
    primary:  'bg-primary-50 text-primary-600',
    emerald:  'bg-emerald-50 text-emerald-600',
    blue:     'bg-blue-50 text-blue-600',
    amber:    'bg-amber-50 text-amber-600',
    red:      'bg-red-50 text-red-600',
    purple:   'bg-purple-50 text-purple-600',
    teal:     'bg-teal-50 text-teal-600',
  };

  return (
    <div className="card p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">{title}</p>
          <p className="text-2xl font-bold text-navy-800 mt-1">{value ?? '—'}</p>
          {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
        </div>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${colors[color]}`}>
          {icon}
        </div>
      </div>
      {trend && <div className="mt-3 pt-3 border-t border-slate-100 text-xs text-slate-500">{trend}</div>}
    </div>
  );
}
