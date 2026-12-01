export function Tag({ children, className = '' }) {
  return (
    <span
      className={`inline-flex items-center rounded border border-border bg-surface px-2.5 py-0.5 font-mono text-xs text-text ${className}`}
    >
      {children}
    </span>
  );
}
