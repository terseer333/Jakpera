import { Button } from '../components/ui/Button';
import { site } from '../lib/content';

export function NotFoundPage() {
  return (
    <>
      <title>{`Page Not Found — ${site.name}`}</title>
      <meta name="robots" content="noindex" />
      <section className="flex min-h-[75vh] flex-col items-center justify-center py-24 text-center">
        <p className="mb-3 font-mono text-sm tracking-widest text-accent">404</p>
        <h1 className="mb-4 font-heading text-4xl font-bold text-heading sm:text-6xl">
          Page Not Found
        </h1>
        <p className="mb-8 max-w-md text-base text-text">
          The route you requested does not exist or has been moved.
        </p>
        <Button to="/" variant="outline">
          Go Home
        </Button>
      </section>
    </>
  );
}
