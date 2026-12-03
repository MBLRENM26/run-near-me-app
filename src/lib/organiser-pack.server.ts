// Server-only: reads what an organiser sent, applies the pure rules, publishes and undoes.
// Organiser-sent changes go only through this module (see AGENTS.md).
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { PACK_FIELDS, PACK_RULE, decideFact, decideImage, type FactInput, type ImageKind, type Relation } from "./organiser-pack-rules";

type Db = SupabaseClient<Database>;
export const ORIGINALS_BUCKET = "organiser-originals";
export const MEDIA_BUCKET = "event-media";
const MODEL = "openai/gpt-6-astra" as const;

const must = <T,>(r: { data: T; error: { message: string } | null }): NonNullable<T> => {
  if (r.error) throw new Error(r.error.message);
  if (r.data === null || r.data === undefined) throw new Error("Record not found");
  return r.data;
};

/** Plain text of a Word file: paragraphs from word/document.xml, tags removed. */
export async function docxToText(bytes: Uint8Array): Promise<string> {
  const { unzipSync, strFromU8 } = await import("fflate");
  const doc = unzipSync(bytes, { filter: (f) => f.name === "word/document.xml" })["word/document.xml"];
  if (!doc) throw new Error("Not a readable Word file");
  return strFromU8(doc)
    .replace(/<w:tab\/>/g, " ").replace(/<\/w:p>/g, "\n").replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'")
    .replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
}

async function askJson(input: unknown[], instructions: string, name: string, schema: Record<string, unknown>): Promise<unknown> {
  const { streamResponse } = await import("@lovable.dev/ai-gateway");
  const stream = await streamResponse({
    model: MODEL,
    instructions,
    input: input as never,
    text: { format: { type: "json_schema", name, schema, strict: true } },
  });
  let text = "";
  for await (const ev of stream) if (ev.type === "response.output_text.delta") text += ev.delta;
  return JSON.parse(text);
}

const FACT_SCHEMA = {
  type: "object", additionalProperties: false, required: ["facts"],
  properties: { facts: { type: "array", items: {
    type: "object", additionalProperties: false, required: ["field", "value", "quote", "relation"],
    properties: {
      field: { type: "string", enum: [...PACK_FIELDS] },
      value: { type: "string" },
      quote: { type: "string" },
      relation: { type: "string", enum: ["none", "same", "adds", "contradicts"] },
    },
  } } },
};

const FACT_INSTRUCTIONS = `You read material a race organiser sent about ONE race and list only what it literally says.
Rules:
- One entry per fact. "quote" is copied character for character from the material, at most 200 characters, and must contain the fact. Never invent, infer or tidy.
- "value" is short and factual. If the material limits a fact to one distance or group, say so in the value (e.g. "2 mile fun run only").
- Yes/no fields (chip_timed, wheelchair_friendly, buggy_friendly, dogs_allowed, canicross): "yes" or "no" only when it applies to the whole event, otherwise a short phrase that reads naturally after the field name, e.g. "Yes, 10 mile race" or "Welcome on the 2 mile fun run".
- start_time, cut_off: times as written. min_age, laps, total_climb_m: number, or short phrase if qualified.
- ugr_licence: the licensing body or permit as written. medal, tshirt: who gets one. charity: who benefits. fun_run: the shorter family run offered. on_the_day: what is at the venue (food, music, stalls). parking, public_transport, surface, course_profile: as described.
- organiser_words: at most one passage of 1-3 consecutive sentences copied word for word that best describes the event for a runner. No prices, offers, entry deadlines, dates or web addresses in it. Omit if nothing suitable.
- race_date: the race day as YYYY-MM-DD. venue: start venue with postcode as written. entry_link: the web address runners enter at.
- entries_status: only if the material says entries are open, closed or sold out.
- Never output prices or fees.
- "relation" compares your value with CURRENT LISTING: "none" if the listing has nothing for that field, "same" if it says the same thing, "adds" if compatible but more detailed, "contradicts" if they cannot both be true.`;

export type ReadFact = FactInput;
export async function extractFacts(sourceText: string, listing: Record<string, string>): Promise<ReadFact[]> {
  if (sourceText.trim().length < 20) return [];
  const out = (await askJson(
    [{ role: "user", content: [{ type: "input_text", text: `CURRENT LISTING:\n${JSON.stringify(listing)}\n\nMATERIAL:\n${sourceText.slice(0, 20000)}` }] }],
    FACT_INSTRUCTIONS, "organiser_facts", FACT_SCHEMA,
  )) as { facts: { field: string; value: string; quote: string; relation: Relation }[] };
  return out.facts;
}

