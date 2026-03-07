import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";

function AuthModal({ isOpen, onClose, defaultMode = "login" }) {
  const [isSignup, setIsSignup] = useState(defaultMode === "signup");
  const [name, setName] = useState("");
  const [accountType, setAccountType] = useState("student");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    setIsSignup(defaultMode === "signup");
  }, [defaultMode]);

  if (!isOpen) return null;

  const getSafeRole = (value) => (value === "admin" ? "admin" : "viewer");

  const describeProfileError = (error) => {
    if (!error) return "Failed to save profile.";
    if (error.code === "42501") {
      return "Profile save blocked by Supabase RLS policy (permission denied).";
    }
    if (error.code === "23514" || error.code === "22P02") {
      return "Profile save failed due to invalid role value in database constraints.";
    }
    return error.message || "Failed to save profile.";
  };

  const upsertProfile = async (user, fallback = {}) => {
    if (!user) return { error: new Error("User not found") };

    const metadata = user.user_metadata || {};
    const profilePayload = {
      id: user.id,
      email: user.email || fallback.email || "",
      name: fallback.name || metadata.name || user.email || "User",
      role: getSafeRole(fallback.role || metadata.role),
    };

    return supabase.from("profiles").upsert(profilePayload, { onConflict: "id" });
  };

  const handleAuth = async () => {
    try {
      if (!email || !password || (isSignup && !name)) {
        alert("Please fill in all required fields.");
        return;
      }

      if (isSignup) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              name,
              role: "viewer",
              account_type: accountType,
            },
          },
        });

        if (error) {
          alert(error.message);
          return;
        }

        const user = data?.user ?? null;
        const hasSession = Boolean(data?.session);

        // If email confirmation is enabled, there is usually no active session yet.
        // In that state, table writes protected by auth policies can fail.
        if (!user || !hasSession) {
          alert("Signup successful! Please verify your email, then log in.");
          onClose();
          return;
        }

        const { error: profileError } = await upsertProfile(user, {
          name,
          role: "viewer",
          email,
        });

        if (profileError) {
          console.error(profileError);
          alert(describeProfileError(profileError));
          return;
        }

        alert("Signup successful!");
        onClose();
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) {
          alert(error.message);
          return;
        }

        // Resolve authenticated user
        let user = data?.user;
        if (!user) {
          const { data: userData, error: userError } =
            await supabase.auth.getUser();
          if (userError) {
            console.error("[AuthModal] getUser error", userError);
          }
          user = userData?.user ?? null;
        }

        if (!user) {
          alert("Login succeeded but user details are missing. Please try again.");
          return;
        }

        // Fetch profile & determine role
        let resolvedRole = "viewer";
        const { data: profile, error: profileError } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", user.id)
          .maybeSingle();

        if (profileError && profileError.code !== "PGRST116") {
          console.error("[AuthModal] Profile fetch error", profileError);
        }

        if (!profile) {
          const { error: upsertError } = await upsertProfile(user, { email });
          if (upsertError) {
            console.error("[AuthModal] Profile upsert error", upsertError);
            alert(describeProfileError(upsertError));
            return;
          }
          resolvedRole = getSafeRole(user.user_metadata?.role);
        } else if (profile.role) {
          resolvedRole = getSafeRole(profile.role);
        }

        // Navigate based on role
        if (resolvedRole === "admin") {
          navigate("/admin");
        } else {
          navigate("/dashboard");
        }

        onClose();
      }
    } catch (err) {
      console.error(err);
      alert("Unexpected error occurred");
    }
  };

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        <h2>{isSignup ? "Signup" : "Login"}</h2>

        {isSignup && (
          <>
            <input
              type="text"
              placeholder="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              style={styles.input}
            />
            <select
              value={accountType}
              onChange={(e) => setAccountType(e.target.value)}
              style={styles.input}
            >
              <option value="student">Student</option>
              <option value="employee">Employee</option>
              <option value="other">Other</option>
            </select>
          </>
        )}

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={styles.input}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={styles.input}
        />

        <button onClick={handleAuth} style={styles.button}>
          {isSignup ? "Signup" : "Login"}
        </button>

        <p
          onClick={() => setIsSignup(!isSignup)}
          style={{ cursor: "pointer", marginTop: "10px" }}
        >
          {isSignup
            ? "Already have an account? Login"
            : "Don't have an account? Signup"}
        </p>

        <button onClick={onClose} style={styles.closeBtn}>
          Close
        </button>
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    backgroundColor: "rgba(0,0,0,0.5)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },
  modal: {
    backgroundColor: "#fff",
    padding: "30px",
    borderRadius: "10px",
    width: "320px",
    textAlign: "center",
  },
  input: {
    width: "100%",
    padding: "10px",
    marginBottom: "10px",
  },
  button: {
    width: "100%",
    padding: "10px",
    background: "linear-gradient(90deg, #2ecc71, #3498db)",
    color: "#fff",
    border: "none",
  },
  closeBtn: {
    marginTop: "10px",
    background: "none",
    border: "none",
    cursor: "pointer",
  },
};

export default AuthModal;
