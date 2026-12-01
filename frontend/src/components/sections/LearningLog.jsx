import { ExternalLink } from 'lucide-react';
import { isValidUrl, learningLog } from '../../lib/content';
import { Reveal } from '../ui/Reveal';
import { SectionHeading } from '../ui/SectionHeading';

export function LearningLog() {
  const entries = [...learningLog]
    .sort((a, b) => String(b.date).localeCompare(String(a.date)))
    .slice(0, 5);

  if (entries.length === 0) return null;

  return (
    <section
      id="learning"
      aria-labelledby="learning-heading"
      className="py-[80px] md:py-[100px]"
    >
      <Reveal>
        <SectionHeading number="05" title="Learning Log" id="learning-heading" />

        <ol className="relative space-y-8 border-l border-border pl-6 sm:pl-8">
          {entries.map((entry, index) => (
            <li key={`${entry.date}-${index}`} className="relative">
              <span
                aria-hidden="true"
                className="absolute top-1.5 -left-[31px] h-3 w-3 rounded-full border-2 border-accent bg-bg sm:-left-[39px]"
              />
              <div className="rounded border border-border/80 bg-surface/70 p-5 transition-colors hover:border-accent/40">
                <p className="font-mono text-xs text-accent">{entry.date}</p>
                <div className="mt-1 flex items-center justify-between gap-3">
                  <h3 className="font-heading text-lg font-semibold text-heading">
                    {entry.topic}
                  </h3>
                  {isValidUrl(entry.link) && (
                    <a
                      href={entry.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Read note on ${entry.topic}`}
                      className="shrink-0 text-text transition-colors hover:text-accent"
                    >
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    </a>
                  )}
                </div>
                <p className="mt-2 text-sm leading-relaxed text-text">{entry.note}</p>
              </div>
            </li>
          ))}
        </ol>
      </Reveal>
    </section>
  );
}
