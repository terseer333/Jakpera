import { About } from '../components/sections/About';
import { Contact } from '../components/sections/Contact';
import { FeaturedProjects } from '../components/sections/FeaturedProjects';
import { GithubStats } from '../components/sections/GithubStats';
import { Hero } from '../components/sections/Hero';
import { Journey } from '../components/sections/Journey';
import { LearningLog } from '../components/sections/LearningLog';
import { OtherProjects } from '../components/sections/OtherProjects';
import { useProjects } from '../hooks/useProjects';
import { site } from '../lib/content';

export function HomePage() {
  const { projects } = useProjects();

  return (
    <>
      <title>{site.seo.title}</title>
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
