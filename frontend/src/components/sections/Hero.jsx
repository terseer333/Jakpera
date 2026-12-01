import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { site } from '../../lib/content';
import { Button } from '../ui/Button';

const STAGGER_CLASS = 'motion-safe:animate-[hero-enter_0.45s_ease-out_both]';

export function Hero() {
  const prefersReducedMotion = usePrefersReducedMotion();

  const staggerStyle = (index) =>
    prefersReducedMotion ? undefined : { animationDelay: `${index * 100}ms` };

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
      className="flex min-h-screen flex-col justify-center pt-28 pb-16 sm:pb-24"
    >
      <p
        style={staggerStyle(0)}
        className={`mb-5 font-mono text-sm tracking-wide text-accent sm:text-base ${STAGGER_CLASS}`}
      >
        <span
          className={
            prefersReducedMotion
              ? 'inline-block pr-0.5'
              : 'inline-block [width:0ch] [animation:typing-whoami_0.75s_steps(8,end)_forwards,blink-caret_0.75s_step-end_2_forwards] overflow-hidden border-r-2 border-accent pr-0.5 whitespace-nowrap'
          }
        >
          $ whoami
        </span>
      </p>

      <h1
        id="hero-name"
        style={staggerStyle(1)}
        className={`font-heading text-[clamp(40px,8vw,80px)] leading-[1.05] font-bold tracking-tight text-heading ${STAGGER_CLASS}`}
      >
        {site.name}.
      </h1>

      <p
        style={staggerStyle(2)}
        className={`mt-3 max-w-3xl font-heading text-[clamp(24px,4vw,44px)] leading-[1.12] font-bold tracking-tight text-text ${STAGGER_CLASS}`}
      >
        {site.tagline}
      </p>

      <p
        style={staggerStyle(3)}
        className={`mt-6 max-w-xl text-base leading-relaxed text-text sm:text-lg ${STAGGER_CLASS}`}
      >
        {site.intro}
      </p>

      <div
        style={staggerStyle(4)}
        className={`mt-10 flex flex-wrap items-center gap-4 ${STAGGER_CLASS}`}
      >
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
      </div>
    </section>
  );
}
