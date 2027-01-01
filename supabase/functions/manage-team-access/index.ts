// manage-team-access
//
// Admin-only management of the Echelon Property Group admin team.
// The caller is verified with their own session token first; the service role
// is only used afterwards, and only to create, reset, or remove an account.
// Nothing here is reachable without an existing admin session.
import { createClient, type SupabaseClient } from "npm:@supabase/supabase-js@2";
import {
  authorizeAdminTeam,
  decideRemoval,
  generatePassword,
  isTeamRole,
  isValidEmail,
  type TeamRole,
} from "./teamAccess.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

type Config = { url: string; anon: string; service: string };

function config(): Config | null {
  const url = Deno.env.get("SUPABASE_URL");
  const anon = Deno.env.get("SUPABASE_ANON_KEY");
  const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  return url && anon && service ? { url, anon, service } : null;
}

function serviceClient(cfg: Config): SupabaseClient {
  return createClient(cfg.url, cfg.service, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/** Verify the caller with their own token; the service role is never used here. */
async function authorize(request: Request, cfg: Config) {
  const token = request.headers.get("Authorization");
  const client = createClient(cfg.url, cfg.anon, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: token ? { headers: { Authorization: token } } : undefined,
  });
  return { status: await authorizeAdminTeam(client), client };
}

type TeamMember = {
  user_id: string;
  email: string;
  roles: TeamRole[];
  created_at: string;
  last_sign_in_at: string | null;
  is_self: boolean;
};

async function listTeam(admin: SupabaseClient, callerId: string) {
  const { data: roles, error: rolesError } = await admin
    .from("user_roles")
    .select("user_id, role, created_at")
    .order("created_at");
  if (rolesError) return { error: "Could not load the team list." } as const;

  const { data: users, error: usersError } = await admin.auth.admin.listUsers({
    page: 1,
    perPage: 1000,
  });
  if (usersError) return { error: "Could not load the team list." } as const;

  const byId = new Map((users?.users ?? []).map((u) => [u.id, u]));
  const grouped = new Map<string, TeamMember>();

  for (const row of roles ?? []) {
    if (!isTeamRole(row.role)) continue;
    const account = byId.get(row.user_id);
    if (!account?.email) continue;

    const existing = grouped.get(row.user_id);
    if (existing) {
      if (!existing.roles.includes(row.role)) existing.roles.push(row.role);
      continue;
    }

    grouped.set(row.user_id, {
      user_id: row.user_id,
      email: account.email,
      roles: [row.role],
      created_at: row.created_at,
      last_sign_in_at: account.last_sign_in_at ?? null,
      is_self: row.user_id === callerId,
    });
  }

  return { members: [...grouped.values()] } as const;
}

async function adminIdsOf(admin: SupabaseClient) {
  const { data, error } = await admin.from("user_roles").select("user_id").eq("role", "admin");
  return error ? null : (data ?? []).map((row) => row.user_id);
}

/** Every account on the team, whatever access level it holds. */
async function teamIdsOf(admin: SupabaseClient) {
  const { data, error } = await admin.from("user_roles").select("user_id");
  return error ? null : (data ?? []).map((row) => row.user_id);
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (request.method !== "POST") {
    return json({ error: "Method not allowed." }, 405);
  }

  const cfg = config();
  if (!cfg) return json({ error: "Server is not configured." }, 500);

  const { status, client } = await authorize(request, cfg);
  if (status) return json({ error: "Admin access required." }, status);

  const { data: callerData } = await client.auth.getUser();
  const caller = callerData.user;
  if (!caller) return json({ error: "Admin access required." }, 401);

  const admin = serviceClient(cfg);

  let body: Record<string, unknown> = {};
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return json({ error: "Invalid request." }, 400);
  }

  const action = String(body.action ?? "");

  if (action === "list") {
    const result = await listTeam(admin, caller.id);
    if ("error" in result) return json({ error: result.error }, 500);
    return json({ ok: true, members: result.members });
  }

  if (action === "invite") {
    const email = String(body.email ?? "").trim().toLowerCase();
    if (!isValidEmail(email)) return json({ error: "Enter a valid email address." }, 400);

    const role = body.role;
    if (!isTeamRole(role)) return json({ error: "Choose an access level." }, 400);

    const requestedFullName = String(body.full_name ?? "").trim();
    if (requestedFullName.length > 120) {
      return json({ error: "Enter her full name, up to 120 characters." }, 400);
    }

    const { data: users, error: usersError } = await admin.auth.admin.listUsers({
      page: 1,
      perPage: 1000,
    });
    if (usersError) return json({ error: "Could not add this person. Please try again." }, 500);

    const existing = (users?.users ?? []).find((u) => (u.email ?? "").toLowerCase() === email);
    // The previously published invitation form has no name field. Keep it
    // working until the updated form is published; the member can refine her
    // name, photo, and contact details later in Your Profile.
    const fullName = (
      requestedFullName
      || String(existing?.user_metadata?.full_name ?? "").trim()
      || email.split("@")[0]
    ).slice(0, 120);

    const { data: existingRoles, error: existingRolesError } = await admin
      .from("user_roles")
      .select("role")
      .eq("user_id", existing?.id ?? "00000000-0000-0000-0000-000000000000");
    if (existingRolesError) {
      return json({ error: "Could not add this person. Please try again." }, 500);
    }
    if (existing && (existingRoles ?? []).some((row) => row.role === role)) {
      return json({ error: "That person already has that access level." }, 409);
    }

    const password = generatePassword();
    let userId = existing?.id;
    let createdNow = false;

    if (!userId) {
      const created = await admin.auth.admin.createUser({ email, password, email_confirm: true });
      if (created.error || !created.data.user) {
        return json({ error: "Could not create that account. Please try again." }, 500);
      }
      userId = created.data.user.id;
      createdNow = true;
    }

    // Create the advisor profile before granting tour access. tours.agent_id
    // references this profile, so a new member can create or duplicate a tour
    // immediately instead of failing on a missing profile.
    const { error: profileError } = await admin.from("tour_agent_profiles").upsert(
      { user_id: userId, full_name: fullName, title: "Advisor", email },
      { onConflict: "user_id", ignoreDuplicates: true },
    );
    if (profileError) {
      if (createdNow && userId) await admin.auth.admin.deleteUser(userId);
      return json({ error: "Could not create her tour profile. Please try again." }, 500);
    }

    const { error: insertError } = await admin
      .from("user_roles")
      .insert({ user_id: userId, role });

    if (insertError) {
      if (createdNow && userId) await admin.auth.admin.deleteUser(userId);
      return json({ error: "Could not grant access. Please try again." }, 500);
    }

    // An account that already existed keeps the password its owner chose.
    return json({
      ok: true,
      email,
      role,
      user_id: userId,
      password: existing ? null : password,
      existing_account: Boolean(existing),
    });
  }

  if (action === "reset_password") {
    const userId = String(body.user_id ?? "");
    const currentTeam = await teamIdsOf(admin);
    if (currentTeam === null) return json({ error: "Could not reset that password." }, 500);
    if (!currentTeam.includes(userId)) {
      return json({ error: "That account is not on the team." }, 404);
    }

    const password = generatePassword();
    const { error } = await admin.auth.admin.updateUserById(userId, { password });
    if (error) return json({ error: "Could not reset that password. Please try again." }, 500);

    const { data: account } = await admin.auth.admin.getUserById(userId);
    return json({ ok: true, email: account?.user?.email ?? "", password });
  }

  if (action === "remove") {
    const userId = String(body.user_id ?? "");
    const [currentTeam, currentAdmins] = await Promise.all([teamIdsOf(admin), adminIdsOf(admin)]);
    if (currentTeam === null || currentAdmins === null) {
      return json({ error: "Could not update the team. Please try again." }, 500);
    }

    const decision = decideRemoval({
      targetId: userId,
      callerId: caller.id,
      teamIds: currentTeam,
      adminIds: currentAdmins,
    });
    if (!decision.ok) return json({ error: decision.reason }, 400);

    const { error: deleteRoleError } = await admin.from("user_roles").delete().eq("user_id", userId);
    if (deleteRoleError) {
      return json({ error: "Could not update the team. Please try again." }, 500);
    }

    const { error: deleteUserError } = await admin.auth.admin.deleteUser(userId);
    if (deleteUserError) {
      return json({ error: "Access removed, but the account could not be deleted." }, 500);
    }

    return json({ ok: true });
  }

  return json({ error: "Unknown action." }, 400);
});
