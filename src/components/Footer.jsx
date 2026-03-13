import { Mail, MapPin, Phone } from "lucide-react";
import { footerLinks, serviceLinks, socialLinks } from "../data/marketingContent";

function Footer() {
  return (
    <footer className="mt-0 text-white">
      <div className="bg-brand-gradient py-16">
        <div className="site-container grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <h4 className="text-3xl font-semibold">About</h4>
            <p className="mt-4 text-base leading-8 text-white/90">
              A well-known consulting firm in ERP consulting having experience in
              working both the user side and consultant side.
            </p>
            <div className="mt-6 flex gap-2">
              {socialLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <a
                    key={item.label}
                    href={item.href}
                    aria-label={item.label}
                    title={item.label}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="grid h-10 w-10 place-items-center rounded-full bg-accent-500 text-white transition hover:bg-accent-600"
                  >
                    <Icon size={16} />
                  </a>
                );
              })}
            </div>
          </div>

          <div>
            <h4 className="text-3xl font-semibold">Explore</h4>
            <div className="mt-4 grid gap-3">
              {footerLinks.map((link) => (
                <a key={link.label} href={link.href} className="text-base text-white/90 hover:text-white">
                  {link.label}
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-3xl font-semibold">Portfolio</h4>
            <div className="mt-4 grid gap-3">
              {serviceLinks.map((service) => (
                <a key={service.label} href={service.href} className="text-base text-white/90 hover:text-white">
                  {service.label}
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-3xl font-semibold">Address</h4>
            <p className="mt-4 text-base leading-8 text-white/90">
              480, Road No.86, Jubilee Hills, 500033
            </p>
            <div className="mt-5 grid gap-3 text-base text-white/90">
              <p className="inline-flex items-center gap-2"><Mail size={16} /> Contact@startegixconsulting.com</p>
              <p className="inline-flex items-center gap-2"><Phone size={16} /> +91 846 600 6946</p>
              <p className="inline-flex items-center gap-2"><MapPin size={16} /> Hyderabad, India</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-r from-brand-700 via-brand-600 to-accent-500 py-6 text-center">
        <p className="text-base text-white/95">
          &copy; Copyright {new Date().getFullYear()} by Startegix Consulting Firm
        </p>
      </div>
    </footer>
  );
}

export default Footer;
