import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import SectionReveal from "../components/SectionReveal";
import { homeHighlights } from "../data/marketingContent";

function AboutSection() {
  return (
    <section id="about" className="section-wrap bg-[#f2f3f5]">
      <div className="site-container">
        <SectionReveal className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <p className="section-chip">ABOUT US</p>
            <h2 className="mt-2 text-4xl font-semibold leading-tight text-slate-900 md:text-5xl">
              We Make Business Operations
              <br />
              Smooth And Simple!
            </h2>
            <p className="mt-5 max-w-2xl text-lg leading-9 text-slate-600">
              With our expert advisory services and experience in every domain
              of business operations, we provide long-term business success
              solutions that work effectively in the ever-changing competitive
              environment.
            </p>
            <Link
              className="mt-7 inline-flex items-center gap-2 rounded-md bg-brand-500 px-8 py-4 text-base font-semibold text-white transition hover:bg-brand-600"
              to="/about"
            >
              Learn More About Us
              <ArrowRight size={18} />
            </Link>
          </div>

          <div>
            <img
              src="https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1400&q=80"
              alt="Consulting team discussing business charts"
              loading="lazy"
              className="w-full rounded-md object-cover"
            />
          </div>
        </SectionReveal>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {homeHighlights.map((item) => {
            const Icon = item.icon;
            return (
              <SectionReveal key={item.title} className="bg-[#eceff4] px-8 py-10 text-center">
                <div className="mx-auto inline-grid h-20 w-20 place-items-center rounded-full bg-brand-500 text-white">
                  <Icon size={30} />
                </div>
                <h3 className="mt-6 text-3xl font-semibold text-slate-900">{item.title}</h3>
                <p className="mt-4 text-base leading-8 text-slate-600">{item.description}</p>
              </SectionReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default AboutSection;
