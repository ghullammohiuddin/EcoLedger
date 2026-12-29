import {
  AboutSection,
  AnalyticsSection,
  CapabilitiesSection,
  EsgReportingSection,
  Footer,
  HeroSection,
  HomeToastProvider,
  ImpactSection,
  Navbar,
  WorkflowSection,
} from '@/components/home';

export default function HomePage() {
  return (
    <HomeToastProvider>
      <div className="min-h-screen bg-pale-sage font-body text-charcoal antialiased selection:bg-primary-container selection:text-on-primary-container">
        <Navbar />
        <main id="top">
          <HeroSection />
          <ImpactSection />
          <AboutSection />
          <CapabilitiesSection />
          <WorkflowSection />
          <AnalyticsSection />
          <EsgReportingSection />
        </main>
        <Footer />
      </div>
    </HomeToastProvider>
  );
}
