# January–April 2027 half-marathon and 10K accuracy pass

## What the audit found

Scope checked: 158 active half-marathon and 10K races dated 1 January – 30 April 2027 (39 / 44 / 52 / 23 by month). No race in scope has an estimated date, and none sits outside the UK.

The gaps fall into five groups.

### 1. Races missing from the monthly lists they belong on (5)

Three Kent races carry the label "half" instead of the standard "half-marathon" label, so the half-marathon monthly lists skip them:

- Dartford Half Marathon, 10k & Junior Race — 21 Feb
- ellenor Half Marathon & 10k — 14 Mar
- Kent Spring Marathon & Half Marathon — 18 Apr

Two races have a surface label but no distance label, so the 10K lists skip them even though their distance text says 10K:

- Sport in Action Carlisle Resolution Runs (5K, 10K) — 17 Jan
- Buchlyvie10k (10 km) — 30 Jan

### 2. Likely double listings (4 pairs)

Same date, same town, same distance:

- Stoke Stampede 2027 / Stoke Stampede — 3 Jan
- Blackmore Vale Half Marathon 2027 (two records) — 7 Feb
- Dartford Half Marathon, 10k & Junior Race / RunThrough Dartford Half Marathon & 10k — 21 Feb
- RunThrough Richmond Park Half Marathon & 10k 2027 / Richmond Park HM 2027 — 28 Mar

Two other same-day pairs are separate events and stay as they are (Hospice Half Marathon and its relay; RunThrough Olympic Park and Regents' Park 10K).

### 3. Missing location details (8)

- No town or county: Standish Hall Trail Race (20 Feb), High Lodge Half Marathon Spring (4 Apr)
- No county: Neil McCover Memorial Half (Kirkintilloch), The Lossiemouth Half, Jack Crawford 10K (Glasgow), Alloa Half Marathon, Moray Road Runners 10k (Miltonduff)
- No map pin: ellenor Half Marathon & 10k (Gravesend)

### 4. No official website on record (9)

- No link at all: Love to Run Manchester Heaton Park (7 Feb), Love to Run Newcastle Valentines (14 Feb), Muddy Boots 10K and Fun Run (28 Feb), Blymhill Shotgun 10k (11 Apr)
- Only a governing-body or booking page: Neil McCover Memorial Half, The Lossiemouth Half, Jack Crawford 10K, Moray Road Runners 10k, Wickersley 10k

### 5. Left alone on purpose

- Halifax Urban Trail ("Just over 10K") and the Scottish National Cross Country Championships (10 km is one age-group distance) are not 10K races and stay off the 10K lists.
- Tissington Trail Half & 10k and the Tempo Winter Series already appear correctly.

## Steps

1. Fix the five mislabelled races so they appear on the right monthly lists. This needs no outside evidence: the race name and stored distance text already state the distance.
2. For each of the four suspected double listings, compare both records against the organiser's own page. Where they are the same race, keep the record with the richer verified details (pictures, accepted facts, featured status) and mark the other as a duplicate that redirects to it. Where evidence is unclear, leave both and report it.
3. Fill the missing towns, counties and the one map pin, each checked against the organiser or governing-body page first — the same approach as the five January fixes.
4. Look up the organiser's own website for the nine races without one. Add it only when the page clearly belongs to that race and that edition; otherwise leave the listing unchanged and report it.
5. Record every change in the edit history with before/after values and the evidence link, so each one can be reversed.
6. Check the affected race pages and the January–April half-marathon and 10K monthly lists in the browser, and report the new counts per month.
7. Report back: what changed, what was left and why.

## What stays untouched

- Dates, entry fees, entry status, pictures and accepted organiser facts
- Races outside January–April, and distances other than half marathon and 10K
- Organiser outreach, reminders and the parked widget
- Page design and search-engine settings

## Technical details

- Data-only changes through audited statements against `events`, with one `event_edits` row per event (`changes` holding before/after and evidence URLs), matching the 12 December location corrections. No schema change, no code change.
- Step 1: replace `half` with `half-marathon` in `distance_tags` for the three `manual-verified-coverage` rows; add `10k` (and `5k` for Carlisle) to the two rows whose `distance_tags` is empty while `terrain_tags` is set. Cause confirmed in code: `rowMatches` in `src/lib/month-page.functions.ts` uses tags only once any distance or terrain tag exists, and `distanceKeyToTagQuery` accepts only `half-marathon` / `10k`.
- Step 2: use the existing `admin_set_event_lifecycle` path / `duplicate_of` so redirects and the same-date alias rule for accepted facts keep working; check `event_media`, accepted assertions and `is_featured` on both rows before choosing the survivor. The reviewed-field protection trigger may block a row with accepted research; if so, report rather than bypass.
- Steps 3–4: respect `protect_event_reviewed_fields`; new `organiser_url` values must pass `classifyEventLink` as organiser-owned so the races clear `hasDiscoverableLink`.
- Verification: Playwright on the affected `/events/{slug}` pages and the eight month lists; compare list counts before and after.

## Optional ideas (not in this plan)

- Make the monthly lists fall back to the distance text when a race has a surface label but no distance label, and treat "half" as "half-marathon", so future imports cannot hide races the same way. This touches the three month-count paths that must stay in step, so it is a separate, tested change.
- Run the same audit for 5K, 10-mile and marathon lists.
