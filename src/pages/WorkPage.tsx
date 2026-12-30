import SEOHead from '../components/ui/SEOHead';
import { PageShell } from '../components/site/chrome';
import { Closing, PageHero, SampleBook, WorkSection } from '../components/site/sections';
import { breadcrumbSchema, schemaIds, siteConfig } from '../config/metadata';
import { projectPath, projects } from '../data/work';

const url = `${siteConfig.url}/work`;

export default function WorkPage() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${url}#work`,
    url,
    name: 'Work by Hassan Nazir',
    author: { '@id': schemaIds.personId },
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: projects.map((project, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        url: `${siteConfig.url}${projectPath(project.slug)}`,
        name: project.name,
      })),
    },
  };
  return (
    <>
      <SEOHead
        title="Work: Live Products and Open Source | Hassan Nazir"
        description="Live products and public source code by Hassan Nazir: AI agents, n8n automation, ML pipelines, security tooling and full-stack software, each with its own write-up."
        url={url}
        image="/images/og/work.jpg"
        jsonLd={[schema, breadcrumbSchema([{ name: 'Home', url: siteConfig.url }, { name: 'Work', url }])]}
      />
      <PageShell closing={<Closing heading="Got something that should be on this page?" line="Tell me what it is, what it should do, and what it does instead." />}>
        <PageHero
          title="Products and code, running in production."
          lede={`${projects.length} projects. Live products people use, and public source you can read. Each has its own page.`}
        />
        <WorkSection cta={false} />
        <SampleBook />
      </PageShell>
    </>
  );
}
