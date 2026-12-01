import { motion as Motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { site } from '../../lib/content';
import { Button } from '../ui/Button';

const TERMINAL_CMD = '$ whoami';

export function Hero() {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [typedLength, setTypedLength] = useState(() =>
    prefersReducedMotion ? TERMINAL_CMD.length : 0
  );

  useEffect(() => {
    if (prefersReducedMotion) {
      setTypedLength(TERMINAL_CMD.length);
      return undefined;
    }

    if (typedLength >= TERMINAL_CMD.length) return undefined;

    const timer = setTimeout(() => {
      setTypedLength((prev) => prev + 1);
    }, 65);

    return () => clearTimeout(timer);
  }, [prefersReducedMotion, typedLength]);

  const itemProps = (index) =>
    prefersReducedMotion
      ? {}
      : {
          initial: { opacity: 0, y: 16 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.45, ease: 'easeOut', delay: index * 0.1 },
        };

  const scrollToSection = (event, id) => {
    const target = document.getElementById(id);
    if (target) {
      event.preventDefault();
      target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    }
  };

  return (
    <section
      id="top"
      aria-labelledby="hero-name"
      className="flex min-h-[85vh] flex-col justify-center pt-28 pb-16 sm:pb-24"
    >
      <Motion.p
        {...itemProps(0)}
        className="mb-5 font-mono text-sm tracking-wide text-accent sm:text-base"
      >
        <span>{TERMINAL_CMD.slice(0, typedLength)}</span>
        {!prefersReducedMotion && typedLength < TERMINAL_CMD.length && (
          <span aria-hidden="true" className="ml-0.5 inline-block h-4 w-2 animate-pulse bg-accent align-middle" />
        )}
      </Motion.p>

      <Motion.h1
        id="hero-name"
        {...itemProps(1)}
        className="font-heading text-[clamp(40px,8vw,80px)] leading-[1.05] font-bold tracking-tight text-heading"
      >
        {site.name}.
      </Motion.h1>

      <Motion.p
        {...itemProps(2)}
        className="mt-3 font-heading text-[clamp(26px,4.5vw,52px)] leading-[1.12] font-bold tracking-tight text-text"
      >
        {site.role} — {site.tagline}
      </Motion.p>

      <Motion.p
        {...itemProps(3)}
        className="mt-6 max-w-xl text-base leading-relaxed text-text sm:text-lg"
      >
        Based in {site.location}, building full-stack web applications, Go and Python services, and
        AI-native engineering workflows.
      </Motion.p>

      <Motion.div {...itemProps(4)} className="mt-10 flex flex-wrap items-center gap-4">
        <Button
          href="#work"
          variant="solid"
          size="lg"
          onClick={(event) => scrollToSection(event, 'work')}
        >
          View my work
        </Button>
        <Button
          href="#contact"
          variant="outline"
          size="lg"
          onClick={(event) => scrollToSection(event, 'contact')}
        >
          Get in touch
        </Button>
      </Motion.div>
    </section>
  );
}
