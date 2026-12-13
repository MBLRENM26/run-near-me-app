# Roadmap (19 Oct 2026)

## Nearby monthly lists (approved 12 Dec 2026)
- [x] Add postcode/radius filtering, nearby summaries and tab-session recall to all monthly lists; preserve national totals and metadata.
- [x] Test nearby rules and desktop/mobile journeys: 16 regression tests passed; outward/full postcode, radius, month persistence, invalid postcode, empty range, widen and clear checked.
- [ ] Publish after preview acceptance. Blocker: Mike’s publication.


## Scottish slug inventory repair (approved 7 Dec 2026)
- [x] Paginate global slug ownership and Scotland-scoped identities; 27 regression tests passed, including collisions beyond 1000 rows and later-page failures. Authorised preview rerun saved a successful receipt at 06:41 UTC: 82 fetched, 60 running, 58 written (29 new, 29 updated), two duplicates skipped. Turkey Trot page returned 200 with the correct 13 Dec date and no browser errors. No schema, media or research changes.
- [ ] Publish the inventory repair so the scheduled production sync uses it. Blocker: Mike's publication; the successful rerun has already updated the shared database.

## Own-race organiser widget (approved 5 Dec 2026)
- [x] Add organiser-only embeds using approved identities and accepted verified organising links; public confirmed-future UK race fields only, light/dark themes and tracked hand-offs. 18 tests passed; real Great Bentley output and race-page hand-off checked on desktop/phone, invalid/candidate identities return 404. Preview only; no data/schema changes or payment work.
- [ ] Pilot with a named organiser or club with more than two races. Blocker: no approved identity currently has three accepted verified upcoming races; ownership must be verified rather than inferred. Publication and installation on another site remain separate.

## Athletic Dossier visual refresh (approved 5 Dec 2026)
- [x] Remove the red pip from the header and social-card wordmarks; retain the red corner on standalone icons. Preview refinement; publication remains separate.
- [x] Correct the public header and social card: the approved R supplies the first letter of RENM, joined directly to ENM rather than duplicated beside the name. Desktop/phone navigation preserved; needs another publish after Mike's reported 5 Dec publication.
- [x] Create graphite R logo and social-card examples for Mike's review; checked actual 16/32/64px icon samples. Existing favicon and social assets unchanged.
- [x] Apply the approved graphite R logo to SVG/PNG/ICO favicons and the phone icon, plus the matching social card. Versioned icon links; existing event-specific share photos preserved. Preview only; publication remains separate.
- [x] Finish the remaining public-page copy and directory treatment: runner information, contact/listing/claim/report forms, club details, distance/region/month/weekend/search and specialist/parkrun listings. Removed generic price ranges and unsupported turnaround promises; privacy terms and discovery/submission behaviour unchanged. Verified 66 desktop/phone page visits, real race/report navigation, FAQ and month filters; 22 regression tests passed. Preview only; no real submissions sent.
- [x] Extend the copy check to About, For clubs, For organisers and the running-club directory, including shared About FAQs. Remove filler and guaranteed-traffic/self-service promises; make the filtered club count label accurate. No submission, permissions or data changes.
- [x] Apply the approved Unslop copy pass to the homepage and shared race details: remove repetitive introductions, simplify location wording and use a neutral listing count. Preserve event facts, organiser quotations and the contact line; preview only.
- [x] Apply the chosen direction to the homepage race finder, shared navigation, race cards, typography and race-details layout. Desktop/phone postcode search, real featured race navigation and Baddow details/media verified without browser errors; 30 existing regression tests passed. Presentation only; no race-data or ingestion changes.
- [x] Mike reported publishing the visual refresh and icon assets on 5 Dec; the subsequent visible-header logo addition still needs another publish.

## Organiser updates that publish themselves (approved 3 Dec 2026)
Plan: .lovable/plan/organiser-updates-that-publish-themselves-2026-12-03.md
- [x] 1. Private storage for packs and pictures; publish/undo action; later research cannot override organiser details; 15 rule tests. Not done: applying date/venue/entry-link changes (currently always held), carrying logo/photos to next year's edition, moving the Peninsula photo across
- [x] 2. Automatic reading + rules proven on the Baddow pack 3 Dec: script read (8 details published, 7 confirmed), logo + banner published, advert rejected (17 May vs 16 May), medal sheet held; undo verified. PDFs are held as unreadable for now
- [ ] 3. Race page built in preview (logo, top picture, On the day, From the organiser, Confirmed line); waiting on Mike's look at the Baddow page, then publish. Not done: organiser photos on race cards
- [x] 4. Admin drop box at /admin/organiser-updates (needs publish to use on the live site)
- [ ] 5. Private link per race for organisers + automatic "done" reply
- [ ] 6. Weekly summary email with undo

