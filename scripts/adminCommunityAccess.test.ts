import { expect, test } from "bun:test";
import { authorizeAdminReport } from "../supabase/functions/get-community-report/adminAccess";

test("a signed-out caller cannot load the admin report", async () => {
  let checkedRole = false;
  const result = await authorizeAdminReport({
    auth: { getUser: async () => ({ data: { user: null }, error: null }) },
    rpc: async () => { checkedRole = true; return { data: true, error: null }; },
  });
  expect(result).toBe(401);
  expect(checkedRole).toBe(false);
});

test("a signed-in non-admin cannot load private community fields", async () => {
  expect(await authorizeAdminReport({
    auth: { getUser: async () => ({ data: { user: { id: "member" } }, error: null }) },
    rpc: async () => ({ data: false, error: null }),
  })).toBe(403);
});

test("only a verified admin can load the full community", async () => {
  let requested: unknown;
  expect(await authorizeAdminReport({
    auth: { getUser: async () => ({ data: { user: { id: "admin-user" } }, error: null }) },
    rpc: async (name, args) => { requested = { name, args }; return { data: true, error: null }; },
  })).toBeNull();
  expect(requested).toEqual({ name: "has_role", args: { _user_id: "admin-user", _role: "admin" } });
});

test("a failed role check never grants access", async () => {
  expect(await authorizeAdminReport({
    auth: { getUser: async () => ({ data: { user: { id: "user" } }, error: null }) },
    rpc: async () => ({ data: true, error: "unavailable" }),
  })).toBe(403);
});