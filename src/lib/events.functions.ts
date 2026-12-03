import { hydrateReviewedOccurrences } from "@/lib/reviewed-occurrences";
import { hasCurrentOrganiserReview } from "@/lib/event-organiser-review";
import { isPublicRaceFact } from "@/lib/rich-race-research";
import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";
import { notFound, redirect } from "@tanstack/react-router";
import { z } from "zod";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import {
  DISTANCE_PAGES,
  DISTANCE_PAGE_LIST,
  matchesDistance,
  primaryDistanceKey,
  type DistanceKey,
} from "@/lib/distance-filters";
import {
  distanceKeyToTagQuery,
  eventMatchesDistanceKey,
  primaryDistanceKeyFromTags,
} from "@/lib/event-tags";
import { REGIONS, slugToRegion } from "@/lib/regions";
import { sortEstimatedLastWithinMonth } from "@/lib/month-filter";
import {
  computeIndexability,
  normaliseEventName,
  slugStem,
  type IndexabilityResult,
  type SiblingEvent,
} from "@/lib/event-indexability";
import { hasDiscoverableLink } from "@/lib/link-trust";
import { buildReviewedDestinations } from "@/lib/reviewed-destinations";
import { buildPilotDestinations } from "@/lib/pilot-destinations";
import { DISCOVERY_EVENT_COLUMNS, UK_BOUNDS_OR_NULL } from "@/lib/events-query";
import {
  courseProfileFromSources,
  type CourseProfile,
  type StoredCourseSource,
} from "@/lib/course-profile";

/**
 * Run a Supabase select in 1000-row pages until exhausted, returning all
 * rows. The caller builds the query inside `build(from, to)` so it can
 * apply any `.eq` / `.or` / `.order` it needs. Pure scaffolding extraction
 * — replaces five copies of the same `for (let from = 0; ;)` loop.
 */
async function fetchAllRows<T>(
  build: (
    from: number,
    to: number,
  ) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>,
  pageSize = 1000,
): Promise<T[]> {
  const all: T[] = [];
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await build(from, from + pageSize - 1);
    if (error) throw new Error(error.message);
    const rows = data ?? [];
    all.push(...rows);
    if (rows.length < pageSize) break;
  }
  return all;
}

// During the transition window, an event matches a distance page if its
// parsed tag arrays match OR (for un-backfilled rows with empty tags) the
// legacy substring matcher on `distances` matches. Once every row has been
// run through the parser the substring branch becomes dead code.
function rowMatchesDistanceKey(
  row: {
    distances: string | null;
    distance_tags: string[] | null;
    terrain_tags: string[] | null;
  },
  key: DistanceKey,
): boolean {
  const hasTags =
    (row.distance_tags?.length ?? 0) + (row.terrain_tags?.length ?? 0) > 0;
  if (hasTags) return eventMatchesDistanceKey(row, key);
  return matchesDistance(row.distances, DISTANCE_PAGES[key]);
}

const slugSchema = z.object({
  slug: z.string().trim().min(1).max(255).regex(/^[a-z0-9-]+$/),
});

export type EventDetail = {
  id: string;
  slug: string;
  name: string;
  date_raw: string | null;
  date_from: string | null;
  date_to: string | null;
  sort_date: string | null;
  location_raw: string | null;
  town: string | null;
  county: string | null;
  region: string | null;
  distances: string | null;
  discipline: string | null;
  distance_tags: string[] | null;
  terrain_tags: string[] | null;
  entry_fee: string | null;
  entry_url: string | null;
  organiser_url: string | null;
  // source_url intentionally NOT exposed publicly — stays in DB for provenance
  // and admin views only. Shipping it to the client puts the original
  // aggregator domain in the SSR hydration JSON, where scrapers + Google's
  // cache can pick it up. See mem://constraints/no-source-attribution.
  organiser: string | null;
  is_featured: boolean;
  date_is_estimated: boolean;
  governance: string | null;
  /**
   * Canonical public licence state. Safe public metadata: free-text/legacy
   * values are never rendered raw — see governanceDisplay() in
   * src/lib/event-taxonomy.ts.
   */
  licensed: string | null;
  organiser_type: string | null;
  race_profile: string | null;
  created_at: string | null;
  norm_created_at: string | null;
};

export const getEventBySlug = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) => slugSchema.parse(input))
  .handler(async ({ data }): Promise<EventDetail> => {
    const { data: row, error } = await supabaseAdmin
      .from("events")
      .select(
        "id, slug, name, date_raw, date_from, date_to, sort_date, location_raw, town, county, region, distances, discipline, distance_tags, terrain_tags, entry_fee, entry_url, organiser_url, organiser, is_featured, date_is_estimated, governance, licensed, organiser_type, race_profile",
      )
      .eq("slug", data.slug)
      .eq("status", "ACTIVE")
      .maybeSingle();

    if (error) throw new Error(error.message);
    if (!row) throw notFound();
    return row as EventDetail;
  });

export const getAllActiveSlugs = createServerFn({ method: "GET" })
  .handler(async (): Promise<{ slug: string; sort_date: string | null }[]> => {
    return fetchAllRows<{ slug: string; sort_date: string | null }>((from, to) =>
      supabaseAdmin
        .from("events")
        .select("slug, sort_date")
        .eq("status", "ACTIVE")
        .not("slug", "is", null)
        .range(from, to),
    );
  });

/**
 * Returns ACTIVE event slugs that pass the same indexability rules used
 * by `<meta robots>` on `/events/{slug}` (see src/lib/event-indexability.ts).
 *
 * Used by the sitemap so we only ask Google to crawl URLs we'd actually
 * index. Filters out: past events, slug-suffix duplicates (-race-N,
 * -{month}, dated suffixes), orphans (no link AND no organiser), and
 * series duplicates that aren't the earliest upcoming sibling.
 */
