import { useContext, useEffect, useMemo, useState } from "react";
import { Download } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import GatedSection from "../components/GatedSection";
import { AuthContext } from "../context/authContextInstance";
import { blogFallbacks } from "../data/marketingContent";
import { supabase } from "../lib/supabase";

function BlogDetails() {
  const { postId } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const [post, setPost] = useState(null);
  const [recentPosts, setRecentPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPost = async () => {
      if (!postId) return;
      try {
        setLoading(true);
        setError(null);

        const [{ data: postData, error: postError }, { data: recentData }] =
          await Promise.all([
            supabase
              .from("posts")
              .select("id, title, content, blog_type, pdf_url, created_at")
              .eq("id", postId)
              .maybeSingle(),
            supabase
              .from("posts")
              .select("id, title, created_at")
              .order("created_at", { ascending: false })
              .limit(5),
          ]);

        if (postError) {
          setError(postError.message);
          setPost(null);
          return;
        }

        if (!postData) {
          setError("Blog not found.");
          setPost(null);
          return;
        }

        setPost(postData);
        setRecentPosts(recentData || []);
      } catch {
        setError("Failed to load blog.");
        setPost(null);
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [postId]);

  const preview = useMemo(() => {
    if (!post?.content) {
      return "Login to read the complete blog content.";
    }
    return post.content.length > 280
      ? `${post.content.slice(0, 280)}...`
      : post.content;
  }, [post]);

  const isPdf = post?.blog_type === "pdf" || Boolean(post?.pdf_url);

  const handlePdfDownload = async () => {
    if (!post) return;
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
      // Best-effort analytics logging.
    }

    if (post.pdf_url) {
      window.open(post.pdf_url, "_blank", "noopener,noreferrer");
    }
  };

  if (loading) {
    return (
      <div className="site-container py-20">
        <p className="text-base text-slate-500">Loading blog...</p>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="site-container py-20">
        <div className="border border-red-200 bg-red-50 p-6 text-red-700">
          <p>{error || "Blog not found."}</p>
          <Link
            to="/blogs"
            className="mt-4 inline-flex rounded-md bg-brand-500 px-4 py-2 text-sm font-semibold text-white"
          >
            Back to Blog
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#f2f3f5] pb-16">
      <section
        className="relative overflow-hidden py-20 text-white"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=1800&q=80')",
          backgroundPosition: "center",
          backgroundSize: "cover",
        }}
      >
        <div className="absolute inset-0 bg-black/65" />
        <div className="site-container relative text-center">
          <h1 className="mx-auto max-w-4xl text-4xl font-semibold leading-tight md:text-5xl">
            {post.title}
          </h1>
          <p className="mt-3 text-sm text-white/85">
            Published{" "}
            {post.created_at
              ? new Date(post.created_at).toLocaleDateString()
              : "Recently"}
          </p>
        </div>
      </section>

      <section className="site-container section-wrap">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,2fr)_330px]">
          <article className="border border-slate-200 bg-white p-6 md:p-8">
            <img
              src={blogFallbacks[0].image}
              alt={post.title}
              className="mb-6 h-64 w-full object-cover"
            />

            <div className="mb-6 rounded-md bg-[#f3f5f9] p-5">
              <p className="text-sm leading-7 text-slate-600">{preview}</p>
            </div>

            {isPdf ? (
              <GatedSection
                lockedPreview={
                  <p className="rounded-md border border-dashed border-slate-300 bg-slate-50 p-6 text-sm leading-7 text-slate-600">
                    This is a downloadable PDF blog. Please log in or sign up to
                    access the file.
                  </p>
                }
                message="Login or signup is required before downloading this blog."
              >
                <button
                  onClick={handlePdfDownload}
                  className="inline-flex items-center gap-2 rounded-md bg-brand-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-600"
                >
                  <Download size={16} />
                  Download PDF Blog
                </button>
              </GatedSection>
            ) : (
              <GatedSection
                lockedPreview={
                  <div className="space-y-3 rounded-md border border-dashed border-slate-300 bg-slate-50 p-6">
                    <p className="h-4 w-full rounded bg-slate-200" />
                    <p className="h-4 w-11/12 rounded bg-slate-200" />
                    <p className="h-4 w-10/12 rounded bg-slate-200" />
                    <p className="h-4 w-full rounded bg-slate-200" />
                    <p className="h-4 w-9/12 rounded bg-slate-200" />
                  </div>
                }
                message="Login or signup is required to read the full blog."
              >
                <div className="max-w-none">
                  <p className="whitespace-pre-line text-base leading-8 text-slate-700">
                    {post.content}
                  </p>
                </div>
              </GatedSection>
            )}
          </article>

          <aside className="grid h-fit gap-6">
            <div className="border border-slate-200 bg-white p-5">
              <h3 className="text-2xl font-semibold text-brand-500">Recent Posts</h3>
              <div className="mt-5 grid gap-3">
                {recentPosts.map((item, index) => (
                  <Link
                    to={`/blogs/${item.id}`}
                    key={item.id}
                    className="flex gap-3 border-b border-slate-100 pb-3 last:border-b-0"
                  >
                    <img
                      src={blogFallbacks[index % blogFallbacks.length].image}
                      alt={item.title}
                      className="h-14 w-16 object-cover"
                    />
                    <div>
                      <p className="text-xs text-slate-500">
                        {item.created_at
                          ? new Date(item.created_at).toLocaleDateString()
                          : "Recently"}
                      </p>
                      <p className="text-sm font-medium leading-6 text-brand-500">
                        {item.title}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            <Link
              to="/blogs"
              className="inline-flex items-center justify-center rounded-md border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700"
            >
              Back to all blogs
            </Link>
          </aside>
        </div>
      </section>
    </div>
  );
}

export default BlogDetails;
