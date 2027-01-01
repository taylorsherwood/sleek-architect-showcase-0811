import { expect, test } from "bun:test";
import {
  authorizeAdminTeam,
  decideRemoval,
  generatePassword,
  isTeamRole,
  isValidEmail,
  roleLabel,
} from "../supabase/functions/manage-team-access/teamAccess";

test("a signed-out caller cannot manage the team", async () => {
  let checkedRole = false;
  const result = await authorizeAdminTeam({
    auth: { getUser: async () => ({ data: { user: null }, error: null }) },
    rpc: async () => {
      checkedRole = true;
      return { data: true, error: null };
    },
  });
  expect(result).toBe(401);
  expect(checkedRole).toBe(false);
});

test("a signed-in non-admin cannot manage the team", async () => {
  expect(
    await authorizeAdminTeam({
      auth: { getUser: async () => ({ data: { user: { id: "member" } }, error: null }) },
      rpc: async () => ({ data: false, error: null }),
    }),
  ).toBe(403);
});

test("only a verified admin gets through, checked against the admin role", async () => {
  let requested: unknown;
  expect(
    await authorizeAdminTeam({
      auth: { getUser: async () => ({ data: { user: { id: "admin-user" } }, error: null }) },
      rpc: async (name, args) => {
        requested = { name, args };
        return { data: true, error: null };
      },
    }),
  ).toBeNull();
  expect(requested).toEqual({ name: "has_role", args: { _user_id: "admin-user", _role: "admin" } });
});

test("a failed role check never grants access", async () => {
  expect(
    await authorizeAdminTeam({
      auth: { getUser: async () => ({ data: { user: { id: "user" } }, error: null }) },
      rpc: async () => ({ data: true, error: "unavailable" }),
    }),
  ).toBe(403);
});

test("a generated password is long, readable, and never ambiguous", () => {
  const password = generatePassword();
  expect(password).toHaveLength(16);
  expect(password).toMatch(/^[ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789]{16}$/);
  expect(generatePassword()).not.toBe(password);
});

test("only a real email address is accepted", () => {
  expect(isValidEmail(" taylor@echelonpropertygroup.com ")).toBe(true);
  expect(isValidEmail("nope")).toBe(false);
  expect(isValidEmail("")).toBe(false);
  expect(isValidEmail("a@b")).toBe(false);
  expect(isValidEmail(`${"x".repeat(250)}@example.com`)).toBe(false);
});

test("the last admin can never be removed", () => {
  expect(
    decideRemoval({ targetId: "solo", callerId: "solo", teamIds: ["solo"], adminIds: ["solo"] }),
  ).toEqual({ ok: false, reason: "You cannot remove your own access." });

  expect(
    decideRemoval({ targetId: "other", callerId: "solo", teamIds: ["solo"], adminIds: ["solo"] }),
  ).toEqual({ ok: false, reason: "That account is not on the team." });

  expect(
    decideRemoval({
      targetId: "new-admin",
      callerId: "solo",
      teamIds: ["solo", "new-admin"],
      adminIds: ["solo", "new-admin"],
    }),
  ).toEqual({ ok: true });

  expect(
    decideRemoval({
      targetId: "stranger",
      callerId: "solo",
      teamIds: ["solo", "new-admin"],
      adminIds: ["solo", "new-admin"],
    }),
  ).toEqual({ ok: false, reason: "That account is not on the team." });
});

test("a tours-only member can be removed while the remaining admin stays protected", () => {
  expect(
    decideRemoval({
      targetId: "tour-editor",
      callerId: "admin",
      teamIds: ["admin", "tour-editor"],
      adminIds: ["admin"],
    }),
  ).toEqual({ ok: true });

  expect(
    decideRemoval({
      targetId: "admin",
      callerId: "admin",
      teamIds: ["admin", "tour-editor"],
      adminIds: ["admin"],
    }),
  ).toEqual({ ok: false, reason: "You cannot remove your own access." });
});

test("only the two real access levels are accepted", () => {
  expect(isTeamRole("tour_editor")).toBe(true);
  expect(isTeamRole("admin")).toBe(true);
  expect(isTeamRole("owner")).toBe(false);
  expect(isTeamRole(undefined)).toBe(false);
  expect(roleLabel("tour_editor")).toBe("Buyer tours only");
  expect(roleLabel("admin")).toBe("Full admin");
});
