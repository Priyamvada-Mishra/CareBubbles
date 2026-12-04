import CBHero from '../components/ui/CBHero';

const DB_ROWS = [
  { key: 'DB_HOST',       value: 'localhost',      label: 'Host' },
  { key: 'DB_PORT',       value: '3306',           label: 'Port' },
  { key: 'DB_NAME',       value: 'hospital_ai_db', label: 'Database' },
  { key: 'DB_USER',       value: 'root',           label: 'User' },
  { key: 'DB_PASSWORD',   value: '••••••••',       label: 'Password',  redacted: true },
  { key: 'DB_CONNECTION', value: 'mysql2',         label: 'Driver' },
];

const STACK_ITEMS = [
  { icon: 'storage',          label: 'Database',  value: 'MySQL 8.0',       color: 'bg-soft-sky' },
  { icon: 'hub',              label: 'ORM / Driver', value: 'mysql2 (Node.js)', color: 'bg-soft-mint' },
  { icon: 'terminal',         label: 'Backend',   value: 'Node.js + Express', color: 'bg-lavender' },
  { icon: 'deployed_code',    label: 'Frontend',  value: 'React 18 + Vite',  color: 'bg-peach' },
  { icon: 'palette',          label: 'Styling',   value: 'Tailwind CSS v3',  color: 'bg-butter-yellow' },
  { icon: 'swap_horiz',       label: 'API',       value: 'REST / Axios',     color: 'bg-powder-pink' },
];

export default function Settings() {
  return (
    <div className="flex flex-col gap-6">
      <CBHero
        title="Settings"
        subtitle="Database configuration and project information."
        gradient="from-primary-container/45 via-warm-ivory to-soft-sky/45"
        icon={
          <div className="w-16 h-16 rounded-2xl bg-primary-container flex items-center justify-center">
            <span className="material-symbols-outlined text-display-sm text-deep-teal" style={{ fontVariationSettings: "'FILL' 1" }}>settings</span>
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Database Connection */}
        <div className="cb-card overflow-hidden">
          <div className="px-6 py-4 border-b border-outline-variant flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-soft-sky flex items-center justify-center">
              <span className="material-symbols-outlined text-title-md text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>database</span>
            </div>
            <div>
              <h3 className="font-headline text-title-md text-deep-teal">Database Connection</h3>
              <p className="font-body text-body-sm text-muted-grey">MySQL configuration from .env</p>
            </div>
            <div className="ml-auto flex items-center gap-1.5 px-3 py-1 rounded-full bg-soft-mint">
              <span className="w-2 h-2 rounded-full bg-primary" />
              <span className="font-label text-label-sm text-on-primary-container">Connected</span>
            </div>
          </div>

          <div className="p-5 space-y-1">
            {DB_ROWS.map(row => (
              <div key={row.key} className="flex items-center gap-4 py-3 border-b border-outline-variant last:border-0">
                <span className="font-mono text-mono-sm text-muted-grey w-32 shrink-0">{row.key}</span>
                <span className="font-body text-body-sm text-on-surface-variant w-24 shrink-0">{row.label}</span>
                <span className={`font-mono text-mono-md flex-1 ${row.redacted ? 'text-muted-grey tracking-widest' : 'text-deep-teal'}`}>
                  {row.value}
                </span>
              </div>
            ))}
          </div>

          <div className="px-6 py-4 border-t border-outline-variant bg-surface-low">
            <p className="font-body text-body-sm text-muted-grey">
              Connection details are loaded from <span className="font-mono text-mono-sm text-deep-teal">backend/.env</span>. Never commit secrets to version control.
            </p>
          </div>
        </div>

        {/* About */}
        <div className="flex flex-col gap-5">
          <div className="cb-card overflow-hidden">
            <div className="px-6 py-4 border-b border-outline-variant flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-lavender flex items-center justify-center">
                <span className="material-symbols-outlined text-title-md text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>info</span>
              </div>
              <h3 className="font-headline text-title-md text-deep-teal">About</h3>
            </div>

            <div className="p-5 space-y-4">
              <div className="flex items-center justify-between p-4 bg-gradient-to-br from-soft-mint/30 to-soft-sky/30 rounded-xl border border-outline-variant">
                <div>
                  <p className="font-headline text-headline-md text-deep-teal">CareBubbles</p>
                  <p className="font-body text-body-sm text-muted-grey">Hospital Management System</p>
                </div>
                <div className="text-right">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-container font-label text-label-md text-primary">
                    <span className="material-symbols-outlined text-body-sm" style={{ fontVariationSettings: "'FILL' 1" }}>new_releases</span>
                    v1.0.0
                  </span>
                </div>
              </div>

              {[
                { label: 'Course',   value: 'BCSC1003',         icon: 'school' },
                { label: 'Set',      value: 'Set 13',           icon: 'group_work' },
                { label: 'Project',  value: 'Hospital AI DB',   icon: 'folder_special' },
                { label: 'Version',  value: '1.0.0',            icon: 'tag' },
              ].map(item => (
                <div key={item.label} className="flex items-center gap-3 py-2 border-b border-outline-variant last:border-0">
                  <span className="material-symbols-outlined text-body-md text-muted-grey" style={{ fontVariationSettings: "'FILL' 1" }}>{item.icon}</span>
                  <span className="font-body text-body-md text-on-surface-variant w-24 shrink-0">{item.label}</span>
                  <span className="font-label text-label-lg text-deep-teal">{item.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Tech Stack */}
          <div className="cb-card overflow-hidden">
            <div className="px-6 py-4 border-b border-outline-variant flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-peach flex items-center justify-center">
                <span className="material-symbols-outlined text-title-md text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>layers</span>
              </div>
              <h3 className="font-headline text-title-md text-deep-teal">Tech Stack</h3>
            </div>
            <div className="p-5 grid grid-cols-2 gap-3">
              {STACK_ITEMS.map(item => (
                <div key={item.label} className={`flex items-center gap-3 p-3 ${item.color}/30 rounded-xl`}>
                  <div className={`w-8 h-8 rounded-lg ${item.color} flex items-center justify-center shrink-0`}>
                    <span className="material-symbols-outlined text-body-md text-deep-teal" style={{ fontVariationSettings: "'FILL' 1" }}>{item.icon}</span>
                  </div>
                  <div className="min-w-0">
                    <p className="font-label text-label-sm text-muted-grey">{item.label}</p>
                    <p className="font-body text-body-sm text-deep-teal truncate">{item.value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
