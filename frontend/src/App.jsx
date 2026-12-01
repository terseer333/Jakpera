import { Suspense, lazy, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router';
import { EmailRail } from './components/layout/EmailRail';
import { Footer } from './components/layout/Footer';
import { Header } from './components/layout/Header';
import { SkipLink } from './components/layout/SkipLink';
import { SocialRail } from './components/layout/SocialRail';
import { Loader } from './components/ui/Loader';
import { usePrefersReducedMotion } from './hooks/usePrefersReducedMotion';
import { apiFetch, hasConfiguredApi } from './lib/api';
import { HomePage } from './pages/HomePage';

const ArchivePage = lazy(() =>
  import('./pages/ArchivePage').then((mod) => ({ default: mod.ArchivePage }))
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((mod) => ({ default: mod.NotFoundPage }))
);

export default function App() {
  const location = useLocation();
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (!hasConfiguredApi) return undefined;
    // Wake sleeping Render free-tier backend early before visitor reaches Contact/GitHub.
    apiFetch('/api/health', { timeoutMs: 60000 }).catch(() => {});
    return undefined;
  }, []);

  useEffect(() => {
    if (location.hash) {
      const targetId = location.hash.slice(1);
      let attempts = 0;
      const scrollIfReady = () => {
        const element = document.getElementById(targetId);
        if (element) {
          element.scrollIntoView({
            behavior: prefersReducedMotion ? 'auto' : 'smooth',
          });
          return true;
        }
        return false;
      };

      if (scrollIfReady()) return undefined;

      const interval = setInterval(() => {
        attempts += 1;
        if (scrollIfReady() || attempts >= 15) {
          clearInterval(interval);
        }
      }, 60);
      return () => clearInterval(interval);
    }

    window.scrollTo({ top: 0, behavior: 'auto' });
    return undefined;
  }, [location.pathname, location.hash, prefersReducedMotion]);

  return (
    <div className="relative min-h-screen bg-bg text-text">
      <SkipLink />
      <Loader />
      <Header />
      <SocialRail />
      <EmailRail />

      <main
        id="main-content"
        className="mx-auto w-full max-w-[1300px] px-[25px] sm:px-[50px] lg:px-[100px] xl:px-[150px]"
      >
        <Suspense fallback={<div className="min-h-screen" />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/archive" element={<ArchivePage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}
