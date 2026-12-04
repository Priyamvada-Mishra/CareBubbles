import { CBHeroBubbles } from './CBIllustrations';

/**
 * Hero banner used at the top of every page.
 * gradient: Tailwind class string for the bg-gradient
 */
export default function CBHero({ title, subtitle, icon, gradient = 'from-soft-mint/50 via-warm-ivory to-soft-sky/50', children }) {
  return (
    <section className={`rounded-xl bg-gradient-to-br ${gradient} border border-outline-variant p-6 cb-card-shadow flex items-center justify-between gap-6 relative overflow-hidden`}>
      <CBHeroBubbles />
      <div className="relative z-10 flex items-center gap-5">
        {icon && (
          <div className="shrink-0 animate-cb-float">
            {icon}
          </div>
        )}
        <div>
          <h2 className="font-headline text-headline-md text-deep-teal">{title}</h2>
          {subtitle && <p className="font-body text-body-md text-on-surface-variant mt-0.5">{subtitle}</p>}
        </div>
      </div>
      {children && <div className="relative z-10 shrink-0">{children}</div>}
    </section>
  );
}