export const getIndexableEventSlugsForSitemap = createServerFn({ method: "GET" })
  .handler(async (): Promise<{ slug: string; sort_date: string | null }[]> => {
    const today = new Date().toISOString().slice(0, 10);

    type Row = {
      id: string;
      slug: string;
      name: string;
      sort_date: string | null;
      entry_url: string | null;
      organiser_url: string | null;
      organiser: string | null;
    };

    const rows = await fetchAllRows<Row>((from, to) =>
      supabaseAdmin
        .from("events")
        .select("id, slug, name, sort_date, entry_url, organiser_url, organiser")
        .eq("status", "ACTIVE")
        .not("slug", "is", null)
        .or(`sort_date.gte.${today},sort_date.is.null`)
        .order("id", { ascending: true })
        .range(from, to),
    );

    // Group siblings by normalised name so computeIndexability can decide
    // duplicate-sibling status. Each event appears in its own group. Full
    // rows are passed so sibling eligibility matches the per-page rule.
    const siblingsByName = new Map<string, Row[]>();
    for (const r of rows) {
      const key = normaliseEventName(r.name);
      const list = siblingsByName.get(key);
      if (list) list.push(r);
      else siblingsByName.set(key, [r]);
    }

    return rows
      .filter((r) => {
        const siblings = siblingsByName.get(normaliseEventName(r.name)) ?? [];
        const result = computeIndexability(r, siblings, today);
        return result.indexable;
      })

      .map((r) => ({ slug: r.slug, sort_date: r.sort_date }));
  });

export const lookupEventSlug = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) => slugSchema.parse(input))
  .handler(async ({ data }): Promise<{ exists: boolean }> => {
    // Past events deliberately excluded: this fn powers the legacy flat-URL
    // catch-all `/$slug` redirect. Redirecting past slugs into the real
    // event route feeds soft-404 candidates back into Google's crawl queue.
    // Direct visits to `/events/{slug}` still serve the page (with a
    // noindex meta — see src/lib/event-indexability.ts).
    const today = new Date().toISOString().slice(0, 10);
    const { data: row, error } = await supabaseAdmin
      .from("events")
      .select("slug")
      .eq("slug", data.slug)
      .eq("status", "ACTIVE")
      .or(`sort_date.gte.${today},sort_date.is.null`)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return { exists: !!row };
  });

// ----- Distance landing pages -----

const distanceKeySchema = z.object({
  distanceKey: z.enum([
    "5k",
    "10k",
    "half-marathon",
    "marathon",
    "trail",
    "ultra",
  ]),
});

export type DistanceEvent = {
  id: string;
  slug: string | null;
  name: string;
  date_raw: string | null;
  sort_date: string | null;
  town: string | null;
  county: string | null;
  region: string | null;
  distance_type: string | null;
  entry_fee: string | null;
  entry_url: string | null;
  organiser_url: string | null;
  // source_url intentionally omitted — see EventDetail above.
  is_featured: boolean;
  date_is_estimated: boolean;
  is_recurring?: boolean;
  governance?: string | null;
  terrain_tags?: string[] | null;
};

export type DistancePageData = {
  events: DistanceEvent[]; // capped for display
  regionCounts: { region: string; count: number }[];
  total: number;
};

// Cap kept generous so client-side month filtering has events to work with.
const DISPLAY_LIMIT = 500;

export const getEventsByDistance = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) => distanceKeySchema.parse(input))
  .handler(async ({ data }): Promise<DistancePageData> => {
    const cfg = DISTANCE_PAGES[data.distanceKey as DistanceKey];
    const today = new Date().toISOString().slice(0, 10);

    // Fetch all active future events with a non-null distances field, then
    // filter in JS. The tag-based matcher is exact; the legacy substring
    // fallback only fires for rows whose tags haven't been backfilled yet.
    type Row = {
      id: string;
      slug: string | null;
      name: string;
      date_raw: string | null;
      sort_date: string | null;
      town: string | null;
      county: string | null;
      region: string | null;
      distances: string | null;
      distance_tags: string[] | null;
      terrain_tags: string[] | null;
      entry_fee: string | null;
      entry_url: string | null;
      organiser_url: string | null;
      is_featured: boolean | null;
      date_is_estimated: boolean | null;
      is_recurring: boolean | null;
      governance: string | null;
    };
    const rows = await fetchAllRows<Row>((from, to) =>
      supabaseAdmin
        .from("events")
        .select(DISCOVERY_EVENT_COLUMNS)
        .eq("status", "ACTIVE")
        .or(`sort_date.gte.${today},sort_date.is.null`)
        .or(UK_BOUNDS_OR_NULL)
        .order("sort_date", { ascending: true, nullsFirst: false })
        .order("id", { ascending: true })
        .range(from, to),
    );
    const all: DistanceEvent[] = [];
    for (const r of rows) {
      const match = rowMatchesDistanceKey(
        {
          distances: r.distances,
          distance_tags: r.distance_tags,
          terrain_tags: r.terrain_tags,
        },
        cfg.key,
      );
      if (!match) continue;
      all.push({
        id: r.id,
        slug: r.slug,
        name: r.name,
        date_raw: r.date_raw,
        sort_date: r.sort_date,
        town: r.town,
        county: r.county,
        region: r.region,
        distance_type: r.distances,
        entry_fee: r.entry_fee,
        entry_url: r.entry_url,
        organiser_url: r.organiser_url,
        is_featured: !!r.is_featured,
        date_is_estimated: !!r.date_is_estimated,
        is_recurring: !!r.is_recurring,
        governance: r.governance,
      });
    }

    // Shared discovery gate: legacy eligibility plus reviewed occurrences.
    const trusted = all.filter((e) =>
      hasDiscoverableLink(e.entry_url, e.organiser_url, e.governance, e),
    );

    // Group by region for the regional breakdown section.
    const counts = new Map<string, number>();
    for (const e of trusted) {
      if (e.region) counts.set(e.region, (counts.get(e.region) ?? 0) + 1);
    }
    const regionCounts = Array.from(counts.entries())
      .map(([region, count]) => ({ region, count }))
      .sort((a, b) => b.count - a.count);

    const sorted = sortEstimatedLastWithinMonth(trusted);

    return {
      events: sorted.slice(0, DISPLAY_LIMIT),
      regionCounts,
      total: trusted.length,
    };
  });

// ----- Region × distance combo pages -----

const regionDistanceSchema = z.object({
  regionSlug: z.string().trim().min(1).max(64).regex(/^[a-z0-9-]+$/),
  distanceKey: z.enum([
    "5k",
    "10k",
    "half-marathon",
    "marathon",
    "trail",
    "ultra",
  ]),
});

export type RegionDistancePageData = {
  events: DistanceEvent[]; // capped for display
  total: number;
  // Counts for the other 5 distances in the SAME region (drives the
  // "other distances in {region}" panel).
  otherDistanceCounts: Record<DistanceKey, number>;
};