const IMAGE_SCHEMA = {
  type: "object", additionalProperties: false, required: ["kind", "visible_text", "children_main_subject", "alt"],
  properties: {
    kind: { type: "string", enum: ["logo", "photo", "banner", "advert", "course_map", "document", "other"] },
    visible_text: { type: "string" },
    children_main_subject: { type: "boolean" },
    alt: { type: "string" },
  },
};
const IMAGE_INSTRUCTIONS = `Describe one picture a race organiser sent.
- kind: "logo" (a brand mark only), "photo" (a photograph with no added wording apart from small labels), "banner" (a designed strip naming the race or its distances, without dates, prices or offers), "advert" (designed or photo material with promotional wording, dates, prices or offers added), "course_map" (a route map), "document" (a specification sheet, order form, proof, table or screenshot of a document), "other".
- visible_text: every word and number readable in the picture, in reading order.
- children_main_subject: true only if children are the main subject.
- alt: one plain sentence (under 140 characters) describing the picture for someone who cannot see it. No opinions.`;

export type ImageRead = { kind: ImageKind; visible_text: string; children_main_subject: boolean; alt: string };
export async function readImage(bytes: Uint8Array, mime: string): Promise<ImageRead> {
  const url = `data:${mime};base64,${Buffer.from(bytes).toString("base64")}`;
  return (await askJson(
    [{ role: "user", content: [{ type: "input_text", text: "Describe this picture." }, { type: "input_image", image_url: url, detail: "high" }] }],
    IMAGE_INSTRUCTIONS, "organiser_picture", IMAGE_SCHEMA,
  )) as ImageRead;
}

/** Accepted, public details currently shown for a race (newest per field). */
async function currentDetails(db: Db, slug: string): Promise<Record<string, string>> {
  const rows = must(await db.from("race_research_assertions").select("id,field,raw_value,checked_at").eq("slug", slug));
  if (!rows.length) return {};
  const reviews = must(await db.from("race_research_fact_reviews").select("assertion_id,action").in("assertion_id", rows.map((r) => r.id)).order("created_at").order("id").limit(10000));
  const latest = new Map(reviews.map((r) => [r.assertion_id, r.action]));
  const out: Record<string, { v: string; at: string }> = {};
  for (const r of rows) {
    if (!["accept", "auto_accept"].includes(latest.get(r.id) ?? "")) continue;
    const old = out[r.field];
    if (!old || r.checked_at > old.at) out[r.field] = { v: r.raw_value, at: r.checked_at };
  }
  return Object.fromEntries(Object.entries(out).map(([k, x]) => [k, x.v]));
}

async function loadPack(db: Db, packId: string) {
  const pack = must(await db.from("organiser_packs").select("*").eq("id", packId).single());
  const event = must(await db.from("events").select("id,slug,name,date_from,sort_date,date_is_estimated,location_raw,entry_url,organiser_url,distances").eq("id", pack.event_id).single());
  return { pack, event };
}

/** Step 1 per file: read it and store what was read. Safe to repeat. */
export async function readPackItem(db: Db, itemId: string): Promise<{ ok: true }> {
  const item = must(await db.from("organiser_pack_items").select("*").eq("id", itemId).single());
  if (item.classification) return { ok: true };
  const { event } = await loadPack(db, item.pack_id);
  const listing = { ...(await currentDetails(db, event.slug ?? "")), race_date: event.date_is_estimated ? "" : event.date_from ?? "", venue: event.location_raw ?? "", entry_link: event.entry_url ?? event.organiser_url ?? "", distances: event.distances ?? "" };
  if (item.kind === "document") {
    const file = await db.storage.from(ORIGINALS_BUCKET).download(item.original_path);
    if (file.error) throw new Error(file.error.message);
    const bytes = new Uint8Array(await file.data.arrayBuffer());
    let text: string;
    if (item.mime === "text/plain") text = new TextDecoder().decode(bytes);
    else if (/wordprocessingml/.test(item.mime)) text = await docxToText(bytes);
    else {
      must(await db.from("organiser_pack_items").update({ classification: { unreadable: true }, extracted_text: "" }).eq("id", itemId).select("id"));
      return { ok: true };
    }
    const facts = await extractFacts(text, listing);
    must(await db.from("organiser_pack_items").update({ extracted_text: text, classification: { facts } }).eq("id", itemId).select("id"));
    return { ok: true };
  }
  if (!item.display_path) throw new Error("Picture has no display copy");
  const file = await db.storage.from(MEDIA_BUCKET).download(item.display_path);
  if (file.error) throw new Error(file.error.message);
  const read = await readImage(new Uint8Array(await file.data.arrayBuffer()), "image/webp");
  const facts = read.visible_text.length > 40 ? await extractFacts(read.visible_text, listing) : [];
  must(await db.from("organiser_pack_items").update({ extracted_text: read.visible_text, classification: { ...read, facts } }).eq("id", itemId).select("id"));
  return { ok: true };
}

