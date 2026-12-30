import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ThemePref, useBooking, useThemePref } from './hooks';
import { products, projectPath, projects, SERVICE_NAMES } from '../../data/work';
import Swatch from '../weave/Swatch';
import './site.css';

/** Two warp and two weft threads, over and under. */
function Mark() {
  return (
    <svg className="mark" viewBox="0 0 28 28" aria-hidden="true">
      <path fill="var(--software)" d="M5 0h7v28H5z" />
      <path fill="var(--qa)" d="M16 0h7v28h-7z" />
      <path fill="var(--ai)" d="M0 5h16v7H0zM23 5h5v7h-5z" />
      <path fill="var(--automation)" d="M0 16h5v7H0zM12 16h16v7H12z" />
    </svg>
  );
}

/* ---------- Booking, shared by every page ---------- */
const BookingCtx = createContext<{ openBooking: () => void; prefetch: () => void }>({ openBooking: () => undefined, prefetch: () => undefined });

export function BookButton({ children = 'Book 30 minutes', className = 'btn', onClick, ...rest }: { children?: ReactNode; className?: string; onClick?: () => void; tabIndex?: number }) {
  const { openBooking, prefetch } = useContext(BookingCtx);
  return (
    <button type="button" className={className} onPointerEnter={prefetch} onFocus={prefetch} onClick={() => { onClick?.(); openBooking(); }} {...rest}>
      {children}
    </button>
  );
}

/** Nav, footer and the booking drawer around a page. `closing` is what the page ends on. */
export function PageShell({ children, closing }: { children: ReactNode; closing?: ReactNode }) {
  const { openBooking, prefetch, modal } = useBooking();
  return (
    <BookingCtx.Provider value={{ openBooking, prefetch }}>
      <a href="#main" className="skip">Skip to content</a>
      <SiteNav />
      <main id="main">{children}</main>
      {closing}
      <SiteFooter />
      {modal}
    </BookingCtx.Provider>
  );
}

const NAV_LINKS = [
  { to: '/work', label: 'Work' },
  { to: '/about', label: 'About' },
  { to: '/services', label: 'Services' },
  { to: '/blogs', label: 'Writing' },
  { to: '/contact', label: 'Contact' },
];

function SiteNav() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <header className={`nav${open ? ' is-open' : ''}`}>
      <div className="nav-bar wrap">
        <Link to="/" className="nav-brand"><Mark /> Hassan Nazir</Link>
        <nav id="site-menu" className="nav-links" aria-label="Primary">
          {NAV_LINKS.map((link) => <NavLink key={link.to} to={link.to}>{link.label}</NavLink>)}
        </nav>
        <BookButton className="btn btn-small" onClick={() => setOpen(false)}>Book a call</BookButton>
        <button type="button" className="nav-toggle" aria-expanded={open} aria-controls="site-menu" onClick={() => setOpen((value) => !value)}>
          {open ? 'Close' : 'Menu'}
        </button>
      </div>
    </header>
  );
}

const THEMES: Array<{ value: ThemePref; label: string }> = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

function ThemeSwitch() {
  const { pref, setPref } = useThemePref();
  return (
    <fieldset className="theme">
      <legend>Theme</legend>
      {THEMES.map(({ value, label }) => (
        <label key={value}>
          <input type="radio" name="theme" value={value} checked={pref === value} onChange={() => setPref(value)} />
          <span>{label}</span>
        </label>
      ))}
    </fieldset>
  );
}

function SiteFooter() {
  return (
    <footer className="field footer">
      <Swatch slug="footer-selvedge" pitch={6} className="footer-selvedge" />
      <div className="wrap footer-links">
        <nav aria-label="Site">
          <h2>Site</h2>
          <Link to="/">Home</Link>
          {NAV_LINKS.map((link) => <Link key={link.to} to={link.to}>{link.label}</Link>)}
        </nav>
        <nav aria-label="Work">
          <h2>Work</h2>
          {products.map((project) => <Link key={project.slug} to={projectPath(project.slug)}>{project.name}</Link>)}
          <Link to="/work">All {projects.length} projects</Link>
        </nav>
        <nav aria-label="Services">
          <h2>Services</h2>
          {Object.entries(SERVICE_NAMES).map(([slug, name]) => <Link key={slug} to={`/services/${slug}`}>{name}</Link>)}
        </nav>
        <nav aria-label="Elsewhere">
          <h2>Elsewhere</h2>
          <a href="https://github.com/zimkk" target="_blank" rel="noopener noreferrer">GitHub</a>
          <a href="https://linkedin.com/in/hassannazirrr" target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <a href="mailto:hassannazir955@gmail.com">Email</a>
          <a href="/feed.xml">RSS</a>
          <a href="https://github.com/zimkk/portfolio" target="_blank" rel="noopener noreferrer">Source of this site</a>
        </nav>
      </div>
      <div className="wrap footer-base">
        <p>© {new Date().getFullYear()} Hassan Nazir. Islamabad and Dubai.</p>
        <ThemeSwitch />
      </div>
    </footer>
  );
}
