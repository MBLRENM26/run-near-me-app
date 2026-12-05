import { createFileRoute } from "@tanstack/react-router";
import {
  AudienceLandingPage,
  buildAudienceHead,
  type AudiencePageConfig,
} from "@/components/site/AudienceLandingPage";

const CFG: AudiencePageConfig = {
  slug: "for-runners",
  metaTitle: "For runners — Running Events Near Me",
  metaDescription:
    "Find UK running events by distance, date and location, with race details and links to organiser websites.",
  h1: "For runners",
  intro: (
    <>
      <p>
        Find running events across the UK, from local club races to marathons,
        trail events and parkrun.
      </p>
      <p>
        Check the date, location and available race details, then follow the
        organiser or entry link for current information.
      </p>
    </>
  ),
  valueBlocks: [
    {
      title: "Race details",
      body: "Permit, organiser and terrain information appears where it is available.",
    },
    {
      title: "Dates and locations",
      body: "Browse by distance, terrain, region or month, or search near your postcode.",
    },
    {
      title: "Straight to the organiser",
      body: "\"Enter now\" goes to the entry page the organiser chose; \"Visit organiser website\" goes to their own site.",
    },
  ],
  ctas: [
    { label: "Find a race", to: "/" },
    { label: "Browse by distance", to: "/10k-races", variant: "secondary" },
  ],
  faqs: [
    {
      q: "Do I have to pay to use this site?",
      a: "Browsing is free. Race entry fees are set by the organiser.",
    },
    {
      q: 'Why do some events say "Visit organiser website" instead of "Enter now"?',
      a: 'A homepage link says "Visit organiser website". An event-specific link may say "Enter now"; check the destination for current entry availability.',
    },
    {
      q: "How up to date are the events?",
      a: "Governing-body permitted races are synced automatically. Community and club-organised races are added manually or via submissions; we prioritise the next 12 months.",
    },
  ],
};

export const Route = createFileRoute("/for-runners")({
  head: () => buildAudienceHead(CFG),
  component: () => <AudienceLandingPage cfg={CFG} />,
});
