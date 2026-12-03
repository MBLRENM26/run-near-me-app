import { createServerFn, createServerOnlyFn } from "@tanstack/react-start";
import { z } from "zod";
import { compareWithEarlierBatches, validateRichResearch } from "./rich-race-research";

const dbForAdmin = createServerOnlyFn(async () => {
  const { isAdminAuthenticated } = await import("./admin-session.server");
  if (!(await isAdminAuthenticated())) throw new Error("Unauthorized");
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
});
const sha256 = createServerOnlyFn(async (text: string) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)))].map((v) => v.toString(16).padStart(2, "0")).join(""));
const chunk = <T,>(xs: T[], n: number) => Array.from({ length: Math.ceil(xs.length / n) }, (_, i) => xs.slice(i * n, i * n + n));

export const importRichRaceResearch = createServerFn({ method: "POST" })
  .inputValidator((v: unknown) => z.object({ factsCsv: z.string().max(3000000), evidenceCsv: z.string().max(3000000), note: z.string().trim().max(1000).optional() }).parse(v))
  .handler(async ({ data }) => {
    const db = await dbForAdmin();
    const parsed = validateRichResearch(data.factsCsv, data.evidenceCsv);
    const [fileHash, evidenceHash] = await Promise.all([sha256(data.factsCsv), sha256(data.evidenceCsv)]);
    const existing = await db.from("race_research_batches").select("id,evidence_file_sha256").eq("file_sha256", fileHash).maybeSingle();
    if (existing.error) throw new Error(existing.error.message);
    if (existing.data && existing.data.evidence_file_sha256 !== evidenceHash) throw new Error("This facts file already has a different evidence version; preserve it as a separate revision");
    const batchId = existing.data?.id ?? crypto.randomUUID();
    const slugs = [...new Set(parsed.assertions.map((r) => r.slug))];
    // Earlier staged batches: compare, never modify.
    const earlier: { slug: string; field: string; raw_value: string }[] = [];
    for (const part of chunk(slugs, 200)) {
      const r = await db.from("race_research_assertions").select("slug,field,raw_value,batch_id").in("slug", part).neq("batch_id", batchId).limit(10000);
      if (r.error) throw new Error(r.error.message);
      earlier.push(...(r.data ?? []));
    }
    const compared = compareWithEarlierBatches(parsed.assertions, earlier);
    if (!existing.data) {
      const result = await db.from("race_research_batches").insert({ id: batchId, file_sha256: fileHash, evidence_file_sha256: evidenceHash, label: `Uploaded race facts — ${new Date().toISOString().slice(0, 10)}`, row_count: parsed.facts.length, assertion_count: compared.length, limitations: "Best-effort research. One inherited batch has unconfirmed robots/request-pacing logs; course-map reproduction terms not checked. Researcher confidence is not reviewer acceptance." + (data.note ? ` Batch note: ${data.note}` : "") });
      if (result.error) throw new Error(result.error.message);
    }
    const events: { id: string; slug: string | null; date_from: string | null; sort_date: string | null; date_is_estimated: boolean | null }[] = [];
    for (const part of chunk(slugs, 200)) {
      const r = await db.from("events").select("id,slug,name,date_from,sort_date,status,date_is_estimated").in("slug", part);
      if (r.error) throw new Error(r.error.message);
      events.push(...(r.data ?? []));
    }
    const rows = compared.map((r) => {
      const matches = events.filter((e) => e.slug === r.slug);
      const event = matches.length === 1 ? matches[0] : null;
      const caveats = [...r.caveats];
      if (event?.date_is_estimated || event?.date_from !== event?.sort_date) caveats.push("Stored occurrence date uncertain or inconsistent");
      const slugYears: string[] = r.slug.match(/(?:19|20)\d{2}/g) ?? [];
      if (event?.date_from && slugYears.length && !slugYears.includes(event.date_from.slice(0, 4))) caveats.push("Slug year differs from stored edition");
      return { id: crypto.randomUUID(), batch_id: batchId, event_id: event?.id ?? null, slug: r.slug, field: r.field, candidate_value: r.candidate_value, raw_value: r.value, evidence_quote: r.evidence_quote, source_url: r.source_url, checked_at: r.checked_at, researcher_confidence: r.confidence, match_state: r.quarantined ? "quarantined" : event ? "needs_edition_review" : "unresolved", caveats, occurrence_snapshot: event };
    });
    for (const part of chunk(rows, 500)) {
      const inserted = await db.from("race_research_assertions").upsert(part, { onConflict: "batch_id,slug,field,raw_value,source_url,checked_at", ignoreDuplicates: true });
      if (inserted.error) throw new Error(inserted.error.message);
    }
    const count = await db.from("race_research_assertions").select("id", { count: "exact", head: true }).eq("batch_id", batchId);
    if (count.error || count.count !== rows.length) throw new Error("Import incomplete; retry the same files to resume safely");
    return { count: count.count, batchId, quarantined: rows.filter((r) => r.match_state === "quarantined").length };
  });

