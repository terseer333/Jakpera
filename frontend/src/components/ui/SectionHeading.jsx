export function SectionHeading({ number, title, id, className = '' }) {
  return (
    <div className={`mb-10 flex items-center gap-4 ${className}`}>
      <h2
        id={id}
        className="flex shrink-0 items-baseline gap-2.5 font-heading text-[clamp(26px,5vw,32px)] font-bold tracking-tight text-heading"
      >
        <span className="font-mono text-lg font-normal text-accent sm:text-xl">{number}.</span>
        <span>{title}</span>
      </h2>
      <div aria-hidden="true" className="h-px w-full max-w-xs bg-border" />
    </div>
  );
}
