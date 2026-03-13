import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { AuthContext } from "./authContextInstance";
import { ensureProfileForUser, getSafeRole } from "../lib/authProfile";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const resolveAuthenticatedUser = async (session) => {
      if (!session?.user) return null;

      const authUser = session.user;
      const { profile, error: profileError } = await ensureProfileForUser(authUser);

      if (profileError && isMounted) {
        setError(profileError.message);
      }

      return {
        ...authUser,
        role: getSafeRole(profile?.role || authUser.user_metadata?.role),
      };
    };

    const loadInitialUser = async () => {
      try {
        setLoading(true);
        setError(null);

        const { data: sessionData, error: sessionError } =
          await supabase.auth.getSession();

        if (sessionError) {
          if (!isMounted) return;
          setError(sessionError.message);
          setUser(null);
          return;
        }

        const session = sessionData?.session;
        const resolvedUser = await resolveAuthenticatedUser(session);

        if (!isMounted) return;
        setUser(resolvedUser);
      } catch {
        if (!isMounted) return;
        setError("Failed to restore session.");
        setUser(null);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadInitialUser();

    const { data: listener } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        try {
          setLoading(true);
          setError(null);

          const resolvedUser = await resolveAuthenticatedUser(session);
          if (!isMounted) return;
          setUser(resolvedUser);
        } catch {
          if (!isMounted) return;
          setError("Authentication error.");
          setUser(null);
        } finally {
          if (!isMounted) return;
          setLoading(false);
        }
      }
    );

    return () => {
      isMounted = false;
      listener?.subscription?.unsubscribe();
    };
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, error }}>
      {children}
    </AuthContext.Provider>
  );
}
