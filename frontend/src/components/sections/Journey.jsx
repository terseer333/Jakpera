import { motion as Motion } from 'motion/react';
import { useRef, useState } from 'react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { isValidUrl, journey } from '../../lib/content';
import { Reveal } from '../ui/Reveal';
import { SectionHeading } from '../ui/SectionHeading';

export function Journey() {
  const [activeIndex, setActiveIndex] = useState(0);
  const tabRefs = useRef([]);
  const prefersReducedMotion = usePrefersReducedMotion();

  if (!journey.length) return null;

  const activeItem = journey[activeIndex] || journey[0];

  const selectTab = (nextIndex) => {
    setActiveIndex(nextIndex);
    tabRefs.current[nextIndex]?.focus();
  };

  const handleKeyDown = (event, index) => {
    let nextIndex = null;

    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      nextIndex = (index + 1) % journey.length;
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
      nextIndex = (index - 1 + journey.length) % journey.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = journey.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      selectTab(nextIndex);
    }
  };

  return (
    <section
      id="journey"
      aria-labelledby="journey-heading"
      className="py-[80px] md:py-[100px]"
    >
      <Reveal>
        <SectionHeading number="02" title="Journey" id="journey-heading" />

        <div className="flex flex-col gap-8 md:flex-row md:items-start">
          <div
            role="tablist"
            aria-label="Experience and education"
            className="flex shrink-0 overflow-x-auto border-b border-border md:w-56 md:flex-col md:overflow-x-visible md:border-b-0 md:border-l"
          >
            {journey.map((item, index) => {
              const isActive = index === activeIndex;
              return (
                <button
                  key={item.id}
                  ref={(el) => {
                    tabRefs.current[index] = el;
                  }}
                  id={`journey-tab-${item.id}`}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  aria-controls={`journey-panel-${item.id}`}
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => setActiveIndex(index)}
                  onKeyDown={(event) => handleKeyDown(event, index)}
                  className={`relative shrink-0 cursor-pointer px-4 py-3 text-left font-mono text-xs transition-colors duration-200 hover:bg-accent-soft hover:text-accent sm:text-sm ${
                    isActive ? 'bg-accent-soft text-accent' : 'text-text'
                  }`}
                >
                  {isActive &&
                    (prefersReducedMotion ? (
                      <span
                        aria-hidden="true"
                        className="absolute right-0 bottom-0 left-0 h-0.5 bg-accent md:top-0 md:right-auto md:bottom-0 md:left-0 md:h-auto md:w-0.5"
                      />
                    ) : (
                      <Motion.span
                        layoutId="journey-active-indicator"
                        aria-hidden="true"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute right-0 bottom-0 left-0 h-0.5 bg-accent md:top-0 md:right-auto md:bottom-0 md:left-0 md:h-auto md:w-0.5"
                      />
                    ))}
                  <span className="whitespace-nowrap md:whitespace-normal">{item.org}</span>
                </button>
              );
            })}
          </div>

          <div
            key={activeItem.id}
            id={`journey-panel-${activeItem.id}`}
            role="tabpanel"
            aria-labelledby={`journey-tab-${activeItem.id}`}
            tabIndex={0}
            className="min-h-[220px] flex-1 rounded border border-border/60 bg-surface/40 p-6"
          >
            <h3 className="font-heading text-xl font-semibold text-heading">
              <span>{activeItem.title}</span>{' '}
              <span className="text-accent">
                @{' '}
                {isValidUrl(activeItem.url) ? (
                  <a
                    href={activeItem.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline decoration-accent/40 underline-offset-4 hover:decoration-accent"
                  >
                    {activeItem.org}
                  </a>
                ) : (
                  activeItem.org
                )}
              </span>
            </h3>

            <p className="mt-1.5 font-mono text-xs text-text/80">
              {activeItem.start} — {activeItem.end || 'Present'}
            </p>

            <ul className="mt-5 space-y-3 text-sm leading-relaxed text-text sm:text-base">
              {activeItem.points.map((point, index) => (
                <li key={index} className="flex items-start gap-3">
                  <span aria-hidden="true" className="mt-1 text-accent">
                    ▹
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
