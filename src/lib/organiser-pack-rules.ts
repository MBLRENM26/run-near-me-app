/**
 * Pure rules for material an organiser sends in. Every decision carries PACK_RULE so a
 * whole rule version can be found and reversed. No I/O here: the reader supplies text.
 */
export const PACK_RULE = "organiser:rule-v1";

/** Details that may be shown on a race page when the organiser sends them. */
export const PACK_DETAIL_FIELDS = [
  "start_time", "chip_timed", "course_profile", "total_climb_m", "surface", "laps", "cut_off", "min_age",
  "wheelchair_friendly", "buggy_friendly", "dogs_allowed", "canicross", "parking", "public_transport", "ugr_licence",
  "medal", "tshirt", "charity", "fun_run", "on_the_day", "organiser_words",
] as const;
/** Checked against the listing, never written by this rule version. */
export const PACK_CORE_FIELDS = ["race_date", "venue", "entry_link"] as const;
export const PACK_FIELDS = [...PACK_DETAIL_FIELDS, ...PACK_CORE_FIELDS, "entries_status"] as const;
export type PackField = (typeof PACK_FIELDS)[number];
export type Relation = "none" | "same" | "adds" | "contradicts";

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const norm = (s: string) =>
  s.replace(/[\u2018\u2019\u201B]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/[\u2013\u2014]/g, "-")
    .replace(/[\u00A0\s]+/g, " ").trim().toLowerCase();

/** True only when the quoted words really occur in what was sent. */
export function quoteAppears(quote: string, sourceText: string): boolean {
  const q = norm(quote);
  return q.length >= 3 && norm(sourceText).includes(q);
}

export function hasPrice(s: string): boolean {
  return /£\s?\d|\b\d+(\.\d{2})?\s?(gbp|pounds?)\b|\bentry fees?\b|\bprices?\b/i.test(s);
}
export function hasOfferWording(s: string): boolean {
  return /early[\s-]*bird|discount|\d\s?% off|special offer|\bsale\b|rates? appl|save £/i.test(s);
}
const INTERNAL_DOC = /order ref|quantity|pantone|invoice|purchase order|plating|\bproof\b|packaging/i;

