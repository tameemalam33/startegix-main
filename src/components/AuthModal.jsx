import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import {
  ensureProfileForUser,
  getDashboardPathForRole,
  getSafeRole,
} from "../lib/authProfile";

function AuthModal({ isOpen, onClose, defaultMode = "login" }) {
  const [isSignup, setIsSignup] = useState(defaultMode === "signup");
  const [name, setName] = useState("");
  const [accountType, setAccountType] = useState("student");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    setIsSignup(defaultMode === "signup");
  }, [defaultMode]);

  if (!isOpen) return null;

  const describeProfileError = (error) => {
    if (!error) return "Failed to save profile.";
    if (error.code === "42501") {
      return "Profile save blocked by Supabase RLS policy. Allow INSERT/SELECT on profiles for authenticated users.";
    }
    if (error.code === "23514" || error.code === "22P02") {
      return "Profile save failed due to invalid role value in database constraints.";
    }
    return error.message || "Failed to save profile.";
  };

  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  const getAuthErrorText = (error) => {
    if (!error) return "";
    if (typeof error === "string") return error.toLowerCase();
    return [error.name, error.message, error?.cause?.message]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
  };

  const isAuthLockError = (error) => {
    const message = getAuthErrorText(error);
    return (
      message.includes("aborterror") ||
      message.includes("abort error") ||
      message.includes("navigatorlockacquiretimeouterror") ||
      message.includes("lock broken by another request") ||
      message.includes("'steal' option") ||
      (message.includes("lock") && message.includes("steal"))
    );
  };

  const describeAuthError = (error) => {
    if (isAuthLockError(error)) {
      return "Auth is busy from another tab/request. Please keep one app tab open and try again.";
    }
    return error?.message || "Authentication failed.";
  };

  const isUserAlreadyRegisteredError = (error) => {
    const message = getAuthErrorText(error);
    return (
      message.includes("user already registered") ||
      message.includes("already been registered") ||
      message.includes("email already registered")
    );
  };

  const runAuthWithRetry = async (operation, attempts = 4) => {
    let lockError = null;

    for (let attempt = 1; attempt <= attempts; attempt += 1) {
      try {
        const result = await operation();
        if (!result?.error) {
          return result;
        }

        if (!isAuthLockError(result.error)) {
          return result;
        }

        lockError = result.error;
      } catch (error) {
        if (!isAuthLockError(error)) {
          throw error;
        }
        lockError = error;
      }

      if (attempt < attempts) {
        await wait(250 * attempt);
      }
    }

    return {
      data: null,
      error:
        lockError ||
        new Error("Authentication is temporarily locked. Please try again."),
    };
  };

  const handleAuth = async () => {
    if (isSubmitting) return;

    try {
      if (!email || !password || (isSignup && !name)) {
        alert("Please fill in all required fields.");
        return;
      }

      setIsSubmitting(true);

      if (isSignup) {
        const { data, error } = await runAuthWithRetry(() =>
          supabase.auth.signUp({
            email,
            password,
            options: {
              data: {
                name,
                role: "viewer",
                account_type: accountType,
              },
            },
          })
        );

        if (error) {
          if (isUserAlreadyRegisteredError(error)) {
            alert("This email already has an account. Please login instead.");
            setIsSignup(false);
            return;
          }
          alert(describeAuthError(error));
          return;
        }

        const user = data?.user ?? null;
        const hasSession = Boolean(data?.session);

        // With email confirmation enabled, no authenticated session is returned yet.
        if (!user || !hasSession) {
          alert("Signup successful! Please verify your email, then log in.");
          navigate("/login", { replace: true });
          return;
        }

        const { profile, error: profileError } = await ensureProfileForUser(user, {
          name,
          role: "viewer",
          email,
        });

        if (profileError) {
          console.error(profileError);
          alert(describeProfileError(profileError));
          return;
        }

        const resolvedRole = getSafeRole(profile?.role || user.user_metadata?.role);
        navigate(getDashboardPathForRole(resolvedRole), { replace: true });
        return;
      } else {
        const { data, error } = await runAuthWithRetry(() =>
          supabase.auth.signInWithPassword({
            email,
            password,
          })
        );

        if (error) {
          alert(describeAuthError(error));
          return;
        }

        // Resolve authenticated user from sign-in response to avoid extra auth lock calls.
        const user = data?.user ?? data?.session?.user ?? null;

        if (!user) {
          alert("Login succeeded but user details are missing. Please try again.");
          return;
        }

        const { profile, error: profileError } = await ensureProfileForUser(user, {
          email,
        });
        if (profileError) {
          console.error("[AuthModal] Profile sync error", profileError);
          alert(describeProfileError(profileError));
        }

        const resolvedRole = getSafeRole(profile?.role || user.user_metadata?.role);
        navigate(getDashboardPathForRole(resolvedRole), { replace: true });
        return;
      }
    } catch (err) {
      console.error(err);
      alert(describeAuthError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[1400] flex items-center justify-center bg-slate-900/45 px-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-soft">
        <p className="section-chip">{isSignup ? "Create account" : "Client access"}</p>
        <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900">{isSignup ? "Signup" : "Login"}</h2>
        <p className="mt-2 text-sm leading-7 text-slate-600">
          Access resources, blog content, and your Startegix dashboard.
        </p>

        {isSignup && (
          <>
            <input
              type="text"
              placeholder="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-surface mt-4"
            />
            <select
              value={accountType}
              onChange={(e) => setAccountType(e.target.value)}
              className="input-surface mt-3"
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
          className="input-surface mt-4"
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="input-surface mt-3"
        />

        <button
          onClick={handleAuth}
          disabled={isSubmitting}
          className="gradient-button mt-4 w-full disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isSubmitting ? "Please wait..." : isSignup ? "Signup" : "Login"}
        </button>

        <p
          onClick={() => setIsSignup(!isSignup)}
          className="mt-4 cursor-pointer text-sm font-semibold text-brand-700"
        >
          {isSignup
            ? "Already have an account? Login"
            : "Don't have an account? Signup"}
        </p>

        <button onClick={onClose} className="mt-3 text-sm font-semibold text-slate-500 hover:text-slate-700">
          Close
        </button>
      </div>
    </div>
  );
}

export default AuthModal;
