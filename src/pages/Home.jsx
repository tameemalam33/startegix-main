import HeroSection from "../sections/HeroSection";
import AboutSection from "../sections/AboutSection";
import CoreValues from "../sections/CoreValues";
import Clients from "../sections/Clients";
import ResourcesSection from "../sections/ResourcesSection";

function Home() {
  return (
    <>
      <HeroSection />
      <AboutSection />
      <CoreValues />
      <Clients />
      <ResourcesSection />
    </>
  );
}

export default Home;