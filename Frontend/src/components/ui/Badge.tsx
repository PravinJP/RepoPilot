export function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center px-2 py-1 rounded-sm bg-surface border border-outline text-muted">
      <span className="font-code text-[11px] uppercase tracking-wider">{children}</span>
    </span>
  );
}