import { BookOpen, GitFork, Star, Users } from 'lucide-react';
import { useGithubStats } from '../../hooks/useGithubStats';
import { Reveal } from '../ui/Reveal';
import { SectionHeading } from '../ui/SectionHeading';

const LANG_COLORS = [
  '#FFB547',
  '#56B6C2',
  '#98C379',
  '#E06C75',
  '#C678DD',
  '#61AFEF',
];

export function GithubStats() {
  const { stats, loading, failed } = useGithubStats();

  if (failed) return null;

  const cards = stats
    ? [
        { label: 'Public Repos', value: stats.public_repos, icon: BookOpen },
        { label: 'Total Stars', value: stats.total_stars, icon: Star },
        { label: 'Followers', value: stats.followers, icon: Users },
        ...(stats.contributions_last_year !== null &&
        stats.contributions_last_year !== undefined
          ? [
              {
                label: 'Contributions (1y)',
                value: stats.contributions_last_year,
                icon: GitFork,
              },
            ]
          : []),
      ]
    : [];

  return (
    <section
      id="github"
      aria-labelledby="github-heading"
      className="py-[80px] md:py-[100px]"
    >
      <Reveal>
        <SectionHeading number="04" title="GitHub Activity" id="github-heading" />

        {loading ? (
          <div aria-busy="true" aria-label="Loading GitHub activity" className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[0, 1, 2, 3].map((slot) => (
                <div
                  key={slot}
                  className="h-28 animate-pulse rounded border border-border bg-surface"
                />
              ))}
            </div>
            <div className="h-24 animate-pulse rounded border border-border bg-surface" />
          </div>
        ) : (
          <div className="space-y-6">
            <div
              className={`grid gap-4 sm:grid-cols-2 ${
                cards.length === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'
              }`}
            >
              {cards.map((card) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.label}
                    className="rounded border border-border bg-surface p-5 transition-colors hover:border-accent/50"
                  >
                    <div className="mb-3 flex items-center justify-between text-accent">
                      <span className="font-mono text-xs tracking-wide text-text">
                        {card.label}
                      </span>
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <p className="font-heading text-3xl font-bold text-heading">
                      {card.value.toLocaleString()}
                    </p>
                  </div>
                );
              })}
            </div>

            {stats.top_languages?.length > 0 && (
              <div className="rounded border border-border bg-surface p-6">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="font-mono text-xs tracking-wider text-heading uppercase">
                    Top Languages (active repos)
                  </h3>
                  <a
                    href={`https://github.com/${stats.username}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-xs text-accent hover:underline"
                  >
                    @{stats.username}
                  </a>
                </div>

                <div
                  aria-label="Top languages breakdown"
                  className="flex h-3 w-full overflow-hidden rounded-full bg-surface-2"
                >
                  {stats.top_languages.map((lang, idx) => (
                    <div
                      key={lang.name}
                      style={{
                        width: `${lang.percent}%`,
                        backgroundColor: LANG_COLORS[idx % LANG_COLORS.length],
                      }}
                      title={`${lang.name}: ${lang.percent}%`}
                    />
                  ))}
                </div>

                <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 font-mono text-xs text-text">
                  {stats.top_languages.map((lang, idx) => (
                    <li key={lang.name} className="flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="inline-block h-2.5 w-2.5 rounded-full"
                        style={{
                          backgroundColor: LANG_COLORS[idx % LANG_COLORS.length],
                        }}
                      />
                      <span className="text-heading">{lang.name}</span>
                      <span className="text-text/80">{lang.percent}%</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </Reveal>
    </section>
  );
}
