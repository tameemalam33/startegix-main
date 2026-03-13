import { useContext, useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Download } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { AuthContext } from "../context/authContextInstance";
import SectionReveal from "../components/SectionReveal";
import { blogFallbacks } from "../data/marketingContent";

function ResourcesSection() {
  const MotionDiv = motion.div;
  const prefersReducedMotion = useReducedMotion();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        setLoading(true);
        setError(null);

        const { data, error: fetchError } = await supabase
          .from("posts")
          .select("id, title, content, blog_type, pdf_url, created_at")
          .order("created_at", { ascending: false })
          .limit(3);

        if (fetchError) {
          setError(fetchError.message);
          setPosts([]);
          return;
        }

        setPosts(data || []);
      } catch {
        setError("Failed to load blogs.");
        setPosts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, []);

  const preview = (content) => {
    if (!content) return "Login to read the full blog content and insights.";
    return content.length > 140 ? `${content.slice(0, 140)}...` : content;
  };

  const handlePdfDownload = async (post) => {
    if (!user) {
      navigate("/login");
      return;
    }

    try {
      await supabase.from("downloads").insert([
        {
          user_id: user.id,
          resource_id: post.id,
          resource_title: post.title,
          resource_url: post.pdf_url,
        },
      ]);
    } catch {
      // Best-effort audit logging only.
    }

    if (post.pdf_url) {
      window.open(post.pdf_url, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <section id="resources" className="section-wrap bg-[#f2f3f5]">
      <div className="site-container">
        <SectionReveal className="mb-8 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="section-chip">RESOURCES</p>
            <h2 className="mt-2 text-4xl font-semibold leading-tight text-slate-900 md:text-5xl">
              Blog Resources
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Browse recent blogs. Signup is required before reading more or downloading PDF blogs.
            </p>
          </div>
          <Link className="inline-flex items-center gap-2 text-lg font-semibold text-brand-500" to="/blogs">
            View all blogs
            <ArrowRight size={16} />
          </Link>
        </SectionReveal>

        {loading && <p className="text-sm text-slate-500">Loading blogs...</p>}
        {error && <p className="text-sm text-red-600">{error}</p>}
        {!loading && !error && posts.length === 0 && (
          <p className="text-sm text-slate-500">No blogs available yet.</p>
        )}

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post, index) => {
            const image = blogFallbacks[index % blogFallbacks.length].image;
            const isPdf = post.blog_type === "pdf" || Boolean(post.pdf_url);

            return (
              <MotionDiv
                key={post.id}
                className="overflow-hidden border border-slate-200 bg-white"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
                whileInView={prefersReducedMotion ? {} : { opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.45, ease: "easeOut", delay: index * 0.08 }}
              >
                <div className="aspect-[1.65] overflow-hidden">
                  <img src={image} alt={post.title} className="h-full w-full object-cover" />
                </div>
                <div className="p-5">
                  <p className="text-xs text-slate-500">
                    {post.created_at
                      ? new Date(post.created_at).toLocaleDateString()
                      : "Recently published"}
                  </p>
                  <h3 className="mt-2 text-2xl font-semibold leading-snug text-slate-900">
                    {post.title}
                  </h3>
                  <p className="mt-3 text-base leading-8 text-slate-600">{preview(post.content)}</p>

                  {user ? (
                    isPdf ? (
                      <button
                        className="mt-5 inline-flex items-center gap-2 rounded-md bg-brand-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600"
                        onClick={() => handlePdfDownload(post)}
                      >
                        <Download size={16} />
                        Download
                      </button>
                    ) : (
                      <Link
                        to={`/blogs/${post.id}`}
                        className="mt-5 inline-flex rounded-md bg-brand-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600"
                      >
                        Read Full Blog
                      </Link>
                    )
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
              </MotionDiv>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default ResourcesSection;
