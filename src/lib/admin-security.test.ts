import { describe, expect, it } from "vitest";
import { classifyAdminLoginFailure, isAdminPayloadValid, parseAdminPayload, sanitizeAdminSearch } from "./admin-security";

describe("admin search", () => {
  it("a comma cannot add extra filters", () => {
    expect(sanitizeAdminSearch("x,status.eq.HIDDEN")).not.toMatch(/[,.]/);
  });
  it("removes filter operators and preserves ordinary race searches", () => {
    expect(sanitizeAdminSearch('x%,or(status.eq.HIDDEN),name.ilike.*')).toBe("x or status eq HIDDEN name ilike");
    expect(sanitizeAdminSearch("Halstead & Essex Marathon")).toBe("Halstead & Essex Marathon");
    expect(sanitizeAdminSearch("a".repeat(150))).toHaveLength(100);
  });
});

describe("admin session", () => {
  it("rejects sessions issued before the latest sign-out", () => {
    const p = parseAdminPayload("1000000000000-9000000000000");
    expect(p).not.toBeNull();
    if (!p) throw new Error("Expected a valid payload");
    expect(isAdminPayloadValid(p, 2000000000000, 1500000000000)).toBe(false);
    expect(isAdminPayloadValid(p, 2000000000000, 500000000000)).toBe(true);
  });
  it("rejects legacy expiry-only cookies", () => {
    expect(parseAdminPayload("9000000000000")).toBeNull();
  });
});

describe("admin login failures", () => {
  it("keeps a temporary lockout distinct from a password rejection", () => {
    expect(classifyAdminLoginFailure({ reason: "rate_limited", retryAfterS: 121 })).toEqual({ kind: "rate_limited", retryMinutes: 3 });
  });
  it("keeps server failures distinct from a password rejection", () => {
    expect(classifyAdminLoginFailure({ reason: "server_error" })).toEqual({ kind: "server_error" });
  });
  it("recognises an actual password rejection", () => {
    expect(classifyAdminLoginFailure({ reason: "incorrect_password" })).toEqual({ kind: "incorrect_password" });
  });
});
