import { BriefcaseBusiness, Lightbulb, Target } from "lucide-react";
import SectionReveal from "../components/SectionReveal";

const pillars = [
  {
    title: "Our Mission",
    description:
      "Deliver measurable progress through practical consulting that aligns strategy, teams, and execution.",
    icon: Target,
  },
  {
    title: "Our Vision",
    description:
      "Be the partner businesses trust when transformation needs to be both ambitious and grounded.",
    icon: Lightbulb,
  },
  {
    title: "How We Work",
    description:
      "Small senior teams, clear communication, and outcome-focused plans built around client realities.",
    icon: BriefcaseBusiness,
  },
];

function About() {
  return (
    <div className="pb-20 pt-6">
      <section className="site-container py-8">
        <SectionReveal>
          <p className="section-chip">About us</p>
          <h1 className="section-title max-w-4xl">Consulting built to close the gap between planning and execution.</h1>
          <p className="section-copy">
            Startegix works with companies that want sharper strategy, stronger
            operational systems, and delivery partners who stay pragmatic.
          </p>
        </SectionReveal>
      </section>

      <section className="site-container section-wrap pt-4">
        <SectionReveal className="grid items-center gap-8 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 md:text-4xl">Our story</h2>
            <p className="mt-4 text-base leading-8 text-slate-600">
              We started Startegix to help organizations move beyond slide-deck
              strategy and into disciplined execution. Our work sits at the
              intersection of commercial thinking, financial structure, and
              change delivery.
            </p>
            <p className="mt-3 text-base leading-8 text-slate-600">
              That combination helps leadership teams make decisions faster,
              align internal stakeholders, and build systems that scale.
            </p>
          </div>
          <div className="panel-card rounded-[2rem] p-3">
            <img
              src="/illustrations/about-team.svg"
              alt="Professional consulting team illustration"
              loading="lazy"
              className="w-full rounded-[1.5rem] bg-gradient-to-br from-white via-brand-50/50 to-teal-100/30"
            />
          </div>
        </SectionReveal>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {pillars.map((pillar, index) => {
            const Icon = pillar.icon;

            return (
              <SectionReveal
                key={pillar.title}
                className="panel-card rounded-2xl p-6"
                delay={index * 0.08}
              >
                <div className="mb-4 inline-grid h-11 w-11 place-items-center rounded-xl bg-brand-100 text-brand-700">
                  <Icon size={22} />
                </div>
                <h3 className="text-lg font-bold text-slate-900">{pillar.title}</h3>
                <p className="mt-2 text-sm leading-7 text-slate-600">{pillar.description}</p>
              </SectionReveal>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export default About;
