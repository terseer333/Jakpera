import { site, skills } from '../../lib/content';
import { Reveal } from '../ui/Reveal';
import { SectionHeading } from '../ui/SectionHeading';
import { SkillGroupIcon, SkillIcon } from '../ui/SkillIcon';

export function About() {
  const skillGroups = Object.entries(skills);

  return (
    <section id="about" aria-labelledby="about-heading" className="py-[80px] md:py-[100px]">
      <Reveal>
        <SectionHeading number="01" title="About" id="about-heading" />

        <div className="grid gap-12 md:grid-cols-[3fr_2fr] md:items-start">
          <div className="space-y-5 text-base leading-relaxed text-text sm:text-[17px]">
            {site.bio.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}

            <div className="pt-4">
              <h3 className="mb-4 font-mono text-sm font-medium tracking-wide text-heading">
                Technologies &amp; workflow
              </h3>
              <div className="grid gap-5 sm:grid-cols-2">
                {skillGroups.map(([group, items]) => (
                  <div key={group} className="rounded border border-border/70 bg-surface/60 p-4">
                    <h4 className="mb-2.5 flex items-center gap-2 font-mono text-xs tracking-wider text-accent uppercase">
                      <SkillGroupIcon group={group} />
                      <span>{group}</span>
                    </h4>
                    <ul className="space-y-2 font-mono text-xs text-text">
                      {items.map((item) => (
                        <li key={item} className="flex items-center gap-2.5">
                          <SkillIcon name={item} />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="order-first mx-auto w-full max-w-[220px] sm:max-w-[260px] md:order-none md:mx-0 md:max-w-[280px] md:justify-self-end">
            <div className="group relative">
              <div
                aria-hidden="true"
                className="absolute inset-0 translate-x-3 translate-y-3 rounded border-2 border-accent transition-transform duration-300 group-hover:translate-x-2 group-hover:translate-y-2"
              />
              <div className="relative overflow-hidden rounded border border-border bg-surface">
                <img
                  src="/images/portrait.webp"
                  alt={`${site.name} portrait`}
                  width="400"
                  height="400"
                  loading="lazy"
                  className="aspect-square w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />
              </div>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