const sha256 = async (text: string) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)))].map((v) => v.toString(16).padStart(2, "0")).join("");

/** Step 2: apply the rules to everything read, publish what passes, record every decision. */
export async function finalizePack(db: Db, packId: string) {
  const { pack, event } = await loadPack(db, packId);
  if (pack.status !== "received") return pack.summary;
  const items = must(await db.from("organiser_pack_items").select("*").eq("pack_id", packId).order("created_at"));
  if (items.some((i) => !i.classification)) throw new Error("Some files have not been read yet");
  const eventDate = event.date_is_estimated || !event.date_from ? null : event.date_from;
  const heldFields = new Set(Object.keys(await currentDetails(db, event.slug ?? "")));
  const now = new Date().toISOString();
  const factRows: Database["public"]["Tables"]["organiser_pack_facts"]["Insert"][] = [];
  const toPublish: { rowIndex: number; field: string; value: string; quote: string }[] = [];
  const taken = new Set<string>();
  let pictures = 0;

  for (const item of items) {
    const c = item.classification as { facts?: ReadFact[]; unreadable?: boolean; kind?: ImageKind; children_main_subject?: boolean; alt?: string };
    let useFacts = true;
    if (item.kind === "image") {
      const d = decideImage({ kind: c.kind ?? "other", visibleText: item.extracted_text ?? "", childrenMainSubject: !!c.children_main_subject }, eventDate);
      let mediaId: string | null = null;
      if (d.decision === "published") {
        const alt = (c.alt ?? "").trim().slice(0, 300);
        mediaId = must(await db.from("event_media").insert({ event_id: event.id, kind: d.mediaKind, public_path: item.display_path ?? "", alt: alt.length >= 3 ? alt : `${event.name} ${d.mediaKind}`, width: item.width ?? 1, height: item.height ?? 1, edition_date: d.mediaKind === "course_map" ? eventDate : null, pack_id: packId }).select("id").single()).id;
        pictures++;
      }
      // A picture for another date or year says nothing reliable about this race.
      useFacts = !(d.decision === "never" && /but this race is/.test(d.reason));
      must(await db.from("organiser_pack_items").update({ decision: d.decision, reason: d.reason, rule_version: PACK_RULE, media_id: mediaId, decided_at: now }).eq("id", item.id).select("id"));
    } else {
      const d = c.unreadable ? { decision: "held", reason: "This kind of file can't be read automatically yet" } : { decision: "read", reason: "Details read from this file" };
      must(await db.from("organiser_pack_items").update({ decision: d.decision, reason: d.reason, rule_version: PACK_RULE, decided_at: now }).eq("id", item.id).select("id"));
    }
    if (!useFacts) continue;
    for (const f of c.facts ?? []) {
      let d = decideFact(f, { sourceText: item.extracted_text ?? "", eventDate, heldFields });
      if (d.decision === "published" && taken.has(f.field)) d = { decision: "dropped", reason: "Already taken from another file in this pack" };
      if (d.decision === "published") { taken.add(f.field); toPublish.push({ rowIndex: factRows.length, field: f.field, value: f.value.trim(), quote: f.quote.trim().slice(0, 240) }); }
      factRows.push({ pack_id: packId, item_id: item.id, field: f.field, value: f.value.trim().slice(0, 2000), quote: f.quote.trim().slice(0, 500) || "-", decision: d.decision, reason: d.reason, rule_version: PACK_RULE });
    }
  }

  if (toPublish.length) {
    const batchId = crypto.randomUUID();
    const hash = await sha256(`organiser-pack:${packId}`);
    must(await db.from("race_research_batches").insert({ id: batchId, file_sha256: hash, evidence_file_sha256: hash, label: `Organiser update — ${event.name} — ${now.slice(0, 10)}`, status: "staged", row_count: 1, assertion_count: toPublish.length, limitations: "Sent directly by the organiser; quotes checked word for word against what was sent.", origin: "organiser_direct" }).select("id"));
    const snapshot = { date_from: event.date_from, sort_date: event.sort_date, date_is_estimated: event.date_is_estimated };
    const assertions = toPublish.map((p) => ({ id: crypto.randomUUID(), batch_id: batchId, event_id: event.id, slug: event.slug ?? "", field: p.field, candidate_value: p.value, raw_value: p.value, evidence_quote: p.quote, source_url: `organiser-pack:${packId}`, checked_at: now, researcher_confidence: "verified", match_state: "needs_edition_review", caveats: [], occurrence_snapshot: snapshot }));
    must(await db.from("race_research_assertions").insert(assertions).select("id"));
    must(await db.from("race_research_fact_reviews").insert(assertions.map((a) => ({ assertion_id: a.id, action: "accept", note: "Sent by the organiser; words checked against what was sent", reviewer_identity: PACK_RULE }))).select("id"));
    toPublish.forEach((p, i) => { const row = factRows[p.rowIndex]; if (row) row.assertion_id = assertions[i]?.id ?? null; });
  }
  if (factRows.length) must(await db.from("organiser_pack_facts").insert(factRows).select("id"));

  const count = (d: string) => factRows.filter((f) => f.decision === d).length;
  const after = must(await db.from("organiser_pack_items").select("decision").eq("pack_id", packId));
  const summary = {
    details_published: count("published"), details_confirmed: count("confirmed"), details_held: count("held"), details_never: count("never"),
    pictures_published: pictures, pictures_held: after.filter((i) => i.decision === "held").length, pictures_never: after.filter((i) => i.decision === "never").length,
  };
  must(await db.from("organiser_packs").update({ status: "processed", processed_at: now, summary, occurrence: { date_from: event.date_from, date_is_estimated: event.date_is_estimated } }).eq("id", packId).eq("status", "received").select("id"));
  return summary;
}

