import { Button } from "@/components/ui/button";
import { useEffect } from "react";
import { Link, useNavigate, useSearch } from "@tanstack/react-router";
import { ArrowLeft, ChevronRight, X } from "lucide-react";
import { trackRegionView } from "@/lib/analytics";
import { Header } from "@/components/site/Header";
import { BackToSearchBar } from "@/components/site/BackToSearchBar";
import { Footer } from "@/components/site/Footer";
import { EventCard, type EventCardData } from "@/components/events/EventCard";
import { MonthFilter } from "@/components/events/MonthFilter";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { REGIONS } from "@/lib/regions";
import { SITE_URL } from "@/lib/site";
import type { TaxonomyPageConfig } from "@/lib/taxonomy-pages";
import type { DistanceEvent } from "@/lib/events.functions";
import {
  availableMonths,
  filterByMonth,
  formatMonthLabelLong,
  type MonthKey,
} from "@/lib/month-filter";
import { featuredFirst } from "@/lib/featured";

export type TaxonomyPageData = {
  events: DistanceEvent[];
  regionCounts: { region: string; count: number }[];
  total: number;
};

function toEventCardData(e: DistanceEvent): EventCardData {
  return {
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
    is_recurring: e.is_recurring,
  };
}

interface Props {
  cfg: TaxonomyPageConfig;
  data: TaxonomyPageData;
}

export function TaxonomyLandingPage({ cfg, data }: Props) {
  const { events, regionCounts, total } = data;
  const search = useSearch({ strict: false }) as { month?: MonthKey };
  const navigate = useNavigate();
  const month = search.month;

  useEffect(() => {
    trackRegionView({ region: "UK", distance: cfg.slug, total_events: total });
  }, [cfg.slug, total]);

  const months = availableMonths(events);
  const filtered = featuredFirst(filterByMonth(events, month));
  const showing = filtered.length;

  const setMonth = (m: MonthKey | undefined) =>
    navigate({
      to: ".",
      search: (prev: Record<string, unknown>) => ({ ...prev, month: m }),
      replace: true,
    });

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
            {cfg.h1}
          </h1>
          <p className="mt-3 max-w-2xl text-muted-foreground">{cfg.intro}</p>
          <p className="mt-2 text-sm text-muted-foreground">
            <span className="font-medium text-foreground">
              {total.toLocaleString()}
            </span>{" "}
            upcoming {cfg.nounPlural}
          </p>
        </section>

        <section className="mx-auto max-w-6xl px-4 pb-12">
          {months.length >= 2 && (
            <div className="mb-4">
              <MonthFilter months={months} value={month} onChange={setMonth} />
            </div>
          )}
          {month && (
            <p className="mb-4 inline-flex items-center gap-2 text-sm text-muted-foreground">
              Showing events in{" "}
              <span className="font-medium text-foreground">
                {formatMonthLabelLong(month)}
              </span>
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
          {filtered.length === 0 ? (
            <div className="border-t border-border py-12">
              <p className="text-lg font-medium text-foreground">
                {month
                  ? `No ${cfg.nounPlural} in ${formatMonthLabelLong(month)} yet`
                  : "No upcoming events found"}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {month ? (
                  <Button variant="ghost"
                    type="button"
                    onClick={() => setMonth(undefined)}
                    className="h-auto px-0 text-primary hover:underline"
                  >
                    Show all months
                  </Button>
                ) : (
                  "Try another distance or region."
                )}
              </p>
            </div>
          ) : (
            <>
              <h2 className="text-xl font-semibold text-foreground mb-2">
                Upcoming {cfg.nounPlural}
              </h2>
              {!month && total > showing ? (
                <p className="text-sm text-muted-foreground mb-4">
                  Showing the next {showing} of {total.toLocaleString()} —{" "}
                  <Link to="/" className="underline hover:text-foreground">
                    use the location finder
                  </Link>{" "}
                  to see races near you.
                </p>
              ) : (
                <p className="text-sm text-muted-foreground mb-4">
                  {showing} {showing === 1 ? "event" : "events"}
                </p>
              )}
              <div className="grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filtered.map((e) => (
                  <EventCard key={e.id} event={toEventCardData(e)} />
                ))}
              </div>
            </>
          )}
        </section>

        {regionCounts.length > 0 && (
          <section className="mx-auto max-w-6xl px-4 pb-12">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              By region
            </h2>
            <p className="mt-2 text-muted-foreground">
              Browse {cfg.nounPlural} by UK region.
            </p>
            <div className="mt-6 grid gap-x-8 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
              {REGIONS.map((region) => {
                const c =
                  regionCounts.find((rc) => rc.region === region.name)?.count ??
                  0;
                return (
                  <Link
                    key={region.slug}
                    to="/running-events/$slug"
                    params={{ slug: region.slug }}
                    className="directory-link group flex min-w-0 items-center justify-between gap-3 py-3 text-sm text-foreground transition-colors"
                  >
                    <span>
                      {region.name}
                      {c > 0 && (
                        <span className="ml-1.5 text-xs text-muted-foreground">
                          ({c})
                        </span>
                      )}
                    </span>
                    <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        <section className="mx-auto max-w-6xl px-4 pb-16">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Frequently asked questions
          </h2>
          <div className="mt-4">
            <Accordion type="single" collapsible className="w-full max-w-3xl">
              {cfg.faqs.map((faq, i) => (
                <AccordionItem key={i} value={`item-${i}`}>
                  <AccordionTrigger className="text-base font-medium">
                    {faq.q}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground text-base leading-relaxed">
                    {faq.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

export function buildTaxonomyHead(
  cfg: TaxonomyPageConfig,
  data: TaxonomyPageData | undefined,
) {
  const total = data?.total ?? 0;
  const description = cfg.metaDescription(total);
  const canonical = `${SITE_URL}/${cfg.slug}`;
  const title =
    total > 0
      ? cfg.metaTitle.replace(
          / — Running Events Near Me$/,
          ` — ${total.toLocaleString()} Upcoming | Running Events Near Me`,
        )
      : cfg.metaTitle;

  const collectionLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: cfg.h1,
    description,
    url: canonical,
    about: { "@type": "Thing", name: cfg.nounPlural },
  };

  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: cfg.faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: cfg.label, item: canonical },
    ],
  };

  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { property: "og:url", content: canonical },
    ],
    links: [{ rel: "canonical", href: canonical }],
    scripts: [
      { type: "application/ld+json", children: JSON.stringify(collectionLd) },
      { type: "application/ld+json", children: JSON.stringify(breadcrumbLd) },
      { type: "application/ld+json", children: JSON.stringify(faqLd) },
    ],
  };
}
