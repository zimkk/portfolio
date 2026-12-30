import SEOHead from './components/ui/SEOHead';
import { BookButton, PageShell } from './components/site/chrome';
import { ContactSection, MoreLink, PortraitSection, SampleBook, SectionHead, ServiceLinks, WorkSection, WritingSection } from './components/site/sections';
import CareerCloth from './components/weave/CareerCloth';

export function App() {
  return (
    <>
      <SEOHead page="home" />
      <PageShell closing={<ContactSection />}>
        <section className="hero wrap">
          <h1 className="hero-name">Hassan Nazir</h1>
          <div className="hero-intro">
            <p><b>Forward deployed engineer.</b> I work inside your team until the hard part runs on software.</p>
            <div className="actions">
              <BookButton />
              <MoreLink to="/work">See the work</MoreLink>
            </div>
          </div>
          <CareerCloth />
        </section>
        <PortraitSection teaser />
        <WorkSection />
        <SampleBook />
        <section className="section wrap" aria-labelledby="services-title">
          <SectionHead id="services-title" title="Five ways to work together.">
            <p>One rule across all of them: I stay accountable until it runs in production.</p>
          </SectionHead>
          <ServiceLinks />
        </section>
        <WritingSection />
      </PageShell>
    </>
  );
}
