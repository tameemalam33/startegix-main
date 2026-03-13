import { motion, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";

function HeroSection() {
  const prefersReducedMotion = useReducedMotion();
  const MotionDiv = motion.div;

  return (
    <section
      id="home"
      className="relative overflow-hidden"
      style={{
        backgroundImage:
          "url('https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1800&q=80')",
        backgroundPosition: "center",
        backgroundSize: "cover",
      }}
    >
      <div className="absolute inset-0 bg-hero-gradient" />
      <div className="relative site-container flex min-h-[560px] items-center justify-center py-20 text-center">
        <MotionDiv
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          animate={prefersReducedMotion ? {} : { opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="max-w-5xl text-white"
        >
          <h1 className="text-5xl font-semibold leading-tight md:text-7xl">
            Empowering Businesses With
            <br />
            Strategic Solutions
          </h1>
          <p className="mt-6 text-xl font-normal leading-9 text-white/95 md:text-2xl">
            Achieve Your Business Goals With Streamlined Processes And Effective
            Controls
          </p>
          <div className="mt-10">
            <Link
              to="/#contact"
              className="inline-flex rounded-md bg-brand-500 px-12 py-4 text-base font-semibold text-white transition hover:bg-brand-600"
            >
              Contact Us
            </Link>
          </div>
        </MotionDiv>
      </div>
    </section>
  );
}

export default HeroSection;
