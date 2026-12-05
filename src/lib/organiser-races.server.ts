import { DISCOVERY_EVENT_COLUMNS, UK_BOUNDS_OR_NULL } from "./events-query";
import { hasDiscoverableLink } from "./link-trust";
import type { EmbedRace } from "./embed";

/** Private identity lookup followed by public-only discovery reads. Never infer ownership. */
export async function loadOrganiserWidget(organisationId: string): Promise<{
  name: string; races: EmbedRace[];
} | null> {
  const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
  const organisation = await db.from("organisations").select("canonical_name")
    .eq("id", organisationId).eq("status", "approved").maybeSingle();
  if (organisation.error) throw new Error("Organiser unavailable");
  if (!organisation.data) return null;

  const eventIds = new Set<string>();
  for (let from = 0; ; from += 1000) {
    const links = await db.from("organisation_event_links").select("event_id")
      .eq("organisation_id", organisationId).eq("relationship", "organises")
      .eq("review_status", "accepted").eq("confidence", "verified")
      .order("id").range(from, from + 999);
    if (links.error) throw new Error("Organiser races unavailable");
    for (const link of links.data ?? []) eventIds.add(link.event_id);
    if ((links.data?.length ?? 0) < 1000) break;
  }

  const today = new Date().toISOString().slice(0, 10);
  const ids = [...eventIds];
  const races: (EmbedRace & { date: string })[] = [];
  for (let offset = 0; offset < ids.length; offset += 100) {
    const result = await db.from("events_public_v1").select(DISCOVERY_EVENT_COLUMNS)
      .in("id", ids.slice(offset, offset + 100)).gte("sort_date", today)
      .eq("date_is_estimated", false).or(UK_BOUNDS_OR_NULL)
      .order("sort_date").order("id");
    if (result.error) throw new Error("Organiser races unavailable");
    for (const row of result.data ?? []) {
      if (!row.slug || !row.name || !row.sort_date || row.sort_date < today || row.date_is_estimated ||
        !hasDiscoverableLink(row.entry_url, row.organiser_url, row.governance, row)) continue;
      races.push({
        slug: row.slug, name: row.name, date: row.sort_date,
        when: new Date(`${row.sort_date}T00:00:00Z`).toLocaleDateString("en-GB", {
          day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
        }),
        town: row.town, distances: row.distances,
      });
    }
  }
  races.sort((a, b) => a.date.localeCompare(b.date) || a.slug.localeCompare(b.slug));
  return { name: organisation.data.canonical_name,
    races: races.map(({ date: _date, ...race }) => race) };
}