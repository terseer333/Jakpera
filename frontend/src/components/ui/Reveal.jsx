import { motion as Motion } from 'motion/react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

export function Reveal({ children, delay = 0, className = '' }) {
  const prefersReducedMotion = usePrefersReducedMotion();

  if (prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
    return <div className={className}>{children}</div>;
  }

  return (
    <Motion.div
      className={className}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.5, ease: 'easeOut', delay }}
    >
      {children}
    </Motion.div>
  );
}
