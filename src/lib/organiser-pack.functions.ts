import { createServerFn, createServerOnlyFn } from "@tanstack/react-start";
import { z } from "zod";

const dbForAdmin = createServerOnlyFn(async () => {
  const { isAdminAuthenticated } = await import("./admin-session.server");
  if (!(await isAdminAuthenticated())) throw new Error("Unauthorized");
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
});

const DOC_MIMES = ["text/plain", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "application/pdf"];
const safeName = (n: string) => n.replace(/[^\w.\- ]+/g, "_").slice(0, 120) || "file";

export const searchPackEvents = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => z.object({ q: z.string().trim().min(2).max(80) }).parse(d))
  .handler(async ({ data }) => {
    const db = await dbForAdmin();
    const q = data.q.replace(/[%_,()\\]/g, " ").trim();
    const r = await db.from("events").select("id,name,slug,date_from,town").eq("status", "ACTIVE").ilike("name", `%${q}%`).order("date_from", { ascending: false, nullsFirst: false }).limit(12);
    if (r.error) throw new Error(r.error.message);
    return r.data ?? [];
  });

export const createOrganiserPack = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ eventId: z.uuid(), note: z.string().trim().max(20000).default(""), sender: z.string().trim().max(200).default("") }).parse(d))
  .handler(async ({ data }) => {
    const db = await dbForAdmin();
    const { ORIGINALS_BUCKET } = await import("./organiser-pack.server");
    const pack = await db.from("organiser_packs").insert({ event_id: data.eventId, channel: "admin_dropbox", note: data.note, sender: data.sender || null }).select("id").single();
    if (pack.error) throw new Error(pack.error.message);
    const itemIds: string[] = [];
    if (data.note.length >= 20) {
      const id = crypto.randomUUID(), path = `${pack.data.id}/${id}-message.txt`;
      const up = await db.storage.from(ORIGINALS_BUCKET).upload(path, new TextEncoder().encode(data.note), { contentType: "text/plain" });
      if (up.error) throw new Error(up.error.message);
      const item = await db.from("organiser_pack_items").insert({ id, pack_id: pack.data.id, kind: "document", filename: "Message", mime: "text/plain", original_path: path });
      if (item.error) throw new Error(item.error.message);
      itemIds.push(id);
    }
    return { packId: pack.data.id, itemIds };
  });

export const addOrganiserPackItem = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => {
    if (!(d instanceof FormData)) throw new Error("Expected a file upload");
    const file = d.get("file"), display = d.get("display");
    if (!(file instanceof File) || file.size === 0 || file.size > 15 * 1024 * 1024) throw new Error("File missing or larger than 15 MB");
    if (display !== null && (!(display instanceof File) || display.type !== "image/webp" || display.size > 2 * 1024 * 1024)) throw new Error("Picture copy is not valid");
    const meta = z.object({ packId: z.uuid(), width: z.coerce.number().int().min(1).max(8000).optional(), height: z.coerce.number().int().min(1).max(8000).optional() })
      .parse({ packId: d.get("packId"), width: d.get("width") ?? undefined, height: d.get("height") ?? undefined });
    return { ...meta, file, display: display instanceof File ? display : null };
  })
  .handler(async ({ data }) => {
    const db = await dbForAdmin();
    const { ORIGINALS_BUCKET, MEDIA_BUCKET } = await import("./organiser-pack.server");
    const isImage = data.file.type.startsWith("image/");
    if (!isImage && !DOC_MIMES.includes(data.file.type)) throw new Error("Only pictures, Word files, PDFs and text files can be added");
    if (isImage && (!data.display || !data.width || !data.height)) throw new Error("Picture copy is missing");
    const pack = await db.from("organiser_packs").select("status").eq("id", data.packId).single();
    if (pack.error || pack.data.status !== "received") throw new Error("This update is already closed");
    const id = crypto.randomUUID(), path = `${data.packId}/${id}-${safeName(data.file.name)}`;
    const up = await db.storage.from(ORIGINALS_BUCKET).upload(path, new Uint8Array(await data.file.arrayBuffer()), { contentType: data.file.type });
    if (up.error) throw new Error(up.error.message);
    let displayPath: string | null = null;
    if (isImage && data.display) {
      displayPath = `packs/${data.packId}/${id}.webp`;
      const up2 = await db.storage.from(MEDIA_BUCKET).upload(displayPath, new Uint8Array(await data.display.arrayBuffer()), { contentType: "image/webp" });
      if (up2.error) throw new Error(up2.error.message);
    }
    const item = await db.from("organiser_pack_items").insert({ id, pack_id: data.packId, kind: isImage ? "image" : "document", filename: safeName(data.file.name), mime: data.file.type, original_path: path, display_path: displayPath, width: data.width ?? null, height: data.height ?? null });
    if (item.error) throw new Error(item.error.message);
    return { itemId: id };
  });