export const listRichRaceResearch = createServerFn({ method: "GET" })
  .inputValidator((v: unknown) => z.object({ batchId: z.uuid().optional(), view: z.enum(["all", "flagged", "upcoming", "unresolved"]).default("all"), field: z.string().max(40).optional(), search: z.string().max(100).optional(), offset: z.number().int().min(0).default(0) }).default({ view: "all", offset: 0 }).parse(v ?? {}))
  .handler(async ({ data }) => {
    const db = await dbForAdmin();
    const batches = await db.from("race_research_batches").select("id,label,status,assertion_count,row_count,limitations,created_at").eq("status", "staged").order("created_at", { ascending: false }).limit(20);
    if (batches.error) throw new Error(batches.error.message);
    const batch = batches.data?.find((b) => b.id === data.batchId) ?? batches.data?.[0] ?? null;
    if (!batch) return { batches: [], batch: null, rows: [], reviews: [], total: 0, stats: null };
    const countOf = async (state?: string) => {
      let c = db.from("race_research_assertions").select("id", { count: "exact", head: true }).eq("batch_id", batch.id);
      if (state) c = c.eq("match_state", state);
      const r = await c; if (r.error) throw new Error(r.error.message); return r.count ?? 0;
    };
    const [assertions, quarantined, unresolved] = await Promise.all([countOf(), countOf("quarantined"), countOf("unresolved")]);
    const slugSet = new Set<string>();
    for (let from = 0; from < assertions; from += 1000) {
      const r = await db.from("race_research_assertions").select("slug").eq("batch_id", batch.id).order("id").range(from, from + 999);
      if (r.error) throw new Error(r.error.message);
      for (const x of r.data ?? []) slugSet.add(x.slug);
    }
    let q = db.from("race_research_assertions").select("*", { count: "exact" }).eq("batch_id", batch.id);
    if (data.view === "flagged") q = q.eq("match_state", "quarantined");
    if (data.view === "unresolved") q = q.eq("match_state", "unresolved");
    if (data.view === "upcoming") q = q.gte("occurrence_snapshot->>sort_date", new Date().toISOString().slice(0, 10));
    if (data.field) q = q.eq("field", data.field);
    if (data.search) q = q.ilike("slug", `%${data.search.replace(/[%_]/g, "")}%`);
    const rows = await q.order("slug").order("field").range(data.offset, data.offset + 199);
    if (rows.error) throw new Error(rows.error.message);
    const ids = (rows.data ?? []).map((r) => r.id);
    const reviews = ids.length ? await db.from("race_research_fact_reviews").select("*").in("assertion_id", ids).order("created_at", { ascending: false }).limit(2000) : { data: [], error: null };
    if (reviews.error) throw new Error(reviews.error.message);
    return {
      batches: batches.data ?? [], batch, rows: rows.data ?? [], reviews: reviews.data ?? [], total: rows.count ?? 0,
      stats: { races: slugSet.size, assertions, quarantined, unresolved },
    };
  });

