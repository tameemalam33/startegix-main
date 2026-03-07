import { useState, useContext } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { AuthContext } from "../context/AuthContext";
import AuthModal from "./AuthModal";

function Navbar() {
  const [showModal, setShowModal] = useState(false);
  const { user, loading } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/");
  };

  const menuItems = [
    { to: "/", label: "Home" },
    { to: "/about", label: "About" },
    { to: "/services", label: "Services" },
    { to: "/blogs", label: "Blogs" },
    { to: "/contact", label: "Contact" },
  ];

  return (
    <>
      <nav style={styles.nav}>
        <div style={styles.logo} onClick={() => navigate("/")}>
          <img src="/logo.jpeg" alt="Startegix Consulting Firm" style={styles.logoImage} />
          <span style={styles.logoText}>Startegix Consulting Firm</span>
        </div>

        <ul style={styles.menu}>
          {menuItems.map((item) => (
            <li key={item.to}>
              <NavLink to={item.to} style={styles.link} end={item.to === "/"}>
                {({ isActive }) => (
                  <span
                    style={isActive ? styles.activeItem : styles.menuItem}
                  >
                    {item.label}
                  </span>
                )}
              </NavLink>
            </li>
          ))}
        </ul>

        {!user && !loading && (
          <button
            style={styles.loginBtn}
            onClick={() => setShowModal(true)}
          >
            Login / Signup
          </button>
        )}
        {user && !loading && (
          <div style={styles.rightActions}>
            {user.role === "admin" && (
              <button
                style={styles.adminLink}
                onClick={() => navigate("/admin")}
              >
                Admin
              </button>
            )}
            {user.role !== "admin" && (
              <div
                style={styles.profileBadge}
                onClick={() => navigate("/dashboard")}
              >
                {user.email?.charAt(0).toUpperCase() || "U"}
              </div>
            )}
            <button
              style={styles.logoutBtn}
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>
        )}
      </nav>

      <AuthModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
      />
    </>
  );
}

const styles = {
  nav: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "20px 60px",
    background: "linear-gradient(90deg, #2ecc71, #3498db)",
    color: "#fff",
    position: "sticky",
    top: 0,
    zIndex: 1000,
  },
  logo: {
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
  },
  logoImage: {
    height: "52px",
    width: "auto",
    display: "block",
  },
  logoText: {
    marginLeft: "10px",
    fontSize: "18px",
    fontWeight: "700",
    color: "#fff",
    whiteSpace: "nowrap",
  },
  menu: {
    listStyle: "none",
    display: "flex",
    gap: "30px",
    margin: 0,
    padding: 0,
    alignItems: "center",
  },
  menuItem: {
    cursor: "pointer",
    fontWeight: "500",
  },
  activeItem: {
    fontWeight: "600",
    borderBottom: "2px solid #fff",
    paddingBottom: "4px",
  },
  link: {
    textDecoration: "none",
    color: "#fff",
  },
  loginBtn: {
    padding: "8px 18px",
    backgroundColor: "#fff",
    color: "#3498db",
    borderRadius: "5px",
    border: "none",
    cursor: "pointer",
    fontWeight: "600",
  },
  logoutBtn: {
    padding: "8px 18px",
    backgroundColor: "#e74c3c",
    color: "#fff",
    borderRadius: "5px",
    border: "none",
    cursor: "pointer",
    fontWeight: "600",
  },
  rightActions: {
    display: "flex",
    gap: "10px",
    alignItems: "center",
  },
  profileBadge: {
    width: "32px",
    height: "32px",
    borderRadius: "50%",
    backgroundColor: "rgba(255,255,255,0.2)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "600",
    cursor: "pointer",
  },
  adminLink: {
    padding: "6px 12px",
    backgroundColor: "transparent",
    color: "#fff",
    borderRadius: "4px",
    border: "1px solid rgba(255,255,255,0.7)",
    cursor: "pointer",
    fontWeight: "500",
  },
};

export default Navbar;