/** Day-and-month mentions such as "17 May" or "May 17th". */
export function findDayMonths(text: string): { day: number; month: number }[] {
  const out: { day: number; month: number }[] = [];
  const m = "(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*";
  for (const x of text.toLowerCase().matchAll(new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+(?:of\\s+)?${m}\\b`, "g")))
    out.push({ day: Number(x[1]), month: MONTHS.indexOf(x[2] ?? "") + 1 });
  for (const x of text.toLowerCase().matchAll(new RegExp(`\\b${m}\\s+(\\d{1,2})(?:st|nd|rd|th)?\\b(?!\\s*[:.]\\d)`, "g")))
    out.push({ day: Number(x[2]), month: MONTHS.indexOf(x[1] ?? "") + 1 });
  return out.filter((d) => d.day >= 1 && d.day <= 31 && d.month >= 1);
}
export function findYears(text: string): number[] {
  return [...text.matchAll(/(?<![\d.])(20[2-4]\d)(?![\d.])/g)].map((x) => Number(x[1]));
}

export type ImageKind = "logo" | "photo" | "banner" | "advert" | "course_map" | "document" | "other";
export type ImageReading = { kind: ImageKind; visibleText: string; childrenMainSubject: boolean };
export type ImageDecision =
  | { decision: "published"; mediaKind: "logo" | "photo" | "banner" | "course_map"; reason: string }
  | { decision: "held" | "never"; reason: string };

/** eventDate is the race's confirmed ISO date, or null when we only hold an estimate. */
export function decideImage(r: ImageReading, eventDate: string | null): ImageDecision {
  const t = r.visibleText;
  if (r.kind === "document" || INTERNAL_DOC.test(t))
    return { decision: "held", reason: "Looks like an internal document, not a picture for runners" };
  if (eventDate) {
    const [y, m, d] = eventDate.split("-").map(Number);
    const wrongDay = findDayMonths(t).find((x) => x.day !== d || x.month !== m);
    if (wrongDay) return { decision: "never", reason: `Shows ${wrongDay.day} ${MONTHS[wrongDay.month - 1]}, but this race is on ${d} ${MONTHS[(m ?? 1) - 1]}` };
    const wrongYear = findYears(t).find((x) => x !== y);
    if (wrongYear) return { decision: "never", reason: `Shows ${wrongYear}, but this race is in ${y}` };
  }
  if (hasPrice(t) || hasOfferWording(t)) return { decision: "never", reason: "Shows a price or an offer" };
  if (r.kind === "advert") {
    // Wording baked into a picture goes stale. A short strip naming the race is fine; anything busier is not.
    const busy = t.trim().split(/\s+/).length > 25 || /\b\d{1,2}[:.]\d{2}\b|\b\d{1,2}\s?(am|pm)\b/i.test(t);
    if (busy) return { decision: "never", reason: "Advert with details built in; its details were read instead" };
    return { decision: "published", mediaKind: "banner", reason: "Sent by the organiser; short wording, no date, price or offer" };
  }
  if (r.childrenMainSubject) return { decision: "held", reason: "Children are the main subject of this photo" };
  if (r.kind === "other") return { decision: "held", reason: "Not sure what this picture is" };
  return { decision: "published", mediaKind: r.kind, reason: "Sent by the organiser; nothing on it conflicts with the listing" };
}

export type FactInput = { field: string; value: string; quote: string; relation: Relation };
export type FactContext = {
  sourceText: string;
  /** Race date we hold (ISO) or null when estimated/unknown. */
  eventDate: string | null;
  /** Fields that already show an accepted value on the race page. */
  heldFields: ReadonlySet<string>;
};
export type FactDecision = { decision: "published" | "held" | "never" | "dropped" | "confirmed"; reason: string };

export function decideFact(f: FactInput, c: FactContext): FactDecision {
  if (!(PACK_FIELDS as readonly string[]).includes(f.field)) return { decision: "dropped", reason: "Not a detail we show" };
  const value = f.value.trim();
  if (!value) return { decision: "dropped", reason: "No value" };
  if (!quoteAppears(f.quote, c.sourceText)) return { decision: "dropped", reason: "Its words were not found in what was sent" };
  if (f.field === "entries_status") return { decision: "never", reason: "Entry availability changes too often to show" };
  if (hasPrice(value)) return { decision: "never", reason: "Prices are never shown" };
  if (f.field === "race_date") {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return { decision: "dropped", reason: "Date not clear" };
    if (!c.eventDate) return { decision: "held", reason: `Organiser gives ${value}; we only hold an estimated date` };
    return value === c.eventDate
      ? { decision: "confirmed", reason: "Matches the date we show" }
      : { decision: "held", reason: `Organiser gives ${value}; we show ${c.eventDate}` };
  }
  if (f.field === "venue" || f.field === "entry_link") {
    return f.relation === "contradicts"
      ? { decision: "held", reason: `Differs from what we show: ${value}` }
      : { decision: "confirmed", reason: "Agrees with what we show" };
  }
  if (f.field === "organiser_words") {
    if (value.length > 700) return { decision: "dropped", reason: "Passage too long" };
    if (!quoteAppears(value, c.sourceText)) return { decision: "dropped", reason: "Passage is not word for word" };
    if (hasOfferWording(value)) return { decision: "never", reason: "Passage mentions an offer" };
  }
  if (c.heldFields.has(f.field) && f.relation !== "contradicts")
    return { decision: "confirmed", reason: "We already show this" };
  return { decision: "published", reason: c.heldFields.has(f.field) ? "Organiser's version replaces ours" : "New detail from the organiser" };
}
