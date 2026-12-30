import { lazy, Suspense, useEffect, type ComponentType } from "react";
import { BrowserRouter, Routes, Route, useLocation, Navigate, useParams } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { App } from "./App";

/**
 * A lazy route that can also be loaded ahead of time. Once preloaded it renders directly,
 * without suspending, so the first render replaces the static page in one step.
 */
function preloadable(loader: () => Promise<{ default: ComponentType }>) {
  let Loaded: ComponentType | null = null;
  let promise: Promise<void> | null = null;
  const preload = () => (promise ??= loader().then((module) => { Loaded = module.default; }));
  const Lazy = lazy(() => preload().then(() => ({ default: Loaded as ComponentType })));
  const Route = () => (Loaded ? <Loaded /> : <Lazy />);
  return Object.assign(Route, { preload });
}

const JournalPage = preloadable(() => import('./pages/JournalPage'));
const ArticlePage = preloadable(() => import('./pages/ArticlePage'));
const ServicesPage = preloadable(() => import('./pages/ServicesPage'));
const NotFoundPage = preloadable(() => import('./pages/NotFoundPage'));
const AboutPage = preloadable(() => import('./pages/AboutPage'));
const WorkPage = preloadable(() => import('./pages/WorkPage'));
const ProjectPage = preloadable(() => import('./pages/ProjectPage'));
const ContactPage = preloadable(() => import('./pages/ContactPage'));

/** Loads the code (and, for an article, the post body) that the first render of `pathname` needs. */
export function preloadRoute(pathname: string): Promise<unknown> {
  const path = pathname.replace(/\/+$/, '') || '/';
  const article = path.match(/^\/blogs\/([^/]+)$/);
  if (path === '/') return Promise.resolve();
  if (article) return Promise.all([ArticlePage.preload(), import('./data/blogs').then((m) => m.loadArticle(article[1]))]);
  if (path === '/blogs') return JournalPage.preload();
  if (path === '/services' || path.startsWith('/services/')) return ServicesPage.preload();
  if (path === '/about') return AboutPage.preload();
  if (path === '/work') return WorkPage.preload();
  if (path.startsWith('/work/')) return ProjectPage.preload();
  if (path === '/contact') return ContactPage.preload();
  if (path === '/blog' || path.startsWith('/blog/')) return Promise.resolve();
  return NotFoundPage.preload();
}

function BlogSlugRedirect() {
  const { slug } = useParams<{ slug: string }>();
  return <Navigate to={`/blogs/${slug || ''}`} replace />;
}

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      return;
    }

    const frame = window.requestAnimationFrame(() => {
      document.getElementById(hash.slice(1))?.scrollIntoView();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [pathname, hash]);

  return null;
}

function AnimatedRoutes() {
  return (
    <Suspense fallback={<main className="route-shell" aria-label="Loading page" />}>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/services/:slug" element={<ServicesPage />} />
        <Route path="/blogs" element={<JournalPage />} />
        <Route path="/blogs/:slug" element={<ArticlePage />} />
        <Route path="/blog" element={<Navigate to="/blogs" replace />} />
        <Route path="/blog/:slug" element={<BlogSlugRedirect />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/work" element={<WorkPage />} />
        <Route path="/work/:slug" element={<ProjectPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}

export function AppRouter() {
  return (
    <HelmetProvider>
      <BrowserRouter>
        <ScrollToTop />
        <AnimatedRoutes />
      </BrowserRouter>
    </HelmetProvider>
  );
}
