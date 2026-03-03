import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import GatedSection from "../components/GatedSection";

function Blogs() {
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
        .select("id, title, content, created_at")
        .order("created_at", { ascending: false });

      if (fetchError) {
        setError(fetchError.message);
        setPosts([]);
        return;
      }

      setPosts(data || []);
    } catch (err) {
      setError("Failed to load posts.");
      setPosts([]);
    } finally {
      setLoading(false);
    }
  };

  const getPreviewText = (content) => {
    if (!content) return "";
    if (content.length <= 160) return content;
    return content.slice(0, 160) + "...";
  };

  const getFullText = (content) => {
    if (!content) return "";
    if (content.length <= 160) return null;
    return content.slice(160);
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>Insights & Updates</h1>
        <p style={styles.subtitle}>
          Explore the latest thoughts, articles, and updates from Startegix.
        </p>
      </div>

      {loading && (
        <div style={styles.stateText}>Loading posts...</div>
      )}

      {error && !loading && (
        <div style={styles.errorBox}>
          <p>{error}</p>
          <button style={styles.retryButton} onClick={fetchPosts}>
            Retry
          </button>
        </div>
      )}

      {!loading && !error && posts.length === 0 && (
        <div style={styles.stateText}>No posts published yet.</div>
      )}

      <div style={styles.grid}>
        {posts.map((post) => {
          const preview = getPreviewText(post.content);
          const fullRemainder = getFullText(post.content);

          return (
            <article key={post.id} style={styles.card}>
              <h3 style={styles.postTitle}>{post.title}</h3>
              <p style={styles.postPreview}>{preview}</p>

              {fullRemainder && (
                <GatedSection>
                  <div style={styles.fullContentWrapper}>
                    <p style={styles.postContent}>{fullRemainder}</p>
                  </div>
                </GatedSection>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}

const styles = {
  container: {
    padding: "60px 80px",
    background: "#f8f9fb",
    minHeight: "80vh",
  },
  header: {
    marginBottom: "40px",
  },
  title: {
    fontSize: "32px",
    marginBottom: "10px",
  },
  subtitle: {
    color: "#6c757d",
    maxWidth: "600px",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
    gap: "24px",
  },
  card: {
    background: "#ffffff",
    padding: "20px",
    borderRadius: "10px",
    boxShadow: "0 6px 20px rgba(0,0,0,0.06)",
    border: "1px solid rgba(0,0,0,0.03)",
  },
  postTitle: {
    marginBottom: "8px",
  },
  postPreview: {
    color: "#555",
    lineHeight: "1.5",
  },
  fullContentWrapper: {
    marginTop: "10px",
  },
  postContent: {
    color: "#444",
    lineHeight: "1.6",
    fontSize: "14px",
  },
  stateText: {
    marginBottom: "20px",
    color: "#6c757d",
  },
  errorBox: {
    marginBottom: "20px",
    padding: "12px 16px",
    borderRadius: "8px",
    background: "#fdecea",
    color: "#a94442",
    display: "inline-flex",
    alignItems: "center",
    gap: "12px",
  },
  retryButton: {
    padding: "6px 12px",
    borderRadius: "6px",
    border: "none",
    background: "linear-gradient(90deg, #2ecc71, #3498db)",
    color: "#fff",
    cursor: "pointer",
  },
};

export default Blogs;