import { motion as Motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

const SESSION_KEY = 'jakpera_intro_seen';

export function Loader({ onComplete }) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    try {
      return sessionStorage.getItem(SESSION_KEY) !== '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (prefersReducedMotion || !visible) {
      if (visible) setVisible(false);
      onComplete?.();
      return undefined;
    }

    const dismiss = () => {
      try {
        sessionStorage.setItem(SESSION_KEY, '1');
      } catch {
        // Ignore storage errors in restricted contexts
      }
      setVisible(false);
      onComplete?.();
    };

    const timer = setTimeout(dismiss, 1400);
    const onKeyDown = (event) => {
      if (event.key === 'Escape') dismiss();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [prefersReducedMotion, visible, onComplete]);

  if (!visible || prefersReducedMotion) return null;

  const handleSkip = () => {
    try {
      sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // Ignore storage errors
    }
    setVisible(false);
    onComplete?.();
  };

  return (
    <div
      role="status"
      aria-label="Loading portfolio"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-bg"
    >
      <svg
        width="88"
        height="88"
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className="mb-6"
      >
        <Motion.path
          d="M16 8H48L56 16V48L48 56H16L8 48V16L16 8Z"
          stroke="#FFB547"
          strokeWidth="2.5"
          strokeLinejoin="round"
          initial={{ pathLength: 0, opacity: 0.4 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.75, ease: 'easeInOut' }}
        />
        <Motion.path
          d="M25 20H39V36.5C39 41.7467 34.7467 46 29.5 46C25.5 46 22.5 43.8 21.5 40.5"
          stroke="#FFB547"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.55, delay: 0.45, ease: 'easeOut' }}
        />
      </svg>

      <button
        type="button"
        onClick={handleSkip}
        className="font-mono text-xs text-text/70 transition-colors hover:text-accent"
      >
        Skip intro
      </button>
    </div>
  );
}
