import { X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { Link } from 'react-router';
import { site } from '../../lib/content';
import { Button } from '../ui/Button';

export function MobileMenu({ isOpen, onClose, navItems, returnFocusRef, onNavClick }) {
  const drawerRef = useRef(null);
  const closeBtnRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;

    const returnFocusEl = returnFocusRef?.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 10);

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === 'Tab' && drawerRef.current) {
        const focusable = drawerRef.current.querySelectorAll(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
      returnFocusEl?.focus();
    };
  }, [isOpen, onClose, returnFocusRef]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 md:hidden" id="mobile-menu">
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-bg/80 backdrop-blur-sm"
      />
      <aside
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
        className="fixed top-0 right-0 flex h-full w-72 max-w-[82vw] flex-col justify-between border-l border-border bg-surface px-7 py-8 shadow-2xl"
      >
        <div className="flex justify-end">
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="rounded p-2 text-text transition-colors hover:text-accent"
          >
            <X className="h-6 w-6" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Mobile links" className="my-auto">
          <ol className="flex flex-col gap-6">
            {navItems.map((item) => (
              <li key={item.id}>
                <Link
                  to={`/#${item.id}`}
                  onClick={(event) => {
                    onNavClick(event, item.id);
                    onClose();
                  }}
                  className="flex flex-col gap-1 font-mono text-base text-heading transition-colors hover:text-accent"
                >
                  <span className="text-xs text-accent">{item.number}.</span>
                  <span>{item.label}</span>
                </Link>
              </li>
            ))}
          </ol>

          <div className="mt-10">
            <Button
              href={site.resume}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full"
              onClick={onClose}
            >
              Résumé
            </Button>
          </div>
        </nav>

        <div className="font-mono text-xs text-text/60">{site.location}</div>
      </aside>
    </div>
  );
}