export const getEventsByRegionAndDistance = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) => regionDistanceSchema.parse(input))
  .handler(async ({ data }): Promise<RegionDistancePageData> => {
    const region = slugToRegion(data.regionSlug);
    if (!region) throw notFound();
    const cfg = DISTANCE_PAGES[data.distanceKey as DistanceKey];
    const today = new Date().toISOString().slice(0, 10);

    // Pull all active future events for this region with a non-null
    // distances field — volume per region is small.
    type RowWithTags = DistanceEvent & {
      _distance_tags: string[] | null;
      _terrain_tags: string[] | null;
    };
    type Row = {
      id: string;
      slug: string | null;
      name: string;
      date_raw: string | null;
      sort_date: string | null;
      town: string | null;
      county: string | null;
      region: string | null;
      distances: string | null;
      distance_tags: string[] | null;
      terrain_tags: string[] | null;
      entry_fee: string | null;
      entry_url: string | null;
      organiser_url: string | null;
      is_featured: boolean | null;
      date_is_estimated: boolean | null;
      is_recurring: boolean | null;
      governance: string | null;
    };
    const rows = await fetchAllRows<Row>((from, to) =>
      supabaseAdmin
        .from("events")
        .select(DISCOVERY_EVENT_COLUMNS)
        .eq("status", "ACTIVE")
        .eq("region", region.name)
        .or(`sort_date.gte.${today},sort_date.is.null`)
        .or(UK_BOUNDS_OR_NULL)
        .order("sort_date", { ascending: true, nullsFirst: false })
        .range(from, to),
    );
    const all: RowWithTags[] = rows.map((r) => ({
      id: r.id,
      slug: r.slug,
      name: r.name,
      date_raw: r.date_raw,
      sort_date: r.sort_date,
      town: r.town,
      county: r.county,
      region: r.region,
      distance_type: r.distances,
      entry_fee: r.entry_fee,
      entry_url: r.entry_url,
      organiser_url: r.organiser_url,
      is_featured: !!r.is_featured,
      date_is_estimated: !!r.date_is_estimated,
      is_recurring: !!r.is_recurring,
      governance: r.governance,
      _distance_tags: r.distance_tags,
      _terrain_tags: r.terrain_tags,
    }));

    // Discovery-surface trust gate (same policy as getEventsByDistance).
    // Filter BEFORE computing otherDistanceCounts so the counts shown in
    // the "other distances in this region" panel match what users will
    // actually see when they click through.
    const trusted = all.filter((e) =>
      hasDiscoverableLink(e.entry_url, e.organiser_url, e.governance, e),
    );

    const rowMatches = (e: RowWithTags, key: DistanceKey) =>
      rowMatchesDistanceKey(
        {
          distances: e.distance_type,
          distance_tags: e._distance_tags,
          terrain_tags: e._terrain_tags,
        },
        key,
      );

    // Bucket the (trust-filtered) rows by every distance for the
    // "other distances in this region" panel.
    const otherDistanceCounts: Record<DistanceKey, number> = {
      "5k": 0,
      "10k": 0,
      "half-marathon": 0,
      marathon: 0,
      trail: 0,
      ultra: 0,
    };
    for (const e of trusted) {
      for (const p of DISTANCE_PAGE_LIST) {
        if (rowMatches(e, p.key)) otherDistanceCounts[p.key]++;
      }
    }

    const matched = sortEstimatedLastWithinMonth(
      trusted.filter((e) => rowMatches(e, cfg.key)),
    );

    // Drop the private tag fields before returning.
    const events = matched.slice(0, DISPLAY_LIMIT).map((e) => {
      const { _distance_tags, _terrain_tags, ...rest } = e;
      void _distance_tags;
      void _terrain_tags;
      return rest;
    });

    return {
      events,
      total: matched.length,
      otherDistanceCounts,
    };
  });

export type RegionDistanceMatrixRow = {
  regionSlug: string;
  regionName: string;
  distanceKey: DistanceKey;
  distanceSlug: string;
  total: number;
};

export const getRegionDistanceMatrix = createServerFn({ method: "GET" })
  .handler(async (): Promise<RegionDistanceMatrixRow[]> => {
    const today = new Date().toISOString().slice(0, 10);

    // Pull every active future event with a region + distances/tags in one pass.
    type MatrixRow = {
      id: string;
      sort_date: string | null;
      region: string | null;
      distances: string | null;
      distance_tags: string[] | null;
      terrain_tags: string[] | null;
      entry_url: string | null;
      organiser_url: string | null;
      governance: string | null;
    };
    const raw = await fetchAllRows<MatrixRow>((from, to) =>
      supabaseAdmin
        .from("events")
        .select(
          "id, sort_date, region, distances, distance_tags, terrain_tags, entry_url, organiser_url, governance",
        )
        .eq("status", "ACTIVE")
        .not("region", "is", null)
        .or(`sort_date.gte.${today},sort_date.is.null`)
        .or(UK_BOUNDS_OR_NULL)
        .range(from, to),
    );
    const rows = raw.filter(
      (r): r is MatrixRow & { region: string } => !!r.region,
    );

    const counts = new Map<string, number>();
    for (const r of rows) {
      // Discovery-surface trust gate — match the landing-page filter so
      // the matrix counts agree with what users actually see.
      if (!hasDiscoverableLink(r.entry_url, r.organiser_url, r.governance, r)) continue;
      for (const p of DISTANCE_PAGE_LIST) {
        if (rowMatchesDistanceKey(r, p.key)) {
          const key = `${r.region}::${p.key}`;
          counts.set(key, (counts.get(key) ?? 0) + 1);
        }
      }
    }

    const out: RegionDistanceMatrixRow[] = [];
    for (const region of REGIONS) {
      for (const p of DISTANCE_PAGE_LIST) {
        out.push({
          regionSlug: region.slug,
          regionName: region.name,
          distanceKey: p.key,
          distanceSlug: p.slug,
          total: counts.get(`${region.name}::${p.key}`) ?? 0,
        });
      }
    }
    return out;
  });

// ----- Event detail page (event + related events in one call) -----

export type RelatedEvent = {
  id: string;
  slug: string;
  name: string;
  date_raw: string | null;
  sort_date: string | null;
  date_is_estimated: boolean;
  town: string | null;
  county: string | null;
  /** Miles from the current event when sourced via nearest-by-radius. */
  distance_miles?: number | null;
};

export type RelatedEvents = {
  /** Up to 6 upcoming events, same region + same distance bucket when possible. */
  events: RelatedEvent[];
  /** Live count of upcoming same-distance (or all, when unbucketed) events in the region. */
  totalCount: number;
  /** Distance bucket the count/list was filtered by, or null when unbucketed. */
  distanceKey: DistanceKey | null;
};

