import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import { supabase } from "../lib/supabase";
import { useNavigate } from "react-router-dom";

function UserDashboard() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [activeSection, setActiveSection] = useState("overview");

  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState(null);

  const [downloads, setDownloads] = useState([]);
  const [downloadsLoading, setDownloadsLoading] = useState(true);
  const [downloadsError, setDownloadsError] = useState(null);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [securityMessage, setSecurityMessage] = useState("");
  const [securityError, setSecurityError] = useState("");
  const [securitySaving, setSecuritySaving] = useState(false);

  useEffect(() => {
    if (!user) return;

    const loadProfile = async () => {
      try {
        setProfileLoading(true);
        setProfileError(null);

        const { data, error } = await supabase
          .from("profiles")
          .select("name, role, created_at")
          .eq("id", user.id)
          .single();

        if (error) {
          setProfileError(error.message);
          setProfile(null);
          return;
        }

        setProfile(data);
      } catch (err) {
        setProfileError("Failed to load profile.");
        setProfile(null);
      } finally {
        setProfileLoading(false);
      }
    };

    const loadDownloads = async () => {
      try {
        setDownloadsLoading(true);
        setDownloadsError(null);

        const { data, error } = await supabase
          .from("downloads")
          .select("id, resource_title, resource_url, downloaded_at")
          .eq("user_id", user.id)
          .order("downloaded_at", { ascending: false });

        if (error) {
          setDownloadsError(error.message);
          setDownloads([]);
          return;
        }

        setDownloads(data || []);
      } catch (err) {
        setDownloadsError("Failed to load downloads.");
        setDownloads([]);
      } finally {
        setDownloadsLoading(false);
      }
    };

    loadProfile();
    loadDownloads();
  }, [user]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  const handleChangePassword = async () => {
    setSecurityMessage("");
    setSecurityError("");

    if (!newPassword || !confirmPassword) {
      setSecurityError("Please fill in both password fields.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setSecurityError("Passwords do not match.");
      return;
    }

    setSecuritySaving(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) {
        setSecurityError(error.message);
        return;
      }

      setSecurityMessage("Password updated successfully.");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setSecurityError("Failed to update password.");
    } finally {
      setSecuritySaving(false);
    }
  };

  const renderOverview = () => {
    const createdAt =
      profile?.created_at || user?.created_at || user?.created_at;

    return (
      <div>
        <h2 style={styles.sectionTitle}>Overview</h2>
        <div style={styles.cardRow}>
          <div style={styles.profileCard}>
            <div style={styles.profileHeader}>
              <div style={styles.avatar}>
                {(profile?.name || user?.email || "U")
                  .charAt(0)
                  .toUpperCase()}
              </div>
              <div>
                <h3 style={{ margin: 0 }}>
                  {profile?.name || user?.email || "Client"}
                </h3>
                <p style={styles.mutedText}>{user?.email}</p>
              </div>
            </div>
            <div style={styles.profileDetails}>
              <p>
                <strong>Role:</strong>{" "}
                {profile?.role || user?.role || "viewer"}
              </p>
              {createdAt && (
                <p>
                  <strong>Member since:</strong>{" "}
                  {new Date(createdAt).toLocaleDateString()}
                </p>
              )}
              <p>
                <strong>User ID:</strong> {user?.id}
              </p>
            </div>
          </div>
        </div>
        {profileLoading && <p style={styles.mutedText}>Loading profile...</p>}
        {profileError && (
          <p style={{ color: "#e74c3c" }}>{profileError}</p>
        )}
      </div>
    );
  };

  const renderDownloads = () => {
    return (
      <div>
        <h2 style={styles.sectionTitle}>Downloads</h2>

        {downloadsLoading && <p style={styles.mutedText}>Loading downloads...</p>}
        {downloadsError && (
          <p style={{ color: "#e74c3c" }}>{downloadsError}</p>
        )}

        {!downloadsLoading && downloads.length === 0 && !downloadsError && (
          <p style={styles.mutedText}>
            You haven&apos;t downloaded any resources yet.
          </p>
        )}

        {!downloadsLoading &&
          downloads.length > 0 && (
            <div style={styles.card}>
              {downloads.map((item) => (
                <div key={item.id} style={styles.downloadRow}>
                  <div>
                    <p style={{ margin: 0, fontWeight: 500 }}>
                      {item.resource_title}
                    </p>
                    <p style={styles.mutedText}>
                      {item.downloaded_at
                        ? new Date(item.downloaded_at).toLocaleString()
                        : "Unknown date"}
                    </p>
                  </div>
                  {item.resource_url && (
                    <a
                      href={item.resource_url}
                      target="_blank"
                      rel="noreferrer"
                      style={styles.downloadButton}
                    >
                      Download again
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
      </div>
    );
  };

  const renderSecurity = () => {
    return (
      <div>
        <h2 style={styles.sectionTitle}>Security</h2>
        <div style={styles.card}>
          <p style={styles.mutedText}>
            Update your password to keep your account secure.
          </p>
          <input
            type="password"
            placeholder="New password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            style={styles.input}
          />
          <input
            type="password"
            placeholder="Confirm new password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            style={styles.input}
          />
          <button
            onClick={handleChangePassword}
            style={styles.primaryButton}
            disabled={securitySaving}
          >
            {securitySaving ? "Updating..." : "Change Password"}
          </button>
          {securityMessage && (
            <p style={{ color: "#2ecc71", marginTop: "8px" }}>
              {securityMessage}
            </p>
          )}
          {securityError && (
            <p style={{ color: "#e74c3c", marginTop: "8px" }}>
              {securityError}
            </p>
          )}
        </div>
      </div>
    );
  };

  const renderActivity = () => {
    return (
      <div>
        <h2 style={styles.sectionTitle}>Activity</h2>
        <div style={styles.card}>
          <p style={styles.mutedText}>
            Recent downloads are listed under the Downloads section. Additional
            activity tracking can be added here later.
          </p>
        </div>
      </div>
    );
  };

  return (
    <div style={styles.shell}>
      <aside style={styles.sidebar}>
        <div style={styles.sidebarHeader}>
          <span style={styles.sidebarTitle}>Client Portal</span>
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
              activeSection === "downloads"
                ? styles.sidebarItemActive
                : styles.sidebarItem
            }
            onClick={() => setActiveSection("downloads")}
          >
            Downloads
          </button>
          <button
            style={
              activeSection === "security"
                ? styles.sidebarItemActive
                : styles.sidebarItem
            }
            onClick={() => setActiveSection("security")}
          >
            Security
          </button>
          <button
            style={
              activeSection === "activity"
                ? styles.sidebarItemActive
                : styles.sidebarItem
            }
            onClick={() => setActiveSection("activity")}
          >
            Activity
          </button>
        </nav>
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
        {activeSection === "downloads" && renderDownloads()}
        {activeSection === "security" && renderSecurity()}
        {activeSection === "activity" && renderActivity()}
      </main>
    </div>
  );
}

const styles = {
  shell: {
    minHeight: "80vh",
    display: "flex",
    background: "#f5f7fa",
  },
  sidebar: {
    width: "220px",
    background: "#ffffff",
    borderRight: "1px solid #e5e7eb",
    padding: "24px 16px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
  },
  sidebarHeader: {
    marginBottom: "24px",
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
    background: "rgba(52, 152, 219, 0.12)",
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
  cardRow: {
    display: "flex",
    flexWrap: "wrap",
    gap: "16px",
  },
  card: {
    background: "#ffffff",
    padding: "16px 18px",
    borderRadius: "10px",
    boxShadow: "0 4px 15px rgba(0,0,0,0.08)",
    marginBottom: "16px",
  },
  profileCard: {
    background: "#ffffff",
    padding: "18px 20px",
    borderRadius: "10px",
    boxShadow: "0 4px 15px rgba(0,0,0,0.08)",
    maxWidth: "420px",
  },
  profileHeader: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    marginBottom: "12px",
  },
  avatar: {
    width: "44px",
    height: "44px",
    borderRadius: "50%",
    background: "#3498db",
    color: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "600",
    fontSize: "18px",
  },
  profileDetails: {
    marginTop: "8px",
    fontSize: "14px",
  },
  mutedText: {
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
  primaryButton: {
    padding: "8px 16px",
    borderRadius: "6px",
    border: "none",
    background: "linear-gradient(90deg, #2ecc71, #3498db)",
    color: "#fff",
    cursor: "pointer",
  },
  downloadRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "10px 0",
    borderBottom: "1px solid #ecf0f1",
  },
  downloadButton: {
    padding: "6px 10px",
    borderRadius: "6px",
    border: "none",
    background: "#3498db",
    color: "#fff",
    cursor: "pointer",
    textDecoration: "none",
    fontSize: "13px",
  },
};

export default UserDashboard;