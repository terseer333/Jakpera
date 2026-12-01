import { Menu } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { useActiveSection } from '../../hooks/useActiveSection';
import { site } from '../../lib/content';
import { Button } from '../ui/Button';
import { MobileMenu } from './MobileMenu';

const NAV_ITEMS = [
  { id: 'about', number: '01', label: 'About' },
  { id: 'journey', number: '02', label: 'Journey' },
  { id: 'work', number: '03', label: 'Work' },
  { id: 'contact', number: '04', label: 'Contact' },
];

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const lastScrollY = useRef(0);
  const menuToggleRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();
  const isHome = location.pathname === '/';
  const activeSection = useActiveSection(isHome);

  useEffect(() => {
    const onScroll = () => {
      const currentY = window.scrollY;
      setScrolled(currentY > 50);

      if (currentY > 100 && currentY > lastScrollY.current && !menuOpen) {
        setHidden(true);
      } else if (currentY < lastScrollY.current || currentY <= 100) {
        setHidden(false);
      }

      lastScrollY.current = currentY;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [menuOpen]);

  const handleNavClick = useCallback(
    (event, sectionId) => {
      if (isHome) {
        const target = document.getElementById(sectionId);
        if (target) {
          event.preventDefault();
          target.scrollIntoView({ behavior: 'smooth' });
          window.history.replaceState(null, '', `/#${sectionId}`);
        }
      } else {
        event.preventDefault();
        navigate(`/#${sectionId}`);
      }
    },
    [isHome, navigate]
  );

  const handleLogoClick = (event) => {
    if (isHome) {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      window.history.replaceState(null, '', '/');
    }
  };

  return (
    <>
      <header
        className={`fixed top-0 right-0 left-0 z-40 transition-all duration-300 ${
          hidden ? '-translate-y-full' : 'translate-y-0'
        } ${
          scrolled
            ? 'border-b border-border/70 bg-bg/85 shadow-lg backdrop-blur-md'
            : 'bg-transparent'
        }`}
      >
        <div className="mx-auto flex h-20 max-w-6xl items-center justify-between px-6 md:px-12">
          <Link
            to="/"
            onClick={handleLogoClick}
            aria-label={`${site.name} — Back to top`}
            className="group inline-flex items-center gap-3"
          >
            <svg
              width="40"
              height="40"
              viewBox="0 0 64 64"
              fill="none"
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:-translate-y-0.5"
            >
              <path
                d="M16 8H48L56 16V48L48 56H16L8 48V16L16 8Z"
                className="fill-bg stroke-accent transition-colors group-hover:fill-accent-soft"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <path
                d="M25 20H39V36.5C39 41.7467 34.7467 46 29.5 46C25.5 46 22.5 43.8 21.5 40.5"
                stroke="#FFB547"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="hidden font-mono text-xs tracking-wider text-heading/90 uppercase sm:inline">
              Jakpera
            </span>
          </Link>

          <nav aria-label="Primary navigation" className="hidden items-center gap-7 md:flex">
            <ol className="flex items-center gap-7">
              {NAV_ITEMS.map((item) => {
                const isActive = isHome && activeSection === item.id;
                return (
                  <li key={item.id}>
                    <Link
                      to={`/#${item.id}`}
                      onClick={(event) => handleNavClick(event, item.id)}
                      className={`font-mono text-xs tracking-wide transition-colors duration-200 ${
                        isActive ? 'text-accent' : 'text-heading hover:text-accent'
                      }`}
                    >
                      <span className="mr-1 text-accent">{item.number}.</span>
                      <span>{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ol>

            <Button
              href={site.resume}
              target="_blank"
              rel="noopener noreferrer"
              size="sm"
            >
              Résumé
            </Button>
          </nav>

          <button
            ref={menuToggleRef}
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            className="rounded p-2 text-accent transition-colors hover:bg-accent-soft md:hidden"
          >
            <Menu className="h-6 w-6" aria-hidden="true" />
          </button>
        </div>
      </header>

      <MobileMenu
        isOpen={menuOpen}
        onClose={() => setMenuOpen(false)}
        navItems={NAV_ITEMS}
        returnFocusRef={menuToggleRef}
        onNavClick={handleNavClick}
      />
    </>
  );
}
