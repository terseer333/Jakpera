import { useEffect, useState } from 'react';

const SECTION_IDS = ['about', 'journey', 'work', 'contact'];

export function useActiveSection(enabled = true) {
  const [activeSection, setActiveSection] = useState('');

  useEffect(() => {
    if (!enabled || typeof IntersectionObserver === 'undefined') {
      setActiveSection('');
      return undefined;
    }

    let observer = null;

    const timer = setTimeout(() => {
      const elements = SECTION_IDS.map((id) => document.getElementById(id)).filter(Boolean);
      if (elements.length === 0) return;

      const visibleRatios = new Map();

      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            visibleRatios.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
          });

          let bestId = '';
          let bestRatio = 0;
          for (const id of SECTION_IDS) {
            const ratio = visibleRatios.get(id) ?? 0;
            if (ratio > bestRatio) {
              bestRatio = ratio;
              bestId = id;
            }
          }

          if (bestId) {
            setActiveSection(bestId);
          }
        },
        {
          rootMargin: '-20% 0px -45% 0px',
          threshold: [0, 0.15, 0.35, 0.6],
        }
      );

      elements.forEach((el) => observer.observe(el));
    }, 120);

    const handleScrollTop = () => {
      if (window.scrollY < 160) {
        setActiveSection('');
      }
    };
    window.addEventListener('scroll', handleScrollTop, { passive: true });

    return () => {
      clearTimeout(timer);
      observer?.disconnect();
      window.removeEventListener('scroll', handleScrollTop);
    };
  }, [enabled]);

  return activeSection;
}