export type SameTownEvent = {
  id: string;
  slug: string;
  name: string;
  date_raw: string | null;
  sort_date: string | null;
  date_is_estimated: boolean;
  town: string | null;
  county: string | null;
};

export type SameWeekendNearbyEvent = {
  id: string;
  slug: string;
  name: string;
  date_raw: string | null;
  sort_date: string | null;
  date_is_estimated: boolean;
  town: string | null;
  county: string | null;
  /** 'county' = exact-county match; 'region' = wider region fallback fill. */
  scope: "county" | "region";
};

export type OrganiserClub = {
  slug: string;
  name: string;
};

export type OtherRaceByOrganiserEvent = {
  id: string;
  slug: string;
  name: string;
  date_raw: string | null;
  sort_date: string | null;
  date_is_estimated: boolean;
  town: string | null;
  county: string | null;
};

export type EventPageData = {
  gone?: false;
  event: EventDetail;
  /** Confirmation applies only to a matching reviewed name and edition. */
  organiserReviewed: boolean;
  /** Numeric distance or explicit trail tag, not the broad navigation bucket. */
  descriptionDistanceKey: DistanceKey | null;
  related: RelatedEvents;
  /** Other upcoming events in the same town as the current event. */
  sameTown: SameTownEvent[];
  /** Events in the same county on the same weekend (within ±2 days). */
  sameWeekendNearby: SameWeekendNearbyEvent[];
  /** Matched running club for organiser line / onward journeys. */
  matchingClub: OrganiserClub | null;
  /** Other upcoming races by the matched organiser club. */
  otherRacesByOrganiser: OtherRaceByOrganiserEvent[];
  /** Organiser-published route/elevation evidence, loaded server-side. */
  courseProfile: CourseProfile | null;
  /**
   * Reviewed public "Where to go next" destinations (RENM wayfinding pilot).
   * Empty for every non-pilot or drifted row. Derived server-side; the
   * underlying `source` / `source_url` fields are never returned.
   */
  destinations: import("@/lib/pilot-destinations").PublicDestination[];

  /**
   * Search-index decision for this event page. Computed server-side
   * from past/slug-suffix/orphan/duplicate-sibling rules so the
   * `head()` function (which has no DB access) can wire up the
   * `robots` meta and decide whether to ship Event JSON-LD.
   */
  indexability: import("@/lib/event-indexability").IndexabilityResult;
  /** Accepted research facts for the race details box (never includes entries_status / course_map_url). */
  raceFacts: { facts: { field: string; value: string }[]; lastChecked: string };
  /** Pictures the organiser sent that passed the organiser rules (newest first). Never raw files or senders. */
  media: { kind: "logo" | "photo" | "banner" | "course_map"; url: string; alt: string; width: number; height: number }[];
  /** ISO time of the latest organiser update still in force for this race, or "". */
  organiserConfirmedAt: string;
  /** Trusted-race counts for this race's month page and distance-month page (null = not counted). */
  monthCounts: { month: number | null; distance: number | null };
};

/**
 * Sentinel returned for past-90d ACTIVE events (410 Gone) so the route
 * loader can set the HTTP status and `X-Robots-Tag` header before the
 * component renders the "This event has already taken place" tombstone.
 * A thrown `Response(410)` gets swallowed by h3 into a 500, hence the
 * sentinel-and-loader-branch pattern.
 */
export type EventGoneData = {
  gone: true;
  slug: string;
  name: string;
};

export type EventPageResult = EventPageData | EventGoneData;

