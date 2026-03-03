import { useContext, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { AuthContext } from "../context/AuthContext";

function ResourcesSection() {
  const { user } = useContext(AuthContext);
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchResources = async () => {
      try {
        setLoading(true);
        setError(null);

        const { data, error: fetchError } = await supabase
          .from("resources")
          .select("id, title, url, created_at")
          .order("created_at", { ascending: false });

        if (fetchError) {
          setError(fetchError.message);
          setResources([]);
          return;
        }

        setResources(data || []);
      } catch (_err) {
        setError("Failed to load resources.");
        setResources([]);
      } finally {
        setLoading(false);
      }
    };

    fetchResources();
  }, []);

  const handleDownload = async (resource) => {
    if (!user) {
      return;
    }

    try {
      await supabase.from("downloads").insert([
        {
          user_id: user.id,
          resource_id: resource.id,
          resource_title: resource.title,
          resource_url: resource.url,
        },
      ]);
    } catch (_err) {
      // Best-effort logging; download should still proceed
    }

    if (resource.url) {
      window.open(resource.url, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <section style={styles.wrapper}>
      <h2 style={styles.heading}>Client Resources</h2>
      <p style={styles.subtitle}>
        Access helpful guides, PDFs, and reference material curated by our team.
      </p>

      {loading && <p style={styles.muted}>Loading resources...</p>}
      {error && <p style={{ color: "#e74c3c" }}>{error}</p>}
      {!loading && !error && resources.length === 0 && (
        <p style={styles.muted}>No resources available yet.</p>
      )}

      <div style={styles.grid}>
        {resources.map((res) => (
          <div key={res.id} style={styles.card}>
            <h3 style={styles.title}>{res.title}</h3>
            <p style={styles.muted}>
              Added{" "}
              {res.created_at
                ? new Date(res.created_at).toLocaleDateString()
                : ""}
            </p>
            {user ? (
              <button
                style={styles.primaryButton}
                onClick={() => handleDownload(res)}
              >
                Download
              </button>
            ) : (
              <button style={styles.disabledButton} disabled>
                Login required to download
              </button>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

const styles = {
  wrapper: {
    padding: "60px 80px",
    backgroundColor: "#f0f4f8",
  },
  heading: {
    fontSize: "26px",
    marginBottom: "8px",
    textAlign: "center",
  },
  subtitle: {
    textAlign: "center",
    color: "#6c757d",
    marginBottom: "24px",
  },
  muted: {
    color: "#7f8c8d",
    textAlign: "center",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
    gap: "20px",
    marginTop: "16px",
  },
  card: {
    background: "#ffffff",
    padding: "16px 18px",
    borderRadius: "10px",
    boxShadow: "0 4px 15px rgba(0,0,0,0.08)",
  },
  title: {
    margin: 0,
    marginBottom: "6px",
  },
  primaryButton: {
    marginTop: "10px",
    padding: "8px 14px",
    borderRadius: "6px",
    border: "none",
    background: "linear-gradient(90deg, #2ecc71, #3498db)",
    color: "#fff",
    cursor: "pointer",
  },
  disabledButton: {
    marginTop: "10px",
    padding: "8px 14px",
    borderRadius: "6px",
    border: "1px solid #d0d7de",
    background: "#f8f9fb",
    color: "#95a5a6",
    cursor: "not-allowed",
    fontSize: "13px",
  },
};

export default ResourcesSection;

