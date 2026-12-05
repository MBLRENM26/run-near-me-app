import { createHmac } from "crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  cookie: "",
  notBefore: "2026-01-01T00:00:00.000Z",
  updateError: false,
  missingRow: false,
  readError: false,
  deleteCookie: vi.fn(),
}));

vi.mock("@tanstack/react-start/server", () => ({
  getCookie: () => state.cookie,
  setCookie: vi.fn(),
  deleteCookie: state.deleteCookie,
  getRequestUrl: () => new URL("https://example.test/admin"),
}));

vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    from: () => ({
      select: () => ({ eq: () => ({ maybeSingle: async () => ({
        data: state.missingRow ? null : { not_before: state.notBefore },
        error: state.readError ? { message: "private database detail" } : null,
      }) }) }),
      update: (patch: { not_before: string }) => ({ eq: () => ({ select: () => ({
        maybeSingle: async () => {
          if (!state.updateError && !state.missingRow) state.notBefore = patch.not_before;
          return {
            data: state.missingRow ? null : { id: 1 },
            error: state.updateError ? { message: "private database detail" } : null,
          };
        },
      }) }) }),
    }),
  },
}));

import { clearAdminSession, isAdminAuthenticated } from "./admin-session.server";

describe("admin sign-out revocation", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-05T16:00:00.000Z"));
    vi.stubEnv("ADMIN_SESSION_SECRET", "test-only-session-signing-secret");
    state.notBefore = "2026-01-01T00:00:00.000Z";
    state.updateError = false;
    state.missingRow = false;
    state.readError = false;
    state.deleteCookie.mockClear();
    const payload = `${Date.now() - 1000}-${Date.now() + 86400000}`;
    const signature = createHmac("sha256", "test-only-session-signing-secret").update(payload).digest("hex");
    state.cookie = `${payload}.${signature}`;
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
  });

  it("rejects a copied signed cookie immediately after sign-out", async () => {
    expect(await isAdminAuthenticated()).toBe(true);
    await clearAdminSession();
    expect(state.deleteCookie).toHaveBeenCalledOnce();
    // The copied cookie remains present, exactly as a replay attacker sends it.
    expect(await isAdminAuthenticated()).toBe(false);
  });

  it("does not report successful sign-out when revocation fails", async () => {
    state.updateError = true;
    await expect(clearAdminSession()).rejects.toThrow("Unable to sign out safely. Please try again.");
    expect(state.deleteCookie).not.toHaveBeenCalled();
  });

  it("does not report successful sign-out when the revocation row is missing", async () => {
    state.missingRow = true;
    await expect(clearAdminSession()).rejects.toThrow("Unable to sign out safely. Please try again.");
    expect(state.deleteCookie).not.toHaveBeenCalled();
  });

  it("rejects signed cookies when the revocation state cannot be read", async () => {
    state.readError = true;
    expect(await isAdminAuthenticated()).toBe(false);
  });
});