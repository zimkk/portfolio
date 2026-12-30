import { Link, useParams } from 'react-router-dom';
import SEOHead from '../components/ui/SEOHead';
import { BookButton, PageShell } from '../components/site/chrome';
import { Closing, MoreLink, PageHero, ProjectLinks, RelatedPosts, SectionHead, ServiceLinks, Steps } from '../components/site/sections';
import Swatch from '../components/weave/Swatch';
import { breadcrumbSchema, schemaIds, siteConfig } from '../config/metadata';
import { servicePages } from '../data/services';
import { projectsForService } from '../data/work';

const TERMS = [
  { title: 'Working overlap', body: 'Scheduled sessions for discovery, architecture, reviews and releases. Focused async work in between.' },
  { title: 'Decisions written down', body: 'Architecture, interfaces, assumptions, test evidence and runbooks, so the knowledge outlives the engagement.' },
  { title: 'Governance aware', body: "Designed around access, audit, retention and data residency, without making compliance claims I can't back." },
];

export default function ServicesPage() {
  const { slug } = useParams();
  const service = slug ? servicePages.find((item) => item.slug === slug) : undefined;

  if (slug && !service) {
    return (
      <>
        <SEOHead title="Service not found | Hassan Nazir" description="This service page does not exist." noindex />
        <PageShell>
          <PageHero title="That service does not exist." lede="It may have been renamed. These are the ones that do." />
          <section className="section wrap"><ServiceLinks /></section>
        </PageShell>
      </>
    );
  }

  if (!service) {
    const hubTitle = 'Forward Deployed Engineering & AI Services | Hassan Nazir';
    const hubDescription = 'Engineering services for US and European teams that need applied AI, agents, RAG, n8n automation, and production software delivered through real operational constraints.';
    const itemList = {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'Engineering services by Hassan Nazir',
      itemListElement: servicePages.map((item, index) => ({ '@type': 'ListItem', position: index + 1, item: { '@type': 'Service', name: item.name, url: `${siteConfig.url}/services/${item.slug}`, provider: { '@id': schemaIds.personId } } })),
    };
    return (
      <>
        <SEOHead title={hubTitle} description={hubDescription} image="/images/og/services.jpg" url={`${siteConfig.url}/services`} jsonLd={[itemList, breadcrumbSchema([{ name: 'Home', url: siteConfig.url }, { name: 'Services', url: `${siteConfig.url}/services` }])]} />
        <PageShell closing={<Closing heading="Bring the workflow that is stuck." line="Thirty minutes is usually enough to tell whether I am the right person for it." />}>
          <PageHero title="Pick the problem. Not the buzzword." lede="Five kinds of engagement. One rule: I stay accountable until it runs in production." />
          <section className="wrap" aria-label="All services"><ServiceLinks /></section>
          <section className="section wrap" aria-labelledby="remote-title">
            <SectionHead id="remote-title" title="Remote, with US and European teams." />
            <dl className="answers">
              {TERMS.map((term) => <div key={term.title}><dt>{term.title}</dt><dd>{term.body}</dd></div>)}
            </dl>
          </section>
        </PageShell>
      </>
    );
  }

  const serviceUrl = `${siteConfig.url}/services/${service.slug}`;
  const serviceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': `${serviceUrl}#service`,
    name: service.name,
    description: service.description,
    url: serviceUrl,
    provider: { '@id': schemaIds.personId },
    areaServed: [{ '@type': 'Country', name: 'United States' }, { '@type': 'Place', name: 'European Union' }, { '@type': 'Country', name: 'United Kingdom' }, { '@type': 'Place', name: 'Worldwide' }],
    serviceType: service.name,
  };
  const faqSchema = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: service.faq.map((item) => ({ '@type': 'Question', name: item.question, acceptedAnswer: { '@type': 'Answer', text: item.answer } })) };
  const breadcrumbs = breadcrumbSchema([{ name: 'Home', url: siteConfig.url }, { name: 'Services', url: `${siteConfig.url}/services` }, { name: service.name, url: serviceUrl }]);

  const proofOfWork = projectsForService(service.slug).slice(0, 6);
  const topics = service.keywords.concat(service.technologies).map((word) => word.toLowerCase().replace(/ (consultant|services|engineer|developer|consulting)$/, ''));

  return (
    <>
      <SEOHead title={service.searchTitle} description={service.description} image={`/images/og/service-${service.slug}.jpg`} url={serviceUrl} jsonLd={[serviceSchema, faqSchema, breadcrumbs]} keywords={['Hassan Nazir', service.name, 'forward deployed engineer', 'AI automation']} />
      <PageShell closing={<Closing heading="Describe the system and what must change." line="Thirty minutes is usually enough to tell whether I am the right person for it." />}>
        <article className="project wrap">
          <header>
            <Link to="/services" className="crumb">Services</Link>
            <h1 className="page-title">{service.hero}</h1>
            <div className="actions">
              <BookButton />
              <MoreLink to={service.proof.href}>See the proof</MoreLink>
            </div>
          </header>
          <figure className="project-cloth"><Swatch slug={service.slug} pitch={9} className="is-pinked" /></figure>
          <p className="project-text"><b>{service.name}.</b> {service.directAnswer}</p>
          <div className="fit">
            <h2>A good fit when</h2>
            <ul>{service.fit.map((item) => <li key={item}>{item}</li>)}</ul>
          </div>
        </article>

        <section className="section wrap" aria-labelledby="outcomes-title">
          <SectionHead id="outcomes-title" title="What you get." />
          <dl className="answers">
            {service.outcomes.map((item) => <div key={item.title}><dt>{item.title}</dt><dd>{item.body}</dd></div>)}
          </dl>
        </section>

        <section className="section wrap" aria-labelledby="process-title">
          <SectionHead id="process-title" title="Four steps. Each ends in something you can check.">
            <p>Usually built with {service.technologies.join(', ')}.</p>
          </SectionHead>
          <Steps items={service.process} />
        </section>

        <section className="section wrap" aria-labelledby="proof-title">
          <SectionHead id="proof-title" title={service.proof.title}>
            <p>{service.proof.body}</p>
            <MoreLink to={service.proof.href}>{service.proof.label}</MoreLink>
          </SectionHead>
          {proofOfWork.length > 0 && <ProjectLinks items={proofOfWork} />}
        </section>

        <section className="section wrap" aria-labelledby="faq-title">
          <SectionHead id="faq-title" title="What technical buyers usually ask." />
          <div className="faq">
            {service.faq.map((item) => (
              <details key={item.question}>
                <summary>{item.question}</summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <RelatedPosts keywords={topics} />

        <section className="section wrap" aria-labelledby="other-title">
          <h2 id="other-title" className="subtitle">Other ways to work together</h2>
          <ServiceLinks slugs={servicePages.filter((item) => item.slug !== service.slug).map((item) => item.slug)} />
        </section>
      </PageShell>
    </>
  );
}
