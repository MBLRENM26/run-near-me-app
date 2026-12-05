import { createFileRoute } from "@tanstack/react-router";
import {
  AudienceLandingPage,
  buildAudienceHead,
  type AudiencePageConfig,
} from "@/components/site/AudienceLandingPage";

const CFG: AudiencePageConfig = {
  slug: "for-organisers",
  metaTitle: "For race organisers — Running Events Near Me",
  metaDescription:
    "Free listings for permitted and community races, with event details and a link to your official website or entry page.",
  h1: "List your race in front of runners searching for it",
  intro: (
    <>
      <p>
        The standard listing is free, with your race's date, distances,
        location and a link to your official website or entry page. Where
        permit information is available, runners can see it alongside the
        listing. Optional partnership and featured-placement options are in
        development.
      </p>
    </>
  ),
  valueBlocks: [
    {
      title: "Free standard listing",
      body: "The standard listing links to your entry page or website and is free, permanently.",
    },
    {
      title: "Permit information",
      body: "Where available, we show the race's governing body and permit information so runners can include it in their search.",
    },
    {
      title: "Structured submission",
      body: "Send the race name, date, distances, location and website through the submission form. We may contact you if something needs checking.",
    },
  ],
  ctas: [
    { label: "List your race", to: "/list-your-event" },
  ],
  faqs: [
    {
      q: "How much does it cost to list my race?",
      a: "The standard listing is free, permanently. We're also developing optional partnership and featured-placement options for organisers who want extra visibility — get in touch if that's of interest.",
    },
    {
      q: "How long until my race appears?",
      a: "Submissions are reviewed manually, usually within a few days. Permitted races from EA / SA / WA / NI / TRA are picked up automatically via each body's public calendar.",
    },
    {
      q: "Can I edit my listing after it's published?",
      a: "Yes — contact us or resubmit with the corrections and we'll update the page. You don't need an organiser account.",
    },
  ],
};

export const Route = createFileRoute("/for-organisers")({
  head: () => buildAudienceHead(CFG),
  component: () => <AudienceLandingPage cfg={CFG} />,
});
