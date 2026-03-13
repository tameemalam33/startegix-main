import { motion, useReducedMotion } from "framer-motion";
import { Download } from "lucide-react";
import { Link } from "react-router-dom";
import { blogFallbacks } from "../data/marketingContent";

function BlogCard({
  post,
  index = 0,
  isAuthenticated = false,
  showAuthActions = true,
  onDownload,
  variant = "grid",
}) {
  const MotionArticle = motion.article;
  const prefersReducedMotion = useReducedMotion();
  const fallback = blogFallbacks[index % blogFallbacks.length];
  const isPdf = post.blog_type === "pdf" || Boolean(post.pdf_url);
  const preview =
    post.content && post.content.length > 170
      ? `${post.content.slice(0, 170)}...`
      : post.content ||
        "Fresh perspectives on ERP, process design, and business growth.";
  const formattedDate = post.created_at
    ? new Date(post.created_at).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "26 Jul 2024";
  const detailsPath = post.id ? `/blogs/${post.id}` : "/blogs";

  const cardClass =
    variant === "list"
      ? "overflow-hidden border border-slate-200 bg-white"
      : "overflow-hidden bg-[#eceff4]";

  return (
    <MotionArticle
      className={cardClass}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
      whileInView={prefersReducedMotion ? {} : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.4, delay: index * 0.08, ease: "easeOut" }}
    >
      <div className="relative aspect-[1.7] overflow-hidden">
        <img
          src={fallback.image}
          alt={fallback.category}
          loading="lazy"
          className="h-full w-full object-cover"
        />
        <span className="absolute left-3 top-3 rounded-sm bg-brand-500 px-2 py-1 text-xs font-semibold text-white">
          {isPdf ? "PDF Blog" : "Blog"}
        </span>
      </div>

      <div className="px-5 pb-6 pt-5">
        <div className="mb-3 inline-flex rounded-sm bg-accent-500 px-2 py-1 text-xs font-semibold text-white">
          {formattedDate}
        </div>
        <h3 className="text-2xl font-semibold leading-snug text-slate-900">
          {post.title}
        </h3>
        <p className="mt-3 text-base leading-8 text-slate-600">{preview}</p>

        {isPdf && isAuthenticated && onDownload ? (
          <button
            onClick={() => onDownload(post)}
            className="mt-5 inline-flex items-center gap-2 rounded-md bg-brand-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600"
          >
            <Download size={16} />
            Download PDF
          </button>
        ) : isAuthenticated || !showAuthActions ? (
          <Link
            to={detailsPath}
            className="mt-5 inline-flex rounded-md bg-brand-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600"
          >
            {isPdf ? "View Details" : "Read Full Blog"}
          </Link>
        ) : (
          <div className="mt-5 flex items-center gap-2">
            <Link
              to="/signup"
              className="inline-flex rounded-md bg-brand-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600"
            >
              Signup to {isPdf ? "Download" : "Read"}
            </Link>
            <Link
              to="/login"
              className="inline-flex rounded-md border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700"
            >
              Login
            </Link>
          </div>
        )}
      </div>
    </MotionArticle>
  );
}

export default BlogCard;
