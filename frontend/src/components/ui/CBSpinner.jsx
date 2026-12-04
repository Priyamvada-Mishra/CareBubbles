export default function CBSpinner({ size = 'sm' }) {
  const s = { sm: 'w-4 h-4 border-2', md: 'w-6 h-6 border-2', lg: 'w-10 h-10 border-[3px]' }[size];
  return <div className={`${s} border-primary-container border-t-primary rounded-full animate-spin`} />;
}

export function CBPageSpinner() {
  return (
    <div className="flex flex-col items-center justify-center h-64 gap-3">
      <div className="w-10 h-10 border-[3px] border-primary-container border-t-primary rounded-full animate-spin" />
      <p className="font-body text-body-md text-muted-grey">Loading…</p>
    </div>
  );
}
