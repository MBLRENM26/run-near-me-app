import { hydrateReviewedOccurrences } from "@/lib/reviewed-occurrences";
import { useMemo } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SITE_URL, SITE_NAME, SOCIALS } from "@/lib/site";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { REGIONS } from "@/lib/regions";
import { CITIES } from "@/lib/cities";
import { ChipLinkRow, type Chip } from "@/components/site/ChipLinkRow";
import { ChevronRight, ArrowUpRight } from "lucide-react";
import { LocationPrompt, type Coords } from "@/components/events/LocationPrompt";
import { FilterBar, type Radius } from "@/components/events/FilterBar";
import { TaxonomyFilters } from "@/components/events/TaxonomyFilters";
import { EventCard, isParkrunEvent, type EventCardData } from "@/components/events/EventCard";
import { Toaster } from "@/components/ui/sonner";
import { matchesEventType, type EventType } from "@/lib/distance";
import { MapPin } from "lucide-react";
import { DistanceNav } from "@/components/distance/DistanceNav";
import { hasDiscoverableLink } from "@/lib/link-trust";
import { DISCOVERY_EVENT_COLUMNS, UK_BOUNDS_OR_NULL } from "@/lib/events-query";
import { LiveEventCounter, liveStatsQueryOptions } from "@/components/home/LiveEventCounter";

type HomeSearch = {
  lat?: number;
  lng?: number;
  label?: string;
  radius?: Radius;
  type?: EventType;
  gov?: string;
  profile?: string;
};

const VALID_RADII: readonly Radius[] = [5, 10, 25, 50];
const VALID_TYPES: readonly EventType[] = [
  "all",
  "5k",
  "10k",
  "half",
  "marathon",
  "trail",
  "ultra",
];

// Curated homepage city strip — the biggest UK cities that reliably clear
// the ≥10-event threshold. Kept static (no per-request count fetch) so the
// homepage stays cheap to SSR.
const CITY_STRIP: string[] = [
  "london",
  "manchester",
  "birmingham",
  "leeds",
  "liverpool",
  "sheffield",
  "bristol",
  "newcastle",
  "edinburgh",
  "glasgow",
  "cardiff",
  "nottingham",
];

export const Route = createFileRoute("/")({
  validateSearch: (raw: Record<string, unknown>): HomeSearch => {
    const out: HomeSearch = {};
    const lat = Number(raw.lat);
    const lng = Number(raw.lng);
    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      out.lat = lat;
      out.lng = lng;
      if (typeof raw.label === "string" && raw.label.length > 0 && raw.label.length < 200) {
        out.label = raw.label;
      }
    }
    const r = Number(raw.radius);
    if (VALID_RADII.includes(r as Radius)) out.radius = r as Radius;
    if (typeof raw.type === "string" && VALID_TYPES.includes(raw.type as EventType)) {
      out.type = raw.type as EventType;
    }
    if (typeof raw.gov === "string" && raw.gov.length > 0 && raw.gov.length < 40) {
      out.gov = raw.gov;
    }
    if (typeof raw.profile === "string" && raw.profile.length > 0 && raw.profile.length < 40) {
      out.profile = raw.profile;
    }
    return out;
  },
  head: () => ({
    meta: [
      { title: "Find Running Events Near You — UK Race Finder" },
      {
        name: "description",
        content:
          "Discover 5K, 10K, half marathons, marathons and trail races across the UK — sorted by distance from your location.",
      },
      {
        property: "og:title",
        content: "Find Running Events Near You — UK Race Finder",
      },
      {
        property: "og:description",
        content:
          "Discover 5K, 10K, half marathons, marathons and trail races across the UK — sorted by distance from your location.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: `${SITE_URL}/` },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/` }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Organization",
          name: SITE_NAME,
          url: SITE_URL,
          description:
            "UK running event finder — 5K, 10K, half marathons, marathons, trail and ultra races near you.",
          logo: `${SITE_URL}/favicon.svg`,
          sameAs: SOCIALS.map((s) => s.href),
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: SITE_NAME,
          url: SITE_URL,
          description:
            "Discover running events near you across the UK — 5K to ultra, sorted by distance.",
          potentialAction: {
            "@type": "SearchAction",
            target: {
              "@type": "EntryPoint",
              urlTemplate: `${SITE_URL}/search?q={search_term_string}`,
            },
            "query-input": "required name=search_term_string",
          },
        }),
      },
    ],
  }),
  loader: ({ context }) => {
    // Start the optional counter request without delaying the homepage.
    // The non-suspending badge stays hidden until a valid count is available.
    void context.queryClient.prefetchQuery(liveStatsQueryOptions);
  },
  component: HomePage,
});

