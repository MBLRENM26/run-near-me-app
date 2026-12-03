# Organiser updates that publish themselves

## Feasibility first: what the Baddow Races pack shows

I read all five files and compared them with what we hold for Rotary Baddow 10 Mile Road Race (16 May 2027).

| File | What it is | Can it be handled without you? |
|---|---|---|
| Publicity script (Word) | Date, venue and postcode, licence, chip timing, 10 mile + 2 mile fun run, medal, T-shirt, dogs welcome on the fun run, charity, website | Yes. Every fact is in plain text and can be read and checked automatically. The date matches ours. |
| 2027 logo | Clean logo | Yes. |
| Banner | Race name, distances, "Enter now at baddowraces.co.uk" | Yes, as the picture at the top of the page. No date or price on it. |
| Early bird advert | Two crowd photos with "Sunday 17 May" and early-bird text | Must not be shown. 17 May is last year's date; this year is 16 May. A tired human would miss that; a rule that reads the text in every picture will not. |
| Medal | Factory proof with order number and quantity 750 | Not as it is. It is an internal order sheet. This is the one item that needs a person, or a request for a real photo. |

Verdict: four of five handled automatically, one flagged, and the automatic check caught a wrong date that manual pasting could have published. So yes, this can be automated, and it is safer automated than by hand, provided three things are true:

1. **We know it came from the organiser.** This is the one thing software cannot guess from a file. It is solved by where the pack arrives from (below), not by you checking.
2. **Nothing is published that the files do not literally say.** Each fact must point to the exact words it came from, and the system confirms those words are really there. No rewriting, no guessing.
3. **You can undo anything in one click**, after the fact, instead of approving before.

Other things I confirmed:
- There is currently no way for a file from an organiser to enter the site. The two existing routes are hand-editing a race, and uploading research spreadsheets.
- A public "report a change" page already exists on each race, but it takes no files and waits for you.
- A hand edit can be put back by a later weekly import unless it is specifically protected.
- Only one race photo exists today, added by hand.
- The pack contains things we have no place for yet: medal, T-shirt, charity, family fun run, what is on at the venue.
- I cannot confirm that the site can receive forwarded emails directly, so the plan does not rely on that.

## How it will work

```text
Organiser gets your email  ->  clicks their private link  ->  drops files / types a note
                                        |
                          read, match, check automatically
                                        |
            passes the rules  ----------+----------  something does not add up
                    |                                        |
          published straight away                    held, one line telling you why
                    |
     organiser gets "done, here is your page"      weekly summary to you, undo on each item
```

1. **A private link for each race, in your outreach email.** "Anything to add or change? Send it here." No account, no password. Because the link is sent only to the address on their official website, what arrives through it is treated as the organiser's word. This removes you from the intake entirely.
2. **A drop box for replies already in your inbox.** Drag the email and its attachments in. No typing, no ticking.
3. **Automatic reading.** Text and pictures are read; facts are pulled out with the exact words they came from; each picture is sorted into logo, photo, banner, advert or internal document.
4. **Automatic publishing when the rules pass:**
   - New details and details that agree with ours: published.
   - A change to date, venue or entry link: published only if their website says the same; otherwise held.
   - Logo, clean photo, banner: published, each in a fixed place on the page.
   - Any picture showing a date or year that differs from this race, a price, or offer wording: never shown; its facts are still read and checked.
   - Internal documents, and photos where children are the main subject: held.
   - Prices and "entries open / sold out": never published (existing rule).
5. **Organiser's word sticks.** Imports and later research cannot overwrite it. A disagreement goes to your exceptions list.
6. **More to say about a race.** New details: medal, T-shirt, charity supported, family or fun run, what is on at the venue. Plus an optional short "From the organiser" passage in their own words, clearly marked, never rewritten.
7. **You see results, not requests.** A weekly email: what was published, what was held and why, with undo. Race pages show "Confirmed by the organiser, December 2026".
8. **Tied to this year.** Facts and course maps belong to the edition they were sent for; logo and photos carry forward.

