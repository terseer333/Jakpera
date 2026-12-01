import { Folder } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { formatCategory } from '../../lib/content';
import { Button } from '../ui/Button';
import { Reveal } from '../ui/Reveal';
import { Tag } from '../ui/Tag';
import { ProjectLinks } from './FeaturedProjects';

const CATEGORIES = ['all', 'backend', 'frontend', 'fullstack', 'ai', 'tool'];
const INITIAL_VISIBLE = 6;

export function OtherProjects({ projects }) {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showAll, setShowAll] = useState(false);

  const nonFeatured = useMemo(() => projects.filter((project) => !project.featured), [projects]);

  const filtered = useMemo(() => {
    if (selectedCategory === 'all') return nonFeatured;
    return nonFeatured.filter((project) => project.category === selectedCategory);
  }, [nonFeatured, selectedCategory]);

  const visibleProjects = showAll ? filtered : filtered.slice(0, INITIAL_VISIBLE);

  return (
    <section aria-labelledby="other-projects-heading" className="pb-[80px] md:pb-[100px]">
      <Reveal>
        <div className="mb-8 flex flex-col items-center text-center">
          <h3
            id="other-projects-heading"
            className="font-heading text-2xl font-bold text-heading sm:text-[28px]"
          >
            Other Noteworthy Projects
          </h3>
          <Link
            to="/archive"
            className="mt-2 font-mono text-sm text-accent underline decoration-accent/40 underline-offset-4 transition-colors hover:decoration-accent"
          >
            view the archive
          </Link>
        </div>

        <div
          role="group"
          aria-label="Filter projects by category"
          className="mb-8 flex flex-wrap justify-center gap-2"
        >
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setSelectedCategory(category);
                  setShowAll(false);
                }}
                className={`cursor-pointer rounded border px-3 py-1.5 font-mono text-xs transition-colors ${
                  active
                    ? 'border-accent bg-accent-soft text-accent'
                    : 'border-border bg-surface text-text hover:border-accent/60 hover:text-heading'
                }`}
              >
                {category === 'all' ? 'All' : formatCategory(category)}
              </button>
            );
          })}
        </div>

        {visibleProjects.length === 0 ? (
          <p className="rounded border border-border/70 bg-surface/50 py-10 text-center font-mono text-sm text-text">
            No non-featured projects in this category yet.{' '}
            <Link to="/archive" className="text-accent underline underline-offset-4">
              Browse all projects in the archive
            </Link>
            .
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visibleProjects.map((project) => (
              <article
                key={project.slug}
                className="group flex flex-col justify-between rounded border border-border bg-surface p-6 transition-all duration-200 hover:-translate-y-1 hover:border-accent/50 hover:bg-surface-2"
              >
                <div>
                  <div className="mb-6 flex items-center justify-between">
                    <Folder className="h-8 w-8 text-accent" aria-hidden="true" />
                    <ProjectLinks links={project.links} title={project.title} />
                  </div>

                  <h4 className="mb-2.5 font-heading text-lg font-semibold text-heading transition-colors group-hover:text-accent">
                    {project.title}
                  </h4>

                  <p className="text-sm leading-relaxed text-text">{project.summary}</p>
                </div>

                <div className="mt-6 flex flex-wrap gap-2">
                  {project.tech.map((item) => (
                    <Tag key={item}>{item}</Tag>
                  ))}
                </div>
              </article>
            ))}
          </div>
        )}

        {filtered.length > INITIAL_VISIBLE && (
          <div className="mt-10 flex justify-center">
            <Button type="button" variant="outline" onClick={() => setShowAll((prev) => !prev)}>
              {showAll ? 'Show less' : 'Show more'}
            </Button>
          </div>
        )}
      </Reveal>
    </section>
  );
}
