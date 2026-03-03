import { createContext, useState, useEffect } from "react";
import { supabase } from "../lib/supabase";

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const getUserWithRole = async () => {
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

        if (session?.user) {
          const { data: profile, error: profileError } = await supabase
            .from("profiles")
            .select("role")
            .eq("id", session.user.id)
            .single();

          if (profileError) {
            if (!isMounted) return;
            setError(profileError.message);
          }

          if (!isMounted) return;
          setUser({
            ...session.user,
            role: profile?.role || null,
          });
        } else {
          if (!isMounted) return;
          setUser(null);
        }
      } catch (err) {
        if (!isMounted) return;
        setError("Failed to restore session.");
        setUser(null);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    getUserWithRole();

    const { data: listener } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        try {
          setLoading(true);
          setError(null);

          if (session?.user) {
            const { data: profile, error: profileError } = await supabase
              .from("profiles")
              .select("role")
              .eq("id", session.user.id)
              .single();

            if (profileError) {
              setError(profileError.message);
            }

            setUser({
              ...session.user,
              role: profile?.role || null,
            });
          } else {
            setUser(null);
          }
        } catch (err) {
          setError("Authentication error.");
          setUser(null);
        } finally {
          setLoading(false);
        }
      }
    );

    return () => {
      isMounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, error }}>
      {children}
    </AuthContext.Provider>
  );
}