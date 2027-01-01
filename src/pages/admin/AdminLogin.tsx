import { useState, FormEvent, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import Navigation from "@/components/Navigation";

// Only allow same-origin relative paths through `next`. Rejects protocol-relative
// URLs (`//evil.com`) and absolute URLs — critical for the OAuth consent flow.
const safeNext = (raw: string | null): string | null => {
  if (!raw) return null;
  if (!raw.startsWith("/") || raw.startsWith("//") || /[\\\s]/.test(raw)) return null;
  try {
    const url = new URL(raw, window.location.origin);
    if (url.origin !== window.location.origin) return null;
    return url.pathname + url.search + url.hash;
  } catch {
    return null;
  }
};

const AdminLogin = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = safeNext(params.get("next"));
  const { user, isAdmin, isTourEditor, loading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user) {
      // If arriving from the OAuth consent flow, return there regardless of
      // admin role — the consent route decides what the user can approve.
      if (next) {
        window.location.replace(next);
        return;
      }
      if (isAdmin) navigate("/admin", { replace: true });
      else if (isTourEditor) navigate("/admin/tours", { replace: true });
    }
  }, [user, isAdmin, isTourEditor, loading, navigate, next]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
      if (signInError) {
        // Generic message to prevent account enumeration
        setError("Invalid email or password.");
      }
    } catch {
      setError("Invalid email or password.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="pt-32 pb-24">
        <div className="container mx-auto px-6">
          <div className="max-w-md mx-auto">
            <p className="text-minimal text-gold mb-4 tracking-[0.2em]">ECHELON ADMIN</p>
            <h1 className="text-4xl font-display font-normal text-architectural mb-8">
              Sign in
            </h1>

            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                className="w-full px-4 py-3 bg-background border border-border text-foreground focus:outline-none focus:border-gold transition-colors"
              />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
                autoComplete="current-password"
                className="w-full px-4 py-3 bg-background border border-border text-foreground focus:outline-none focus:border-gold transition-colors"
              />
              {error && <p className="text-sm text-destructive">{error}</p>}
              <button
                type="submit"
                disabled={submitting}
                className="w-full text-minimal bg-primary text-primary-foreground hover:bg-gold hover:text-foreground px-8 py-4 transition-colors disabled:opacity-50"
              >
                {submitting ? "PLEASE WAIT..." : "SIGN IN"}
              </button>
            </form>

            {user && !isAdmin && !isTourEditor && !loading && (
              <p className="mt-8 text-sm text-destructive border border-destructive p-4">
                Signed in as {user.email}, but this account does not have admin access.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
