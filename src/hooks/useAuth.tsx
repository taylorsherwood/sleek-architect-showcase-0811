import { createContext, startTransition, useContext, useEffect, useState, ReactNode } from "react";
import { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

interface AuthContextValue {
  user: User | null;
  session: Session | null;
  isAdmin: boolean;
  isTourEditor: boolean;
  canManageTours: boolean;
  loading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  session: null,
  isAdmin: false,
  isTourEditor: false,
  canManageTours: false,
  loading: true,
  signOut: async () => {},
});

// Roles live in their own table; a tour editor can build buyer tours but sees
// nothing else in the admin area, so every page guards on the role it needs.
async function readRoles(userId: string) {
  const { data } = await supabase.from("user_roles").select("role").eq("user_id", userId);
  const roles = new Set((data ?? []).map((row) => row.role as string));
  return {
    isAdmin: roles.has("admin"),
    isTourEditor: roles.has("tour_editor"),
  };
}

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isTourEditor, setIsTourEditor] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Sign-in state arrives while lazy pages may still be hydrating; marking
    // these updates as transitions lets React finish hydrating the prerendered
    // page instead of discarding it.
    const applyRoles = (roles: { isAdmin: boolean; isTourEditor: boolean }) =>
      startTransition(() => {
        setIsAdmin(roles.isAdmin);
        setIsTourEditor(roles.isTourEditor);
      });

    const clearRoles = () =>
      startTransition(() => {
        setIsAdmin(false);
        setIsTourEditor(false);
      });

    // Listener first (per Supabase best practice)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, newSession) => {
      startTransition(() => {
        setSession(newSession);
        setUser(newSession?.user ?? null);
      });

      if (newSession?.user) {
        // Defer DB call to avoid deadlock inside the auth callback
        setTimeout(() => {
          readRoles(newSession.user.id).then(applyRoles);
        }, 0);
      } else {
        clearRoles();
      }
    });

    // Then fetch existing session
    supabase.auth.getSession().then(({ data: { session: existing } }) => {
      startTransition(() => {
        setSession(existing);
        setUser(existing?.user ?? null);
      });
      if (existing?.user) {
        readRoles(existing.user.id).then((roles) => {
          applyRoles(roles);
          startTransition(() => setLoading(false));
        });
      } else {
        clearRoles();
        startTransition(() => setLoading(false));
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const signOut = async () => {
    await supabase.auth.signOut();
    setIsAdmin(false);
    setIsTourEditor(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        isAdmin,
        isTourEditor,
        canManageTours: isAdmin || isTourEditor,
        loading,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
