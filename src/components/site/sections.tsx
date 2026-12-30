import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { EMAILJS_CONFIG } from '../../config/emailjs';
import ResponsiveImage from '../ui/ResponsiveImage';
import Swatch from '../weave/Swatch';
import { BookButton } from './chrome';
import { useClock, useInView } from './hooks';
import answers from '../../data/answers.json';
import { CRAFT_LABEL, credentials, education, jobs, period } from '../../data/career';
import { servicePages } from '../../data/services';
import { DISCIPLINE_LABEL, Post, Project, products, projectPath, repos, useRelatedPosts } from '../../data/work';

const formatDate = (value: string) => new Date(`${value}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
export const host = (url: string) => new URL(url).hostname.replace(/^www\./, '');

export function MoreLink({ to, children }: { to: string; children: React.ReactNode }) {
  return <Link to={to} className="more">{children} <ArrowRight size={18} aria-hidden="true" /></Link>;
}

/** Title on the left, one supporting line on the right. */
export function SectionHead({ id, title, children }: { id: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="head">
      <h2 id={id} className="title">{title}</h2>
      {children && <div className="head-aside">{children}</div>}
    </div>
  );
}

export function PageHero({ title, lede, children }: { title: string; lede: string; children?: React.ReactNode }) {
  return (
    <section className="page-hero wrap">
      <h1 className="page-title">{title}</h1>
      <div className="page-hero-aside">
        <p className="lede">{lede}</p>
        {children}
      </div>
    </section>
  );
}

/* ---------- About ---------- */
export function PortraitSection({ teaser = false }: { teaser?: boolean }) {
  return (
    <section className="portrait" aria-labelledby="who-title">
      <div className="wrap portrait-grid">
        <ResponsiveImage src="/images/profile-hero.webp" alt="Portrait of Hassan Nazir" sizes="(max-width: 860px) 100vw, 50vw" />
        <div className="portrait-copy">
          <h2 id="who-title" className="title">The person you talk to builds it.</h2>
          <p className="lede">I'm Hassan. I started in QA, moved into full-stack, then architecture, then AI. Which is why I test the unhappy path first, and why I don't trust a demo until it has met real data.</p>
          <dl className="facts">
            <div><dt>Now</dt><dd>AI Environment Engineer at Outsentia, ML Researcher at Anthology, AI Architect at Uno OS</dd></div>
            <div><dt>Based</dt><dd>Islamabad and Dubai</dd></div>
            <div><dt>Works with</dt><dd>US, UK and EU teams, remotely</dd></div>
            <div><dt>Speaks</dt><dd>English, Urdu, TypeScript, Python</dd></div>
            <div><dt>Studied</dt><dd>{education.degree}, Air University</dd></div>
            <div><dt>Security</dt><dd>CEH-P, PEH, ISO/IEC 27001</dd></div>
          </dl>
          {teaser && <MoreLink to="/about">More about me</MoreLink>}
        </div>
      </div>
    </section>
  );
}

const STACK = [
  { name: 'Interface', line: 'Interfaces people rely on every day.', tools: 'React, Next.js, TypeScript, Tailwind' },
  { name: 'Services', line: 'APIs that are explicit about failure.', tools: 'NestJS, FastAPI, Node.js, REST, webhooks' },
  { name: 'Intelligence', line: 'Models with guardrails and evaluation.', tools: 'Claude, OpenAI, LangGraph, Ollama, RAG, evals' },
  { name: 'Automation', line: 'Repetitive work, scheduled and monitored.', tools: 'n8n, Playwright, queues, cron, Zapier' },
  { name: 'Data', line: 'The source of truth, designed to stay one.', tools: 'PostgreSQL, pgvector, Redis, MongoDB, Supabase' },
  { name: 'Infrastructure', line: 'Infrastructure built to stay up.', tools: 'Docker, Kubernetes, AWS, GCP, CI/CD' },
];

export function StackSection() {
  return (
    <section className="section wrap" aria-labelledby="stack-title">
      <SectionHead id="stack-title" title="From interface to infrastructure.">
        <p>Security isn't a layer here. It runs through all of them.</p>
      </SectionHead>
      <dl className="rows stack">
        {STACK.map((layer) => (
          <div key={layer.name}>
            <dt>{layer.name}</dt>
            <dd>{layer.line}</dd>
            <dd>{layer.tools}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

const STEPS = [
  { title: 'Understand the work', body: 'Watch the workflow, read the logs, and talk to the people who run it today.' },
  { title: 'Prove the risky part', body: 'Build the smallest thing that tests the riskiest assumption, on real data.' },
  { title: 'Integrate it', body: 'Into your auth, your data and your deployment pipeline, not alongside them.' },
  { title: 'Run and hand over', body: 'Monitor it, improve it, document it, and hand it over to the team properly.' },
];

export function Steps({ items }: { items: Array<{ title: string; body: string }> }) {
  return (
    <ol className="steps">
      {items.map((step) => <li key={step.title}><h3>{step.title}</h3><p>{step.body}</p></li>)}
    </ol>
  );
}

export function MethodSection() {
  return (
    <section className="section wrap" aria-labelledby="method-title">
      <SectionHead id="method-title" title="How an engagement runs.">
        <MoreLink to="/services/forward-deployed-engineer">What forward deployed means here</MoreLink>
      </SectionHead>
      <Steps items={STEPS} />
    </section>
  );
}

/** The career cloth again, as something you can read top to bottom. */
export function CareerSection() {
  return (
    <section className="section wrap" aria-labelledby="career-title">
      <SectionHead id="career-title" title="Every role, newest first." />
      <ol className="career">
        {[...jobs].reverse().map((job) => (
          <li key={job.org} data-craft={job.craft}>
            <p className="career-when">{period(job)}</p>
            <div>
              <h3>{job.role}</h3>
              <p className="career-org">{job.org}. {job.type}. {CRAFT_LABEL[job.craft]}.</p>
            </div>
            <p>{job.detail}</p>
          </li>
        ))}
      </ol>
      <div className="learned">
        <h3>Studied and certified</h3>
        <ul>
          <li><b>{education.degree}</b> {education.school}, {education.years}</li>
          {credentials.map((item) => <li key={item.name}><b>{item.name}</b> {item.by}</li>)}
        </ul>
      </div>
    </section>
  );
}

/** Plain, citable answers to the questions people (and answer engines) ask most. */
export function QuickAnswersSection() {
  return (
    <section className="section wrap" aria-labelledby="answers-title">
      <SectionHead id="answers-title" title="The short version." />
      <dl className="answers">
        {answers.items.map((item) => <div key={item.q}><dt>{item.q}</dt><dd>{item.a}</dd></div>)}
      </dl>
    </section>
  );
}

/* ---------- Work ---------- */
// Wide slots go to the two products with full-size captures; the narrow ones sit beside them.
const MOSAIC = ['the-home-club', 'speedyinfluencer', 'smartfurs', 'n8nhub'];
const mosaic = [...products].sort((a, b) => MOSAIC.indexOf(a.slug) - MOSAIC.indexOf(b.slug));

export function WorkSection({ cta = true }: { cta?: boolean }) {
  return (
    <section className="section wrap" aria-labelledby="work-title">
      <SectionHead id="work-title" title="Products I've shipped.">
        {cta && <MoreLink to="/work">All work</MoreLink>}
      </SectionHead>
      <div className="mosaic">
        {mosaic.map((project, index) => {
          const wide = index % 3 === 0;
          return (
            <Link key={project.slug} to={projectPath(project.slug)} className={`product${wide ? ' is-wide' : ''}`}>
              {project.image && <ResponsiveImage src={project.image} alt={`${project.name} home page`} sizes={wide ? '(max-width: 860px) 100vw, 66vw' : '(max-width: 860px) 100vw, 33vw'} />}
              <div>
                <h3>{project.name}</h3>
                <span>{project.live ? host(project.live) : 'Currently offline'}</span>
                <p>{project.summary}</p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

export function Sample({ project }: { project: Project }) {
  return (
    <Link to={projectPath(project.slug)} className="sample">
      <Swatch slug={project.slug} className="is-pinked" />
      <h3>{project.name}</h3>
      <p>{project.summary}</p>
      <span className="sample-kind">{DISCIPLINE_LABEL[project.discipline]}</span>
    </Link>
  );
}

/** Public source, as a book of fabric samples. Each cloth describes its project. */
export function SampleBook() {
  return (
    <section className="section wrap" aria-labelledby="source-title">
      <SectionHead id="source-title" title="Open source, by the yard.">
        <p>Ten public repositories. Each one gets its own cloth, and the pattern means something.</p>
        <a href="https://github.com/zimkk" target="_blank" rel="noopener noreferrer" className="more">github.com/zimkk <ArrowRight size={18} aria-hidden="true" /></a>
      </SectionHead>
      <div className="samples">
        {repos.map((project) => <Sample key={project.slug} project={project} />)}
      </div>
    </section>
  );
}

export function ProjectLinks({ items }: { items: Project[] }) {
  return (
    <ul className="rows links">
      {items.map((project) => (
        <li key={project.slug}>
          <Link to={projectPath(project.slug)}>
            <Swatch slug={project.slug} pitch={5} />
            <h3>{project.name}</h3>
            <p>{project.summary}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/* ---------- Services ---------- */
export function ServiceLinks({ slugs }: { slugs?: string[] }) {
  return (
    <ul className="rows links">
      {servicePages.filter((service) => !slugs || slugs.includes(service.slug)).map((service) => (
        <li key={service.slug}>
          <Link to={`/services/${service.slug}`}>
            <Swatch slug={service.slug} pitch={5} />
            <h3>{service.name}</h3>
            <p>{service.hero}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/* ---------- Writing ---------- */
function NoteList({ notes }: { notes: Post[] }) {
  return (
    <ul className="rows notes">
      {notes.map((note) => (
        <li key={note.slug}>
          <Link to={`/blogs/${note.slug}`}>
            <time dateTime={note.date}>{formatDate(note.date)}</time>
            <h3>{note.title}</h3>
            <span>{note.tags?.[0]}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function WritingSection() {
  const [ref, near] = useInView<HTMLElement>({ once: true, rootMargin: '900px 0px' });
  const [notes, setNotes] = useState<Post[]>([]);
  useEffect(() => {
    if (!near) return;
    let cancelled = false;
    fetch('/search.json')
      .then((response) => (response.ok ? response.json() : Promise.reject(response.status)))
      .then((items: Post[]) => !cancelled && setNotes(items))
      .catch(() => undefined);
    return () => { cancelled = true; };
  }, [near]);
  return (
    <section ref={ref} className="section wrap" aria-labelledby="writing-title">
      <SectionHead id="writing-title" title="Field notes from production work.">
        <MoreLink to="/blogs">{notes.length ? `Read all ${notes.length}` : 'Read them all'}</MoreLink>
      </SectionHead>
      <div className="notes-slot"><NoteList notes={notes.slice(0, 6)} /></div>
    </section>
  );
}

/** Related field notes for a page, matched on keywords. Renders nothing until there is a match. */
export function RelatedPosts({ keywords }: { keywords: string[] }) {
  const posts = useRelatedPosts(keywords, 3);
  if (!posts.length) return null;
  return (
    <section className="section wrap" aria-labelledby="related-notes-title">
      <h2 id="related-notes-title" className="subtitle">Related field notes</h2>
      <NoteList notes={posts} />
    </section>
  );
}

/* ---------- Contact ---------- */
const pad = (value: number) => String(value).padStart(2, '0');

function LocalTime() {
  const mine = useClock('Asia/Karachi');
  const yours = useClock();
  let gap = mine.hours * 60 + mine.minutes - (yours.hours * 60 + yours.minutes);
  if (gap > 720) gap -= 1440;
  if (gap < -720) gap += 1440;
  const hours = Math.abs(gap) / 60;
  return (
    <p className="local-time">
      It's {pad(mine.hours)}:{pad(mine.minutes)} in Islamabad.{' '}
      {gap === 0
        ? 'Same time zone as you, which makes it easy.'
        : `I'm ${hours % 1 ? hours.toFixed(1) : hours} hour${hours === 1 ? '' : 's'} ${gap > 0 ? 'ahead of' : 'behind'} you, and I plan the overlap around your day.`}
    </p>
  );
}

