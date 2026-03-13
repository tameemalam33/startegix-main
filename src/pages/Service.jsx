import ServiceCard from "../components/ServiceCard";
import SectionReveal from "../components/SectionReveal";
import { services, values } from "../data/marketingContent";

function Service() {
  return (
    <div className="pb-20 pt-6">
      <section className="site-container py-8">
        <SectionReveal>
          <p className="section-chip">What we do</p>
          <h1 className="section-title max-w-4xl">Advisory services that help businesses grow with control and momentum.</h1>
          <p className="section-copy">
            We combine strategic planning, transformation execution, and
            financial rigor so leadership teams can move faster without losing
            operational clarity.
          </p>
        </SectionReveal>
      </section>

      <section className="site-container section-wrap pt-4">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {services.map((service, index) => (
            <ServiceCard
              key={service.title}
              service={service}
              index={index}
              compact
            />
          ))}
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {values.map((value, index) => {
            const Icon = value.icon;

            return (
              <SectionReveal
                key={value.title}
                className="panel-card rounded-2xl p-6"
                delay={index * 0.08}
              >
                <div className="mb-4 inline-grid h-11 w-11 place-items-center rounded-xl bg-brand-100 text-brand-700">
                  <Icon size={22} />
                </div>
                <h3 className="text-lg font-bold text-slate-900">{value.title}</h3>
                <p className="mt-2 text-sm leading-7 text-slate-600">{value.description}</p>
              </SectionReveal>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export default Service;