export const reviewRichRaceFact = createServerFn({ method: "POST" })
  .inputValidator((v: unknown) => z.object({ id: z.uuid(), action: z.enum(["hold", "reject", "reopen"]), note: z.string().trim().min(1).max(2000) }).parse(v))
  .handler(async ({ data }) => {
    const db = await dbForAdmin();
    const result = await db.from("race_research_fact_reviews").insert({ assertion_id: data.id, action: data.action, note: data.note, reviewer_identity: "admin:cookie-session" });
    if (result.error) throw new Error(result.error.message);
    return { ok: true };
  });

// ---- Exception-only review: clean facts accepted by rule, only problems go to the admin ----
type AssertionRow = { id: string; batch_id: string; slug: string; field: string; raw_value: string; evidence_quote: string; source_url: string; checked_at: string; researcher_confidence: string; match_state: string; caveats: unknown; occurrence_snapshot: unknown };
const ASSERTION_COLS = "id,batch_id,slug,field,raw_value,evidence_quote,source_url,checked_at,researcher_confidence,match_state,caveats,occurrence_snapshot";

const loadAll = createServerOnlyFn(async (db: Awaited<ReturnType<typeof dbForAdmin>>) => {
  const assertions: AssertionRow[] = [];
  for (let from = 0; ; from += 1000) {
    const r = await db.from("race_research_assertions").select(ASSERTION_COLS).order("id").range(from, from + 999);
    if (r.error) throw new Error(r.error.message);
    assertions.push(...((r.data ?? []) as AssertionRow[]));
    if ((r.data ?? []).length < 1000) break;
  }
  const latest = new Map<string, { action: string; reviewer_identity: string }>();
  for (let from = 0; ; from += 1000) {
    // Tie-break on id: hundreds of rows share one created_at (bulk inserts), and
    // paging on a non-unique order silently skips/duplicates rows between pages.
    const r = await db.from("race_research_fact_reviews").select("assertion_id,action,reviewer_identity,created_at").order("created_at", { ascending: true }).order("id", { ascending: true }).range(from, from + 999);
    if (r.error) throw new Error(r.error.message);
    for (const x of r.data ?? []) latest.set(x.assertion_id, x);
    if ((r.data ?? []).length < 1000) break;
  }
  return { assertions, latest };
});

const runAutoReview = createServerOnlyFn(async (db: Awaited<ReturnType<typeof dbForAdmin>>) => {
  const { triageFact, AUTO_RULE } = await import("./research-auto-review");
  const { assertions, latest } = await loadAll(db);
  // Organiser's word sticks: research that differs from an organiser-sent value waits for a person.
  const { blockedByOrganiser, ORGANISER_REVIEWER_PREFIX } = await import("./research-auto-review");
  const byGroup = new Map<string, AssertionRow[]>();
  for (const a of assertions) byGroup.set(`${a.slug}|${a.field}`, [...(byGroup.get(`${a.slug}|${a.field}`) ?? []), a]);
  const blocked = new Set<string>();
  for (const g of byGroup.values()) {
    for (const id of blockedByOrganiser(g.map((f) => { const r = latest.get(f.id); return { id: f.id, raw_value: f.raw_value, organiserAccepted: r?.action === "accept" && r.reviewer_identity.startsWith(ORGANISER_REVIEWER_PREFIX), reviewed: !!r }; }))) blocked.add(id);
  }
  const toAccept = assertions.filter((a) => !latest.has(a.id) && !blocked.has(a.id) && triageFact(a).kind === "auto");
  for (const part of chunk(toAccept, 500)) {
    const r = await db.from("race_research_fact_reviews").insert(part.map((a) => ({ assertion_id: a.id, action: "auto_accept", note: "Verified, quoted, organiser-owned source, matched edition, no conflicts", reviewer_identity: AUTO_RULE })));
    if (r.error) throw new Error(r.error.message);
    for (const a of part) latest.set(a.id, { action: "auto_accept", reviewer_identity: AUTO_RULE });
  }
  // Rule v2: newer pass wins; values confirmed more than once are accepted.
  const { resolveGroup, AUTO_RULE_V2 } = await import("./research-auto-review");
  const b = await db.from("race_research_batches").select("id,created_at,origin");
  if (b.error) throw new Error(b.error.message);
  const batchAt = new Map((b.data ?? []).map((x) => [x.id as string, x.created_at as string]));
  const groups = new Map<string, AssertionRow[]>();
  for (const a of assertions) groups.set(`${a.slug}|${a.field}`, [...(groups.get(`${a.slug}|${a.field}`) ?? []), a]);
  const v2: { assertion_id: string; action: string; note: string; reviewer_identity: string }[] = [];
  for (const facts of groups.values()) {
    if (facts.length < 2) continue;
    const human = (id: string) => { const r = latest.get(id); return !!r && !r.reviewer_identity.startsWith("auto:"); };
    const d = resolveGroup(facts.map((f) => ({ ...f, batch_created_at: batchAt.get(f.batch_id) ?? "", reviewed: human(f.id) })));
    for (const id of d.accept) if (!blocked.has(id) && !["accept", "auto_accept"].includes(latest.get(id)?.action ?? "")) v2.push({ assertion_id: id, action: "auto_accept", note: "Newer pass or confirmed more than once", reviewer_identity: AUTO_RULE_V2 });
    for (const id of d.supersede) if (latest.get(id)?.action !== "reject") v2.push({ assertion_id: id, action: "reject", note: "Superseded by newer pass", reviewer_identity: AUTO_RULE_V2 });
  }
  for (const part of chunk(v2, 500)) {
    const r = await db.from("race_research_fact_reviews").insert(part);
    if (r.error) throw new Error(r.error.message);
    for (const x of part) latest.set(x.assertion_id, x);
  }
  const organiserBatches = new Set((b.data ?? []).filter((x) => x.origin === "organiser_direct").map((x) => x.id as string));
  return { assertions, latest, accepted: toAccept.length + v2.length, blocked, organiserBatches };
});

