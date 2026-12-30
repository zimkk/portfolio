import { useEffect, useRef, useState } from 'react';
import SEOHead from '../components/ui/SEOHead';
import { Link } from 'react-router-dom';
import { PageShell } from '../components/site/chrome';
import { MoreLink } from '../components/site/sections';
import Swatch from '../components/weave/Swatch';

// witty-404: a Cloudflare Worker that writes a different excuse for every missing page.
const API = 'https://witty-404.zimkk.workers.dev';

interface Joke {
  id: string;
  title: string;
  subtitle: string;
  logs: string[];
  footnote: string;
  emoji?: string;
  pathTemplate?: string;
}

const FALLBACK: Joke = {
  id: 'fallback',
  title: 'Your request took off, found nothing, and did not survive re-entry.',
  subtitle: 'The page was never written, renamed by committee, or deleted in a refactor that was "just cleanup". It was not just cleanup.',
  logs: [
    '> checking if page exists...',
    '> it does not.',
    '> asking the API for a witty response...',
    '> the API also returned 404.',
    '> this is fine.',
  ],
  footnote: 'Root cause: vibes',
};

export default function NotFoundPage() {
  const [joke, setJoke] = useState<Joke | null>(null);
  const [visibleLogs, setVisibleLogs] = useState<string[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const path = window.location.pathname;
    fetch(`${API}/?path=${encodeURIComponent(path)}`, { cache: 'no-store' })
      .then((response) => response.json())
      .then((data: Joke) => setJoke(data))
      .catch(() => setJoke(FALLBACK));
  }, []);

  useEffect(() => {
    if (!joke) return;
    let index = 0;
    setVisibleLogs([]);
    timerRef.current = setInterval(() => {
      if (index < joke.logs.length) {
        const line = joke.logs[index];
        index += 1;
        setVisibleLogs((previous) => [...previous, line]);
      } else if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }, 340);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [joke]);

  const subtitle = joke?.pathTemplate ? joke.pathTemplate.replace('{path}', window.location.pathname) : joke?.subtitle ?? '';

  return (
    <>
      <SEOHead title="Page not found | Hassan Nazir" description="This page does not exist or has moved." noindex />
      <PageShell>
        <section className="missing wrap">
          <div>
            <h1 className="page-title">{joke ? joke.title.replace(/\n/g, ' ') : 'Looking for that page.'}</h1>
            {subtitle && <p className="lede">{subtitle}</p>}
            <pre className="missing-log" aria-label="Diagnostic output">{visibleLogs.join('\n')}</pre>
            <div className="actions">
              <Link to="/" className="btn">Back to the start</Link>
              <MoreLink to="/blogs">Read things that exist</MoreLink>
            </div>
          </div>
          <figure className="project-cloth">
            <Swatch slug="witty-404" pitch={9} className="is-pinked" />
            <figcaption>404. There was a page here. {joke?.footnote && `${joke.footnote}.`}</figcaption>
          </figure>
        </section>
      </PageShell>
    </>
  );
}
