import { site } from '../../lib/content';
import { SocialLinks } from './SocialRail';

export function Footer() {
  return (
    <footer className="border-t border-border/60 py-10 text-center">
      <div className="mx-auto flex max-w-[1000px] flex-col items-center gap-4 px-6">
        <div className="md:hidden">
          <SocialLinks />
        </div>

        <p className="font-mono text-xs text-text">
          Designed &amp; built by <span className="text-heading">{site.name}</span>
        </p>

        <p className="font-mono text-xs text-text/80">
          Design inspired by{' '}
          <a
            href="https://brittanychiang.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent underline decoration-accent/40 underline-offset-4 transition-colors hover:decoration-accent"
          >
            Brittany Chiang
          </a>
        </p>
      </div>
    </footer>
  );
}
