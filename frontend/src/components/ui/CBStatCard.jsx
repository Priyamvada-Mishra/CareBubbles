/**
 * CareBubbles KPI stat card with pastel bg and icon in a circle.
 */
export default function CBStatCard({ icon, label, value, sub, bg = 'bg-primary-container', iconColor = 'text-primary' }) {
  return (
    <div className="cb-card p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <p className="font-label text-label-md text-on-surface-variant">{label}</p>
        <div className={`w-9 h-9 rounded-full ${bg} ${iconColor} flex items-center justify-center`}>
          <span className="material-symbols-outlined text-title-md" style={{ fontVariationSettings: "'FILL' 1" }}>{icon}</span>
        </div>
      </div>
      <div>
        <p className="font-headline text-headline-md text-deep-teal tabular-nums">{value ?? '—'}</p>
        {sub && <p className="font-body text-body-sm text-muted-grey mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}
