import { createContext, startTransition, useContext, useEffect, useState, ReactNode } from "react";
import { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

interface AuthContextValue {
  user: User | null;
  session: Session | null;
  isAdmin: boolean;
  loading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  session: null,
  isAdmin: false,
  loading: true,
  signOut: async () => {},
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Sign-in state arrives while lazy pages may still be hydrating; marking
    // these updates as transitions lets React finish hydrating the prerendered
    // page instead of discarding it.
    // Listener first (per Supabase best practice)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, newSession) => {
      startTransition(() => {
        setSession(newSession);
        setUser(newSession?.user ?? null);
      });

      if (newSession?.user) {
        // Defer DB call to avoid deadlock inside the auth callback
        setTimeout(() => {
          supabase
            .from("user_roles")
            .select("role")
            .eq("user_id", newSession.user.id)
            .eq("role", "admin")
            .maybeSingle()
            .then(({ data }) => startTransition(() => setIsAdmin(!!data)));
        }, 0);
      } else {
        startTransition(() => setIsAdmin(false));
      }
    });

    // Then fetch existing session
    supabase.auth.getSession().then(({ data: { session: existing } }) => {
      startTransition(() => {
        setSession(existing);
        setUser(existing?.user ?? null);
      });
      if (existing?.user) {
        supabase
          .from("user_roles")
          .select("role")
          .eq("user_id", existing.user.id)
          .eq("role", "admin")
          .maybeSingle()
          .then(({ data }) => {
            startTransition(() => {
              setIsAdmin(!!data);
              setLoading(false);
            });
          });
      } else {
        startTransition(() => setLoading(false));
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const signOut = async () => {
    await supabase.auth.signOut();
    setIsAdmin(false);
  };

  return (
    <AuthContext.Provider value={{ user, session, isAdmin, loading, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