/** Undo everything one pack published. Records stay; nothing is deleted. */
export async function reversePack(db: Db, packId: string) {
  const pack = must(await db.from("organiser_packs").select("id,status").eq("id", packId).single());
  if (pack.status !== "processed") throw new Error("Only a published update can be undone");
  const facts = must(await db.from("organiser_pack_facts").select("assertion_id").eq("pack_id", packId).not("assertion_id", "is", null));
  if (facts.length) must(await db.from("race_research_fact_reviews").insert(facts.map((f) => ({ assertion_id: f.assertion_id as string, action: "revoke", note: "Organiser update undone", reviewer_identity: "admin:cookie-session" }))).select("id"));
  const now = new Date().toISOString();
  must(await db.from("event_media").update({ removed_at: now }).eq("pack_id", packId).is("removed_at", null).select("id"));
  must(await db.from("organiser_packs").update({ status: "reversed", reversed_at: now }).eq("id", packId).select("id"));
  return { details: facts.length };
}

/** A person's call on a held picture: show it in a chosen place, or leave it out. */
export async function decideHeldPicture(db: Db, itemId: string, action: "photo" | "logo" | "banner" | "discard") {
  const item = must(await db.from("organiser_pack_items").select("*").eq("id", itemId).single());
  if (item.decision !== "held" || item.kind !== "image") throw new Error("Nothing to decide for this file");
  const now = new Date().toISOString();
  if (action === "discard") {
    must(await db.from("organiser_pack_items").update({ decision: "never", reason: `${item.reason ?? ""} — left out by admin`, decided_at: now }).eq("id", itemId).select("id"));
    return { ok: true };
  }
  const pack = must(await db.from("organiser_packs").select("event_id,status").eq("id", item.pack_id).single());
  if (pack.status !== "processed") throw new Error("This update has been undone");
  const c = item.classification as { alt?: string };
  const media = must(await db.from("event_media").insert({ event_id: pack.event_id, kind: action, public_path: item.display_path ?? "", alt: (c.alt ?? "Picture sent by the organiser").slice(0, 300), width: item.width ?? 1, height: item.height ?? 1, pack_id: item.pack_id }).select("id").single());
  must(await db.from("organiser_pack_items").update({ decision: "published", reason: `${item.reason ?? ""} — shown by admin`, media_id: media.id, decided_at: now }).eq("id", itemId).select("id"));
  return { ok: true };
}
