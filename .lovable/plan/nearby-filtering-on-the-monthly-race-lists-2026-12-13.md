# Nearby filtering on the monthly race lists

## Goal

Let a runner on any monthly list (for example Half Marathons in March 2027) enter a postcode and see only that month's races within a chosen distance, without leaving the page. The monthly lists are the pages already bringing in the most search visits; this makes them more useful rather than adding new pages.

## What the runner sees

- A "Races near you" postcode box at the top of the filter block, above "Races by weekend". Same wording and behaviour as the box on the distance pages: full postcode or the first half (LS1 4AP or M1), no location permission.
- A distance choice next to it: 10, 25, 50 or 100 miles. Default 25.
- Once a postcode is set:
  - The list shows only races within that distance, still grouped by weekend, featured first.
  - Each card shows how far away the race is.
  - The weekend strip, region counts and type counts recount for the nearby races only.
  - A line states the result: "12 half marathons within 25 miles of LS1" with a "Clear" action that returns the full UK list.
  - If nothing is in range: "No races within 25 miles. Try 50 miles." with one tap to widen.
  - Races with no map pin cannot be measured, so they are left out of the nearby view and a short note says how many.
- The postcode is remembered while the runner moves between months and distances (previous/next month, "Also in March"), so they do not retype it. It is forgotten when the browser tab closes.
- Region and type chips keep working on top of the nearby filter.

## What does not change

- Which races are eligible, the page headline count, the page title and description, the list search engines read, and which months are shown to search engines. With no postcode entered, the page is exactly as it is today.
- No new pages or addresses are created; the filter never changes the page address.
- Race facts, dates, links and the Explorer page are untouched.

## Steps

1. Include each race's map pin in the data the monthly list loads (all-races and every distance variant share one loader).
2. Add the postcode box and distance choice to the shared monthly list layout, reusing the existing postcode lookup.
3. Filter, measure and recount in the page; reuse the existing month summary so nearby counts follow the same rules as the full counts.
4. Remember the postcode for the tab session across monthly lists.
5. Record a visit event when a postcode is set on a monthly list, so January's review can show whether it is used.
6. Tests for the nearby rule, then check in the running app on desktop and mobile: Half Marathons March 2027 and 10K January 2027, with a postcode in range, one out of range, an invalid one, and Clear.

## Technical details

- `src/lib/month-page.functions.ts`: select `lat, lng` alongside `DISCOVERY_EVENT_COLUMNS` in `getEventsForMonth` only (not the shared constant, not `countMonth` or the sitemap matrix, since eligibility and totals are unchanged). Add `lat`/`lng` to the month event rows; both are already exposed by the public race view and used by `/explore`.
- New pure module `src/lib/month-nearby.ts` with test `src/lib/month-nearby.test.ts`: given events, a point and a radius, return in-range events with `distanceMiles` plus the count of events without coordinates. Uses `haversineMiles` from `src/lib/distance.ts`. Tests: inside/outside the radius boundary, missing coordinates excluded and counted, no point returns the list unchanged.
- `src/components/month/MonthPage.tsx`: new `MonthNearby` control (postcode input, radius select, status line) built from the `NearYouBox` lookup logic (`geocodePostcode` / `geocodeOutward`, same validation messages). `MonthBody` applies nearby → region → terrain, passes `distanceMiles` to `EventCard` (already supported), and when a point is active rebuilds the summary with `buildMonthSummary` from `src/lib/month-summary.ts` over the nearby subset; server summary stays the SSR default.
- State lives in React state, hydrated from `sessionStorage` in an effect after mount (SSR-safe, no hydration mismatch). No URL search params, so canonical URLs and indexability are unaffected and no duplicate URLs appear.
- Radius options reuse the Explorer's allowed values from `src/lib/explorer.ts` where they match.
- Host-club block continues to derive from the shown races, so it narrows with the filter automatically.
- Analytics: reuse `trackLocationSet("postcode")` with a surface marker if the helper accepts one; otherwise add an optional parameter.
- No schema change, no migration, no data change. AGENTS.md gains one line: nearby filtering on month pages is client-only and recounts through `month-summary.ts`.

## Optional ideas (not in this package)

- "Use my location" button beside the postcode box.
- Carry the postcode from the homepage or Explorer into monthly lists.
- Fix the two known month-count mismatches (shared eligibility query; sitemap cutoff) noted in the codebase list.
