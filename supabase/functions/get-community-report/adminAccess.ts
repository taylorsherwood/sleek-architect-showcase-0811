/** Verify the caller using their own session, never the service role. */
export async function authorizeAdminReport(client: {
  auth: { getUser: () => Promise<{ data: { user: { id: string } | null }; error: unknown }> };
  rpc: (name: string, args: { _user_id: string; _role: string }) => PromiseLike<{ data: unknown; error: unknown }>;
}): Promise<401 | 403 | null> {
  const { data, error } = await client.auth.getUser();
  if (error || !data.user) return 401;
  const role = await client.rpc("has_role", { _user_id: data.user.id, _role: "admin" });
  return !role.error && role.data === true ? null : 403;
}