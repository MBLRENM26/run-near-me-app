# Organiser updates: one safe way to change a listing

## Why this matters

Organisers are now replying and asking for changes. Today there are two separate ways to change a listing, and neither fits "the organiser told me":

- The race edit screen changes the basics (date, place, links). I checked: it can refuse a date change when checked details are attached to the old date (this is what blocked the Peninsula 13.1 move), and a later weekly import can put back anything that is not specifically protected.
- The race details box (start time, parking, course and so on) only accepts researched facts uploaded as files, each needing a web page and a quote. An email from the organiser has no place to go.

If each reply is handled by hand in two places, changes will be lost, undone by imports, or impossible to trace. This plan gives every organiser reply one route in.

## What you will get

1. **One "Organiser update" screen per race** (private, in admin)
   - Open the race, press "Organiser update".
   - Paste what the organiser wrote, pick who it came from and the date.
   - Tick and fill only what they changed: date, start time, venue, entry link, website, distances, and the 15 race details already shown on race pages.
   - Save once. The race page updates straight away. No approval step, because the organiser is the best source there is.

2. **Organiser's word wins and sticks**
   - Anything an organiser gave us beats what research or imports say.
   - Weekly imports and later research cannot quietly overwrite it. If they disagree, the organiser's version stays and the disagreement appears in your existing exceptions list.
   - A date change is handled in the same save, without the "not allowed" block.

3. **Every change can be traced and undone**
   - Each update keeps what was said, when, by which organisation, and what the listing showed before.
   - One "Undo this update" button puts the listing back.

4. **Tied to this year's race**
   - Details are attached to the edition they were given for. When next year's race is added, they are shown to you as "confirm for next year" rather than copied across as fact. That gives you a natural reason to write to the organiser again.

5. **A reply ready to send**
   - After saving, the screen shows a short reply you can copy: what changed, the link to their page, and the race list code for their own website. The app sends nothing itself.

6. **Pictures and graphics from organisers**
   - Today only one race photo exists (Peninsula 13.1), and it is built into the site by hand and shows on the race card only. That will not cope with organisers sending pictures.
   - In the same "Organiser update" screen you can add what they sent, and say what each one is: **photo**, **logo**, **course map or route graphic**, or **poster / flyer**.
   - Each type has one fixed place, so pages stay tidy whatever arrives:
     - Photo: the race card and the top of the race page.
     - Logo: small, beside the race name.
     - Course map or route graphic: in the race details, under the course information.
     - Poster / flyer: not shown as a picture (they go out of date and are hard to read on a phone). You copy any useful facts from it into the race details instead, and it is kept on file as evidence.
   - Every picture needs one tick: "the organiser sent this for their listing". Without it, it is stored but not shown.
   - Pictures are resized automatically, need a short description for people who cannot see them, and can be taken down with one click.
   - A photo or logo stays with the race for future years. A course map is tied to the year it was sent for.

7. **Shown on the race page**
   - A short line next to "Data last checked": "Confirmed by the organiser, December 2026".

## What stays out

- No organiser login or self-service editing. You stay the gatekeeper.
- No prices or "entries open / sold out" on pages (existing rule).
- No pictures taken from organisers' websites or made by AI; only ones they send you (existing rule).
- No galleries, videos or free-text descriptions written by organisers in this step.
- No automatic emails.
- The public contact form stays as it is; messages from it are entered through the same screen.

## Build order

1. Confirm by test exactly which fields an import can currently overwrite after a hand edit, and record the result.
2. Private storage for organiser updates, and the single save / undo action.
3. Rules: organiser beats research and imports; edition binding; disagreements go to the exceptions list. Small tests for each rule.
4. The admin screen and the copy-ready reply.
5. Pictures: storage, the four types and their places on the page. I will show you a mock-up of a race page with a photo, logo and course map before it goes live.
6. The "Confirmed by the organiser" line on race pages.
7. Enter the 4 to 5 replies you already have as the first real use, check each page, then publish.

Size: about three to four working sessions. Steps 1 to 4 are private and change nothing a visitor sees until you save an update.

## Technical details

- New private append-only table `organiser_updates` (event, received date, channel, organisation name, message excerpt, applied changes with before/after, reversed-at). Service-role only, no public or signed-in read; contact names and emails are optional and never leave the server.
- New database function `apply_organiser_update` that, in one transaction: writes core field changes through the same checked path as `update_admin_event_checked`; records them in `event_reviewed_fields` so the existing `zz_protect_event_reviewed_fields` trigger defends them against imports; re-binds the reviewed occurrence and the affected `race_research_assertions.occurrence_snapshot` when the date moves; writes `event_edits`. A matching `reverse_organiser_update` restores the prior state.
- `event_reviewed_fields.observation_id` currently must point at a research observation. Add a nullable `organiser_update_id`, require exactly one of the two, and adjust `event_review_conflicts` and the two protection triggers to accept either.
- Race details reuse `race_research_assertions` / `race_research_fact_reviews`: add `origin` (`research` or `organiser_direct`) to `race_research_batches`; one batch per organiser update. No web page or quote is required for `organiser_direct`; the pasted message is the evidence.
- Extend `src/lib/research-auto-review.ts` with rule version `auto:rule-v3`: `organiser_direct` facts auto-accept, supersede differing research facts for the same edition, and are never superseded by research; a later differing research fact becomes a "needs you" exception. `entries_status` and `course_map_url` stay excluded from public display.
- New pure module `src/lib/organiser-update.ts` (field allowlist, precedence, edition binding, reply text) with tests; server functions in `src/lib/organiser-update.functions.ts` behind the existing admin session check; route `/admin/events/$id/organiser-update` plus a list of recent updates.
- Public read: extend the existing accepted-facts reader in `src/lib/events.functions.ts` to return only a boolean and month for "confirmed by organiser"; no names, messages or contacts.
- Pictures: a storage bucket for organiser media plus a private `event_media` table (event or series key, kind, file path, alt text, permission confirmed, organiser update id, edition date for course maps, removed-at). Uploads go through an admin-only server function that checks type and size and resizes; only rows with permission confirmed and not removed are readable publicly, through a narrow reader that returns file URL, kind and alt text only. `getEventImage` in `src/lib/event-images.ts` becomes a lookup over this data, with the Peninsula 13.1 photo moved across so there is one path. Race page and card reserve the picture's space so the page does not jump.
- Tests: organiser value beats research; import cannot overwrite an organiser-supplied field; date move keeps accepted details; undo restores everything; prices and entry status are rejected; next edition does not inherit; a picture without the permission tick is never returned publicly; a poster is never returned publicly.
- AGENTS.md: one rule recording that organiser-supplied changes go only through this path.

## Optional ideas

- A private outreach log (contacted, replied, updated) per organisation, so the January review can count real conversations.
- A short "what changed" note on the race page.

## Open question

Showing organiser pictures on race pages goes beyond what was agreed before (photos on featured race cards only). Approving this plan approves photos, logos and course maps on any race whose organiser has sent them.