export const researchOverview = createServerFn({ method: "GET" }).handler(async () => {
  const db = await dbForAdmin();
  const { triageFact, AUTO_RULE } = await import("./research-auto-review");
  const { assertions, latest, blocked, organiserBatches } = await runAutoReview(db);
  const needsYou: { id: string; slug: string; field: string; raw_value: string; evidence_quote: string; source_url: string; reason: string; others: { id: string; value: string }[] }[] = [];
  const accepted: { slug: string; field: string; value: string; auto: boolean; checked_at: string }[] = [];
  let parked = 0, dismissed = 0, auto = 0;
  for (const a of assertions) {
    const rv = latest.get(a.id);
    if (rv?.action === "accept" || rv?.action === "auto_accept") { accepted.push({ slug: a.slug, field: a.field, value: a.raw_value, auto: rv.action === "auto_accept", checked_at: a.checked_at }); if (rv.action === "auto_accept") auto++; continue; }
    if (rv?.action === "reject") { dismissed++; continue; }
    // Organiser-sent details are handled on the organiser updates page, including undo.
    if (organiserBatches.has(a.batch_id)) { dismissed++; continue; }
    const t = blocked.has(a.id) ? { kind: "needs_you" as const, reason: "Different from what the organiser sent" } : triageFact(a);
    if (t.kind === "parked") { parked++; continue; }
    const reason = t.kind === "needs_you" ? t.reason : rv?.action === "revoke" ? "Automatic acceptance was undone" : "Needs a look";
    const others = assertions.filter((o) => o.id !== a.id && o.slug === a.slug && o.field === a.field && o.raw_value !== a.raw_value).map((o) => ({ id: o.id, value: o.raw_value }));
    needsYou.push({ id: a.id, slug: a.slug, field: a.field, raw_value: a.raw_value, evidence_quote: a.evidence_quote, source_url: a.source_url, reason, others });
  }
  needsYou.sort((x, y) => x.slug.localeCompare(y.slug) || x.field.localeCompare(y.field));
  return { total: assertions.length, auto, parked, dismissed, accepted, needsYou, rule: AUTO_RULE };
});

