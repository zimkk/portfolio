import { Link, useParams } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import ResponsiveImage from '../components/ui/ResponsiveImage';
import SEOHead from '../components/ui/SEOHead';
import { PageShell } from '../components/site/chrome';
import { Closing, host, ProjectLinks, RelatedPosts, ServiceLinks } from '../components/site/sections';
import { draftFor } from '../components/weave/drafts';
import Swatch from '../components/weave/Swatch';
import { breadcrumbSchema, schemaIds, siteConfig } from '../config/metadata';
import { DISCIPLINE_LABEL, projectBySlug, projectPath, projects, relatedProjects } from '../data/work';
import NotFoundPage from './NotFoundPage';

export default function ProjectPage() {
  const { slug } = useParams();
  const project = projectBySlug(slug);
  if (!project) return <NotFoundPage />;

  const index = projects.findIndex((item) => item.slug === project.slug);
  const prev = projects[(index - 1 + projects.length) % projects.length];
  const next = projects[(index + 1) % projects.length];
  const related = relatedProjects(project, 3);
  const kind = project.kind === 'repo' ? 'Public source' : project.live ? 'Live product' : 'Product, currently offline';
  const url = `${siteConfig.url}${projectPath(project.slug)}`;
  const schema = {
    '@context': 'https://schema.org',
    '@type': project.repo ? 'SoftwareSourceCode' : 'CreativeWork',
    '@id': `${url}#work`,
    name: project.name,
    description: project.description,
    url,
    author: { '@id': schemaIds.personId },
    keywords: project.stack.join(', '),
    ...(project.repo ? { codeRepository: project.repo } : {}),
    ...(project.live ? { sameAs: project.live } : {}),
    ...(project.image ? { image: `${siteConfig.url}${project.image}` } : {}),
  };

  return (
    <>
      <SEOHead
        title={`${project.name}: ${DISCIPLINE_LABEL[project.discipline]} Project | Hassan Nazir`}
        description={`${project.summary} ${project.stack.slice(0, 4).join(', ')}.`}
        url={url}
        image={`/images/og/work-${project.slug}.jpg`}
        jsonLd={[schema, breadcrumbSchema([{ name: 'Home', url: siteConfig.url }, { name: 'Work', url: `${siteConfig.url}/work` }, { name: project.name, url }])]}
        keywords={[project.name, ...project.stack]}
      />
      <PageShell closing={<Closing heading="Need something like this built?" line="Thirty minutes is usually enough to tell whether I am the right person for it." />}>
        <article className="project wrap">
          <header>
            <Link to="/work" className="crumb">Work</Link>
            <h1 className="page-title">{project.name}</h1>
            <p className="lede">{project.summary}</p>
            {(project.live || project.repo) && (
              <div className="actions">
                {project.live && <a href={project.live} target="_blank" rel="noopener noreferrer" className="btn">Visit {host(project.live)} <ArrowUpRight size={17} aria-hidden="true" /></a>}
                {project.repo && <a href={project.repo} target="_blank" rel="noopener noreferrer" className={project.live ? 'more' : 'btn'}>Read the source <ArrowUpRight size={17} aria-hidden="true" /></a>}
              </div>
            )}
          </header>
          {project.image ? (
            <ResponsiveImage src={project.image} alt={`${project.name} home page`} sizes="(max-width: 860px) 100vw, 800px" loading="eager" fetchPriority="high" className="project-shot" />
          ) : (
            <figure className="project-cloth">
              <Swatch slug={project.slug} pitch={9} className="is-pinked" />
              <figcaption>{draftFor(project.slug).note}</figcaption>
            </figure>
          )}
          <p className="project-text">{project.description}</p>
          <dl className="facts">
            <div><dt>Kind</dt><dd>{kind}, {DISCIPLINE_LABEL[project.discipline]}</dd></div>
            {project.date !== 'Live' && project.date !== 'Offline' && <div><dt>Started</dt><dd>{project.date}</dd></div>}
            <div><dt>Worth knowing</dt><dd><ul>{project.highlights.map((item) => <li key={item}>{item}</li>)}</ul></dd></div>
            <div><dt>Built with</dt><dd>{project.stack.join(', ')}</dd></div>
          </dl>
        </article>

        {project.services.length > 0 && (
          <section className="section wrap" aria-labelledby="fits-title">
            <h2 id="fits-title" className="subtitle">The kind of engagement this came from</h2>
            <ServiceLinks slugs={project.services} />
          </section>
        )}
        {related.length > 0 && (
          <section className="section wrap" aria-labelledby="related-title">
            <h2 id="related-title" className="subtitle">Related work</h2>
            <ProjectLinks items={related} />
          </section>
        )}
        <RelatedPosts keywords={project.keywords} />

        <nav className="pager wrap" aria-label="More projects">
          <Link to={projectPath(prev.slug)}><span>Previous</span>{prev.name}</Link>
          <Link to={projectPath(next.slug)}><span>Next</span>{next.name}</Link>
        </nav>
      </PageShell>
    </>
  );
}