export const getEventPageData = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) => slugSchema.parse(input))
  .handler(async ({ data }): Promise<EventPageResult> => {
    const { data: row, error } = await supabaseAdmin
      .from("events")
      .select(
        // `source` / `source_url` are read for pilot verification only and are
        // stripped from the returned public event object below.
        "id, slug, name, date_raw, date_from, date_to, sort_date, location_raw, town, county, region, distances, discipline, distance_tags, terrain_tags, entry_fee, entry_url, organiser_url, organiser, organiser_club_id, is_featured, date_is_estimated, governance, licensed, organiser_type, race_profile, created_at, norm_created_at, lat, lng, status, duplicate_of, source, source_url",

      )
      .eq("slug", data.slug)
      .in("status", ["ACTIVE", "DUPLICATE", "HIDDEN"])
      .maybeSingle();

    if (error) throw new Error(error.message);
    if (!row) {
      throw notFound();
    }

    // DUPLICATE with a survivor: permanent redirect. GSC eventually moves
    // the URL from Soft 404 into the "Page with redirect" bucket.
    if (row.status === "DUPLICATE") {
      if (row.duplicate_of) {
        const { data: survivor } = await supabaseAdmin
          .from("events")
          .select("slug")
          .eq("id", row.duplicate_of as string)
          .eq("status", "ACTIVE")
          .maybeSingle();
        if (survivor?.slug) {
          throw redirect({
            to: "/events/$slug",
            params: { slug: survivor.slug as string },
            statusCode: 301,
          });
        }
      }
      // Orphan DUPLICATE (no target, or target no longer ACTIVE):
      // real 404 rather than a soft-404 rendered UI. Reversible — if
      // duplicate_of is set later, the redirect above takes over.
      throw notFound();
    }

    // HIDDEN: legacy status not currently assigned by any code path but
    // 233 rows persist in the DB. Treat as "gone right now, may revisit"
    // — real 404. If a row is ever flipped back to ACTIVE, Google
    // re-crawls and re-indexes on its own.
    if (row.status === "HIDDEN") {
      throw notFound();
    }

    // ACTIVE past events (>90d): 410 Gone (terminal — the race happened,
    // it's not coming back on this slug). Row stays in the DB for sync
    // coverage. Threshold matches the GSC cohort; ~209 rows roll into
    // this window over the next month. Caught by EventError which renders
    // the "This event has already taken place" page with noindex.
    if (row.sort_date) {
      const today = new Date().toISOString().slice(0, 10);
      const ninetyAgo = new Date();
      ninetyAgo.setUTCDate(ninetyAgo.getUTCDate() - 90);
      const cutoffIso = ninetyAgo.toISOString().slice(0, 10);
      if (row.sort_date < cutoffIso && row.sort_date < today) {
        return {
          gone: true,
          slug: row.slug as string,
          name: row.name as string,
        };
      }
    }
    const eventRow = row as EventDetail & {
      lat: number | null;
      lng: number | null;
      distance_tags: string[] | null;
      terrain_tags: string[] | null;
      organiser_club_id: string | null;
      status: string;
      duplicate_of: string | null;
      source: string | null;
      source_url: string | null;
    };
    // Reviewed wayfinding pilot: derived here, where provenance is visible.
    // `source` / `source_url` never leave this handler except as the single
    // intentional public TRA licence destination.
    const reviewedDestinations = buildReviewedDestinations(eventRow);
    const destinations = reviewedDestinations.length ? reviewedDestinations : buildPilotDestinations({
      id: eventRow.id,
      organiser: eventRow.organiser,
      organiser_type: eventRow.organiser_type,
      organiser_url: eventRow.organiser_url,
      entry_url: eventRow.entry_url,
      source: eventRow.source,
      source_url: eventRow.source_url,
      governance: eventRow.governance,
    });
    const {
      lat: eventLat,
      lng: eventLng,
      distance_tags: eventDistanceTags,
      terrain_tags: eventTerrainTags,
      organiser_club_id: eventOrganiserClubId,
      status: _status,
      duplicate_of: _duplicate_of,
      source: _source,
      source_url: _source_url,
      ...eventPublic
    } = eventRow;
    void _status;
    void _duplicate_of;
    void _source;
    void _source_url;
    const event = eventPublic as EventDetail;

    const { data: organiserReview, error: organiserReviewError } = await supabaseAdmin
      .from("event_reviewed_fields")
      .select("value, occurrence")
      .eq("event_id", event.id)
      .eq("field", "organiser")
      .maybeSingle();
    // Missing/unavailable evidence must retain the listing with qualified wording.
    const organiserReviewed = !organiserReviewError &&
      hasCurrentOrganiserReview(event, organiserReview);
    const descriptionDistanceKey =
      primaryDistanceKeyFromTags(eventDistanceTags, (eventTerrainTags ?? []).filter((tag) => tag === "trail")) ??
      primaryDistanceKey(event.distances);

    const { data: courseRows, error: courseError } = await supabaseAdmin
      .from("event_course_sources")
      .select(
        "provider, provider_route_id, route_name, distance_key, distance_label, distance_km, ascent_m, route_url, embed_url",
      )
      .eq("event_id", event.id)
      .eq("status", "published")
      .order("distance_km", { ascending: true, nullsFirst: false });
    // Course intelligence is optional enrichment. A newly deployed build can
    // briefly precede its database migration (or PostgREST schema refresh),
    // so this query must never take the underlying event page down.
    if (courseError) {
      console.warn("[event-course-sources] enrichment unavailable", {
        eventId: event.id,
        code: courseError.code,
        message: courseError.message,
      });
    }
    const courseProfile = courseProfileFromSources({
      eventSlug: event.slug,
      organiser: event.organiser,
      raceProfile: event.race_profile,
      sources: (courseError ? [] : (courseRows ?? [])) as StoredCourseSource[],
    });

    // Prefer tag-based primary distance; fall back to legacy substring for
    // rows that haven't been backfilled yet.
    const primaryKey =
      primaryDistanceKeyFromTags(eventDistanceTags, eventTerrainTags) ??
      primaryDistanceKey(event.distances);

    const related: RelatedEvents = {
      events: [],
      totalCount: 0,
      distanceKey: primaryKey,
    };

    if (event.region) {
      const today = new Date().toISOString().slice(0, 10);
      type Row = RelatedEvent & {
        distances: string | null;
        distance_tags: string[] | null;
        terrain_tags: string[] | null;
        entry_url: string | null;
        organiser_url: string | null;
        governance: string | null;
      };
      type RawRow = {
        id: string;
        slug: string | null;
        name: string;
        date_raw: string | null;
        sort_date: string | null;
        date_is_estimated: boolean | null;
        town: string | null;
        county: string | null;
        distances: string | null;
        distance_tags: string[] | null;
        terrain_tags: string[] | null;
        entry_url: string | null;
        organiser_url: string | null;
        governance: string | null;
      };
      const rawRows = await fetchAllRows<RawRow>((from, to) =>
        supabaseAdmin
          .from("events")
          .select(
            "id, slug, name, date_raw, sort_date, date_is_estimated, town, county, distances, distance_tags, terrain_tags, entry_url, organiser_url, governance",
          )
          .eq("status", "ACTIVE")
          .eq("region", event.region!)
          .not("slug", "is", null)
          .or(`sort_date.gte.${today},sort_date.is.null`)
          .or(UK_BOUNDS_OR_NULL)
          .order("sort_date", { ascending: true, nullsFirst: false })
          .range(from, to),
      );
      const all: Row[] = rawRows
        .filter((r): r is RawRow & { slug: string } => !!r.slug)
        .map((r) => ({
          id: r.id,
          slug: r.slug,
          name: r.name,
          date_raw: r.date_raw,
          sort_date: r.sort_date,
          date_is_estimated: !!r.date_is_estimated,
          town: r.town,
          county: r.county,
          distances: r.distances,
          distance_tags: r.distance_tags,
          terrain_tags: r.terrain_tags,
          entry_url: r.entry_url,
          organiser_url: r.organiser_url,
          governance: r.governance,
        }));

      // Discovery-surface trust gate — "other races near you" should
      // only recommend events with an organiser-owned link. The current
      // event itself is exempt (it's not being recommended). See
      // mem://constraints/scraped-data-trust.
      const trusted = all.filter(
        (r) =>
          r.id === event.id ||
          hasDiscoverableLink(r.entry_url, r.organiser_url, r.governance, r),
      );

      const matched = related.distanceKey
        ? trusted.filter((r) => rowMatchesDistanceKey(r, related.distanceKey!))
        : trusted;

      // Count includes the event itself (drives the "one of N" prose and the
      // "View all N" footer link — both region+distance scoped).
      related.totalCount = matched.length;
      related.events = matched
        .filter((r) => r.id !== event.id)
        .slice(0, 6)
        .map(({ distances: _d, distance_tags: _dt, terrain_tags: _tt, entry_url: _eu, organiser_url: _ou, governance: _g, ...rest }) => {
          void _d;
          void _dt;
          void _tt;
          void _eu;
          void _ou;
          void _g;
          return rest;
        });
    }

    // Prefer nearest-by-radius for the displayed 6 when we have coordinates.
    // totalCount stays region+distance scoped (that's what the prose says).
    if (eventLat != null && eventLng != null) {
      const cfg = related.distanceKey
        ? DISTANCE_PAGES[related.distanceKey]
        : null;
      for (const radius of [25, 75, 200]) {
        const { data: nearRows, error: nearErr } = await supabaseAdmin.rpc(
          "events_within_radius",
          {
            p_lat: eventLat,
            p_lng: eventLng,
            p_radius_miles: radius,
            p_max_results: 100,
          },
        );
        if (nearErr) break; // fall back to region list silently
        if (!nearRows) continue;
        const datedNearRows = await hydrateReviewedOccurrences(nearRows, async (ids) => {
          const result = await supabaseAdmin.from("events_public_v1").select("id, sort_date").in("id", ids);
          if (result.error) return [];
          return (result.data ?? []).filter((r): r is { id: string; sort_date: string | null } => !!r.id);
        });
        const picked: RelatedEvent[] = [];
        for (const r of datedNearRows as Array<{
          sort_date?: string | null;
          id: string;
          slug: string | null;
          name: string;
          date_raw: string | null;
          town: string | null;
          county: string | null;
          distance_type: string | null;
          entry_url: string | null;
          organiser_url: string | null;
          date_is_estimated: boolean | null;
          distance_miles: number | null;
          governance: string | null;
        }>) {
          if (!r.slug || r.id === event.id) continue;
          // The RPC predates tag arrays; keep the legacy substring filter
          // here. Could be upgraded if/when the RPC starts returning tags.
          if (cfg && !matchesDistance(r.distance_type, cfg)) continue;
          // Discovery-surface trust gate (same as the region fallback).
          if (!hasDiscoverableLink(r.entry_url, r.organiser_url, r.governance, r)) continue;
          picked.push({
            id: r.id,
            slug: r.slug,
            name: r.name,
            date_raw: r.date_raw,
            sort_date: null,
            date_is_estimated: !!r.date_is_estimated,
            town: r.town,
            county: r.county,
            distance_miles: r.distance_miles,
          });
          if (picked.length >= 6) break;
        }
        if (picked.length >= 6 || radius === 200) {
          if (picked.length > 0) related.events = picked;
          break;
        }
      }
    }

    // ----- Same-town block -----
    // Up to 6 other upcoming ACTIVE events whose town matches the current
    // event's town (case-insensitive). Pure internal linking — the page
    // only renders the block when there are >=3 siblings.
    const sameTown: SameTownEvent[] = [];
    const eventTown = event.town?.trim();
    if (eventTown) {
      const today = new Date().toISOString().slice(0, 10);
      const { data: townRows, error: townErr } = await supabaseAdmin
        .from("events")
        .select(
          "id, slug, name, date_raw, sort_date, date_is_estimated, town, county, entry_url, organiser_url, governance",
        )
        .eq("status", "ACTIVE")
        .ilike("town", eventTown)
        .or(UK_BOUNDS_OR_NULL)
        .neq("id", event.id)
        .not("slug", "is", null)
        .or(`sort_date.gte.${today},sort_date.is.null`)
        .order("sort_date", { ascending: true, nullsFirst: false })
        .limit(50);
      if (!townErr && townRows) {
        for (const r of townRows) {
          // Discovery-surface trust gate — same-town suggestions only
          // recommend events with a discoverable link.
          if (
            !hasDiscoverableLink(
              r.entry_url as string | null,
              r.organiser_url as string | null,
              r.governance as string | null,
              r,
            )
          )
            continue;
          sameTown.push({
            id: r.id as string,
            slug: r.slug as string,
            name: r.name as string,
            date_raw: r.date_raw as string | null,
            sort_date: r.sort_date as string | null,
            date_is_estimated: !!r.date_is_estimated,
            town: r.town as string | null,
            county: r.county as string | null,
          });
          if (sameTown.length >= 6) break;
        }
      }
    }

    // ----- Organiser Club Match -----
    // Prefer the FK populated by the deterministic backfill
    // (src/lib/backfill-organiser-match.server.ts). Fall back to
    // the legacy name-based lookup for rows the backfill hasn't
    // reached — cheap safety net until every row is matched.
    let matchingClub: OrganiserClub | null = null;
    if (eventOrganiserClubId) {
      const { data: clubRow } = await supabaseAdmin
        .from("public_clubs")
        .select("slug, name")
        .eq("id", eventOrganiserClubId)
        .eq("status", "ACTIVE")
        .maybeSingle();
      if (clubRow?.slug && clubRow?.name) {
        matchingClub = { slug: clubRow.slug, name: clubRow.name };
      }
    }
    const orgTrim = event.organiser?.trim();
    if (!matchingClub && orgTrim && orgTrim.toLowerCase() !== "tbc") {
      const orgLower = orgTrim.toLowerCase();
      const normSlug = orgLower
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
      const { data: clubRows } = await supabaseAdmin
        .from("public_clubs")
        .select("slug, name")
        .eq("status", "ACTIVE")
        .limit(100);
      if (clubRows) {
        for (const c of clubRows) {
          if (!c.slug || !c.name) continue;
          const cName = c.name.trim().toLowerCase();
          const cSlug = c.slug.trim().toLowerCase();
          if (cName === orgLower || cSlug === normSlug) {
            matchingClub = { slug: c.slug, name: c.name };
            break;
          }
        }
      }
    }

    // ----- Same weekend nearby -----
    // County-first, region fallback fill up to 6. Rows without county AND
    // region (TRA, some parkrun) still can't render — that's fine.
    const sameWeekendNearby: SameWeekendNearbyEvent[] = [];
    if (event.sort_date && (event.county || event.region)) {
      const [y, m, d] = event.sort_date.split("-").map(Number);
      const baseUTC = Date.UTC(y, m - 1, d);
      const minDate = new Date(baseUTC - 2 * 86400000).toISOString().slice(0, 10);
      const maxDate = new Date(baseUTC + 2 * 86400000).toISOString().slice(0, 10);

      const seen = new Set<string>();
      const collect = async (scope: "county" | "region") => {
        const column = scope === "county" ? "county" : "region";
        const value = scope === "county" ? event.county : event.region;
        if (!value) return;
        const { data: wkRows } = await supabaseAdmin
          .from("events")
          .select(
            "id, slug, name, date_raw, sort_date, date_is_estimated, town, county, entry_url, organiser_url, governance",
          )
          .eq("status", "ACTIVE")
          .eq(column, value)
          .neq("id", event.id)
          .not("slug", "is", null)
          .gte("sort_date", minDate)
          .lte("sort_date", maxDate)
          .or(UK_BOUNDS_OR_NULL)
          .order("sort_date", { ascending: true, nullsFirst: false })
          .limit(30);

        if (!wkRows) return;
        for (const r of wkRows) {
          const slug = r.slug as string;
          if (seen.has(slug)) continue;
          if (
            !hasDiscoverableLink(
              r.entry_url as string | null,
              r.organiser_url as string | null,
              r.governance as string | null,
              r,
            )
          )
            continue;
          sameWeekendNearby.push({
            id: r.id as string,
            slug,
            name: r.name as string,
            date_raw: r.date_raw as string | null,
            sort_date: r.sort_date as string | null,
            date_is_estimated: !!r.date_is_estimated,
            town: r.town as string | null,
            county: r.county as string | null,
            scope,
          });
          seen.add(slug);
          if (sameWeekendNearby.length >= 6) break;
        }
      };

      if (event.county) await collect("county");
      if (sameWeekendNearby.length < 3 && event.region) {
        await collect("region");
      }
    }

    // ----- Other races by {organiser} -----
    // Prefer the FK when we have one — it's canonical and survives
    // organiser-text drift across the club's events. Fall back to the
    // legacy case-insensitive name match for pre-backfill rows.
    const otherRacesByOrganiser: OtherRaceByOrganiserEvent[] = [];
    if (matchingClub) {
      const today = new Date().toISOString().slice(0, 10);
      let q = supabaseAdmin
        .from("events")
        .select(
          "id, slug, name, date_raw, sort_date, date_is_estimated, town, county, organiser",
        )
        .eq("status", "ACTIVE")
        .neq("id", event.id)
        .not("slug", "is", null)
        .or(`sort_date.gte.${today},sort_date.is.null`)
        .order("sort_date", { ascending: true, nullsFirst: false })
        .limit(20);

      q = eventOrganiserClubId
        ? q.eq("organiser_club_id", eventOrganiserClubId)
        : q.ilike("organiser", orgTrim!);

      const { data: orgRows } = await q;

      if (orgRows) {
        for (const r of orgRows) {
          otherRacesByOrganiser.push({
            id: r.id as string,
            slug: r.slug as string,
            name: r.name as string,
            date_raw: r.date_raw as string | null,
            sort_date: r.sort_date as string | null,
            date_is_estimated: !!r.date_is_estimated,
            town: r.town as string | null,
            county: r.county as string | null,
          });
          if (otherRacesByOrganiser.length >= 6) break;
        }
      }
    }

    // ----- Indexability decision -----
    // Find sibling instances by TWO signals, unioned by id:
    //  (a) Normalised name match — catches "Trunce Series Race N",
    //      "Tatton Park 5K & 10K — {month}", "{venue} Grand Prix Race N".
    //  (b) Slug stem match (everything before the last segment) —
    //      catches city-suffix series the name keeps unique:
    //      `pretty-muddy-{city}`, `race-for-life-{city}`,
    //      `holme-pierrepont-grand-prix-race-N`.
    // Earliest upcoming instance in the union stays indexable; the
    // rest get noindex. See computeIndexability for the rule.
    const todayIso = new Date().toISOString().slice(0, 10);
    const SIBLING_COLUMNS =
      "id, slug, name, sort_date, entry_url, organiser_url, organiser";
    type SiblingRow = {
      id: string;
      slug: string | null;
      name: string | null;
      sort_date: string | null;
      entry_url: string | null;
      organiser_url: string | null;
      organiser: string | null;
    };
    const toSibling = (r: SiblingRow): SiblingEvent => ({
      id: r.id,
      slug: r.slug ?? "",
      name: r.name ?? "",
      sort_date: r.sort_date,
      entry_url: r.entry_url,
      organiser_url: r.organiser_url,
      organiser: r.organiser,
    });
    const sibMap = new Map<string, SiblingEvent>();
    const currentNorm = normaliseEventName(event.name);
    const tokens = currentNorm.split(" ").filter(Boolean);
    if (tokens.length > 0) {
      const prefix = tokens.slice(0, Math.min(2, tokens.length)).join(" ");
      const { data: nameRows } = await supabaseAdmin
        .from("events")
        .select(SIBLING_COLUMNS)
        .eq("status", "ACTIVE")
        .ilike("name", `${prefix}%`)
        .limit(200);
      for (const r of (nameRows ?? []) as SiblingRow[]) {
        if (normaliseEventName(r.name ?? "") !== currentNorm) continue;
        sibMap.set(r.id, toSibling(r));
      }
    }
    const stem = slugStem(event.slug);
    if (stem) {
      const { data: stemRows } = await supabaseAdmin
        .from("events")
        .select(SIBLING_COLUMNS)
        .eq("status", "ACTIVE")
        .ilike("slug", `${stem}-%`)
        .limit(200);
      for (const r of (stemRows ?? []) as SiblingRow[]) {
        sibMap.set(r.id, toSibling(r));
      }
    }
    // Always include the current event so single-occurrence events
    // don't accidentally trigger the ≥2 check via an empty map.
    sibMap.set(event.id, {
      id: event.id,
      slug: event.slug,
      name: event.name,
      sort_date: event.sort_date,
      entry_url: event.entry_url ?? null,
      organiser_url: event.organiser_url ?? null,
      organiser: event.organiser ?? null,
    });
    const indexability: IndexabilityResult = computeIndexability(
      event,
      Array.from(sibMap.values()),
      todayIso,
    );

    // P3: emit real HTTP X-Robots-Tag header for non-indexable events
    // (slug-suffix dupes, orphan series-instances, past-but-within-90d).
    // Faster / more reliable than <meta robots> alone for Googlebot.
    if (!indexability.indexable) {
      try {
        setResponseHeader("X-Robots-Tag", "noindex, follow");
      } catch {
        // setResponseHeader is a no-op outside an SSR request context
        // (e.g. during prerender of a different route); safe to ignore.
      }
    }

    // ----- Accepted research facts for the race details box -----
    // Only facts whose latest review is an explicit or rule-based acceptance
    // are shown, and never entries_status or course_map_url (see
    // isPublicRaceFact). Provenance (source_url, evidence quotes) stays in
    // the private research tables.
    const raceFacts: EventPageData["raceFacts"] = { facts: [], lastChecked: "" };
    // Reviewed duplicate aliases are the same dated occurrence. Keep their
    // append-only evidence intact while resolving accepted facts on the survivor.
    const { data: factAliases } = await supabaseAdmin.from("events")
      .select("slug").eq("status", "DUPLICATE").eq("duplicate_of", event.id)
      .eq("sort_date", event.sort_date ?? "0001-01-01");
    const factSlugs = [event.slug, ...(factAliases ?? []).flatMap((r) => r.slug ? [r.slug] : [])];
    const { data: factRows, error: factsErr } = await supabaseAdmin
      .from("race_research_assertions")
      .select("id, field, raw_value, checked_at")
      .in("slug", factSlugs);
    if (!factsErr && factRows?.length) {
      const { data: factReviews } = await supabaseAdmin
        .from("race_research_fact_reviews")
        .select("assertion_id, action")
        .in("assertion_id", factRows.map((r) => r.id as string))
        .order("created_at", { ascending: true })
        .order("id", { ascending: true })
        .limit(10000);
      const latestFactReview = new Map<string, string>();
      for (const r of factReviews ?? []) latestFactReview.set(r.assertion_id as string, r.action as string);
      const { latestAliasFacts } = await import("./coverage-monitor");
      const acceptedRows = factRows.filter((r) => ["accept", "auto_accept"].includes(latestFactReview.get(r.id as string) ?? ""));
      for (const r of latestAliasFacts(acceptedRows as { id: string; field: string; raw_value: string; checked_at: string }[])) {
        const action = latestFactReview.get(r.id as string);
        if (action !== "accept" && action !== "auto_accept") continue;
        if (!isPublicRaceFact(r.field as string)) continue;
        raceFacts.facts.push({ field: r.field as string, value: r.raw_value as string });
        if ((r.checked_at as string) > raceFacts.lastChecked) raceFacts.lastChecked = r.checked_at as string;
      }
    }

    // ----- Organiser-sent pictures and confirmation (approved rows only) -----
    const media: EventPageData["media"] = [];
    let organiserConfirmedAt = "";
    {
      const [{ data: mediaRows }, { data: packRows }] = await Promise.all([
        supabaseAdmin.from("event_media").select("id, kind, alt, width, height, edition_date").eq("event_id", event.id).is("removed_at", null).order("created_at", { ascending: false }).limit(12),
        supabaseAdmin.from("organiser_packs").select("processed_at").eq("event_id", event.id).eq("status", "processed").order("processed_at", { ascending: false }).limit(1),
      ]);
      for (const m of mediaRows ?? []) {
        // A course map belongs to the edition it was sent for.
        if (m.kind === "course_map" && m.edition_date !== event.date_from) continue;
        media.push({ kind: m.kind as EventPageData["media"][number]["kind"], url: `/api/public/media/${m.id}`, alt: m.alt, width: m.width, height: m.height });
      }
      organiserConfirmedAt = packRows?.[0]?.processed_at ?? "";
    }

    // Same counting as the month pages, so links and page totals agree.
    const monthCounts: EventPageData["monthCounts"] = { month: null, distance: null };
    {
      const { monthKeyForCounting } = await import("@/lib/event-internal-links");
      const { eventProximity } = await import("@/lib/date");
      const key = monthKeyForCounting(event, { isPast: eventProximity(event) === "past" });
      if (key) {
        const { countMonth } = await import("@/lib/month-page.functions");
        const dk = related.distanceKey;
        const [m, d] = await Promise.all([
          countMonth(key),
          dk && dk !== "trail" ? countMonth(key, dk) : Promise.resolve(null),
        ]);
        monthCounts.month = m;
        monthCounts.distance = d;
      }
    }

    return {
      monthCounts,
      event,
      related,
      organiserReviewed,
      descriptionDistanceKey,
      sameTown,
      sameWeekendNearby,
      matchingClub,
      otherRacesByOrganiser,
      courseProfile,
      destinations,
      indexability,
      raceFacts,
      media,
      organiserConfirmedAt,
    };
  });

