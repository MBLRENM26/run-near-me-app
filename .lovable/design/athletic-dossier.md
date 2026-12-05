# Athletic Dossier — first visual application

## Direction

A modern athletics programme: the fixture is the subject, not a sales pitch. Start with the usable race finder, then real upcoming fixtures, then geographical browsing. Keep all discovery rules, data, ordering and organiser actions unchanged.

## Palette

Paper #FAFAF8, ink #252727, muted ink #626968, divider #D6DADA, action blue #175FC1, signal red #B8372D. All implemented as semantic OKLCH tokens, with separate dark-mode values. The pale canvas leads; graphite navigation and blue actions support it. Red marks featured fixtures, not every heading.

## Typography

Barlow Semi Condensed for athletic headings and race dates: a compact, legible rhythm echoing race programmes rather than novelty sports lettering. Source Sans 3 for clear reading and controls. No negative tracking, no decorative mono, no all-caps eyebrows.

## Layout

Left-aligned race finder with a large literal title and unframed search. Existing upcoming fixtures immediately follow. Each card gets a dedicated date register, race name and location; cleared featured photo cards retain their full-photo treatment. Geographical links become understated directory rows, not floating panels.

```text
RENM / full name                   Browse / Community / List
Running events near you.
[Postcode or event name                         Search]
Use my current location          Distance shortcuts
------------------------------------------------------
Upcoming races                  This weekend
[date / race] [cleared featured photo] [date / race]
------------------------------------------------------
Browse by region / city / distance / terrain
```

## Review against the brief

Avoid the dark-canvas single-acid-accent default: the main canvas is light with blue actions and restrained red fixture signals. Avoid the narrow centred SaaS stack: search and fixtures lead on a broad left-aligned grid. Avoid manufactured decorative imagery: only existing cleared race photos remain. No event-data, permissions, schema or ingestion changes.

## Acceptance

Desktop and phone: search works, real fixture cards load, featured image renders, a card opens its race, navigation remains available and text does not overlap. Publishing remains Mike's choice.
