import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import BlogCard from "../components/BlogCard";
import SectionReveal from "../components/SectionReveal";
import { supabase } from "../lib/supabase";

const fallbackPosts = [
  {
    id: "fallback-1",
    title: "Process of Managing Accounts Receivable (O2C) - Invoicing",
    content:
      "Implementing an enterprise resource planning system is a significant investment for businesses and requires practical oversight.",
    created_at: null,
  },
  {
    id: "fallback-2",
    title: "Understanding and Implementing ERP Systems",
    content:
      "An implementation roadmap that balances platform readiness, governance, and user adoption.",
    created_at: null,
  },
  {
    id: "fallback-3",
    title: "ROI Revealed: Smart Investments and Big Rewards",
    content:
      "How leaders evaluate transformation ROI across cost control, operational visibility, and strategic agility.",
    created_at: null,
  },
];

function InsightsPreview() {
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    const fetchPosts = async () => {
      const { data, error } = await supabase
        .from("posts")
        .select("id, title, content, created_at")
        .order("created_at", { ascending: false })
        .limit(3);

      if (!error) setPosts(data || []);
    };

    fetchPosts();
  }, []);

  const items = posts.length > 0 ? posts : fallbackPosts;

  return (
    <section id="blog" className="section-wrap bg-[#f2f3f5]">
      <div className="site-container">
        <SectionReveal className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="section-chip">BLOG</p>
            <h2 className="mt-2 text-4xl font-semibold text-slate-900 md:text-5xl">
              Latest Insights
            </h2>
          </div>
          <Link to="/blogs" className="text-lg font-semibold text-brand-500">
            Visit Blog
          </Link>
        </SectionReveal>

        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((post, index) => (
            <BlogCard
              key={post.id}
              post={post}
              index={index}
              showAuthActions={false}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default InsightsPreview;
