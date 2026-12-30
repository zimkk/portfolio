import SEOHead from '../components/ui/SEOHead';
import { PageShell } from '../components/site/chrome';
import { CareerSection, Closing, MethodSection, PageHero, PortraitSection, QuickAnswersSection, StackSection } from '../components/site/sections';
import answers from '../data/answers.json';
import { breadcrumbSchema, schemaIds, siteConfig } from '../config/metadata';

const url = `${siteConfig.url}/about`;

export default function AboutPage() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    '@id': `${url}#about`,
    url,
    name: 'About Hassan Nazir',
    mainEntity: { '@id': schemaIds.personId },
  };
  return (
    <>
      <SEOHead
        title="About Hassan Nazir | Forward Deployed Engineer"
        description="Who Hassan Nazir is, how he works with teams, the stack he covers from interface to infrastructure, and six years of QA, full-stack, ML and security work."
        url={url}
        image="/images/og/about.jpg"
        jsonLd={[
          schema,
          breadcrumbSchema([{ name: 'Home', url: siteConfig.url }, { name: 'About', url }]),
          { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: answers.items.map((item) => ({ '@type': 'Question', name: item.q, acceptedAnswer: { '@type': 'Answer', text: item.a } })) },
        ]}
      />
      <PageShell closing={<Closing heading="Sound like the person you need?" line="Thirty minutes is usually enough to tell whether I am the right person for it." />}>
        <PageHero
          title="QA, full-stack, architecture, AI. Same person."
          lede="I join teams with a complex operation and a deadline, and I stay accountable until the software behind it runs in production."
        />
        <PortraitSection />
        <CareerSection />
        <StackSection />
        <MethodSection />
        <QuickAnswersSection />
      </PageShell>
    </>
  );
}
