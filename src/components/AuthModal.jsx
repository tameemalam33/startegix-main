import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";

function AuthModal({ isOpen, onClose, defaultMode = "login" }) {
  const [isSignup, setIsSignup] = useState(defaultMode === "signup");
  const [name, setName] = useState("");
  const [role, setRole] = useState("student");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    setIsSignup(defaultMode === "signup");
  }, [defaultMode]);

  if (!isOpen) return null;

  const handleAuth = async () => {
    try {
      if (!email || !password || (isSignup && !name)) {
        alert("Please fill in all required fields.");
        return;
      }

      if (isSignup) {
        const { error } = await supabase.auth.signUp({
          email,
          password,
        });

        if (error) {
          alert(error.message);
          return;
        }

        const userResponse = await supabase.auth.getUser();
        const user = userResponse?.data?.user;

        if (!user) {
          alert("Signup successful! Please verify your email, then log in.");
          onClose();
          return;
        }

        const { error: profileError } = await supabase
          .from("profiles")
          .upsert(
            {
              id: user.id,
              name,
              role,
              email,
            },
            { onConflict: "id" }
          );

        if (profileError) {
          console.error(profileError);
          alert(profileError.message);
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
          // Create a viewer profile if missing
          const { error: upsertError } = await supabase.from("profiles").upsert(
            {
              id: user.id,
              email,
              name: user.email,
              role: "viewer",
            },
            { onConflict: "id" }
          );
          if (upsertError) {
            console.error("[AuthModal] Profile upsert error", upsertError);
          }
        } else if (profile.role) {
          resolvedRole = profile.role;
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
              value={role}
              onChange={(e) => setRole(e.target.value)}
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