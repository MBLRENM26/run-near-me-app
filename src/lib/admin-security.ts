// Pure helpers for admin search and session tokens (tested).

/** Strip characters that carry meaning in PostgREST filter syntax. */
export function sanitizeAdminSearch(q: string): string {
  return q.replace(/[%_,()*\\:."']/g, " ").replace(/\s+/g, " ").trim().slice(0, 100);
}

export type AdminTokenPayload = { iatMs: number; expMs: number };

/** Payload format: "<issuedAtMs>-<expiresAtMs>". Legacy payloads are rejected. */
export function parseAdminPayload(payload: string): AdminTokenPayload | null {
  const m = /^(\d{10,16})-(\d{10,16})$/.exec(payload);
  if (!m) return null;
  return { iatMs: Number(m[1]), expMs: Number(m[2]) };
}

export function isAdminPayloadValid(p: AdminTokenPayload, nowMs: number, notBeforeMs: number): boolean {
  return p.expMs > nowMs && p.iatMs > notBeforeMs && p.iatMs <= nowMs + 60_000;
}

/** Only an actual password rejection should be presented as one. */
export function classifyAdminLoginFailure(result: { reason: string; retryAfterS?: number }):
  | { kind: "incorrect_password" }
  | { kind: "rate_limited"; retryMinutes: number }
  | { kind: "server_error" } {
  if (result.reason === "incorrect_password") return { kind: "incorrect_password" };
  if (result.reason === "rate_limited") {
    const seconds = result.retryAfterS;
    return { kind: "rate_limited", retryMinutes: typeof seconds === "number" && Number.isFinite(seconds) && seconds > 0 ? Math.max(1, Math.ceil(seconds / 60)) : 15 };
  }
  return { kind: "server_error" };
}
