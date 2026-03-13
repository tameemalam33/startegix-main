import SectionReveal from "../components/SectionReveal";
import { clientLogos } from "../data/marketingContent";

function Clients() {
  return (
    <section className="section-wrap bg-white">
      <div className="site-container">
        <SectionReveal>
          <p className="section-chip">OUR PROJECTS</p>
          <h2 className="mt-2 text-4xl font-semibold leading-tight text-slate-900 md:text-5xl">
            Delivering Excellence Through Proven Success
          </h2>
        </SectionReveal>

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {clientLogos.map((client) => (
            <SectionReveal
              key={client}
              className="flex min-h-[150px] items-center justify-center border border-slate-200 bg-white px-6"
            >
              <p className="text-center text-3xl font-semibold tracking-tight text-slate-700 md:text-4xl">
                {client}
              </p>
            </SectionReveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Clients;