## Current priority (agreed 6 Nov 2026)
- [x] Evidence-backed initial coverage audit: seven official sources / 15 Kent leads, four absent 2027 edition candidates, eight national missing-pin rows, two Kent duplicate clusters and geography/destination corrections. Read-only results and reusable SQL: docs/current/RENM-coverage-audit-2026-11-06.md. No live changes or old regional imports.
- [x] Design ongoing automated coverage/freshness checks: separate receipt health, national integrity exceptions and Kent calendar discovery, with delta-only private reports and a proposed four-week trial. Design recorded in the audit; no schedule enabled.
- [x] Approved 6 Nov: four Kent editions added, Canterbury/Turkey duplicates audited, Bedgebury/Chatham corrected and Blast venue pinned. Dates/pages/redirects read back; evidence and assertions retained. See docs/current/RENM-coverage-release-2026-11-06.md.
- [x] Scottish runtime fetch binding repaired; regression tests and real 50-row provider read passed, no database writes. Full published importer acceptance is pending publication/next scheduled run.
- [x] Private coverage page and daily-idempotent snapshots implemented; four-calendar weekly Kent lead trial, job 316 daily 08:00 UTC, expiry 4 Dec 2026. Real signed-in first report verified; no automatic event edits or old collector revival.
- [ ] Publish coverage/Scottish/duplicate-fact app changes and verify scheduled coverage receipt plus next Scottish run. Blocker: Mike's publication; schedule points to published app.
- [ ] Resolve seven remaining future missing pins (six originals plus ellenor). Blocker: confirmed usable venue evidence; no approximate town pins.
- [ ] Reconcile older backlog entries with current evidence before treating them as unfinished work; recent Plausible/Bing traffic review is complete, but individual snippet/channel experiments need separate verification.

## Project review 24 Nov 2026 (docs/current/RENM-project-review-2026-11-24.md)
- [x] Warning fixes: admin search escaping, sign-out revokes sessions server-side, linked-record indexes. Public-view caller permissions broke visitor reads; restored the safe owner projection with base-table access still denied on 5 Dec 2026.
- [ ] Low-maintenance mode (2–4 h/week, data correctness only) until the January gate.
- [ ] January 2027 gate: continue/narrow/stop on search visits (~1,100/mo now, target ~2,000), race click-throughs (~400/mo) and one real organiser/club conversation.
- [ ] January gate: widget / calendar-feed pilot (embeddable club/race widget first, calendar feed second); no full pivot.
- Parked to January: enrichment slices, organiser TBC review, Scottish club sites, 233 hidden records, month-summary reuse, course maps, small-engine checks, homelab checker. Snippet test and search check-in closed as superseded.

## Search recovery (agreed 19 Oct, from Plausible weekly report 18 Oct)
- [x] 1. Bing first: property verified + sitemap submitted 19 Oct (query/traffic data empty until Bing crawls — check back in ~1 week); IndexNow ping on new/changed pages (separate approval)
- [x] 2a. Month pages: shared month summary + new layout (weekend strip, region/type filters, weekend groups, related links, <3 races = noindex) — built 19 Oct, needs publish
- [ ] 2b. Later, separately: reuse month summary on region pages, Explorer, MCP; IndexNow on change
- [ ] 3. Google long game, race by race: course maps (agent data), confirmed 2027 editions, verified organisers