## Where you are still needed

- The held items only. On the Baddow pack that is one: the medal sheet.
- Sending the outreach emails (now with the private link).

## Build order

1. Private storage for packs and pictures; the single publish and undo action; protection from imports. Tests.
2. Automatic reading and the publishing rules, proven on the Baddow pack: the result must be four published, advert rejected for the wrong date, medal held.
3. Race page: logo, top picture, new details, "From the organiser", "Confirmed by the organiser". I will show you a mock-up of the Baddow page before it goes live.
4. Drop box in admin, so the four or five replies you already have go through.
5. Private link for organisers, added to your outreach wording, and the automatic "done" reply.
6. Weekly summary email with undo.

Size: about five working sessions. Steps 1 to 4 let you clear today's replies; 5 and 6 take you out of the loop.

## What stays out

- No organiser accounts or dashboards. The private link only sends things in.
- No pictures taken from websites or made by AI. Pictures are shown as sent or not at all.
- No prices, no automatic outreach.

## Decisions this plan asks you to make

- It reverses two earlier rules: photos only on featured race cards, and no organiser self-service. Approving the plan approves organiser pictures on any race, and a send-only private link.
- It introduces publish first, undo later for organiser-sent material.

## Technical details

- Tables (service-role only, no public or signed-in read): `organiser_packs` (event, channel, token id, sender, received at, raw text, status), `organiser_pack_items` (file path, kind, extracted text, decision, reason), `organiser_links` (hashed token, event, expiry, revoked), `event_media` (event or series key, kind, path, alt text, edition date, removed at). Private storage bucket for originals; a public one for approved, resized pictures only.
- Reading: Lovable AI through `@lovable.dev/ai-gateway` (not yet installed; `LOVABLE_API_KEY` is present) with a strict JSON schema limited to an allowlist of fields. Server-side only. Every fact carries a quote; a pure checker confirms the quote occurs verbatim in the extracted text, otherwise the fact is dropped. Word files are converted to text on the server; picture text comes from the same model and is checked by pure rules for dates, years, prices and offer words.
- Pure, tested module `src/lib/organiser-pack-rules.ts` decides publish / hold / never per item, with a rule version stored on every decision so a whole rule can be reversed, as in `research-auto-review.ts`.
- Facts are written to `race_research_assertions` under a batch with new `origin = 'organiser_direct'`; auto-review gains `auto:rule-v3`: organiser facts accept, supersede differing research for the same edition, and are never superseded by research. New fields added to the allowlist and `RaceFactsBox`.
- Core fields go through one database function that reuses the checked admin path, records `event_reviewed_fields` (new nullable `organiser_pack_id`; exactly one of it or `observation_id`), re-binds the occurrence on a date move, and writes `event_edits`. A matching reverse function. The two protection triggers and `event_review_conflicts` are adjusted to accept either source.
- Website cross-check for date, venue and entry link reuses the bounded fetch helper pattern; a failed fetch means hold, never publish.
- Public intake route `/u/$token` posts to a server route under `src/routes/api/public/`, with token check, file type and size limits, and the existing submission rate limiter. Tokens are stored hashed, expire, and can be revoked.
- `getEventImage` becomes a lookup over `event_media`; the Peninsula 13.1 photo moves across. Pictures reserve their space on the page.
- Emails use the existing managed sender and receipt adapter; a failed email never blocks publishing.
- Tests, from the Baddow pack: advert date mismatch is rejected; a fact without a verbatim quote is dropped; a price is never published; an import cannot overwrite an organiser field; undo restores the page; an expired or revoked link is refused; held items are never readable publicly.
- AGENTS.md: one rule that organiser-sent changes go only through this path.

## Optional ideas

- Pick up replies from a label in your mailbox automatically, if your mailbox can be connected.
- Apply the same publish first, undo later approach to the other queues that wait on you (listing submissions, change reports, club claims).
