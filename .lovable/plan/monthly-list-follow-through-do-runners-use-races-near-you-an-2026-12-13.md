# Monthly-list follow-through: do runners use "Races near you", and do they go on?

## Where things stand (checked today)

- The "Races near you" box is live on the published monthly lists.
- Baseline, 6–13 December (mostly before the box existed): 121 visits included a monthly list; 47 of them (39%) went on to a race page; 56 clicked something on the list.
- The site cannot yet answer the question:
  - A postcode search on a monthly list is recorded only in Plausible, and only as "a postcode was set" — not the radius, not whether any races came back, and not later widening or clearing.
  - Clicks through to an official race website are also recorded only in Plausible, and are not tied to the visit that used the nearby box.
  - The site's own visit data, which I can read and join per visit, has no record of either. So today I can see "list → race page" but not "used nearby → race page → official website".

## What this plan adds

Four small records in the site's own visit data, so one visit can be followed end to end. No postcode, location or personal detail is stored — only the choices below.

| Moment | What is recorded |
| --- | --- |
| Postcode search on a monthly list | list type (e.g. half marathons), month, radius, how many races matched (0, 1–2, 3–9, 10+), full or part postcode used (yes/no only) |
| Radius changed or "Try 50 miles" used | list type, month, old and new radius, races matched |
| Nearby cleared | list type, month |
| Click to an official website from a race page | race, link role (race website / race details / entry page), whether the visit came from a monthly list |

The existing Plausible records stay exactly as they are.

## How the result will be judged

Fixed now, so the answer is not shaped after the fact. Reviewed after 14 days of published data, then again at 28 days.

1. Use: share of monthly-list visits that search a postcode.
2. Usefulness of the search: share of searches returning no races; share that widen the radius; share that clear it.
3. Follow-through, nearby users versus everyone else on monthly lists:
   - went on to a race page
   - clicked through to an official website
4. Compared with the 39% baseline above for "list → race page".

Reading rules:
- Volumes are small (about 120 monthly-list visits a week), so the first review describes what happened; it will not claim proof. I will state the counts behind every percentage.
- Runners who type a postcode are already more motivated, so a higher follow-through rate among them shows the box is used by serious visitors, not that the box caused the click.
- An official-website click is a hand-off, not an entry.
- Automated bursts are left out of rates and reported separately.

Decision guide for the 28-day review:
- Fewer than 5% of list visits search, or most searches return nothing: simplify or reposition the box, or widen the default radius.
- Healthy use and follow-through at or above the baseline: keep it and consider the same box on other list pages.
- Many "no races" results in particular areas: that is a coverage lead for the catalogue, not a design problem.

## Steps

1. Add the four records at the exact points where those actions already happen (the nearby box, and the official-link buttons on race pages).
2. Register them so the published site accepts them.
3. Add a small test that the recorded details never include the postcode or coordinates.
4. Check in the preview that each action fires once and nothing fires on page load or when a saved postcode is restored.
5. You publish. Records only start from the published site.
6. Write the baseline, the measures and the review dates into the roadmap.
7. At 14 and 28 days after publishing, ask me to "run the monthly-list review" and I will report against the measures above.

## What stays untouched

- How the nearby box looks and behaves, national counts, and search-engine settings
- Plausible tracking and its event names
- Race data, organiser outreach, reminders

## Technical details

- Events go through the built-in `window.__lovableEvents` pipeline, registered in `.lovable/events.json` (`contains_pii: false`, closed property schemas): `project.month_nearby_search`, `project.month_nearby_radius`, `project.month_nearby_clear`, `project.official_link_click`.
- A thin `trackProject()` helper in `src/lib/analytics.ts` beside the existing Plausible `track()`; calls are placed inside the existing handlers in `src/components/month/MonthNearby.tsx` / `MonthPage.tsx` (submit, radius change, widen, clear) and next to `trackOutboundClick` in `src/routes/events.$slug.tsx`. The storage-restore effect must not emit.
- Result counts are bucketed in a pure function (tested) so exact counts for tiny areas are not stored; `official_link_click` carries `slug`, `destination_role` and no URL.
- "Came from a monthly list" is derived at query time by joining on `session_id` (month-list page view earlier in the same visit), so no extra state is passed between pages.
- Review queries: `page_views` + `custom_events` joined on `session_id`, in 168-hour windows chained across the period; baseline query recorded in the roadmap for reuse.
- Follow the `user-app-events-instrumentation` skill and run the schema check before finishing.

## Optional ideas (not in this plan)

- Record which race card was clicked and its distance from the postcode, to see whether closer races win.
- The same measures for the postcode box on the distance pages.