// ----- Taxonomy landing pages (governance / organiser_type) -----

const taxonomySchema = z.object({
  field: z.enum(["governance", "organiser_type"]),
  value: z.string().trim().min(1).max(64).regex(/^[a-z_]+$/),
});

export const getEventsByTaxonomy = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) => taxonomySchema.parse(input))
  .handler(async ({ data }): Promise<{
    events: DistanceEvent[];
    regionCounts: { region: string; count: number }[];
    total: number;
  }> => {
    const today = new Date().toISOString().slice(0, 10);

    type Row = {
      id: string;
      slug: string | null;
      name: string;
      date_raw: string | null;
      sort_date: string | null;
      town: string | null;
      county: string | null;
      region: string | null;
      distances: string | null;
      entry_fee: string | null;
      entry_url: string | null;
      organiser_url: string | null;
      is_featured: boolean | null;
      date_is_estimated: boolean | null;
      is_recurring: boolean | null;
    };
    const rows = await fetchAllRows<Row>((from, to) =>
      supabaseAdmin
        .from("events")
        .select(DISCOVERY_EVENT_COLUMNS)
        .eq("status", "ACTIVE")
        .eq(data.field, data.value as never)
        .or(`sort_date.gte.${today},sort_date.is.null`)
        .or(UK_BOUNDS_OR_NULL)
        .order("sort_date", { ascending: true, nullsFirst: false })
        .range(from, to),
    );

    const all: DistanceEvent[] = rows.map((r) => ({
      id: r.id,
      slug: r.slug,
      name: r.name,
      date_raw: r.date_raw,
      sort_date: r.sort_date,
      town: r.town,
      county: r.county,
      region: r.region,
      distance_type: r.distances,
      entry_fee: r.entry_fee,
      entry_url: r.entry_url,
      organiser_url: r.organiser_url,
      is_featured: !!r.is_featured,
      date_is_estimated: !!r.date_is_estimated,
      is_recurring: !!r.is_recurring,
    }));

    // Governance-permitted races are inherently trusted (permit implies a
    // real, sanctioned event), so we admit entry-platform-only links too.
    // Other taxonomy surfaces retain legacy eligibility plus reviewed occurrences.
    const trusted =
      data.field === "governance"
        ? all
        : all.filter((e) => hasDiscoverableLink(e.entry_url, e.organiser_url, undefined, e));

    const counts = new Map<string, number>();
    for (const e of trusted) {
      if (e.region) counts.set(e.region, (counts.get(e.region) ?? 0) + 1);
    }
    const regionCounts = Array.from(counts.entries())
      .map(([region, count]) => ({ region, count }))
      .sort((a, b) => b.count - a.count);

    const sorted = sortEstimatedLastWithinMonth(trusted);

    return {
      events: sorted.slice(0, DISPLAY_LIMIT),
      regionCounts,
      total: trusted.length,
    };
  });
