import { useEffect } from 'react';

export default function CBModal({ open, onClose, title, children, size = 'md' }) {
  const sizes = { sm: 'max-w-md', md: 'max-w-xl', lg: 'max-w-3xl', xl: 'max-w-5xl' };

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-dark-charcoal/30 backdrop-blur-sm" onClick={onClose} />
      <div className={`relative w-full ${sizes[size]} bg-surface-card rounded-xl border border-outline-variant flex flex-col max-h-[90vh] animate-fade-up`}
           style={{ boxShadow: '0 24px 48px -12px rgba(52,94,90,0.18)' }}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-outline-variant">
          <h2 className="font-headline text-title-md text-deep-teal">{title}</h2>
          <button onClick={onClose}
            className="inline-flex items-center justify-center w-8 h-8 rounded-full text-muted-grey hover:bg-primary-container hover:text-primary transition-colors">
            <span className="material-symbols-outlined text-title-md">close</span>
          </button>
        </div>
        <div className="overflow-y-auto flex-1 px-6 py-5">{children}</div>
      </div>
    </div>
  );
}
