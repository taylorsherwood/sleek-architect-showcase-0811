// Server-only rules for the admin team access function. Kept free of any
// Supabase client construction so the permission rules can be tested directly.

export type TeamRole = "admin" | "tour_editor";

export const TEAM_ROLES: readonly TeamRole[] = ["admin", "tour_editor"];

export function isTeamRole(value: unknown): value is TeamRole {
  return typeof value === "string" && (TEAM_ROLES as readonly string[]).includes(value);
}

export function roleLabel(role: TeamRole): string {
  return role === "admin" ? "Full admin" : "Buyer tours only";
}

type AuthorizeClient = {
  auth: { getUser: () => Promise<{ data: { user: { id: string } | null }; error: unknown }> };
  rpc: (
    name: string,
    args: { _user_id: string; _role: string },
  ) => PromiseLike<{ data: unknown; error: unknown }>;
};

/** Verify the caller using their own session, never the service role. */
export async function authorizeAdminTeam(client: AuthorizeClient): Promise<401 | 403 | null> {
  const { data, error } = await client.auth.getUser();
  if (error || !data.user) return 401;

  const role = await client.rpc("has_role", { _user_id: data.user.id, _role: "admin" });
  return !role.error && role.data === true ? null : 403;
}

const EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

export function isValidEmail(value: string): boolean {
  const trimmed = value.trim();
  return trimmed.length > 0 && trimmed.length <= 254 && EMAIL_RE.test(trimmed);
}

// Readable but strong: no ambiguous characters (no I, O, 0, 1, l).
const PASSWORD_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";

export function generatePassword(length = 16): string {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  let out = "";
  for (const byte of bytes) out += PASSWORD_ALPHABET[byte % PASSWORD_ALPHABET.length];
  return out;
}

export type RemovalDecision = { ok: true } | { ok: false; reason: string };

/** A team member can only be removed when the team keeps a usable admin. */
export function decideRemoval(options: {
  targetId: string;
  callerId: string;
  teamIds: string[];
  adminIds: string[];
}): RemovalDecision {
  const { targetId, callerId, teamIds, adminIds } = options;
  if (!teamIds.includes(targetId)) return { ok: false, reason: "That account is not on the team." };
  if (targetId === callerId) return { ok: false, reason: "You cannot remove your own access." };
  if (adminIds.includes(targetId) && adminIds.length <= 1) {
    return { ok: false, reason: "You cannot remove the last admin." };
  }
  return { ok: true };
}
