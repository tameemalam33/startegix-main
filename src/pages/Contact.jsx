import { useState } from "react";
import { Mail, MapPin, Phone } from "lucide-react";
import SectionReveal from "../components/SectionReveal";
import { supabase } from "../lib/supabase";

function Contact() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSuccess("");
    setError("");

    if (!name || !email || !message) {
      setError("Please fill in all fields.");
      return;
    }

    try {
      setSubmitting(true);
      const { error: insertError } = await supabase
        .from("messages")
        .insert([{ name, email, message }]);

      if (insertError) {
        setError(insertError.message);
        return;
      }

      setSuccess("Thank you. Your message has been sent.");
      setName("");
      setEmail("");
      setMessage("");
    } catch {
      setError("Failed to send message. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="pb-20 pt-6">
      <section className="site-container py-8">
        <SectionReveal>
          <p className="section-chip">Contact</p>
          <h1 className="section-title max-w-4xl">Speak with our team about strategy, operations, or transformation support.</h1>
          <p className="section-copy">
            Tell us what your business is working through and we will follow up
            with the right next step.
          </p>
        </SectionReveal>
      </section>

      <section className="site-container section-wrap pt-4">
        <div className="grid gap-6 lg:grid-cols-2">
          <SectionReveal className="panel-card rounded-[2rem] p-5">
            <div>
              <img
                src="/illustrations/contact-consulting.svg"
                alt="Corporate consulting support illustration"
                loading="lazy"
                className="w-full rounded-3xl border border-slate-200 bg-gradient-to-br from-brand-50 to-teal-50 p-3"
              />
            </div>
            <div className="mt-6 grid gap-3">
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="flex items-start gap-2 text-sm font-semibold text-slate-700">
                  <Mail size={18} className="mt-0.5 text-brand-700" />
                  info@startegix.com
                </p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="flex items-start gap-2 text-sm font-semibold text-slate-700">
                  <Phone size={18} className="mt-0.5 text-brand-700" />
                  +91 0000000000
                </p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="flex items-start gap-2 text-sm font-semibold text-slate-700">
                  <MapPin size={18} className="mt-0.5 text-brand-700" />
                  Supporting clients across business, technology, and leadership functions
                </p>
              </div>
            </div>
          </SectionReveal>

          <SectionReveal className="panel-card rounded-[2rem] p-8" delay={0.08}>
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">Send a message</h2>
            <p className="mt-3 text-base leading-7 text-slate-600">
              Share a short brief and our team will respond as soon as possible.
            </p>

            <form className="mt-6 grid gap-3" onSubmit={handleSubmit}>
              <input
                type="text"
                placeholder="Your Name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="input-surface"
              />
              <input
                type="email"
                placeholder="Your Email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="input-surface"
              />
              <textarea
                placeholder="Your Message"
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                className="input-surface min-h-36 resize-y"
              />
              <button className="gradient-button w-full" type="submit" disabled={submitting}>
                {submitting ? "Sending..." : "Send message"}
              </button>
              {success && <p className="text-sm font-semibold text-emerald-700">{success}</p>}
              {error && <p className="text-sm font-semibold text-red-600">{error}</p>}
            </form>
          </SectionReveal>
        </div>
      </section>
    </div>
  );
}

export default Contact;