## Other open work
- [x] Email update prepared 5 Nov: feature templates preserved, sends and outcome receipts converted, 22 tests passed; previews and unsigned-request rejection verified, reminders return 503. No real email sent; publication remains Mike's decision.
- [x] Approved stale-edition corrections (24 Oct): Brecons start 8 Jan 2027; York December held as unconfirmed; only Exeter Sunday duplicate redirected, Saturday preserved. Audit, rollback and browser acceptance: docs/renm/RENM-stale-edition-corrections-2026-10-24.md.
- [x] Archive six untouched September pilot notices through audited rejection; original evidence retained. Ten structured and 27 later supporting notices preserved.
- [x] Validate uploaded research: 212 evidence rows across 39 races; 73 club matches are plausible candidates, not accepted identities. See docs/renm/RENM-research-staging-preflight-2026-10-19.md.
- [x] Stage rich race facts — 212 assertions / 39 races privately imported and read back through signed-in admin; no event projection. Public fact acceptance/display remains separate approval.
- [x] Add monthly host-club links from existing accepted verified relationships — tested and preview-checked (24 clubs in Nov 2026); needs publish.
- [x] Scottish Athletics import (approved 26 Oct): three bounded page retries with 30-second timeouts; existing active Monday job moved to 05:30 UTC and read back. Retry code requires publish; no maintenance-window cause asserted.
- [x] Publish pending changes — published 21 Oct: race facts box on live event pages, month-page layout, host-club links, IndexNow daily ping verified live
- [x] Review flagged older security-definer view: restored the deliberate safe projection on 5 Dec 2026 after visitor permission errors; public fields only, base records remain private.
- [ ] Homelab checker script — Mike's homelab; needs CHANGE_FEED_SECRET
- [ ] Stage enrichment-agent results (dead sites, club-hosted races, verified organisers, course maps) slice by slice
- [ ] Organiser TBC/Unknown review; Scottish club websites; 233 hidden records

- [ ] Search traffic check-in ~31 Oct 2026 (Google + Bing only; Plausible dropped): compare GSC (baseline 24 Sep–21 Oct: 60 clicks, 7,435 impr, pos 16.4; 26 Sep–23 Oct: 63 / 7,422) and Bing (20–23 Oct: 76 clicks, 3,291 impr); check month-page views/clicks since race pages gained "More races in [month]" links (26 Oct). Blocked on: time.

- [ ] Search snippet test (shipped 24 Oct 2026): race pages now show checked facts in Google title/description. Baseline: Great Bentley Half 2027 462 impr / 1 click (pos 9.2); Petts Wood 10K query 374 impr / 1 click (pos 7.8); Carnethy Skyloop 181 / 1. Compare at ~31 Oct and ~7 Nov.

- [ ] Smaller search engines (24 Oct 2026): Brave finds the site for "runningeventsnearme" but not for 4 race-name searches (Great Bentley, Adnams, Petts Wood, Carnethy); Mojeek showed nothing (may be blocking automated checks). Robots file allows all crawlers. Recheck ~31 Oct. Yandex Webmaster: waiting on Mike's verification code.
- [x] Region × distance month breakdown + postcode box; flat half marathons page (26 Oct)

## January–April 2027 half-marathon and 10K accuracy pass (13 Dec 2026)

Done: 5 distance labels corrected, 4 double listings merged, 8 locations/pins filled, 5 official pages added, Kent Spring licence state recorded. All audited in `event_edits`.

Open, waiting on Mike:
- High Lodge Half Marathon Spring (4 Apr): two booking/listing sites mark this edition cancelled; Raw Trails' own page still lists it. Confirm before changing status.
- Stoke Stampede (3 Jan): organiser site footer still says the 2027 date is not set; the England Athletics licence gives 3 Jan. Confirm.
- Jack Crawford 10K: official page is https://www.springburnharriers.co.uk/jack-crawford-10k-2027/ but the stored link is a reviewed, protected value; needs the review reversed in Sources and race research first.
- Neil McCover Half and Lossiemouth Half: organiser pages still describe the previous edition, so not linked. Wickersley 10k: no organiser-owned site found.
- Optional: make monthly lists read "half" and distance text when only a surface label exists; repeat the audit for 5K, 10-mile and marathon lists.

## Monthly-list follow-through measurement (set 13 Dec 2026)

Question: do runners use "Races near you" on monthly lists, and do they go on to race pages and official websites?

- Baseline, 6–13 Dec 2026 (mostly before the box): 121 visits included a monthly list; 47 (39%) went on to a race page; 56 clicked something on the list.
- Records added (published site only, no postcode or coordinates): `project.month_nearby_search`, `project.month_nearby_radius`, `project.month_nearby_clear`, `project.official_link_click`.
- Measures: share of list visits that search; share of searches with no races, widened, cleared; race-page and official-website follow-through for nearby users vs other list visits, against the 39% baseline.
- Reading rules: state counts behind every percentage; describe, do not claim cause; a click is a hand-off, not an entry; leave automated bursts out of rates.
- Open: needs publishing. Reviews due 14 and 28 days after the publish date — Mike asks for "the monthly-list review".
- 28-day guide: under 5% searching or mostly empty results → simplify, move or widen the default; healthy use at or above baseline → keep and consider other lists; clusters of empty results → catalogue coverage lead.