export const readOrganiserPackItem = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ itemId: z.uuid() }).parse(d))
  .handler(async ({ data }) => {
    const db = await dbForAdmin();
    const { readPackItem } = await import("./organiser-pack.server");
    return readPackItem(db, data.itemId);
  });

export const finalizeOrganiserPack = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ packId: z.uuid() }).parse(d))
  .handler(async ({ data }) => {
    const db = await dbForAdmin();
    const { finalizePack } = await import("./organiser-pack.server");
    await finalizePack(db, data.packId);
    return { ok: true };
  });

export const undoOrganiserPack = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ packId: z.uuid() }).parse(d))
  .handler(async ({ data }) => {
    const db = await dbForAdmin();
    const { reversePack } = await import("./organiser-pack.server");
    return reversePack(db, data.packId);
  });

export const decideHeldOrganiserPicture = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ itemId: z.uuid(), action: z.enum(["photo", "logo", "banner", "discard"]) }).parse(d))
  .handler(async ({ data }) => {
    const db = await dbForAdmin();
    const { decideHeldPicture } = await import("./organiser-pack.server");
    return decideHeldPicture(db, data.itemId, data.action);
  });

export const settleHeldOrganiserFact = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ factId: z.uuid() }).parse(d))
  .handler(async ({ data }) => {
    const db = await dbForAdmin();
    const r = await db.from("organiser_pack_facts").update({ decision: "dropped", reason: "Dealt with by admin" }).eq("id", data.factId).eq("decision", "held").select("id");
    if (r.error) throw new Error(r.error.message);
    return { ok: true };
  });

export type PackView = {
  id: string; status: string; createdAt: string; sender: string | null; note: string;
  event: { name: string; slug: string | null; dateFrom: string | null };
  summary: Record<string, number>;
  items: { id: string; kind: string; filename: string; decision: string; reason: string | null; previewUrl: string | null }[];
  facts: { id: string; field: string; value: string; quote: string; decision: string; reason: string }[];
};

export const listOrganiserPacks = createServerFn({ method: "GET" }).handler(async (): Promise<PackView[]> => {
  const db = await dbForAdmin();
  const { MEDIA_BUCKET } = await import("./organiser-pack.server");
  const packs = await db.from("organiser_packs").select("id,status,created_at,sender,note,summary,event_id").order("created_at", { ascending: false }).limit(40);
  if (packs.error) throw new Error(packs.error.message);
  const ids = (packs.data ?? []).map((p) => p.id);
  if (!ids.length) return [];
  const [events, items, facts] = await Promise.all([
    db.from("events").select("id,name,slug,date_from").in("id", [...new Set((packs.data ?? []).map((p) => p.event_id))]),
    db.from("organiser_pack_items").select("id,pack_id,kind,filename,decision,reason,display_path").in("pack_id", ids).order("created_at"),
    db.from("organiser_pack_facts").select("id,pack_id,field,value,quote,decision,reason").in("pack_id", ids).order("created_at").limit(5000),
  ]);
  if (events.error || items.error || facts.error) throw new Error((events.error ?? items.error ?? facts.error)?.message ?? "Could not load updates");
  const paths = (items.data ?? []).flatMap((i) => (i.display_path ? [i.display_path] : []));
  const signed = paths.length ? await db.storage.from(MEDIA_BUCKET).createSignedUrls(paths, 900) : { data: [] };
  const urlOf = new Map((signed.data ?? []).flatMap((s) => (s.path && s.signedUrl ? [[s.path, s.signedUrl] as const] : [])));
  return (packs.data ?? []).map((p) => {
    const e = (events.data ?? []).find((x) => x.id === p.event_id);
    return {
      id: p.id, status: p.status, createdAt: p.created_at, sender: p.sender, note: p.note,
      event: { name: e?.name ?? "Unknown race", slug: e?.slug ?? null, dateFrom: e?.date_from ?? null },
      summary: (p.summary ?? {}) as Record<string, number>,
      items: (items.data ?? []).filter((i) => i.pack_id === p.id).map((i) => ({ id: i.id, kind: i.kind, filename: i.filename, decision: i.decision, reason: i.reason, previewUrl: i.display_path ? urlOf.get(i.display_path) ?? null : null })),
      facts: (facts.data ?? []).filter((f) => f.pack_id === p.id).map((f) => ({ id: f.id, field: f.field, value: f.value, quote: f.quote, decision: f.decision, reason: f.reason })),
    };
  });
});
