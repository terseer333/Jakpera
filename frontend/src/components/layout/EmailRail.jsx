import { isTodoValue, site } from '../../lib/content';

export function EmailRail() {
  const hasRealEmail = !isTodoValue(site.email) && site.email.includes('@');
  const href = hasRealEmail ? `mailto:${site.email}` : '/#contact';

  return (
    <aside
      aria-label="Email contact"
      className="fixed right-6 bottom-0 z-20 hidden flex-col items-center md:flex lg:right-10"
    >
      <a
        href={href}
        className="mb-5 font-mono text-xs tracking-widest text-text transition-all duration-200 [writing-mode:vertical-rl] hover:-translate-y-[3px] hover:text-accent"
      >
        {site.email}
      </a>
      <div aria-hidden="true" className="h-24 w-px bg-border" />
    </aside>
  );
}
