import { CURRENT_YEAR } from "./site";
import type { FAQ } from "./distance-filters";

/**
 * Landing pages for the Phase 2 taxonomy columns (governance / organiser_type).
 *
 * Each page is a hand-written config — the intro paragraph and FAQs are
 * stable prose about what the tag *means*, never scraped free-text about
 * individual events (respects mem://constraints/scraped-data-trust).
 *
 * Only ship a route if the trust-gated count clears ~20 upcoming events;
 * everything else stays out to avoid thin pages.
 */

export type TaxonomyField = "governance" | "organiser_type";

export interface TaxonomyPageConfig {
  slug: string;
  field: TaxonomyField;
  /** Enum value stored in the DB column. */
  value: string;
  label: string; // short label / nav pill
  h1: string;
  noun: string; // e.g. "England Athletics permitted race"
  nounPlural: string;
  intro: string;
  metaTitle: string;
  metaDescription: (total: number) => string;
  faqs: FAQ[];
}

function metaDesc(nounPlural: string) {
  return (total: number) =>
    `Browse ${total.toLocaleString()} upcoming ${nounPlural} across the UK in ${CURRENT_YEAR}. Dates, distances, entry links and venue details.`;
}

export const TAXONOMY_PAGES: TaxonomyPageConfig[] = [
  {
    slug: "england-athletics-permitted-races",
    field: "governance",
    value: "england_athletics",
    label: "England Athletics permitted",
    h1: `England Athletics Permitted Races ${CURRENT_YEAR}`,
    noun: "England Athletics permitted race",
    nounPlural: "England Athletics permitted races",
    intro:
      "Races with an England Athletics permit. Organisers agree to national rules on measurement, insurance, safety and race conduct.",
    metaTitle: `England Athletics Permitted Races ${CURRENT_YEAR} — Running Events Near Me`,
    metaDescription: metaDesc("England Athletics permitted races"),
    faqs: [
      {
        q: "What does 'England Athletics permitted' mean?",
        a: "An England Athletics permit means the race has been formally sanctioned by the national governing body for the sport. The organiser agrees to national rules on course measurement, safety, insurance and race conduct, and the event is eligible for national rankings.",
      },
      {
        q: "Are permitted races better than unlicensed events?",
        a: "'Better' depends on what you want. Permitted races are held to a known standard, are usually accurately measured, and count towards Power of 10 rankings and club competitions. Unlicensed events can still be well-run and enjoyable, but the standard is not independently verified.",
      },
      {
        q: "Do I need to be a club member to enter?",
        a: "No. Most permitted races accept unaffiliated runners, though affiliated (club) members often pay a few pounds less, because part of the unaffiliated fee goes back to England Athletics.",
      },
      {
        q: "Where do results appear?",
        a: "Results from permitted road and track races are uploaded to Power of 10 (thepowerof10.info) where they contribute to your ranking and personal best history.",
      },
    ],
  },
  {
    slug: "tra-permitted-races",
    field: "governance",
    value: "tra",
    label: "TRA permitted",
    h1: `Trail Running Association (TRA) Permitted Races ${CURRENT_YEAR}`,
    noun: "TRA permitted trail race",
    nounPlural: "TRA permitted trail races",
    intro:
      "Trail Running Association (TRA) permitted races follow national rules on route marking, safety, kit and organiser standards.",
    metaTitle: `TRA Permitted Trail Races ${CURRENT_YEAR} — Running Events Near Me`,
    metaDescription: metaDesc("TRA permitted trail races"),
    faqs: [
      {
        q: "What is the TRA?",
        a: "The Trail Running Association is the UK governing body for trail running. It sets national standards for off-road racing including safety, route marking, kit and organiser requirements.",
      },
      {
        q: "Why enter a TRA-permitted race?",
        a: "TRA-permitted races give you confidence the event is well-marked, safety-planned and insured. Organisers commit to national standards — the same expectations apply whether you're running 10 km or 100 miles.",
      },
      {
        q: "Do I need to be a TRA member to enter?",
        a: "No. Anyone can enter a TRA-permitted race. TRA members typically pay a small discount on entry fees, similar to the club/unaffiliated distinction on road races.",
      },
      {
        q: "What kit is required for a TRA race?",
        a: "Kit lists vary by distance and terrain. Shorter, low-level races may only require basic clothing; longer mountain and moorland races typically require waterproof jacket and trousers, hat, gloves, food, water, whistle, and map. Always check the event's own kit list.",
      },
    ],
  },
  {
    slug: "club-organised-races",
    field: "organiser_type",
    value: "club",
    label: "Club-organised",
    h1: `Club-Organised Races in the UK ${CURRENT_YEAR}`,
    noun: "club-organised race",
    nounPlural: "club-organised races",
    intro:
      "Running events organised by local clubs.",
    metaTitle: `Club-Organised Races in the UK ${CURRENT_YEAR} — Running Events Near Me`,
    metaDescription: metaDesc("club-organised races"),
    faqs: [
      {
        q: "What makes a club-organised race different?",
        a: "Club races are put on by volunteers from a local running club rather than a commercial event company. Entry fees are usually lower, courses are often accurately measured local routes, and profits go back to the club — funding coaching, juniors and facilities.",
      },
      {
        q: "Can non-members enter club races?",
        a: "Yes, almost always. Some club-organised races are 'closed' (members-only) but the majority are open to any runner. Affiliated (club) members typically get a small discount on the entry fee.",
      },
      {
        q: "Are club-organised races beginner friendly?",
        a: "Suitability varies by race. Check the course, cut-off time and organiser guidance before entering.",
      },
      {
        q: "How do I find a running club near me?",
        a: "Use our running clubs directory to find affiliated clubs by area. Most clubs welcome visitors to training sessions and can point you to their next open race.",
      },
    ],
  },
  {
    slug: "welsh-athletics-permitted-races",
    field: "governance",
    value: "welsh_athletics",
    label: "Welsh Athletics permitted",
    h1: `Welsh Athletics Permitted Races ${CURRENT_YEAR}`,
    noun: "Welsh Athletics permitted race",
    nounPlural: "Welsh Athletics permitted races",
    intro:
      "Races with a Welsh Athletics permit. Organisers agree to national rules on measurement, insurance, safety and race conduct.",
    metaTitle: `Welsh Athletics Permitted Races ${CURRENT_YEAR} — Running Events Near Me`,
    metaDescription: metaDesc("Welsh Athletics permitted races"),
    faqs: [
      {
        q: "What does 'Welsh Athletics permitted' mean?",
        a: "A Welsh Athletics permit means the race has been formally sanctioned by the national governing body for athletics in Wales. The organiser agrees to national rules on course measurement, safety, insurance and race conduct, and the event is eligible for national rankings.",
      },
      {
        q: "Are Welsh Athletics permits recognised outside Wales?",
        a: "Yes. Welsh Athletics, England Athletics, Scottish Athletics and Athletics Northern Ireland all operate under UK Athletics, and their permits are treated equivalently. Results from permitted road and track races feed the same Power of 10 rankings regardless of which home nation issued the permit.",
      },
      {
        q: "Do I need to be a club member to enter?",
        a: "No. Most permitted races accept unaffiliated runners, though affiliated (club) members often pay a few pounds less, because part of the unaffiliated fee goes back to the governing body.",
      },
      {
        q: "Where do results appear?",
        a: "Results from permitted road and track races are uploaded to Power of 10 (thepowerof10.info), where they contribute to your ranking and personal best history.",
      },
    ],
  },
  {
    slug: "athletics-ni-permitted-races",
    field: "governance",
    value: "athletics_ni",
    label: "Athletics NI permitted",
    h1: `Athletics Northern Ireland Permitted Races ${CURRENT_YEAR}`,
    noun: "Athletics NI permitted race",
    nounPlural: "Athletics NI permitted races",
    intro:
      "Races with an Athletics Northern Ireland permit. Organisers agree to national rules on measurement, insurance, safety and race conduct.",
    metaTitle: `Athletics Northern Ireland Permitted Races ${CURRENT_YEAR} — Running Events Near Me`,
    metaDescription: metaDesc("Athletics NI permitted races"),
    faqs: [
      {
        q: "What does 'Athletics NI permitted' mean?",
        a: "An Athletics NI permit means the race has been formally sanctioned by the national governing body for athletics in Northern Ireland. The organiser agrees to national rules on course measurement, safety, insurance and race conduct, and the event is eligible for national rankings.",
      },
      {
        q: "Are Athletics NI permits recognised outside Northern Ireland?",
        a: "Yes. Athletics NI, England Athletics, Scottish Athletics and Welsh Athletics all operate under UK Athletics, and their permits are treated equivalently. Results from permitted road and track races feed the same Power of 10 rankings regardless of which home nation issued the permit.",
      },
      {
        q: "Do I need to be a club member to enter?",
        a: "No. Most permitted races accept unaffiliated runners, though affiliated (club) members often pay a few pounds less, because part of the unaffiliated fee goes back to the governing body.",
      },
      {
        q: "Where do results appear?",
        a: "Results from permitted road and track races are uploaded to Power of 10 (thepowerof10.info), where they contribute to your ranking and personal best history.",
      },
    ],
  },
  {
    slug: "scottish-athletics-permitted-races",
    field: "governance",
    value: "scottish_athletics",
    label: "Scottish Athletics permitted",
    h1: `Scottish Athletics Permitted Races ${CURRENT_YEAR}`,
    noun: "Scottish Athletics permitted race",
    nounPlural: "Scottish Athletics permitted races",
    intro:
      "Races with a Scottish Athletics permit. Organisers agree to national rules on measurement, insurance, safety and race conduct.",
    metaTitle: `Scottish Athletics Permitted Races ${CURRENT_YEAR} — Running Events Near Me`,
    metaDescription: metaDesc("Scottish Athletics permitted races"),
    faqs: [
      {
        q: "What does 'Scottish Athletics permitted' mean?",
        a: "A scottishathletics permit means the race has been formally sanctioned by the national governing body for athletics in Scotland. The organiser agrees to national rules on course measurement, safety, insurance and race conduct, and the event is eligible for national rankings.",
      },
      {
        q: "Are Scottish Athletics permits recognised outside Scotland?",
        a: "Yes. scottishathletics, England Athletics, Welsh Athletics and Athletics NI all operate under UK Athletics, and their permits are treated equivalently. Results from permitted road and track races feed the same Power of 10 rankings regardless of which home nation issued the permit.",
      },
      {
        q: "Do I need to be a club member to enter?",
        a: "No. Most permitted races accept unaffiliated runners, though affiliated (club) members often pay a few pounds less, because part of the unaffiliated fee goes back to the governing body.",
      },
      {
        q: "Where do results appear?",
        a: "Results from permitted road and track races are uploaded to Power of 10 (thepowerof10.info), where they contribute to your ranking and personal best history.",
      },
    ],
  },
];


export function taxonomyPageBySlug(slug: string): TaxonomyPageConfig | null {
  return TAXONOMY_PAGES.find((p) => p.slug === slug) ?? null;
}
