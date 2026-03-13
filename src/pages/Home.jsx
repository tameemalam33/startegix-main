import HeroSection from "../sections/HeroSection";
import AboutSection from "../sections/AboutSection";
import CoreValues from "../sections/CoreValues";
import Clients from "../sections/Clients";
import InsightsPreview from "../sections/InsightsPreview";
import ResourcesSection from "../sections/ResourcesSection";
import ContactPreview from "../sections/ContactPreview";
import AdBanner from "../components/AdBanner";

function Home() {
  return (
    <>
      <HeroSection />
      <CoreValues />
      <AboutSection />
      <Clients />
      <section className="site-container pb-6 md:pb-10">
        <AdBanner />
      </section>
      <ContactPreview />
      <InsightsPreview />
      <ResourcesSection />
    </>
  );
}

export default Home;
