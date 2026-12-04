export default function CBEmpty({ title = 'No records found', description = '', action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
      <div className="w-14 h-14 rounded-full bg-primary-container flex items-center justify-center">
        <span className="material-symbols-outlined text-headline-md text-primary">inbox</span>
      </div>
      <p className="font-headline text-title-md text-deep-teal">{title}</p>
      {description && <p className="font-body text-body-md text-muted-grey max-w-xs">{description}</p>}
      {action}
    </div>
  );
}
