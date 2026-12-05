import { Button } from "@/components/ui/button";
import { useEffect } from "react";
import { createFileRoute, Link, notFound, redirect, useRouter } from "@tanstack/react-router";
import { trackRegionView } from "@/lib/analytics";
import { ArrowLeft, X } from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { EventCard, type EventCardData } from "@/components/events/EventCard";
import { MonthFilter } from "@/components/events/MonthFilter";
import { Toaster } from "@/components/ui/sonner";
import { slugToRegion } from "@/lib/regions";
import { SITE_URL } from "@/lib/site";
import { BackToSearchBar } from "@/components/site/BackToSearchBar";
import { getEventsForRegion } from "@/lib/region-page.functions";

import { DistanceNav } from "@/components/distance/DistanceNav";
import {
  availableMonths,
  filterByMonth,
  formatMonthLabelLong,
  monthSearchValidator,
  type MonthKey,
  type MonthSearch,
} from "@/lib/month-filter";
import { featuredFirst } from "@/lib/featured";

const SLUG_REDIRECTS: Record<string, string> = {
  kent: "south-east",
};

import { parseMonthSlug } from "@/lib/month-slug";
import { getEventsForMonth } from "@/lib/month-page.functions";
import { MonthPage, buildMonthHead } from "@/components/month/MonthPage";

export const Route = createFileRoute("/running-events/$slug")({
  validateSearch: monthSearchValidator,
  beforeLoad: ({ params }) => {
    const target = SLUG_REDIRECTS[params.slug];
    if (target) {
      throw redirect({
        to: "/running-events/$slug",
        params: { slug: target },
        statusCode: 301,
      });
    }
    const isMonth = parseMonthSlug(params.slug) !== null;
    if (!isMonth && !slugToRegion(params.slug)) throw notFound();
  },
  loader: async ({ params }) => {
    const month = parseMonthSlug(params.slug);
    if (month)
      return {
        kind: "month" as const,
        ...(await getEventsForMonth({ data: { monthKey: month.key } })),
      };
    return {
      kind: "region" as const,
      events: await getEventsForRegion({ data: { regionSlug: params.slug } }),
    };
  },
  head: ({ params, loaderData }) => {
    const month = parseMonthSlug(params.slug);
    if (month && loaderData?.kind === "month") {
      return buildMonthHead(loaderData, `/running-events/${params.slug}`);
    }
    const region = slugToRegion(params.slug);
    const name = region?.name ?? "UK";
    const year = new Date().getUTCFullYear();
    const canonical = `${SITE_URL}/running-events/${params.slug}`;
    const title = `${name} Running Events ${year} — 5K, 10K, Half & Marathon`;
    const description = `Upcoming running events in ${name} for ${year}. Browse 5K, 10K, half marathons, marathons, trail and ultra races by date and enter direct.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        {
          property: "og:description",
          content: description,
        },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
        { property: "og:url", content: canonical },
      ],
      links: [{ rel: "canonical", href: canonical }],

      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: `Running Events in ${name}`,
            description: `Upcoming running events in ${name}, UK.`,
            url: canonical,
            about: { "@type": "Place", name },
          }),
        },
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
              { "@type": "ListItem", position: 2, name, item: canonical },
            ],
          }),
        },
      ],
    };
  },
  component: SlugRouter,
  notFoundComponent: NotFoundForRegion,
  errorComponent: RegionError,
});

function SlugRouter() {
  const data = Route.useLoaderData();
  if (data.kind === "month") {
    return <MonthPage data={data} />;
  }
  return <RegionPage events={data.events} />;
}

function RegionPage({ events }: { events: EventCardData[] }) {
  const { slug } = Route.useParams();
  const region = slugToRegion(slug)!;
  const search = Route.useSearch() as MonthSearch;
  const navigate = Route.useNavigate();
  const month = search.month;

  const setMonth = (m: MonthKey | undefined) =>
    navigate({
      to: ".",
      search: { ...search, month: m },
      replace: true,
    });

  const months = availableMonths(events);
  const filtered = featuredFirst(filterByMonth(events, month));

  useEffect(() => {
    if (events) trackRegionView({ region: region.name, total_events: events.length });
  }, [region.name, events]);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1">
        <section className="mx-auto max-w-6xl px-4 pt-10 pb-6">
          <BackToSearchBar />
          <Link
            to="/"
            className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to all events
          </Link>

          <h1 className="mt-4 text-4xl sm:text-5xl font-semibold text-foreground">
            Running events in {region.name}
          </h1>
          <p className="mt-2 text-muted-foreground">Browse upcoming races across {region.name}.</p>
        </section>

        <section className="mx-auto max-w-6xl px-4 pb-6">
          <h2 className="text-sm font-medium text-muted-foreground mb-3">
            Browse by distance in {region.name}
          </h2>
          <DistanceNav regionSlug={slug} />
          <p className="mt-4 text-sm">
            <Link
              to="/parkrun-events/region/$region"
              params={{ region: slug }}
              className="font-medium text-primary hover:underline"
            >
              Find a parkrun in {region.name} →
            </Link>
          </p>
        </section>

        <section className="mx-auto max-w-6xl px-4 pb-16">
          {months.length >= 2 && (
            <div className="mb-4">
              <MonthFilter months={months} value={month} onChange={setMonth} />
            </div>
          )}
          {month && (
            <p className="mb-4 inline-flex items-center gap-2 text-sm text-muted-foreground">
              Showing events in{" "}
              <span className="font-medium text-foreground">{formatMonthLabelLong(month)}</span>
              <Button variant="ghost"
                type="button"
                onClick={() => setMonth(undefined)}
                className="h-auto px-0 inline-flex items-center gap-1 text-primary hover:underline"
              >
                <X className="h-3.5 w-3.5" />
                clear
              </Button>
            </p>
          )}
          {events.length === 0 ? (
            <div className="border-t border-border py-12">
              <p className="text-lg font-medium text-foreground">
                No events listed yet for {region.name}
              </p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="border-t border-border py-12">
              <p className="text-lg font-medium text-foreground">
                No events in {region.name} in {month ? formatMonthLabelLong(month) : "this month"}{" "}
                yet
              </p>
              <Button variant="ghost"
                type="button"
                onClick={() => setMonth(undefined)}
                className="mt-3 text-sm text-primary hover:underline"
              >
                Show all months
              </Button>
            </div>
          ) : (
            <>
              <h2 className="text-xl font-semibold text-foreground mb-2">Upcoming events</h2>
              <p className="text-sm text-muted-foreground mb-4">
                {filtered.length} {filtered.length === 1 ? "event" : "events"}
              </p>
              <div className="grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filtered.map((event) => (
                  <EventCard key={event.id} event={event} />
                ))}
              </div>
            </>
          )}
        </section>
      </main>
      <Footer />
      <Toaster position="top-center" />
    </div>
  );
}

function NotFoundForRegion() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1 flex items-center justify-center px-4">
        <div className="max-w-md text-center py-20">
          <h1 className="text-4xl font-bold text-foreground">Region not found</h1>
          <p className="mt-3 text-muted-foreground">
            We couldn't find that region. Try one from the homepage.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            Go home
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}

function RegionError({ error, reset }: { error: Error; reset: () => void }) {
  const router = useRouter();
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold text-foreground">Couldn't load events</h1>
        <p className="mt-2 text-sm text-muted-foreground">{error.message}</p>
        <Button variant="ghost"
          onClick={() => {
            router.invalidate();
            reset();
          }}
          className="mt-6 inline-flex rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          Try again
        </Button>
      </div>
    </div>
  );
}
