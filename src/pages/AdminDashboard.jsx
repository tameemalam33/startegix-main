import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import { supabase } from "../lib/supabase";
import { useNavigate } from "react-router-dom";

function AdminDashboard() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [activeSection, setActiveSection] = useState("overview");

  const [overview, setOverview] = useState({
    posts: 0,
    messages: 0,
    resources: 0,
    downloads: 0,
  });
  const [overviewLoading, setOverviewLoading] = useState(true);
  const [overviewError, setOverviewError] = useState(null);

  const [postTitle, setPostTitle] = useState("");
  const [postType, setPostType] = useState("text");
  const [postContent, setPostContent] = useState("");
  const [postPdfUrl, setPostPdfUrl] = useState("");
  const [posts, setPosts] = useState([]);
  const [postsLoading, setPostsLoading] = useState(true);
  const [postsError, setPostsError] = useState(null);
  const [editingPostId, setEditingPostId] = useState(null);

  const [messages, setMessages] = useState([]);
  const [messagesLoading, setMessagesLoading] = useState(true);
  const [messagesError, setMessagesError] = useState(null);

  const [resources, setResources] = useState([]);
  const [resourcesLoading, setResourcesLoading] = useState(true);
  const [resourcesError, setResourcesError] = useState(null);
  const [resourceTitle, setResourceTitle] = useState("");
  const [resourceUrl, setResourceUrl] = useState("");
  const [editingResourceId, setEditingResourceId] = useState(null);

  const [downloads, setDownloads] = useState([]);
  const [downloadsLoading, setDownloadsLoading] = useState(true);
  const [downloadsError, setDownloadsError] = useState(null);

  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user && user.role !== "admin") {
      navigate("/");
    }
  }, [user, navigate]);

  useEffect(() => {
    if (!user) return;
    fetchOverview();
    fetchPosts();
    fetchMessages();
    fetchResources();
    fetchDownloads();
  }, [user]);

  const fetchOverview = async () => {
    try {
      setOverviewLoading(true);
      setOverviewError(null);

      const [
        { count: postsCount, error: postsErr },
        { count: messagesCount, error: messagesErr },
        { count: resourcesCount, error: resourcesErr },
        { count: downloadsCount, error: downloadsErr },
      ] = await Promise.all([
        supabase.from("posts").select("id", { count: "exact", head: true }),
        supabase.from("messages").select("id", { count: "exact", head: true }),
        supabase.from("resources").select("id", { count: "exact", head: true }),
        supabase.from("downloads").select("id", { count: "exact", head: true }),
      ]);

      if (postsErr || messagesErr || resourcesErr || downloadsErr) {
        setOverviewError(
          postsErr?.message ||
            messagesErr?.message ||
            resourcesErr?.message ||
            downloadsErr?.message ||
            "Failed to load summary."
        );
        return;
      }

      setOverview({
        posts: postsCount || 0,
        messages: messagesCount || 0,
        resources: resourcesCount || 0,
        downloads: downloadsCount || 0,
      });
    } catch {
      setOverviewError("Failed to load summary.");
    } finally {
      setOverviewLoading(false);
    }
  };

  const fetchPosts = async () => {
    try {
      setPostsLoading(true);
      setPostsError(null);

      const { data, error } = await supabase
        .from("posts")
        .select("id, title, blog_type, content, pdf_url, created_at")
        .order("created_at", { ascending: false });

      if (error) {
        setPostsError(error.message);
        setPosts([]);
        return;
      }

      setPosts(data || []);
    } catch {
      setPostsError("Failed to load posts.");
      setPosts([]);
    } finally {
      setPostsLoading(false);
    }
  };

  const fetchMessages = async () => {
    try {
      setMessagesLoading(true);
      setMessagesError(null);

      const { data, error } = await supabase
        .from("messages")
        .select("id, name, email, message, created_at")
        .order("created_at", { ascending: false });

      if (error) {
        setMessagesError(error.message);
        setMessages([]);
        return;
      }

      setMessages(data || []);
    } catch {
      setMessagesError("Failed to load messages.");
      setMessages([]);
    } finally {
      setMessagesLoading(false);
    }
  };

  const fetchResources = async () => {
    try {
      setResourcesLoading(true);
      setResourcesError(null);

      const { data, error } = await supabase
        .from("resources")
        .select("id, title, url, created_at")
        .order("created_at", { ascending: false });

      if (error) {
        setResourcesError(error.message);
        setResources([]);
        return;
      }

      setResources(data || []);
    } catch {
      setResourcesError("Failed to load resources.");
      setResources([]);
    } finally {
      setResourcesLoading(false);
    }
  };

  const fetchDownloads = async () => {
    try {
      setDownloadsLoading(true);
      setDownloadsError(null);

      const { data: downloadsData, error: downloadsErr } = await supabase
        .from("downloads")
        .select("id, user_id, resource_id, resource_title, downloaded_at")
        .order("downloaded_at", { ascending: false });

      if (downloadsErr) {
        setDownloadsError(downloadsErr.message);
        setDownloads([]);
        return;
      }

      const userIds = Array.from(
        new Set((downloadsData || []).map((d) => d.user_id).filter(Boolean))
      );
      const resourceIds = Array.from(
        new Set(
          (downloadsData || []).map((d) => d.resource_id).filter(Boolean)
        )
      );

      const [profilesRes, resourcesRes] = await Promise.all([
        userIds.length
          ? supabase
              .from("profiles")
              .select("id, email")
              .in("id", userIds)
          : Promise.resolve({ data: [], error: null }),
        resourceIds.length
          ? supabase
              .from("resources")
              .select("id, title")
              .in("id", resourceIds)
          : Promise.resolve({ data: [], error: null }),
      ]);

      if (profilesRes.error || resourcesRes.error) {
        setDownloadsError(
          profilesRes.error?.message ||
            resourcesRes.error?.message ||
            "Failed to resolve download details."
        );
      }

      const profileMap = new Map(
        (profilesRes.data || []).map((p) => [p.id, p.email])
      );
      const resourceMap = new Map(
        (resourcesRes.data || []).map((r) => [r.id, r.title])
      );

      const merged =
        downloadsData?.map((d) => ({
          id: d.id,
          downloaded_at: d.downloaded_at,
          userEmail: profileMap.get(d.user_id) || d.user_id || "Unknown user",
          resourceTitle:
            resourceMap.get(d.resource_id) ||
            d.resource_title ||
            "Unknown resource",
        })) || [];

      setDownloads(merged);
    } catch {
      setDownloadsError("Failed to load downloads.");
      setDownloads([]);
    } finally {
      setDownloadsLoading(false);
    }
  };

  const resetPostForm = () => {
    setPostTitle("");
    setPostType("text");
    setPostContent("");
    setPostPdfUrl("");
    setEditingPostId(null);
  };

  const resetResourceForm = () => {
    setResourceTitle("");
    setResourceUrl("");
    setEditingResourceId(null);
  };

  const handleCreateOrUpdatePost = async () => {
    setPostsError(null);

    if (!postTitle) {
      alert("Title is required.");
      return;
    }

    if (postType === "text" && !postContent) {
      alert("Content is required for text blogs.");
      return;
    }

    if (postType === "pdf" && !postPdfUrl) {
      alert("PDF URL is required for PDF blogs.");
      return;
    }

    const payload =
      postType === "text"
        ? {
            title: postTitle,
            blog_type: "text",
            content: postContent,
            pdf_url: null,
          }
        : {
            title: postTitle,
            blog_type: "pdf",
            content: null,
            pdf_url: postPdfUrl,
          };

    setSaving(true);

    try {
      if (editingPostId) {
        const { error } = await supabase
          .from("posts")
          .update(payload)
          .eq("id", editingPostId);

        if (error) {
          setPostsError(error.message);
          alert(error.message);
          return;
        }

        alert("Blog updated successfully.");
      } else {
        const { error } = await supabase.from("posts").insert([payload]);

        if (error) {
          setPostsError(error.message);
          alert(error.message);
          return;
        }

        alert("Blog created successfully.");
      }

      resetPostForm();
      fetchPosts();
      fetchOverview();
    } catch {
      setPostsError("Failed to save blog.");
      alert("Failed to save blog.");
    } finally {
      setSaving(false);
    }
  };

  const handleEditPost = (post) => {
    setEditingPostId(post.id);
    setPostTitle(post.title);
    const type = post.blog_type || (post.pdf_url ? "pdf" : "text");
    setPostType(type);
    if (type === "text") {
      setPostContent(post.content || "");
      setPostPdfUrl("");
    } else {
      setPostPdfUrl(post.pdf_url || "");
      setPostContent("");
    }
  };

  const handleDeletePost = async (id) => {
    if (!window.confirm("Are you sure you want to delete this blog?")) {
      return;
    }

    setSaving(true);
    setPostsError(null);

    try {
      const { error } = await supabase.from("posts").delete().eq("id", id);

      if (error) {
        setPostsError(error.message);
        alert(error.message);
        return;
      }

      fetchPosts();
      fetchOverview();
    } catch {
      setPostsError("Failed to delete blog.");
      alert("Failed to delete blog.");
    } finally {
      setSaving(false);
    }
  };

  const handleCreateOrUpdateResource = async () => {
    setResourcesError(null);

    if (!resourceTitle || !resourceUrl) {
      alert("Please provide a title and URL.");
      return;
    }

    setSaving(true);

    try {
      if (editingResourceId) {
        const { error } = await supabase
          .from("resources")
          .update({ title: resourceTitle, url: resourceUrl })
          .eq("id", editingResourceId);

        if (error) {
          setResourcesError(error.message);
          alert(error.message);
          return;
        }

        alert("Resource updated successfully.");
      } else {
        const { error } = await supabase
          .from("resources")
          .insert([{ title: resourceTitle, url: resourceUrl }]);

        if (error) {
          setResourcesError(error.message);
          alert(error.message);
          return;
        }

        alert("Resource created successfully.");
      }

      resetResourceForm();
      fetchResources();
      fetchOverview();
    } catch {
      setResourcesError("Failed to save resource.");
      alert("Failed to save resource.");
    } finally {
      setSaving(false);
    }
  };

  const handleEditResource = (res) => {
    setEditingResourceId(res.id);
    setResourceTitle(res.title);
    setResourceUrl(res.url);
  };

  const handleDeleteResource = async (id) => {
    if (!window.confirm("Are you sure you want to delete this resource?")) {
      return;
    }

    setSaving(true);
    setResourcesError(null);

    try {
      const { error } = await supabase
        .from("resources")
        .delete()
        .eq("id", id);

      if (error) {
        setResourcesError(error.message);
        alert(error.message);
        return;
      }

      fetchResources();
      fetchOverview();
    } catch {
      setResourcesError("Failed to delete resource.");
      alert("Failed to delete resource.");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  if (!user) {
    return null;
  }

  const renderOverview = () => (
    <div>
      <h2 style={styles.sectionTitle}>Overview</h2>
      {overviewLoading && <p style={styles.muted}>Loading summary...</p>}
      {overviewError && (
        <p style={{ color: "#e74c3c" }}>{overviewError}</p>
      )}
      {!overviewLoading && !overviewError && (
        <div style={styles.overviewGrid}>
          <div style={styles.overviewCard}>
            <p style={styles.overviewLabel}>Blog Posts</p>
            <p style={styles.overviewValue}>{overview.posts}</p>
          </div>
          <div style={styles.overviewCard}>
            <p style={styles.overviewLabel}>Messages</p>
            <p style={styles.overviewValue}>{overview.messages}</p>
          </div>
          <div style={styles.overviewCard}>
            <p style={styles.overviewLabel}>Resources</p>
            <p style={styles.overviewValue}>{overview.resources}</p>
          </div>
          <div style={styles.overviewCard}>
            <p style={styles.overviewLabel}>Downloads</p>
            <p style={styles.overviewValue}>{overview.downloads}</p>
          </div>
        </div>
      )}
      <div style={styles.card}>
        <h3>Admin Info</h3>
        <p>
          <strong>Email:</strong> {user.email}
        </p>
        <p>
          <strong>User ID:</strong> {user.id}
        </p>
      </div>
    </div>
  );

  const renderBlogs = () => (
    <div>
      <h2 style={styles.sectionTitle}>Manage Blogs</h2>
      <div style={styles.card}>
        <h3 style={{ marginTop: 0 }}>
          {editingPostId ? "Edit Blog" : "Create Blog"}
        </h3>
        <input
          type="text"
          placeholder="Blog title"
          value={postTitle}
          onChange={(e) => setPostTitle(e.target.value)}
          style={styles.input}
        />
        <select
          value={postType}
          onChange={(e) => setPostType(e.target.value)}
          style={styles.input}
        >
          <option value="text">Text blog</option>
          <option value="pdf">PDF blog</option>
        </select>
        {postType === "text" ? (
          <textarea
            placeholder="Blog content"
            value={postContent}
            onChange={(e) => setPostContent(e.target.value)}
            style={styles.textarea}
          />
        ) : (
          <input
            type="text"
            placeholder="PDF URL"
            value={postPdfUrl}
            onChange={(e) => setPostPdfUrl(e.target.value)}
            style={styles.input}
          />
        )}
        <div style={{ display: "flex", gap: "10px", marginTop: "8px" }}>
          <button
            style={styles.primaryButton}
            onClick={handleCreateOrUpdatePost}
            disabled={saving}
          >
            {saving
              ? "Saving..."
              : editingPostId
              ? "Update Blog"
              : "Publish Blog"}
          </button>
          {editingPostId && (
            <button
              style={styles.secondaryButton}
              onClick={resetPostForm}
              disabled={saving}
            >
              Cancel
            </button>
          )}
        </div>
        {postsError && (
          <p style={{ color: "#e74c3c", marginTop: "8px" }}>{postsError}</p>
        )}
      </div>

      <div style={styles.card}>
        <h3 style={{ marginTop: 0 }}>All Blogs</h3>
        {postsLoading && <p style={styles.muted}>Loading blogs...</p>}
        {!postsLoading && posts.length === 0 && (
          <p style={styles.muted}>No blogs yet.</p>
        )}
        {!postsLoading &&
          posts.length > 0 &&
          posts.map((post) => (
            <div key={post.id} style={styles.listRow}>
              <div>
                <p style={{ margin: 0, fontWeight: 500 }}>{post.title}</p>
                <p style={styles.muted}>
                  {post.blog_type === "pdf" ? "PDF" : "Text"} ·{" "}
                  {post.created_at
                    ? new Date(post.created_at).toLocaleDateString()
                    : ""}
                </p>
              </div>
              <div style={{ display: "flex", gap: "8px" }}>
                <span
                  style={
                    post.blog_type === "pdf"
                      ? styles.typeBadgePdf
                      : styles.typeBadgeText
                  }
                >
                  {post.blog_type === "pdf" ? "PDF" : "TEXT"}
                </span>
                <button
                  style={styles.smallButtonSecondary}
                  onClick={() => handleEditPost(post)}
                  disabled={saving}
                >
                  Edit
                </button>
                <button
                  style={styles.smallButtonDanger}
                  onClick={() => handleDeletePost(post.id)}
                  disabled={saving}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
      </div>
    </div>
  );

  const renderResources = () => (
    <div>
      <h2 style={styles.sectionTitle}>Manage Resources</h2>
      <div style={styles.card}>
        <h3 style={{ marginTop: 0 }}>
          {editingResourceId ? "Edit Resource" : "Add Resource"}
        </h3>
        <input
          type="text"
          placeholder="Resource title"
          value={resourceTitle}
          onChange={(e) => setResourceTitle(e.target.value)}
          style={styles.input}
        />
        <input
          type="text"
          placeholder="Resource URL (PDF, link, etc.)"
          value={resourceUrl}
          onChange={(e) => setResourceUrl(e.target.value)}
          style={styles.input}
        />
        <div style={{ display: "flex", gap: "10px", marginTop: "8px" }}>
          <button
            style={styles.primaryButton}
            onClick={handleCreateOrUpdateResource}
            disabled={saving}
          >
            {saving
              ? "Saving..."
              : editingResourceId
              ? "Update Resource"
              : "Add Resource"}
          </button>
          {editingResourceId && (
            <button
              style={styles.secondaryButton}
              onClick={resetResourceForm}
              disabled={saving}
            >
              Cancel
            </button>
          )}
        </div>
        {resourcesError && (
          <p style={{ color: "#e74c3c", marginTop: "8px" }}>
            {resourcesError}
          </p>
        )}
      </div>

      <div style={styles.card}>
        <h3 style={{ marginTop: 0 }}>All Resources</h3>
        {resourcesLoading && <p style={styles.muted}>Loading resources...</p>}
        {!resourcesLoading && resources.length === 0 && (
          <p style={styles.muted}>No resources added yet.</p>
        )}
        {!resourcesLoading &&
          resources.length > 0 &&
          resources.map((res) => (
            <div key={res.id} style={styles.listRow}>
              <div>
                <p style={{ margin: 0, fontWeight: 500 }}>{res.title}</p>
                <p style={styles.muted}>{res.url}</p>
              </div>
              <div style={{ display: "flex", gap: "8px" }}>
                <button
                  style={styles.smallButtonSecondary}
                  onClick={() => handleEditResource(res)}
                  disabled={saving}
                >
                  Edit
                </button>
                <button
                  style={styles.smallButtonDanger}
                  onClick={() => handleDeleteResource(res.id)}
                  disabled={saving}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
      </div>
    </div>
  );

  const renderMessages = () => (
    <div>
      <h2 style={styles.sectionTitle}>View Messages</h2>
      <div style={styles.card}>
        {messagesError && (
          <p style={{ color: "#e74c3c" }}>{messagesError}</p>
        )}
        {messagesLoading && <p style={styles.muted}>Loading messages...</p>}
        {!messagesLoading && messages.length === 0 && (
          <p style={styles.muted}>No messages received yet.</p>
        )}
        {!messagesLoading && messages.length > 0 && (
          <div style={styles.table}>
            <div style={styles.tableHeader}>
              <span style={{ flex: 1 }}>Name</span>
              <span style={{ flex: 1 }}>Email</span>
              <span style={{ flex: 2 }}>Message</span>
              <span style={{ width: 140 }}>Date</span>
            </div>
            {messages.map((msg) => (
              <div key={msg.id} style={styles.tableRow}>
                <span style={{ flex: 1 }}>{msg.name}</span>
                <span style={{ flex: 1 }}>{msg.email}</span>
                <span style={{ flex: 2 }}>{msg.message}</span>
                <span style={{ width: 140, fontSize: "12px" }}>
                  {msg.created_at
                    ? new Date(msg.created_at).toLocaleString()
                    : ""}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  const renderDownloads = () => (
    <div>
      <h2 style={styles.sectionTitle}>View Downloads</h2>
      <div style={styles.card}>
        {downloadsError && (
          <p style={{ color: "#e74c3c" }}>{downloadsError}</p>
        )}
        {downloadsLoading && <p style={styles.muted}>Loading downloads...</p>}
        {!downloadsLoading && downloads.length === 0 && !downloadsError && (
          <p style={styles.muted}>No downloads recorded yet.</p>
        )}
        {!downloadsLoading && downloads.length > 0 && (
          <div style={styles.table}>
            <div style={styles.tableHeader}>
              <span style={{ flex: 1 }}>User</span>
              <span style={{ flex: 2 }}>Resource</span>
              <span style={{ width: 160 }}>Downloaded At</span>
            </div>
            {downloads.map((row) => (
              <div key={row.id} style={styles.tableRow}>
                <span style={{ flex: 1 }}>{row.userEmail}</span>
                <span style={{ flex: 2 }}>{row.resourceTitle}</span>
                <span style={{ width: 160, fontSize: "12px" }}>
                  {row.downloaded_at
                    ? new Date(row.downloaded_at).toLocaleString()
                    : ""}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div style={styles.shell}>
      <aside style={styles.sidebar}>
        <div>
          <div style={styles.sidebarHeader}>
            <span style={styles.sidebarTitle}>Admin Panel</span>
          </div>
          <nav>
            <button
              style={
                activeSection === "overview"
                  ? styles.sidebarItemActive
                  : styles.sidebarItem
              }
              onClick={() => setActiveSection("overview")}
            >
              Overview
            </button>
            <button
              style={
                activeSection === "blogs"
                  ? styles.sidebarItemActive
                  : styles.sidebarItem
              }
              onClick={() => setActiveSection("blogs")}
            >
              Manage Blogs
            </button>
            <button
              style={
                activeSection === "resources"
                  ? styles.sidebarItemActive
                  : styles.sidebarItem
              }
              onClick={() => setActiveSection("resources")}
            >
              Manage Resources
            </button>
            <button
              style={
                activeSection === "messages"
                  ? styles.sidebarItemActive
                  : styles.sidebarItem
              }
              onClick={() => setActiveSection("messages")}
            >
              View Messages
            </button>
            <button
              style={
                activeSection === "downloads"
                  ? styles.sidebarItemActive
                  : styles.sidebarItem
              }
              onClick={() => setActiveSection("downloads")}
            >
              View Downloads
            </button>
          </nav>
        </div>
        <div style={styles.sidebarFooter}>
          <button style={styles.sidebarLogout} onClick={handleLogout}>
            Logout
          </button>
          <button
            style={styles.backHome}
            onClick={() => navigate("/")}
          >
            ← Back to Home
          </button>
        </div>
      </aside>

      <main style={styles.main}>
        {activeSection === "overview" && renderOverview()}
        {activeSection === "blogs" && renderBlogs()}
        {activeSection === "resources" && renderResources()}
        {activeSection === "messages" && renderMessages()}
        {activeSection === "downloads" && renderDownloads()}
      </main>
    </div>
  );
}

const styles = {
  shell: {
    minHeight: "100vh",
    display: "flex",
    background: "#f4f6f9",
  },
  sidebar: {
    width: "230px",
    background: "#ffffff",
    borderRight: "1px solid #e5e7eb",
    padding: "24px 16px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
  },
  sidebarHeader: {
    marginBottom: "20px",
  },
  sidebarTitle: {
    fontWeight: "600",
    fontSize: "16px",
  },
  sidebarItem: {
    width: "100%",
    textAlign: "left",
    padding: "8px 10px",
    borderRadius: "6px",
    border: "none",
    background: "transparent",
    cursor: "pointer",
    marginBottom: "4px",
  },
  sidebarItemActive: {
    width: "100%",
    textAlign: "left",
    padding: "8px 10px",
    borderRadius: "6px",
    border: "none",
    background: "rgba(52,152,219,0.12)",
    color: "#3498db",
    cursor: "pointer",
    marginBottom: "4px",
  },
  sidebarFooter: {
    marginTop: "24px",
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  sidebarLogout: {
    padding: "8px 12px",
    borderRadius: "6px",
    border: "none",
    background: "#e74c3c",
    color: "#fff",
    cursor: "pointer",
  },
  backHome: {
    padding: "6px 12px",
    borderRadius: "6px",
    border: "1px solid #3498db",
    background: "#ffffff",
    color: "#3498db",
    cursor: "pointer",
  },
  main: {
    flex: 1,
    padding: "32px 40px",
  },
  sectionTitle: {
    margin: 0,
    marginBottom: "16px",
    fontSize: "22px",
  },
  card: {
    background: "#ffffff",
    padding: "16px 18px",
    borderRadius: "10px",
    boxShadow: "0 4px 15px rgba(0,0,0,0.08)",
    marginBottom: "18px",
  },
  muted: {
    fontSize: "13px",
    color: "#7f8c8d",
  },
  input: {
    width: "100%",
    padding: "8px 10px",
    marginBottom: "10px",
    borderRadius: "6px",
    border: "1px solid #dfe6e9",
  },
  textarea: {
    width: "100%",
    minHeight: "90px",
    padding: "8px 10px",
    marginBottom: "10px",
    borderRadius: "6px",
    border: "1px solid #dfe6e9",
    resize: "vertical",
  },
  primaryButton: {
    padding: "8px 16px",
    borderRadius: "6px",
    border: "none",
    background: "linear-gradient(90deg, #2ecc71, #3498db)",
    color: "#fff",
    cursor: "pointer",
  },
  secondaryButton: {
    padding: "8px 16px",
    borderRadius: "6px",
    border: "none",
    background: "#bdc3c7",
    color: "#2c3e50",
    cursor: "pointer",
  },
  overviewGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
    gap: "14px",
    marginBottom: "20px",
  },
  overviewCard: {
    background: "#ffffff",
    padding: "12px 14px",
    borderRadius: "10px",
    boxShadow: "0 3px 12px rgba(0,0,0,0.05)",
  },
  overviewLabel: {
    fontSize: "13px",
    color: "#7f8c8d",
    marginBottom: "4px",
  },
  overviewValue: {
    fontSize: "22px",
    fontWeight: "600",
  },
  listRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "8px 0",
    borderBottom: "1px solid #ecf0f1",
  },
  smallButtonSecondary: {
    padding: "6px 10px",
    borderRadius: "6px",
    border: "none",
    background: "#ecf0f1",
    color: "#2c3e50",
    cursor: "pointer",
    fontSize: "12px",
  },
  smallButtonDanger: {
    padding: "6px 10px",
    borderRadius: "6px",
    border: "none",
    background: "#e74c3c",
    color: "#fff",
    cursor: "pointer",
    fontSize: "12px",
  },
  typeBadgeText: {
    padding: "2px 6px",
    borderRadius: "4px",
    background: "rgba(46,204,113,0.15)",
    color: "#27ae60",
    fontSize: "10px",
    fontWeight: "600",
  },
  typeBadgePdf: {
    padding: "2px 6px",
    borderRadius: "4px",
    background: "rgba(231,76,60,0.15)",
    color: "#e74c3c",
    fontSize: "10px",
    fontWeight: "600",
  },
  table: {
    width: "100%",
    fontSize: "13px",
  },
  tableHeader: {
    display: "flex",
    padding: "6px 0",
    borderBottom: "1px solid #dfe6e9",
    fontWeight: "600",
  },
  tableRow: {
    display: "flex",
    padding: "8px 0",
    borderBottom: "1px solid #ecf0f1",
  },
};

export default AdminDashboard;