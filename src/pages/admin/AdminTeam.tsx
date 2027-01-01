import { useCallback, useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import Navigation from "@/components/Navigation";

type TeamRole = "admin" | "tour_editor";

type TeamMember = {
  user_id: string;
  email: string;
  roles: TeamRole[];
  created_at: string;
  last_sign_in_at: string | null;
  is_self: boolean;
};

type InviteResult = {
  email: string;
  password: string | null;
  existing_account: boolean;
};

const ROLE_OPTIONS: { value: TeamRole; label: string; note: string }[] = [
  {
    value: "tour_editor",
    label: "Buyer tours only",
    note: "She can build and share buyer tours, and nothing else.",
  },
  {
    value: "admin",
    label: "Full admin",
    note: "She can do everything you can in the admin area.",
  },
];

function roleLabel(role: TeamRole): string {
  return role === "admin" ? "Full admin" : "Buyer tours only";
}

// The function answers with a real status code, so the message lives in the
// response body rather than in the error object supabase-js hands back.
async function messageFrom(error: unknown): Promise<string> {
  const context = (error as { context?: Response } | null)?.context;
  if (context) {
    try {
      const payload = (await context.json()) as { error?: string };
      if (payload?.error) return payload.error;
    } catch {
      // Fall through to the generic message.
    }
  }
  return "Something went wrong. Please try again.";
}

function formatDay(value: string | null): string {
  if (!value) return "never";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "never";
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

const AdminTeam = () => {
  const { user, isAdmin, loading, signOut } = useAuth();
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState<TeamRole>("tour_editor");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<InviteResult | null>(null);
  const [copied, setCopied] = useState(false);

  const load = useCallback(() => {
    supabase
      .functions.invoke<{ ok?: boolean; members?: TeamMember[] }>("manage-team-access", {
        body: { action: "list" },
      })
      .then(({ data, error: invokeError }) => {
        if (invokeError || !data?.ok) {
          setMembers([]);
        } else {
          setMembers(data.members ?? []);
        }
        setLoadingData(false);
      });
  }, []);

  useEffect(() => {
    if (isAdmin) load();
  }, [isAdmin, load]);

  const addMember = async () => {
    const value = email.trim();
    const name = fullName.trim();
    if (!name) {
      setError("Enter her full name.");
      return;
    }
    if (!value) {
      setError("Enter her email address.");
      return;
    }
    setSubmitting(true);
    setError("");
    setResult(null);
    setCopied(false);

    const { data, error: invokeError } = await supabase.functions.invoke<
      { ok?: boolean; email?: string; password?: string | null; existing_account?: boolean }
    >("manage-team-access", { body: { action: "invite", email: value, role, full_name: name } });

    if (invokeError || !data?.ok) {
      setError(await messageFrom(invokeError));
      setSubmitting(false);
      return;
    }

    setResult({
      email: data.email ?? value,
      password: data.password ?? null,
      existing_account: Boolean(data.existing_account),
    });
    setEmail("");
    setFullName("");
    setSubmitting(false);
    load();
  };

  const copyPassword = async () => {
    if (!result?.password) return;
    try {
      await navigator.clipboard.writeText(result.password);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.prompt("Copy this password", result.password);
    }
  };

  const newPassword = async (member: TeamMember) => {
    setError("");
    const { data, error: invokeError } = await supabase.functions.invoke<
      { ok?: boolean; password?: string }
    >("manage-team-access", { body: { action: "reset_password", user_id: member.user_id } });

    if (invokeError || !data?.ok || !data.password) {
      setError(await messageFrom(invokeError));
      return;
    }
    setResult({ email: member.email, password: data.password, existing_account: false });
    setCopied(false);
  };

  const removeMember = async (member: TeamMember) => {
    if (
      !window.confirm(
        `Remove access for ${member.email}? Her account will be deleted. This cannot be undone.`,
      )
    ) {
      return;
    }
    setError("");
    const { error: invokeError } = await supabase.functions.invoke("manage-team-access", {
      body: { action: "remove", user_id: member.user_id },
    });
    if (invokeError) {
      setError(await messageFrom(invokeError));
      return;
    }
    if (result?.email === member.email) setResult(null);
    load();
  };

  if (loading) return <div className="min-h-screen bg-background" />;
  if (!user) return <Navigate to="/admin/login" replace />;
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="pt-40 text-center">
          <h1 className="text-3xl font-display text-architectural mb-4">Access Denied</h1>
          <p className="text-muted-foreground mb-6">This account does not have admin access.</p>
          <button onClick={signOut} className="text-minimal border border-foreground px-6 py-3">
            SIGN OUT
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="pt-32 pb-24">
        <div className="container mx-auto px-6">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-10">
            <div>
              <p className="text-minimal text-[#666666] mb-2 tracking-[0.2em]">
                ECHELON PROPERTY GROUP · ADMIN
              </p>
              <h1 className="text-4xl font-display font-normal text-architectural">Team Access</h1>
            </div>
            <button
              onClick={signOut}
              className="text-minimal border border-foreground px-5 py-3 hover:bg-foreground hover:text-background transition-colors"
            >
              SIGN OUT
            </button>
          </div>

          <form
            className="mb-10 border-y border-border py-7"
            onSubmit={(event) => {
              event.preventDefault();
              void addMember();
            }}
          >
            <h2 className="font-display text-2xl mb-2">Add a team member</h2>
            <p className="text-sm text-muted-foreground mb-5 max-w-2xl">
              Enter her name and email address and choose what she can reach. She gets a temporary
              password you can share with her, then she signs in at the admin sign-in page.
            </p>

            <fieldset className="mb-5">
              <legend className="block text-xs uppercase tracking-wider mb-3">Access level</legend>
              <div className="flex flex-col sm:flex-row gap-3 max-w-2xl">
                {ROLE_OPTIONS.map((option) => (
                  <label
                    key={option.value}
                    className={`flex-1 cursor-pointer border px-4 py-3 transition-colors ${
                      role === option.value
                        ? "border-foreground bg-foreground text-background"
                        : "border-border hover:border-foreground"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="team-role"
                        value={option.value}
                        checked={role === option.value}
                        onChange={() => setRole(option.value)}
                        className="accent-foreground"
                      />
                      <span className="text-minimal">{option.label}</span>
                    </span>
                    <span className="block mt-1 pl-6 text-xs opacity-80">{option.note}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <label htmlFor="team-member-name" className="block text-xs uppercase tracking-wider mb-2">
              Full name
            </label>
            <input
              id="team-member-name"
              type="text"
              required
              maxLength={120}
              autoComplete="off"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              className="mb-5 w-full max-w-2xl border border-border px-4 py-3 bg-white text-foreground"
              placeholder="Her full name"
            />

            <label htmlFor="team-member-email" className="block text-xs uppercase tracking-wider mb-2">
              Email address
            </label>
            <div className="flex flex-col sm:flex-row gap-3 max-w-2xl">
              <input
                id="team-member-email"
                type="email"
                required
                maxLength={254}
                autoComplete="off"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="flex-1 min-w-0 border border-border px-4 py-3 bg-white text-foreground"
                placeholder="her@email.com"
              />
              <button
                disabled={submitting}
                className="border border-foreground bg-foreground text-background px-5 py-3 text-minimal disabled:opacity-50"
              >
                {submitting ? "ADDING…" : "ADD TEAM MEMBER"}
              </button>
            </div>
            {error && (
              <p role="alert" className="mt-3 text-sm text-destructive">
                {error}
              </p>
            )}
          </form>

          {result && (
            <div className="mb-12 border border-foreground bg-white p-6">
              <h2 className="font-display text-2xl mb-2">Access added for {result.email}</h2>
              {result.password ? (
                <>
                  <p className="text-sm text-muted-foreground mb-4">
                    Share this temporary password with her now. It is shown only once.
                  </p>
                  <div className="flex flex-wrap items-center gap-3">
                    <code className="border border-border px-4 py-3 text-lg tracking-[0.15em]">
                      {result.password}
                    </code>
                    <button
                      onClick={copyPassword}
                      className="text-minimal border border-foreground px-4 py-3 hover:bg-foreground hover:text-background transition-colors"
                    >
                      {copied ? "COPIED" : "COPY PASSWORD"}
                    </button>
                  </div>
                </>
              ) : (
                <p className="text-sm text-muted-foreground">
                  She already had an account, so the password she already has still works. Press
                  "New password" below if she needs a fresh one.
                </p>
              )}
            </div>
          )}

          <section aria-labelledby="team-members-heading">
            <h2 id="team-members-heading" className="text-2xl font-display text-architectural mb-2">
              Team accounts
            </h2>
            <p className="text-sm text-muted-foreground mb-6">
              Everyone who can sign in to the admin area.
            </p>

            {loadingData ? (
              <p className="text-muted-foreground">Loading…</p>
            ) : members.length === 0 ? (
              <p className="text-muted-foreground">No team accounts yet.</p>
            ) : (
              <div className="space-y-px bg-border">
                {members.map((member) => (
                  <div
                    key={member.user_id}
                    className="bg-background p-5 flex flex-wrap items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="font-display text-lg text-architectural break-words">
                        {member.email}
                        {member.is_self && (
                          <span className="ml-3 text-[10px] uppercase tracking-wider border border-border px-2 py-1 align-middle">
                            you
                          </span>
                        )}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {member.roles.map(roleLabel).join(" · ")} · Added{" "}
                        {formatDay(member.created_at)} · Signed in {formatDay(member.last_sign_in_at)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 whitespace-nowrap">
                      <button
                        onClick={() => void newPassword(member)}
                        className="text-minimal border border-foreground px-4 py-2 hover:bg-foreground hover:text-background transition-colors"
                      >
                        NEW PASSWORD
                      </button>
                      {!member.is_self && (
                        <button
                          onClick={() => void removeMember(member)}
                          className="text-minimal border border-border px-4 py-2 text-muted-foreground hover:border-foreground hover:text-foreground transition-colors"
                        >
                          REMOVE
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};

export default AdminTeam;
