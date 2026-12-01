import { ArrowLeft, ArrowUpDown } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { ProjectLinks } from '../components/sections/FeaturedProjects';
import { Tag } from '../components/ui/Tag';
import { useProjects } from '../hooks/useProjects';
import { formatCategory, isValidUrl, site } from '../lib/content';

export function ArchivePage() {
  const { projects } = useProjects();
  const [sortAsc, setSortAsc] = useState(false);

  const baseUrl = isValidUrl(site.seo.url)
    ? site.seo.url.replace(/\/+$/, '')
    : 'https://jakpera.vercel.app';
  const pageTitle = `Archive — ${site.name}`;
  const description = `Complete project archive for ${site.name} (${site.role}).`;

  const sortedProjects = useMemo(() => {
    return [...projects].sort((a, b) => {
      const yearDiff = sortAsc ? a.year - b.year : b.year - a.year;
      if (yearDiff !== 0) return yearDiff;
      return (a.order ?? 999) - (b.order ?? 999);
    });
  }, [projects, sortAsc]);

  return (
    <>
      <title>{pageTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={`${baseUrl}/archive`} />
      <meta property="og:type" content="website" />
      <meta property="og:title" content={pageTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={`${baseUrl}/archive`} />
      <meta property="og:image" content={`${baseUrl}/og-image.png`} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={pageTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={`${baseUrl}/og-image.png`} />

      <section className="pt-32 pb-24">
        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-2 font-mono text-xs text-accent transition-transform hover:-translate-x-1"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to home</span>
        </Link>

        <h1 className="font-heading text-4xl font-bold tracking-tight text-heading sm:text-5xl">
          Archive
        </h1>
        <p className="mt-3 font-mono text-sm text-text">
          A complete list of projects I&apos;ve built or contributed to.
        </p>

        <div className="mt-12 overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-border font-mono text-xs tracking-wider text-text/80 uppercase">
                <th
                  scope="col"
                  aria-sort={sortAsc ? 'ascending' : 'descending'}
                  className="py-3 pr-4"
                >
                  <button
                    type="button"
                    onClick={() => setSortAsc((prev) => !prev)}
                    className="inline-flex cursor-pointer items-center gap-1.5 text-accent hover:underline"
                  >
                    <span>Year</span>
                    <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </th>
                <th scope="col" className="py-3 pr-4">
                  Title
                </th>
                <th scope="col" className="hidden py-3 pr-4 sm:table-cell">
                  Category
                </th>
                <th scope="col" className="hidden py-3 pr-4 md:table-cell">
                  Built with
                </th>
                <th scope="col" className="py-3 text-right">
                  Links
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {sortedProjects.map((project) => (
                <tr key={project.slug} className="transition-colors hover:bg-surface/80">
                  <td className="py-4 pr-4 align-top font-mono text-sm text-accent">
                    {project.year}
                  </td>
                  <td className="py-4 pr-4 align-top font-heading text-base font-semibold text-heading">
                    <div>{project.title}</div>
                    <div className="mt-1 font-sans text-xs font-normal text-text sm:hidden">
                      {formatCategory(project.category)}
                    </div>
                  </td>
                  <td className="hidden py-4 pr-4 align-top font-mono text-xs text-text sm:table-cell">
                    {formatCategory(project.category)}
                  </td>
                  <td className="hidden py-4 pr-4 align-top md:table-cell">
                    <div className="flex flex-wrap gap-1.5">
                      {project.tech.map((tech) => (
                        <Tag key={tech}>{tech}</Tag>
                      ))}
                    </div>
                  </td>
                  <td className="py-4 align-top">
                    <div className="flex justify-end">
                      <ProjectLinks links={project.links} title={project.title} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
