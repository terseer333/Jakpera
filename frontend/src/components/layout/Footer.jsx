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
      </div>
    </footer>
  );
}