export function ContactSection({ headingLevel: Heading = 'h2' }: { headingLevel?: 'h1' | 'h2' }) {
  const form = useRef<HTMLFormElement>(null);
  const [formState, setFormState] = useState({ name: '', email: '', message: '' });
  const [submitState, setSubmitState] = useState<'idle' | 'sending' | 'sent' | 'drafted' | 'error'>('idle');

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!form.current) return;
    if (!EMAILJS_CONFIG.SERVICE_ID || !EMAILJS_CONFIG.TEMPLATE_ID || !EMAILJS_CONFIG.PUBLIC_KEY) {
      window.location.href = `mailto:hassannazir955@gmail.com?subject=Project%20Enquiry%20from%20${encodeURIComponent(formState.name)}&body=${encodeURIComponent(formState.message)}`;
      setSubmitState('drafted');
      return;
    }
    setSubmitState('sending');
    try {
      // Loaded on submit so the mail SDK stays out of the page bundle.
      const { default: emailjs } = await import('@emailjs/browser');
      await emailjs.sendForm(EMAILJS_CONFIG.SERVICE_ID, EMAILJS_CONFIG.TEMPLATE_ID, form.current, EMAILJS_CONFIG.PUBLIC_KEY);
      setFormState({ name: '', email: '', message: '' });
      setSubmitState('sent');
    } catch (error) {
      console.error('Email sending failed:', error);
      setSubmitState('error');
    }
  };

  return (
    <section className="field" aria-labelledby="contact-title">
      <div className="wrap contact">
        <div>
          <Heading id="contact-title" className="page-title">Tell me what needs to work.</Heading>
          <p className="lede">A few lines is enough. What it is, what it should do, and what it does instead.</p>
          <LocalTime />
          <p className="contact-direct">
            Rather talk? <BookButton className="more">Book 30 minutes</BookButton> or write to <a className="more" href="mailto:hassannazir955@gmail.com">hassannazir955@gmail.com</a>
          </p>
        </div>
        <form
          ref={form}
          onSubmit={handleSubmit}
          toolname="send_engineering_enquiry"
          tooldescription="Submit an engineering enquiry, software proposal, or consulting request to Forward Deployed Engineer Hassan Nazir."
        >
          <label>
            <span>Name</span>
            <input required name="name" autoComplete="name" value={formState.name} onChange={(event) => setFormState({ ...formState, name: event.target.value })} toolparamdescription="Full name or company name of the sender" />
          </label>
          <label>
            <span>Email</span>
            <input required type="email" name="email" autoComplete="email" value={formState.email} onChange={(event) => setFormState({ ...formState, email: event.target.value })} toolparamdescription="Contact email address of the sender" />
          </label>
          <label>
            <span>What are you building?</span>
            <textarea required name="message" rows={5} value={formState.message} onChange={(event) => setFormState({ ...formState, message: event.target.value })} toolparamdescription="Project description, architecture requirements, or engagement timeline" />
          </label>
          <div className="form-foot">
            <button type="submit" className="btn" disabled={submitState === 'sending'}>{submitState === 'sending' ? 'Sending' : 'Send it'}</button>
            <p role="status">
              {submitState === 'sent' && "Sent. I'll reply soon."}
              {submitState === 'drafted' && 'Your email app has the message. Press send there.'}
              {submitState === 'error' && 'That did not send. Email hassannazir955@gmail.com instead.'}
            </p>
          </div>
        </form>
      </div>
    </section>
  );
}

/** How every inner page ends: one headline, one line, one action. */
export function Closing({ heading, line }: { heading: string; line: string }) {
  return (
    <section className="field">
      <div className="wrap closing">
        <h2 className="page-title">{heading}</h2>
        <div>
          <p className="lede">{line}</p>
          <div className="actions">
            <BookButton />
            <MoreLink to="/contact">Send a short brief</MoreLink>
          </div>
        </div>
      </div>
    </section>
  );
}