function HomePage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const coords: Coords | null =
    search.lat != null && search.lng != null
      ? { lat: search.lat, lng: search.lng, label: search.label }
      : null;
  const radius: Radius = search.radius ?? 10;
  const eventType: EventType = search.type ?? "all";
  const governanceFilter: string | null = search.gov ?? null;
  const raceProfileFilter: string | null = search.profile ?? null;

  const setCoords = (c: Coords) =>
    navigate({
      to: ".",
      search: { ...search, lat: c.lat, lng: c.lng, label: c.label },
    });
  const setRadius = (r: Radius) => navigate({ to: ".", search: { ...search, radius: r } });
  const setEventType = (t: EventType) => navigate({ to: ".", search: { ...search, type: t } });
  const setGovernance = (v: string | null) =>
    navigate({ to: ".", search: { ...search, gov: v ?? undefined } });
  const setRaceProfile = (v: string | null) =>
    navigate({ to: ".", search: { ...search, profile: v ?? undefined } });

  const {
    data: nearbyEvents,
    isLoading,
    error: nearbyError,
  } = useQuery({
    queryKey: ["events", "nearby", coords?.lat, coords?.lng, radius],
    enabled: !!coords,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("events_within_radius", {
        p_lat: coords!.lat,
        p_lng: coords!.lng,
        p_radius_miles: radius,
        p_max_results: 500,
      });
      if (error) {
        console.error("[home/nearby] rpc failed", error);
        throw error;
      }
      return hydrateReviewedOccurrences(data ?? [], async (ids) => {
        const result = await supabase
          .from("events_public_v1")
          .select("id, sort_date")
          .in("id", ids);
        if (result.error) return []; // no review admission on failed verification
        return (result.data ?? []).filter(
          (r): r is { id: string; sort_date: string | null } => !!r.id,
        );
      });
    },
  });

  const { data: upcomingEvents } = useQuery({
    queryKey: ["events", "upcoming", "quality-v1"],
    queryFn: async () => {
      const now = new Date();
      const from = new Date(now.getTime() + 30 * 86400000).toISOString().slice(0, 10);
      const to = new Date(now.getTime() + 120 * 86400000).toISOString().slice(0, 10);
      const { data, error } = await supabase
        .from("events_public_v1")
        .select(DISCOVERY_EVENT_COLUMNS)
        .eq("date_is_estimated", false)
        .gte("sort_date", from)
        .lte("sort_date", to)
        .not("lat", "is", null)
        .not("lng", "is", null)
        .or(UK_BOUNDS_OR_NULL)
        .not("town", "is", null)
        .not("county", "is", null)
        .not("distances", "is", null)
        .neq("distances", "")
        .not("name", "ilike", "%parkrun%")
        .order("is_featured", { ascending: false })
        .order("sort_date", { ascending: true })
        .limit(20);
      if (error) throw error;
      const trusted = (data ?? []).filter((e) =>
        hasDiscoverableLink(e.entry_url, e.organiser_url, e.governance, e),
      );
      return trusted.slice(0, 9);
    },
  });

  const eventsWithDistance: (EventCardData & {
    governance: string | null;
    race_profile: string | null;
  })[] = useMemo(() => {
    if (!nearbyEvents) return [];
    // Discovery-surface trust gate: applied here, at the source, so every
    // downstream slice (races, parkruns, featuredNearby) inherits it.
    // Events whose only link is on a third-party entry platform are
    // suppressed from recommendations everywhere — see
    // src/lib/link-trust.ts and mem://constraints/scraped-data-trust.
    return nearbyEvents
      .filter((e) => hasDiscoverableLink(e.entry_url, e.organiser_url, e.governance, e))
      .map((e) => ({
        id: e.id,
        slug: e.slug,
        name: e.name,
        date_raw: e.date_raw,
        town: e.town,
        county: e.county,
        distance_type: e.distance_type,
        entry_fee: e.entry_fee,
        entry_url: e.entry_url,
        organiser_url: e.organiser_url,
        is_featured: e.is_featured,
        date_is_estimated: e.date_is_estimated,
        distanceMiles: e.distance_miles,
        governance: e.governance,
        race_profile: e.race_profile,
      }));
  }, [nearbyEvents]);

  const visibleEvents = useMemo(() => {
    return eventsWithDistance
      .filter((e) => matchesEventType(e.distance_type, eventType))
      .filter((e) => (governanceFilter ? e.governance === governanceFilter : true))
      .filter((e) => (raceProfileFilter ? e.race_profile === raceProfileFilter : true))
      .sort((a, b) => a.distanceMiles! - b.distanceMiles!);
  }, [eventsWithDistance, eventType, governanceFilter, raceProfileFilter]);

  const races: EventCardData[] = useMemo(
    () => visibleEvents.filter((e) => !isParkrunEvent(e)),
    [visibleEvents],
  );
  const parkruns: EventCardData[] = useMemo(
    () => visibleEvents.filter((e) => isParkrunEvent(e)),
    [visibleEvents],
  );

  const featuredNearby: EventCardData[] = useMemo(() => {
    // eventsWithDistance is already trust-filtered.
    return eventsWithDistance
      .filter((e) => e.is_featured)
      .sort((a, b) => a.distanceMiles! - b.distanceMiles!);
  }, [eventsWithDistance]);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="home-directory flex-1">
        {/* Hero */}
        <section className="mx-auto max-w-6xl px-4 pb-8 pt-10 sm:pb-10 sm:pt-14">
          <h1 className="max-w-3xl font-display text-5xl font-semibold leading-none text-foreground sm:text-7xl">
            Running events
            <br />
            near you.
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-muted-foreground">
            5K to ultra. Road, trail and everything in between, across the UK.
          </p>

          <div className="mt-7 max-w-2xl">
            <LocationPrompt onLocate={setCoords} />
          </div>
          <div className="mt-3">
            <DistanceNav />
          </div>

          {coords?.label ? (
            <p className="mt-4 text-sm text-muted-foreground inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-primary" />
              Showing events near{" "}
              <span className="font-medium text-foreground">{coords.label}</span>
            </p>
          ) : (
            <div className="mt-6">
              <LiveEventCounter />
            </div>
          )}
        </section>

        {/* Results (after location set) */}
        {coords && (
          <section className="mx-auto max-w-6xl px-4 pb-12">
            <div className="mb-6">
              <FilterBar
                radius={radius}
                onRadiusChange={setRadius}
                eventType={eventType}
                onEventTypeChange={setEventType}
              />
              <TaxonomyFilters
                page="home"
                rows={eventsWithDistance}
                governance={governanceFilter}
                raceProfile={raceProfileFilter}
                onGovernanceChange={setGovernance}
                onRaceProfileChange={setRaceProfile}
              />
            </div>

            {isLoading ? (
              <p className="text-center text-muted-foreground py-12">Loading events…</p>
            ) : nearbyError ? (
              <div className="text-center py-16 rounded-2xl border border-dashed border-destructive/40 bg-destructive/5">
                <p className="text-lg font-medium text-foreground">
                  Couldn't load events right now
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Please refresh the page or try a postcode instead.
                </p>
              </div>
            ) : visibleEvents.length === 0 ? (
              <div className="text-center py-16 rounded-2xl border border-dashed border-border bg-muted/30">
                <p className="text-lg font-medium text-foreground">
                  No events within {radius} miles
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Try widening your radius or changing the event type.
                </p>
                {coords && (
                  <p className="mt-3 text-xs text-muted-foreground">
                    Searching near {coords.label ?? "your location"} ({coords.lat.toFixed(2)},{" "}
                    {coords.lng.toFixed(2)})
                  </p>
                )}
              </div>
            ) : (
              <>
                <p className="text-sm text-muted-foreground mb-4">
                  {races.length} {races.length === 1 ? "event" : "events"} found
                  {parkruns.length > 0 && (
                    <>
                      {" "}
                      · {parkruns.length} {parkruns.length === 1 ? "parkrun" : "parkruns"}
                    </>
                  )}
                </p>
                {races.length > 0 && (
                  <div className="grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {races.map((event) => (
                      <EventCard key={event.id} event={event} />
                    ))}
                  </div>
                )}
                {parkruns.length > 0 && (
                  <div className={races.length > 0 ? "mt-10" : undefined}>
                    <h2 className="text-xl font-semibold text-foreground">
                      Free weekly parkruns near you
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Every Saturday (juniors on Sunday) — free, timed, all abilities welcome.
                    </p>
                    <div className="mt-4 grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {parkruns.map((event) => (
                        <EventCard key={event.id} event={event} />
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </section>
        )}

        {/* Featured events near you (after location set) */}
        {coords && featuredNearby.length > 0 && (
          <section className="mx-auto max-w-6xl px-4 pb-12">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              Featured events near you
            </h2>
            <div className="mt-6 grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {featuredNearby.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          </section>
        )}

        {/* Upcoming races (when no location set) */}
        {upcomingEvents && upcomingEvents.length > 0 && (
          <section className="mx-auto max-w-6xl px-4 pb-16">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <h2 className="font-display text-3xl font-semibold text-foreground">
                Upcoming races
              </h2>
              <Link
                to="/running-events-this-weekend"
                className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary hover:underline"
              >
                This weekend
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
            <p className="mt-2 text-muted-foreground">
              Dates, distances and the details for your next start line.
            </p>
            <div className="mt-6 grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {upcomingEvents.map((e) => (
                <EventCard
                  key={e.id ?? e.slug}
                  event={{
                    id: e.id ?? "",
                    slug: e.slug,
                    name: e.name ?? "",
                    date_raw: e.date_raw,
                    town: e.town,
                    county: e.county,
                    distance_type: e.distances,
                    entry_fee: e.entry_fee,
                    entry_url: e.entry_url,
                    organiser_url: e.organiser_url,

                    is_featured: e.is_featured ?? false,
                    date_is_estimated: e.date_is_estimated,
                  }}
                />
              ))}
            </div>
          </section>
        )}

        {/* Browse by region */}
        <section className="mx-auto max-w-6xl px-4 pb-12">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Browse by region
          </h2>
          <p className="mt-2 text-muted-foreground">
            Explore running events across the UK by region.
          </p>
          <div className="mt-6 grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
            {REGIONS.map((region) => (
              <Link
                key={region.slug}
                to="/running-events/$slug"
                params={{ slug: region.slug }}
                className="directory-link group flex items-center justify-between gap-2 py-3 text-base font-medium text-foreground transition-colors"
              >
                <span>{region.name}</span>
                <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
              </Link>
            ))}
          </div>
        </section>

        {/* Browse by city */}
        <section className="mx-auto max-w-6xl px-4 pb-12">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Browse by city
          </h2>
          <p className="mt-2 text-muted-foreground">
            Races within {25} km of the biggest UK cities.
          </p>
          <div className="mt-6 grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
            {CITY_STRIP.map((slug) => {
              const c = CITIES.find((x) => x.slug === slug)!;
              return (
                <Link
                  key={c.slug}
                  to="/running-events-in-city/$city"
                  params={{ city: c.slug }}
                  className="directory-link group flex items-center justify-between gap-2 py-3 text-base font-medium text-foreground transition-colors"
                >
                  <span>{c.name}</span>
                  <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                </Link>
              );
            })}
          </div>
        </section>

        {/* Browse by distance */}
        <section className="mx-auto max-w-6xl px-4 pb-12">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Browse by distance
          </h2>
          <p className="mt-2 text-muted-foreground">
            From parkrun 5Ks to ultra marathons across the UK.
          </p>
          <div className="mt-6">
            <DistanceNav />
          </div>
        </section>

        {/* Browse by terrain */}
        <section className="mx-auto max-w-6xl px-4 pb-12">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Browse by terrain
          </h2>
          <p className="mt-2 text-muted-foreground">
            Road, trail, fell and multi-terrain races across the UK.
          </p>
          <div className="mt-6">
            <ChipLinkRow
              ariaLabel="Browse events by terrain"
              chips={
                [
                  {
                    kind: "link",
                    key: "road",
                    label: "Road races",
                    linkProps: { to: "/road-races" },
                  },
                  {
                    kind: "link",
                    key: "trail",
                    label: "Trail running events",
                    linkProps: { to: "/trail-running-events" },
                  },
                  {
                    kind: "link",
                    key: "fell",
                    label: "Fell races",
                    linkProps: { to: "/fell-races" },
                  },
                  {
                    kind: "link",
                    key: "multi-terrain",
                    label: "Multi-terrain races",
                    linkProps: { to: "/multi-terrain-races" },
                  },
                ] satisfies Chip[]
              }
            />
          </div>
        </section>

        {/* Parkrun callout */}
        <section className="mx-auto max-w-6xl px-4 pb-12">
          <div className="grid gap-4 sm:grid-cols-2">
            <Link
              to="/parkrun-events"
              className="group border-t border-border py-5 hover:border-primary transition-colors"
            >
              <h3 className="text-lg font-semibold text-foreground">Free weekly 5K · parkrun</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                1,100+ parkrun locations across the UK. Every Saturday, 9am.
              </p>
              <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-primary group-hover:underline">
                Find your nearest parkrun →
              </span>
            </Link>
            <Link
              to="/junior-parkrun-events"
              className="group border-t border-border py-5 hover:border-primary transition-colors"
            >
              <h3 className="text-lg font-semibold text-foreground">
                Free weekly 2K · junior parkrun
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                For ages 4–14. Every Sunday morning at 9:30am.
              </p>
              <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-primary group-hover:underline">
                Find a junior parkrun →
              </span>
            </Link>
          </div>
        </section>
      </main>

      <Footer />
      <Toaster position="top-center" />
    </div>
  );
}
