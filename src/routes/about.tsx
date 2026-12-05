import { createFileRoute, Link } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { SITE_URL } from "@/lib/site";
import { SITE_FAQS } from "@/lib/site-faqs";

export const Route = createFileRoute("/about")({
  head: () => {
    const canonical = `${SITE_URL}/about`;
    const description =
      "Running Events Near Me is a free UK race directory. Find events from 5K to ultra by postcode, region and distance, without an account.";

    const faqLd = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: SITE_FAQS.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    };

    return {
      meta: [
        { title: "About — Running Events Near Me" },
        { name: "description", content: description },
        { property: "og:title", content: "About — Running Events Near Me" },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        { property: "og:url", content: canonical },
      ],
      links: [{ rel: "canonical", href: canonical }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify(faqLd),
        },
      ],
    };
  },
  component: AboutPage,
});

function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1">
        <article className="mx-auto max-w-3xl px-4 pt-12 pb-16 sm:pt-16">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
            About Running Events Near Me
          </h1>

          <section className="mt-10">
            <h2 className="text-xl font-semibold text-foreground">
              What this is
            </h2>
            <p className="mt-3 text-muted-foreground leading-relaxed">
              Running Events Near Me is a free UK race directory. 5Ks to ultras,
              road, trail, parkrun and multi-terrain events — searchable by
              postcode, region and distance. You don't need an account to browse.
            </p>
          </section>

          <section className="mt-8">
            <h2 className="text-xl font-semibold text-foreground">
              Why it exists
            </h2>
            <p className="mt-3 text-muted-foreground leading-relaxed">
              UK race information is spread across event calendars, club
              websites and social media. We bring listings together so you can
              find local events and follow the link to the organiser or entry page.
            </p>
          </section>

          <section className="mt-8">
            <h2 className="text-xl font-semibold text-foreground">
              How the data works
            </h2>
            <p className="mt-3 text-muted-foreground leading-relaxed">
              Listings come from public event calendars, research and organiser
              submissions. Where a suitable link is available, we point you to
              the official event or entry page for current details and pricing.
              We don't publish entry prices. Check the official page before travelling.
            </p>
          </section>

          <section className="mt-12 rounded-2xl border border-border bg-card p-6 sm:p-8">
            <h2 className="text-xl font-semibold text-foreground">
              Got a race that isn't listed? Running a club?
            </h2>
            <p className="mt-2 text-muted-foreground">
              Event and club listings are free, with links to your website where available.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                to="/list-your-event"
                className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Submit an event
              </Link>
              <Link
                to="/running-clubs"
                className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
              >
                Find your club
              </Link>
            </div>
          </section>

          <section className="mt-12">
            <h2 className="text-xl font-semibold text-foreground">
              Frequently asked questions
            </h2>
            <Accordion type="single" collapsible className="mt-3">
              {SITE_FAQS.map((f) => (
                <AccordionItem key={f.id} value={f.id}>
                  <AccordionTrigger className="text-base text-foreground text-left">
                    {f.q}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground leading-relaxed">
                    {f.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </section>
        </article>
      </main>
      <Footer />
    </div>
  );
}
