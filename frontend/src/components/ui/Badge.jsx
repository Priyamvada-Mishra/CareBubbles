export default function Badge({ children, variant = 'default', className = '' }) {
  const variants = {
    default:    'bg-slate-100 text-slate-700',
    primary:    'bg-primary-100 text-primary-700',
    success:    'bg-emerald-100 text-emerald-700',
    warning:    'bg-amber-100 text-amber-700',
    danger:     'bg-red-100 text-red-700',
    info:       'bg-blue-100 text-blue-700',
    purple:     'bg-purple-100 text-purple-700',
    // Status-specific
    Scheduled:  'bg-blue-100 text-blue-700',
    Completed:  'bg-emerald-100 text-emerald-700',
    Cancelled:  'bg-red-100 text-red-700',
    'No-Show':  'bg-amber-100 text-amber-700',
    Active:     'bg-emerald-100 text-emerald-700',
    Discharged: 'bg-slate-100 text-slate-600',
    Transferred:'bg-blue-100 text-blue-700',
    Available:  'bg-emerald-100 text-emerald-700',
    Occupied:   'bg-red-100 text-red-700',
    'Under Maintenance': 'bg-amber-100 text-amber-700',
    Paid:       'bg-emerald-100 text-emerald-700',
    Pending:    'bg-amber-100 text-amber-700',
    Failed:     'bg-red-100 text-red-700',
    Refunded:   'bg-blue-100 text-blue-700',
    Requested:  'bg-blue-100 text-blue-700',
    'In Progress': 'bg-amber-100 text-amber-700',
    Mild:       'bg-emerald-100 text-emerald-700',
    Moderate:   'bg-amber-100 text-amber-700',
    Severe:     'bg-orange-100 text-orange-700',
    Critical:   'bg-red-100 text-red-700',
  };

  const cls = variants[children] || variants[variant] || variants.default;
  return (
    <span className={`badge ${cls} ${className}`}>{children}</span>
  );
}
