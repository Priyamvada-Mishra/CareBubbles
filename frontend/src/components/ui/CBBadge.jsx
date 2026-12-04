/**
 * CareBubbles status badge — pill-shaped with pastel fills.
 */
const STATUS_MAP = {
  // Appointments
  Scheduled:    'bg-soft-sky text-on-tertiary-container',
  Completed:    'bg-soft-mint text-on-primary-container',
  Cancelled:    'bg-error-container text-on-error-container',
  'No-Show':    'bg-butter-yellow text-on-warning-container',
  Upcoming:     'bg-butter-yellow text-on-warning-container',
  // Admissions
  Active:       'bg-soft-sky text-on-tertiary-container',
  Discharged:   'bg-soft-mint text-on-primary-container',
  Transferred:  'bg-lavender text-on-surface',
  // Rooms
  Available:    'bg-soft-mint text-on-primary-container',
  Occupied:     'bg-peach text-on-surface',
  'Under Maintenance': 'bg-butter-yellow text-on-warning-container',
  // Payments
  Paid:         'bg-soft-mint text-on-primary-container',
  Pending:      'bg-butter-yellow text-on-warning-container',
  Failed:       'bg-error-container text-on-error-container',
  Refunded:     'bg-soft-sky text-on-tertiary-container',
  // Lab
  Requested:    'bg-soft-sky text-on-tertiary-container',
  'In Progress':'bg-butter-yellow text-on-warning-container',
  // Severity
  Mild:         'bg-soft-mint text-on-primary-container',
  Moderate:     'bg-butter-yellow text-on-warning-container',
  Severe:       'bg-peach text-on-surface',
  Critical:     'bg-error-container text-on-error-container',
  // Gender
  Male:         'bg-soft-sky text-on-tertiary-container',
  Female:       'bg-powder-pink text-on-surface',
  Other:        'bg-lavender text-on-surface',
  // Defaults
  default:      'bg-primary-container text-on-primary-container',
};

export default function CBBadge({ children, className = '' }) {
  const cls = STATUS_MAP[children] || STATUS_MAP.default;
  return (
    <span className={`cb-badge ${cls} ${className}`}>{children}</span>
  );
}
