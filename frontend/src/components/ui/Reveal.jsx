import { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

const callbacks = new Map();
let sharedObserver = null;

function getSharedObserver() {
  if (sharedObserver || typeof IntersectionObserver === 'undefined') {
    return sharedObserver;
  }

  sharedObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const cb = callbacks.get(entry.target);
        if (cb) {
          callbacks.delete(entry.target);
          sharedObserver.unobserve(entry.target);
          cb();
        }
      }
    },
    { threshold: 0.15 }
  );

  return sharedObserver;
}

export function Reveal({ children, delay = 0, className = '' }) {
  const ref = useRef(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const skipAnimation = prefersReducedMotion || typeof IntersectionObserver === 'undefined';

  useEffect(() => {
    const el = ref.current;
    const observer = getSharedObserver();
    if (skipAnimation || !el || !observer) return undefined;

    let cancelled = false;
    callbacks.set(el, () => {
      import('motion/react')
        .then(({ animate }) => {
          if (cancelled || !ref.current) return;
          animate(ref.current, { opacity: 1, y: 0 }, { duration: 0.5, ease: 'easeOut', delay });
        })
        .catch(() => {
          if (ref.current) {
            ref.current.style.opacity = '1';
            ref.current.style.transform = 'translateY(0)';
          }
        });
    });

    observer.observe(el);
    return () => {
      cancelled = true;
      callbacks.delete(el);
      observer.unobserve(el);
    };
  }, [delay, skipAnimation]);

  if (skipAnimation) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div ref={ref} className={className} style={{ opacity: 0, transform: 'translateY(20px)' }}>
      {children}
    </div>
  );
}
