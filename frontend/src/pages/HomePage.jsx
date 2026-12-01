import { About } from '../components/sections/About';
import { Hero } from '../components/sections/Hero';
import { Journey } from '../components/sections/Journey';
import { site } from '../lib/content';

export function HomePage() {
  return (
    <>
      <title>{site.seo.title}</title>
      <Hero />
      <About />
      <Journey />
    </>
  );
}
