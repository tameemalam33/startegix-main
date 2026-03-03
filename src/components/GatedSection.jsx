import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

function GatedSection({ children }) {
  const { user, loading } = useContext(AuthContext);
  const navigate = useNavigate();

  if (loading) {
    return (
      <div style={styles.loadingWrapper}>
        <p>Loading content...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div style={styles.wrapper}>
        <div style={styles.blur}>{children}</div>
        <div style={styles.overlay}>
          <p>Please login to read full article.</p>
          <button onClick={() => navigate("/login")} style={styles.button}>
            Login Now
          </button>
        </div>
      </div>
    );
  }

  return children;
}

const styles = {
  wrapper: {
    position: "relative",
  },
  blur: {
    filter: "blur(5px)",
  },
  overlay: {
    position: "absolute",
    top: "40%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    textAlign: "center",
    background: "white",
    padding: "20px",
    borderRadius: "10px",
    boxShadow: "0 4px 20px rgba(0,0,0,0.2)",
  },
  button: {
    marginTop: "10px",
    padding: "8px 16px",
    background: "#3498db",
    color: "white",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
  },
  loadingWrapper: {
    minHeight: "40vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
};

export default GatedSection;