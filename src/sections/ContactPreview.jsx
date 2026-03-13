import { Mail, MapPin, Phone, Clock3 } from "lucide-react";
import { Link } from "react-router-dom";
import SectionReveal from "../components/SectionReveal";

function ContactPreview() {
  return (
    <section
      id="contact"
      className="section-wrap bg-cover bg-center"
      style={{
        backgroundImage:
          "url('https://images.unsplash.com/photo-1553877522-43269d4ea984?auto=format&fit=crop&w=1800&q=80')",
      }}
    >
      <div className="bg-hero-gradient py-8">
        <div className="site-container grid gap-8 lg:grid-cols-2">
          <SectionReveal className="max-w-[760px] rounded-md bg-[#f4f4f4] p-8 md:p-12">
            <p className="section-chip">Need any help?</p>
            <h2 className="mt-2 text-3xl font-semibold leading-tight text-slate-900 md:text-5xl">
              Get in touch with us
            </h2>

            <div className="mt-10 grid gap-7">
              <div className="flex items-start gap-5">
                <div className="inline-grid h-16 w-16 place-items-center rounded-full bg-accent-500 text-white">
                  <Phone size={28} />
                </div>
                <div>
                  <p className="text-xl font-semibold text-slate-900 md:text-2xl">Have any question?</p>
                  <p className="mt-1 text-lg font-medium text-slate-800 md:text-xl">Free +91 846 600 6946</p>
                </div>
              </div>

              <div className="flex items-start gap-5">
                <div className="inline-grid h-16 w-16 place-items-center rounded-full bg-accent-500 text-white">
                  <Mail size={28} />
                </div>
                <div>
                  <p className="text-xl font-semibold text-slate-900 md:text-2xl">Write email</p>
                  <p className="mt-1 break-all text-lg font-medium text-slate-800 md:text-xl">
                    contact@startegixconsulting.com
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-5">
                <div className="inline-grid h-16 w-16 place-items-center rounded-full bg-accent-500 text-white">
                  <Clock3 size={28} />
                </div>
                <div>
                  <p className="text-xl font-semibold text-slate-900 md:text-2xl">Our timing</p>
                  <p className="mt-1 text-lg font-medium text-slate-800 md:text-xl">
                    Mon - Sat 10:00 am - 07:00 pm Sunday: Closed
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-5">
                <div className="inline-grid h-16 w-16 place-items-center rounded-full bg-accent-500 text-white">
                  <MapPin size={28} />
                </div>
                <div>
                  <p className="text-xl font-semibold text-slate-900 md:text-2xl">Visit anytime</p>
                  <p className="mt-1 text-lg font-medium text-slate-800 md:text-xl">
                    480, Road No.86, Jubilee Hills, 500033
                  </p>
                </div>
              </div>
            </div>

            <Link
              to="/contact"
              className="mt-10 inline-flex rounded-md bg-brand-500 px-10 py-4 text-base font-semibold text-white transition hover:bg-brand-600"
            >
              Open Contact Form
            </Link>
          </SectionReveal>
          <div className="hidden lg:block" />
        </div>
      </div>
    </section>
  );
}

export default ContactPreview;
