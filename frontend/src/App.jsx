import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router';
import { EmailRail } from './components/layout/EmailRail';
import { Footer } from './components/layout/Footer';
import { Header } from './components/layout/Header';
import { SkipLink } from './components/layout/SkipLink';
import { SocialRail } from './components/layout/SocialRail';
import { Loader } from './components/ui/Loader';
import { usePrefersReducedMotion } from './hooks/usePrefersReducedMotion';
import { ArchivePage } from './pages/ArchivePage';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';

export default function App() {
  const location = useLocation();
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (location.hash) {
      const targetId = location.hash.slice(1);
      const timer = setTimeout(() => {
        const element = document.getElementById(targetId);
        if (element) {
          element.scrollIntoView({
            behavior: prefersReducedMotion ? 'auto' : 'smooth',
          });
        }
      }, 60);
      return () => clearTimeout(timer);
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
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/archive" element={<ArchivePage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>

      <Footer />
    </div>
  );
}
