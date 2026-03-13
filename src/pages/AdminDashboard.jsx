import { useContext, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/authContextInstance";
import { supabase } from "../lib/supabase";

const AD_TABLES = ["advertisements", "ads", "ad_banners"];

const isMissingTable = (error) => {
  if (!error) return false;
  const message = (error.message || "").toLowerCase();
  return (
    message.includes("does not exist") ||
    message.includes("relation") ||
    error.code === "PGRST205"
  );
};

function AdminDashboard() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [section, setSection] = useState("overview");
  const [notice, setNotice] = useState("");

  const [posts, setPosts] = useState([]);
  const [messages, setMessages] = useState([]);
  const [downloads, setDownloads] = useState([]);
  const [ads, setAds] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [adsTable, setAdsTable] = useState(null);

  const [blogForm, setBlogForm] = useState({
    id: null,
    title: "",
    type: "text",
    content: "",
    pdfUrl: "",
  });
  const [adForm, setAdForm] = useState({
    id: null,
    title: "",
    image_url: "",
    link_url: "",
    is_active: true,
  });

  useEffect(() => {
    if (user && user.role !== "admin") navigate("/");
  }, [navigate, user]);

  useEffect(() => {
    if (!user) return;
    loadAll();
  }, [user]);

  const resolveAdsTable = async () => {
    for (const table of AD_TABLES) {
      const { error: probeError } = await supabase
        .from(table)
        .select("id", { count: "exact", head: true });
      if (!probeError || !isMissingTable(probeError)) return table;
    }
    return null;
  };

  const loadAll = async () => {
    try {
      setLoading(true);
      setError("");

      const table = await resolveAdsTable();
      setAdsTable(table);

      const [postsRes, messagesRes, downloadsRes, adsRes] = await Promise.all([
        supabase
          .from("posts")
          .select("id,title,blog_type,content,pdf_url,created_at")
          .order("created_at", { ascending: false }),
        supabase
          .from("messages")
          .select("id,name,email,message,created_at")
          .order("created_at", { ascending: false }),
        supabase
          .from("downloads")
          .select("id,user_id,resource_title,resource_url,downloaded_at")
          .order("downloaded_at", { ascending: false }),
        table
          ? supabase.from(table).select("*").order("created_at", { ascending: false })
          : Promise.resolve({ data: [], error: null }),
      ]);

      if (postsRes.error || messagesRes.error || downloadsRes.error || adsRes.error) {
        setError(
          postsRes.error?.message ||
            messagesRes.error?.message ||
            downloadsRes.error?.message ||
            adsRes.error?.message ||
            "Failed to load admin data."
        );
      }

      setPosts(postsRes.data || []);
      setMessages(messagesRes.data || []);
      setDownloads(downloadsRes.data || []);
      setAds(adsRes.data || []);
    } catch {
      setError("Failed to load dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  const saveBlog = async () => {
    if (!blogForm.title.trim()) return setError("Blog title is required.");
    if (blogForm.type === "text" && !blogForm.content.trim()) {
      return setError("Text blog content is required.");
    }
    if (blogForm.type === "pdf" && !blogForm.pdfUrl.trim()) {
      return setError("PDF URL is required for PDF blog.");
    }

    const payload =
      blogForm.type === "pdf"
        ? {
            title: blogForm.title.trim(),
            blog_type: "pdf",
            content: null,
            pdf_url: blogForm.pdfUrl.trim(),
          }
        : {
            title: blogForm.title.trim(),
            blog_type: "text",
            content: blogForm.content.trim(),
            pdf_url: null,
          };

    const query = blogForm.id
      ? supabase.from("posts").update(payload).eq("id", blogForm.id)
      : supabase.from("posts").insert([payload]);

    const { error: saveError } = await query;
    if (saveError) return setError(saveError.message);

    setNotice(blogForm.id ? "Blog updated." : "Blog published.");
    setBlogForm({ id: null, title: "", type: "text", content: "", pdfUrl: "" });
    setError("");
    await loadAll();
  };

  const deleteBlog = async (id) => {
    if (!window.confirm("Delete this blog?")) return;
    const { error: deleteError } = await supabase.from("posts").delete().eq("id", id);
    if (deleteError) return setError(deleteError.message);
    setNotice("Blog deleted.");
    setError("");
    await loadAll();
  };

  const saveAd = async () => {
    if (!adsTable) return setError("Ads table is not available.");
    if (!adForm.title.trim() || !adForm.image_url.trim() || !adForm.link_url.trim()) {
      return setError("Ad title, image URL, and link URL are required.");
    }

    const payload = {
      title: adForm.title.trim(),
      image_url: adForm.image_url.trim(),
      link_url: adForm.link_url.trim(),
      is_active: adForm.is_active,
    };
    let query = adForm.id
      ? supabase.from(adsTable).update(payload).eq("id", adForm.id)
      : supabase.from(adsTable).insert([payload]);
    let { error: saveError } = await query;

    if (
      saveError &&
      (saveError.message || "").toLowerCase().includes("is_active")
    ) {
      const fallbackPayload = {
        title: adForm.title.trim(),
        image_url: adForm.image_url.trim(),
        link_url: adForm.link_url.trim(),
        active: adForm.is_active,
      };
      query = adForm.id
        ? supabase.from(adsTable).update(fallbackPayload).eq("id", adForm.id)
        : supabase.from(adsTable).insert([fallbackPayload]);
      ({ error: saveError } = await query);
    }

    if (saveError) return setError(saveError.message);

    setNotice(adForm.id ? "Advertisement updated." : "Advertisement created.");
    setAdForm({ id: null, title: "", image_url: "", link_url: "", is_active: true });
    setError("");
    await loadAll();
  };

  const deleteAd = async (id) => {
    if (!adsTable || !window.confirm("Delete this advertisement?")) return;
    const { error: deleteError } = await supabase.from(adsTable).delete().eq("id", id);
    if (deleteError) return setError(deleteError.message);
    setNotice("Advertisement deleted.");
    setError("");
    await loadAll();
  };

  const analytics = useMemo(() => {
    const stats = new Map();
    downloads.forEach((row) => {
      const key = row.resource_title || "Untitled blog";
      if (!stats.has(key)) stats.set(key, { blog: key, total: 0, users: new Set() });
      const item = stats.get(key);
      item.total += 1;
      if (row.user_id) item.users.add(row.user_id);
    });
    return Array.from(stats.values())
      .map((item) => ({ blog: item.blog, total: item.total, users: item.users.size }))
      .sort((a, b) => b.total - a.total);
  }, [downloads]);

  const logout = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[#f2f3f5]">
      <header className="border-b border-slate-200 bg-white">
        <div className="site-container flex items-center justify-between py-5">
          <h1 className="text-2xl font-semibold text-slate-900">Admin Dashboard</h1>
          <div className="flex gap-2">
            <button className="ghost-button !px-4 !py-2" onClick={() => navigate("/")}>Home</button>
            <button className="gradient-button !px-4 !py-2" onClick={logout}>Logout</button>
          </div>
        </div>
      </header>

      <div className="site-container grid gap-6 py-8 lg:grid-cols-[220px_minmax(0,1fr)]">
        <aside className="h-fit border border-slate-200 bg-white p-3">
          {["overview", "blogs", "ads", "messages", "analytics"].map((key) => (
            <button
              key={key}
              onClick={() => setSection(key)}
              className={`mb-1 w-full rounded-md px-3 py-2 text-left text-sm font-semibold ${
                section === key ? "bg-brand-500 text-white" : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              {key === "overview" && "Overview"}
              {key === "blogs" && "Manage Blogs"}
              {key === "ads" && "Manage Ads"}
              {key === "messages" && "Messages"}
              {key === "analytics" && "Analytics"}
            </button>
          ))}
        </aside>

        <main className="space-y-4">
          {loading && <p className="text-sm text-slate-500">Loading dashboard...</p>}
          {notice && <p className="border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm text-emerald-700">{notice}</p>}
          {error && <p className="border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">{error}</p>}

          {!loading && section === "overview" && (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {[["Blogs", posts.length], ["Ads", ads.length], ["Messages", messages.length], ["Downloads", downloads.length]].map(([label, value]) => (
                <div key={label} className="border border-slate-200 bg-white p-4">
                  <p className="text-sm font-semibold text-slate-600">{label}</p>
                  <p className="mt-2 text-3xl font-semibold text-slate-900">{value}</p>
                </div>
              ))}
            </div>
          )}

          {!loading && section === "blogs" && (
            <div className="grid gap-4">
              <div className="border border-slate-200 bg-white p-5">
                <h2 className="text-xl font-semibold text-slate-900">{blogForm.id ? "Edit Blog" : "Publish Blog"}</h2>
                <div className="mt-4 grid gap-3">
                  <input className="input-surface" placeholder="Blog title" value={blogForm.title} onChange={(e) => setBlogForm((s) => ({ ...s, title: e.target.value }))} />
                  <select className="input-surface" value={blogForm.type} onChange={(e) => setBlogForm((s) => ({ ...s, type: e.target.value }))}>
                    <option value="text">Text Blog</option>
                    <option value="pdf">PDF Blog</option>
                  </select>
                  {blogForm.type === "text" ? (
                    <textarea className="input-surface min-h-[160px] resize-y" placeholder="Blog content" value={blogForm.content} onChange={(e) => setBlogForm((s) => ({ ...s, content: e.target.value }))} />
                  ) : (
                    <input className="input-surface" placeholder="PDF URL" value={blogForm.pdfUrl} onChange={(e) => setBlogForm((s) => ({ ...s, pdfUrl: e.target.value }))} />
                  )}
                </div>
                <div className="mt-4 flex gap-2">
                  <button className="gradient-button !px-4 !py-2" onClick={saveBlog}>{blogForm.id ? "Update Blog" : "Publish Blog"}</button>
                  {blogForm.id && <button className="ghost-button !px-4 !py-2" onClick={() => setBlogForm({ id: null, title: "", type: "text", content: "", pdfUrl: "" })}>Cancel</button>}
                </div>
              </div>
              <div className="border border-slate-200 bg-white p-5">
                <h3 className="text-lg font-semibold text-slate-900">All Blogs</h3>
                <div className="mt-3 grid gap-3">
                  {posts.map((item) => (
                    <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 border border-slate-100 bg-slate-50 p-3">
                      <div>
                        <p className="font-semibold text-slate-900">{item.title}</p>
                        <p className="text-xs text-slate-500">{(item.blog_type || "text").toUpperCase()}</p>
                      </div>
                      <div className="flex gap-2">
                        <button className="ghost-button !px-3 !py-2 !text-xs" onClick={() => setBlogForm({ id: item.id, title: item.title || "", type: item.blog_type || (item.pdf_url ? "pdf" : "text"), content: item.content || "", pdfUrl: item.pdf_url || "" })}>Edit</button>
                        <button className="rounded-md bg-red-600 px-3 py-2 text-xs font-semibold text-white" onClick={() => deleteBlog(item.id)}>Delete</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {!loading && section === "ads" && (
            <div className="grid gap-4">
              <div className="border border-slate-200 bg-white p-5">
                <h2 className="text-xl font-semibold text-slate-900">{adForm.id ? "Edit Advertisement" : "Create Advertisement"}</h2>
                <div className="mt-4 grid gap-3">
                  <input className="input-surface" placeholder="Ad title" value={adForm.title} onChange={(e) => setAdForm((s) => ({ ...s, title: e.target.value }))} />
                  <input className="input-surface" placeholder="Image URL" value={adForm.image_url} onChange={(e) => setAdForm((s) => ({ ...s, image_url: e.target.value }))} />
                  <input className="input-surface" placeholder="Target URL" value={adForm.link_url} onChange={(e) => setAdForm((s) => ({ ...s, link_url: e.target.value }))} />
                  <label className="inline-flex items-center gap-2 text-sm text-slate-700"><input type="checkbox" checked={adForm.is_active} onChange={(e) => setAdForm((s) => ({ ...s, is_active: e.target.checked }))} />Active</label>
                </div>
                <div className="mt-4 flex gap-2">
                  <button className="gradient-button !px-4 !py-2" onClick={saveAd}>{adForm.id ? "Update Ad" : "Create Ad"}</button>
                  {adForm.id && <button className="ghost-button !px-4 !py-2" onClick={() => setAdForm({ id: null, title: "", image_url: "", link_url: "", is_active: true })}>Cancel</button>}
                </div>
                {!adsTable && <p className="mt-3 text-xs text-red-600">Ads table not found. Create `advertisements`, `ads`, or `ad_banners`.</p>}
              </div>
              <div className="border border-slate-200 bg-white p-5">
                <h3 className="text-lg font-semibold text-slate-900">All Advertisements</h3>
                <div className="mt-3 grid gap-3">
                  {ads.map((item) => (
                    <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 border border-slate-100 bg-slate-50 p-3">
                      <div>
                        <p className="font-semibold text-slate-900">{item.title || item.name || "Untitled Ad"}</p>
                        <p className="text-xs text-slate-500">{(item.is_active ?? item.active) ? "Active" : "Inactive"}</p>
                      </div>
                      <div className="flex gap-2">
                        <button className="ghost-button !px-3 !py-2 !text-xs" onClick={() => setAdForm({ id: item.id, title: item.title || item.name || "", image_url: item.image_url || item.image || "", link_url: item.link_url || item.url || "", is_active: typeof item.is_active === "boolean" ? item.is_active : item.active ?? true })}>Edit</button>
                        <button className="rounded-md bg-red-600 px-3 py-2 text-xs font-semibold text-white" onClick={() => deleteAd(item.id)}>Delete</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {!loading && section === "messages" && (
            <div className="border border-slate-200 bg-white p-5">
              <h2 className="text-xl font-semibold text-slate-900">Contact Messages</h2>
              <div className="mt-3 grid gap-3">
                {messages.map((msg) => (
                  <div key={msg.id} className="border border-slate-100 bg-slate-50 p-3">
                    <p className="font-semibold text-slate-900">{msg.name} <span className="font-normal text-brand-600">({msg.email})</span></p>
                    <p className="mt-2 text-sm leading-7 text-slate-700">{msg.message}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!loading && section === "analytics" && (
            <div className="border border-slate-200 bg-white p-5">
              <h2 className="text-xl font-semibold text-slate-900">Blog Download Analytics</h2>
              <div className="mt-3 overflow-x-auto">
                <table className="min-w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-600">
                      <th className="px-2 py-2">Blog</th>
                      <th className="px-2 py-2">Total Downloads</th>
                      <th className="px-2 py-2">Unique Users</th>
                    </tr>
                  </thead>
                  <tbody>
                    {analytics.map((row) => (
                      <tr key={row.blog} className="border-b border-slate-100">
                        <td className="px-2 py-2">{row.blog}</td>
                        <td className="px-2 py-2">{row.total}</td>
                        <td className="px-2 py-2">{row.users}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default AdminDashboard;
