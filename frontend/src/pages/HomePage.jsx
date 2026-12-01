import { About } from '../components/sections/About';
import { Contact } from '../components/sections/Contact';
import { FeaturedProjects } from '../components/sections/FeaturedProjects';
import { GithubStats } from '../components/sections/GithubStats';
import { Hero } from '../components/sections/Hero';
import { Journey } from '../components/sections/Journey';
import { LearningLog } from '../components/sections/LearningLog';
import { OtherProjects } from '../components/sections/OtherProjects';
import { useProjects } from '../hooks/useProjects';
import { isTodoValue, isValidUrl, site } from '../lib/content';

export function HomePage() {
  const { projects } = useProjects();
  const baseUrl = isValidUrl(site.seo.url)
    ? site.seo.url.replace(/\/+$/, '')
    : 'https://jakpera.vercel.app';
  const description = isTodoValue(site.seo.description)
    ? `${site.name} — ${site.role} in ${site.location}. ${site.tagline}`
    : site.seo.description;

  return (
    <>
      <title>{site.seo.title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={`${baseUrl}/`} />
      <meta property="og:type" content="website" />
      <meta property="og:title" content={site.seo.title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={`${baseUrl}/`} />
      <meta property="og:image" content={`${baseUrl}/og-image.png`} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={site.seo.title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={`${baseUrl}/og-image.png`} />

      <Hero />
      <About />
      <Journey />
      <FeaturedProjects projects={projects} />
      <OtherProjects projects={projects} />
      <GithubStats />
      <LearningLog />
      <Contact />
    </>
  );
}
