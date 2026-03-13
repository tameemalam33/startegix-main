import ServiceCard from "../components/ServiceCard";
import SectionReveal from "../components/SectionReveal";
import { services } from "../data/marketingContent";

function CoreValues() {
  return (
    <section id="services" className="section-wrap bg-[#f2f3f5]">
      <div className="site-container">
        <SectionReveal>
          <p className="section-chip">WHAT WE&apos;RE OFFERING!</p>
          <h2 className="mt-2 max-w-5xl text-4xl font-semibold leading-tight text-slate-900 md:text-5xl">
            Comprehensive Solutions to Drive Your Business Forward
          </h2>
        </SectionReveal>

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {services.map((service, index) => (
            <ServiceCard key={service.title} service={service} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}

export default CoreValues;
