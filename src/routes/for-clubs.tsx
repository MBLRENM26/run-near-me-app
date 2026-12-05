import { createFileRoute } from "@tanstack/react-router";
import {
  AudienceLandingPage,
  buildAudienceHead,
  type AudiencePageConfig,
} from "@/components/site/AudienceLandingPage";

const CFG: AudiencePageConfig = {
  slug: "for-clubs",
  metaTitle: "For running clubs — Running Events Near Me",
  metaDescription:
    "Free running club listings, links to club websites and confirmed club-organised races. Find your page or request a correction.",
  h1: "Help local runners find your club and your races",
  intro: (
    <>
      <p>
        Browse affiliated running clubs by town, county and region, with links
        to club websites. Listings are free. Search visibility varies; a listing
        doesn't guarantee visitors or new members.
      </p>
      <p>
        Where we've confirmed that your club organises a race, we link the race
        and club pages so runners can find both.
      </p>
    </>
  ),
  valueBlocks: [
    {
      title: "Free listing, no signup",
      body: "Club listings are free to browse, with no account needed. If your club is missing, you can request a listing.",
    },
    {
      title: "Claim your page",
      body: "Club officials can send a claim request with corrections to contact details, session times and links. We check your role before approving a claim; this isn't a self-service editing account.",
    },
    {
      title: "Links between races and clubs",
      body: "When we've confirmed that your club organises a race, the event page links to your club page.",
    },
  ],
  ctas: [
    { label: "Browse running clubs", to: "/running-clubs" },
    { label: "Submit a club or race", to: "/list-your-event", variant: "secondary" },
  ],
  faqs: [
    {
      q: "Is this affiliated with England Athletics / Scottish Athletics / etc.?",
      a: "No — we're independent. We use each body's public club and events data to build listings.",
    },
    {
      q: "How do I claim my club page?",
      a: 'Find your club, select "Claim this listing," and complete the form. Include any corrections you want us to make. We verify claims manually.',
    },
    {
      q: "My club isn't listed. Can you add it?",
      a: "Yes — use the submission form and we'll add it manually.",
    },
  ],
};

export const Route = createFileRoute("/for-clubs")({
  head: () => buildAudienceHead(CFG),
  component: () => <AudienceLandingPage cfg={CFG} />,
});