export const decideFact = createServerFn({ method: "POST" })
  .inputValidator((v: unknown) => z.object({ id: z.uuid(), decision: z.enum(["use_new", "keep_old", "ignore"]), otherIds: z.array(z.uuid()).max(50).default([]) }).parse(v))
  .handler(async ({ data }) => {
    const db = await dbForAdmin();
    const rows: { assertion_id: string; action: string; note: string; reviewer_identity: string }[] = [];
    const add = (id: string, action: string, note: string) => rows.push({ assertion_id: id, action, note, reviewer_identity: "admin:cookie-session" });
    if (data.decision === "use_new") { add(data.id, "accept", "Admin chose this value"); data.otherIds.forEach((o) => add(o, "reject", "Admin chose a different value")); }
    if (data.decision === "keep_old") { add(data.id, "reject", "Admin kept the earlier value"); data.otherIds.forEach((o) => add(o, "accept", "Admin kept this value")); }
    if (data.decision === "ignore") add(data.id, "reject", "Admin ignored this fact");
    const r = await db.from("race_research_fact_reviews").insert(rows);
    if (r.error) throw new Error(r.error.message);
    return { ok: true };
  });

/** Bulk undo: append a revoke for every fact whose latest review is this rule's auto-accept. */
export const revokeAutoRule = createServerFn({ method: "POST" })
  .inputValidator((v: unknown) => z.object({ rule: z.string().min(1).max(40) }).parse(v))
  .handler(async ({ data }) => {
    const db = await dbForAdmin();
    const { latest } = await loadAll(db);
    const ids = [...latest].filter(([, r]) => r.reviewer_identity === data.rule).map(([id]) => id);
    for (const part of chunk(ids, 500)) {
      const r = await db.from("race_research_fact_reviews").insert(part.map((id) => ({ assertion_id: id, action: "revoke", note: `Bulk undo of ${data.rule}`, reviewer_identity: "admin:cookie-session" })));
      if (r.error) throw new Error(r.error.message);
    }
    return { revoked: ids.length };
  });

/** One click for a whole website's facts (e.g. a commercial organiser hosted on a booking platform). */
export const decideMany = createServerFn({ method: "POST" })
  .inputValidator((v: unknown) => z.object({ ids: z.array(z.uuid()).min(1).max(1000), decision: z.enum(["accept", "ignore"]), host: z.string().max(200) }).parse(v))
  .handler(async ({ data }) => {
    const db = await dbForAdmin();
    for (const part of chunk(data.ids, 500)) {
      const r = await db.from("race_research_fact_reviews").insert(part.map((id) => ({ assertion_id: id, action: data.decision === "accept" ? "accept" : "reject", note: `Admin ${data.decision === "accept" ? "accepted" : "ignored"} all facts from ${data.host}`, reviewer_identity: "admin:cookie-session" })));
      if (r.error) throw new Error(r.error.message);
    }
    return { count: data.ids.length };
  });

export const raceFactsPreview = createServerFn({ method: "GET" })
  .inputValidator((d: { slug: string }) => z.object({ slug: z.string().regex(/^[a-z0-9-]+$/).max(200) }).parse(d))
  .handler(async ({ data }) => {
    const { isAdminAuthenticated } = await import("./admin-session.server");
    if (!(await isAdminAuthenticated())) return { authorized: false, facts: [] as { field: string; value: string }[], lastChecked: "" };
    const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
    const { data: as, error } = await db.from("race_research_assertions").select("id, field, raw_value, checked_at").eq("slug", data.slug);
    if (error) throw new Error(error.message);
    const ids = (as ?? []).map((a) => a.id);
    if (!ids.length) return { authorized: true, facts: [] as { field: string; value: string }[], lastChecked: "" };
    const { data: rvs, error: e2 } = await db.from("race_research_fact_reviews").select("assertion_id, action, created_at, id").in("assertion_id", ids).order("created_at").order("id");
    if (e2) throw new Error(e2.message);
    const latest = new Map<string, string>();
    for (const r of rvs ?? []) latest.set(r.assertion_id, r.action);
    const facts: { field: string; value: string }[] = [];
    let lastChecked = "";
    for (const a of as ?? []) {
      const act = latest.get(a.id);
      if (act !== "accept" && act !== "auto_accept") continue;
      if (a.field === "entries_status" || a.field === "course_map_url") continue;
      facts.push({ field: a.field, value: a.raw_value });
      if (a.checked_at > lastChecked) lastChecked = a.checked_at;
    }
    return { authorized: true, facts, lastChecked };
  });
