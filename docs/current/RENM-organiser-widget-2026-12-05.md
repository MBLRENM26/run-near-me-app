# Own-race organiser widget

Approved scope: extend the existing widget to multi-race companies and clubs' own events. No payment setup, outreach, new identity records, schema changes or other-project installation.

## Contract

- `/api/public/embed/organiser/{organisation UUID}?theme=light` (or `dark`). The stable UUID avoids ambiguous name/domain matches and stays valid across renamed companies.
- Approved organisation identity, accepted + verified `organises` relationships only. Private relationship lookup is intersected with the public race projection, confirmed future dates, UK geography and existing discovery-link gates.
- Only public name, race slug, date, town and distance are rendered. No contacts, evidence, research or moderation fields leave the reader.
- Organiser portfolios include all eligible races, in date order; no “See all races” link to competing fixtures. Race links retain existing RENM race-page hand-offs and embed attribution. The existing small provider credit is unchanged; this is not a verification badge.
- Offer the pilot to organisations with more than two races. An installed widget continues to work with fewer upcoming races; empty portfolios show the existing empty state. Cached output refreshes within an hour, not instantly.
- Uses the existing iframe snippet helper; fixed-height frames scroll for long portfolios. Light/dark themes remain supported.

## Observed evidence and limitation

Read-only database check on 5 December 2026 found no approved identity with three accepted verified confirmed-future public races. Great Bentley Running Club has one such race and can demonstrate real rendering, but is not a completed multi-race pilot. Do not silently accept candidate links or infer ownership to fill the gap.

Preview example (after publishing, the same path works on the main domain):

`/api/public/embed/organiser/710456ab-a12a-4cab-86ee-231e4fb8c785?theme=light`

```html
<iframe src="https://runningeventsnearme.com/api/public/embed/organiser/710456ab-a12a-4cab-86ee-231e4fb8c785?theme=light" title="Upcoming races" width="100%" height="420" style="border:0;max-width:480px" loading="lazy"></iframe>
```

Next acceptance gate: select a willing multi-race organiser, verify its existing organising links separately, check its own-only portfolio, publish and install on that site with permission. No claim of Google ranking recovery: adoption and race hand-offs can be measured, ranking impact remains a hypothesis.

Validation: 18 organiser/embed/club regression tests passed; preview build OK. Real Great Bentley fixture rendered in light/dark at 1129px and 375px with no overflow or browser errors; its tracked link opened the published race page. Invalid identifiers and the unapproved Go Beyond identity return 404; existing Kent output still renders. This does not verify a multi-race organiser or install on another project.

Rollback: remove the organiser kind, route branch and private reader; existing club/county widgets are unchanged. No data rollback is needed.