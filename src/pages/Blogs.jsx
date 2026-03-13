import { useContext, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import BlogCard from "../components/BlogCard";
import AdBanner from "../components/AdBanner";
import { AuthContext } from "../context/authContextInstance";
import { blogFallbacks } from "../data/marketingContent";
import { supabase } from "../lib/supabase";

function Blogs() {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .from("posts")
        .select("id, title, content, blog_type, pdf_url, created_at")
        .order("created_at", { ascending: false });

      if (fetchError) {
        setError(fetchError.message);
        setPosts([]);
        return;
      }

      setPosts(data || []);
    } catch {
      setError("Failed to load posts.");
      setPosts([]);
    } finally {
      setLoading(false);
    }
  };

  const recentPosts = useMemo(() => posts.slice(0, 5), [posts]);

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
      // Best-effort analytics logging.
    }

    if (post.pdf_url) {
      window.open(post.pdf_url, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <div className="bg-[#f2f3f5] pb-16">
      <section
        className="relative overflow-hidden py-20 text-white"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1800&q=80')",
          backgroundPosition: "center",
          backgroundSize: "cover",
        }}
      >
        <div className="absolute inset-0 bg-black/65" />
        <div className="site-container relative text-center">
          <h1 className="text-6xl font-semibold">Blog</h1>
          <p className="mt-3 text-base text-white/85">Home &nbsp; &gt; &nbsp; Blog</p>
        </div>
      </section>

      <section className="site-container section-wrap">
        {loading && <p className="text-base text-slate-500">Loading posts...</p>}
        {error && !loading && (
          <div className="mb-8 flex items-center gap-4 border border-red-200 bg-red-50 px-4 py-3 text-red-700">
            <p>{error}</p>
            <button
              className="rounded-md bg-brand-500 px-4 py-2 text-sm font-semibold text-white"
              onClick={fetchPosts}
            >
              Retry
            </button>
          </div>
        )}

        {!loading && !error && (
          <div className="grid gap-8 lg:grid-cols-[minmax(0,2fr)_330px]">
            <div className="grid gap-8">
              {posts.map((post, index) => (
                <BlogCard
                  key={post.id}
                  post={post}
                  index={index}
                  isAuthenticated={Boolean(user)}
                  variant="list"
                  onDownload={handlePdfDownload}
                />
              ))}
              {posts.length === 0 && (
                <div className="border border-slate-200 bg-white p-6">
                  <p className="text-base text-slate-500">No posts published yet.</p>
                </div>
              )}
            </div>

            <aside className="grid h-fit gap-6">
              <div className="border border-slate-200 bg-white p-5">
                <h3 className="text-2xl font-semibold text-brand-500">Recent Posts</h3>
                <div className="mt-5 grid gap-4">
                  {recentPosts.map((post, index) => (
                    <Link
                      to={`/blogs/${post.id}`}
                      key={post.id}
                      className="flex gap-3 border-b border-slate-100 pb-3 last:border-b-0"
                    >
                      <img
                        src={blogFallbacks[index % blogFallbacks.length].image}
                        alt={post.title}
                        className="h-16 w-20 shrink-0 object-cover"
                      />
                      <div>
                        <p className="text-xs text-slate-500">
                          {post.created_at
                            ? new Date(post.created_at).toLocaleDateString()
                            : "26 Jul 2024"}
                        </p>
                        <p className="text-sm font-medium leading-6 text-brand-500">
                          {post.title}
                        </p>
                      </div>
                    </Link>
                  ))}
                  {recentPosts.length === 0 && (
                    <p className="text-sm text-slate-500">No posts published yet.</p>
                  )}
                </div>
              </div>

              <AdBanner compact />
            </aside>
          </div>
        )}
      </section>
    </div>
  );
}

export default Blogs;
