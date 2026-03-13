import { motion, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";

function ServiceCard({ service, index = 0 }) {
  const prefersReducedMotion = useReducedMotion();
  const MotionArticle = motion.article;

  return (
    <MotionArticle
      className="overflow-hidden bg-[#eceff4]"
      initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
      whileInView={prefersReducedMotion ? {} : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.45, delay: index * 0.08, ease: "easeOut" }}
    >
      <div className="aspect-[1.3] overflow-hidden">
        <img
          src={service.image}
          alt={service.title}
          loading="lazy"
          className="h-full w-full object-cover"
        />
      </div>
      <div className="px-8 pb-10 pt-8 text-center">
        <h3 className="text-4xl font-semibold leading-tight text-slate-900">
          {service.title}
        </h3>
        <p className="mx-auto mt-4 max-w-sm text-base leading-8 text-slate-600">
          {service.description}
        </p>
        <Link
          className="mt-6 inline-flex rounded-md bg-brand-500 px-8 py-3 text-base font-semibold text-white transition hover:bg-brand-600"
          to="/services"
        >
          Read More
        </Link>
      </div>
    </MotionArticle>
  );
}

export default ServiceCard;
