# Six race follow-ups from the January–April accuracy pass

Applies the six decisions you verified. Each change is recorded in the edit history with the evidence page and "Mike approved 13 Dec 2026", so any of them can be undone.

## What changes for each race

| Race | Change | What runners see afterwards |
|---|---|---|
| High Lodge Half Marathon Spring, 4 Apr | Mark as cancelled | The race leaves every list and its page stops loading (see note below) |
| Stoke Stampede, 3 Jan | Keep the date. Move the England Athletics entry page from the merged duplicate onto the live listing; keep the organiser homepage as the race website | "Visit race website" plus an entry link that makes no claim about places left |
| Jack Crawford 10K, 14 Mar | Undo the October review that locked the governing-body page in as the organiser link, then store Springburn Harriers' 2027 race page | "View race details" goes to the club's own race page; the governing-body page stays as the entry link |
| Neil McCover Memorial Half, 14 Feb | Store the organiser's 2027 EntryCentral page as the entry link | "Check entries at EntryCentral"; the 10:30 start is added to Race details only if the page quotes it |
| The Lossiemouth Half, 14 Feb | Store the 2027 EntryCentral page as the details link, with a reviewed note that entries were closed when checked | A link labelled as race details, with "EntryCentral showed entries closed when reviewed" — no "Enter" wording |
| Wickersley 10K, 21 Mar | Add the Sheffield Children's Hospital Charity page as the race-information link; entry link unchanged | "View race details" to the charity page; organiser line still reads "Listed organiser: Team Nick — confirmation pending" |

## One thing to know about High Lodge

The site has no "cancelled" notice today: the five races already marked cancelled simply return "page not found". High Lodge will do the same. That is consistent with how cancellations are handled now, but a runner who bookmarked the page gets no explanation. A short "This race has been cancelled" page is listed under Optional ideas rather than added here.

The cancellation is protected once recorded: later imports from the Trail Running Association cannot switch the race back on.

## Order of work

1. Re-open each of the six source pages, copy the exact web addresses, and confirm race name, date and place match the stored listing. Stop on any that no longer matches.
2. High Lodge: record the cancellation with Raw Trails' Enter Now destination (Let's Do This) as the evidence.
3. Jack Crawford: undo the organiser-link review through the existing review tool, confirm the lock is released and the location review is untouched, then store the Springburn Harriers page.
4. Stoke Stampede, Neil McCover, Wickersley: store the links.
5. Lossiemouth: store the link and add the reviewed "entries closed" note.
6. Check every link through the site's link-trust rules so nothing is labelled as open entries or as an organiser's own site when it is not.
7. Open all six race pages and the January–April half-marathon and 10K lists in a browser: correct buttons and wording, High Lodge gone from April, no other race affected.
8. Update the roadmap: remove these six from the open follow-ups.

## Not changing

- Dates, locations, map pins, pictures and accepted race details on all six.
- Stoke Stampede's remaining-places status — not verified, so not stated.
- Lossiemouth's course description — the organiser's own page still describes the old route, so no course wording is published from it.
- Team Nick stays unconfirmed as Wickersley's organiser on the page; the charity page is evidence for a later organiser review, not a public claim.

## Technical details

- Event rows (existing schema only): High Lodge `4123031d…` → `status='CANCELLED'` via `admin_set_event_lifecycle`, plus an `event_edits` row with `changes.status.to='CANCELLED'` so `protect_reviewed_event_lifecycle` holds it. Public reader selects only `ACTIVE/DUPLICATE/HIDDEN`, hence the 404.
- Stoke Stampede `d05ced63…`: `entry_url` ← `https://englandathletics.sport80.com/public/wizard/e/32064` (currently on `1c620e33…`, status DUPLICATE). Only `location_raw` is reviewed on the live row, so no lock applies.
- Jack Crawford `7ae6ff86…`: `review_source_research(cd0daab4-…, 'revert', note, reviewer)` for the `organiser_url` observation only; `location_raw` observation `9ad1e7ee-…` stays applied. Then update `organiser_url`.
- Neil McCover `255bfe83…` and Lossiemouth `7fb2659d…`: both currently have no `organiser_url` and a JustGo `entry_url`; neither has reviewed fields.
- Wickersley `baa01c72…`: `entry_url` is reviewed and stays; `organiser_url` is currently empty. Confirm the charity URL is not emitted as the organiser's site in JSON-LD; if it would be, use a `WAYFINDING_REVIEWS` entry with a details role instead of `organiser_url`.
- Lossiemouth's "entries closed" wording: one new entry in `src/lib/wayfinding-reviews.ts`, pinned to the row id, date and both URLs, following the existing EntryCentral pattern. This is the only code change; existing tests for that file are extended to cover it.
- All other writes are data-only, in one audited transaction, with `event_edits` rows carrying before/after and evidence URLs.

## Optional ideas

- A short public "This race has been cancelled" page for cancelled races, instead of "page not found".
- Add the Neil McCover start time through the organiser-update path so it is quote-backed and undoable.
