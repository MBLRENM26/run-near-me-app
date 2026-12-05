import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

/** Short, at-a-glance facts shown as stat badges across the top. */
const BADGE_FIELDS: [string, string][] = [
  ["start_time", "Start"],
  ["cut_off", "Cut-off"],
  ["min_age", "Min age"],
  ["chip_timed", "Chip timed"],
  ["ugr_licence", "Licence"],
  ["total_climb_m", "Climb"],
  ["surface", "Surface"],
  ["laps", "Laps"],
];

/** Longer, descriptive facts grouped into short briefing sections. */
const PROSE_GROUPS: { title: string; fields: [string, string][] }[] = [
  { title: "The course", fields: [["course_profile", "Course"]] },
  {
    title: "Who can run",
    fields: [
      ["wheelchair_friendly", "Wheelchairs"],
      ["buggy_friendly", "Buggies"],
      ["dogs_allowed", "Dogs"],
      ["canicross", "Canicross"],
    ],
  },
  {
    title: "On the day",
    fields: [
      ["fun_run", "Fun run"],
      ["medal", "Medal"],
      ["tshirt", "T-shirt"],
      ["on_the_day", "At the venue"],
      ["charity", "Charity"],
    ],
  },
  {
    title: "Getting there",
    fields: [
      ["parking", "Parking"],
      ["public_transport", "Public transport"],
    ],
  },
];

/** Values longer than this collapse behind a "Read more" toggle. */
const LONG_VALUE_CHARS = 160;

function show(field: string, v: string) {
  const t = v.trim().toLowerCase();
  if (["true", "yes"].includes(t)) return field === "chip_timed" ? "Yes" : "Allowed";
  if (["false", "no"].includes(t)) return field === "chip_timed" ? "No" : "Not allowed";
  if (field === "total_climb_m" && /^\d+(\.\d+)?$/.test(t)) return `${v} m`;
  const pretty = v.replace(/_/g, " ").trim();
  return pretty.charAt(0).toUpperCase() + pretty.slice(1);
}

export function formatLastChecked(iso: string): string {
  return iso ? iso.slice(0, 10).split("-").reverse().join("/") : "";
}

function ProseFact({ field, label, value }: { field: string; label: string; value: string }) {
  const text = show(field, value);
  const isLong = text.length > LONG_VALUE_CHARS;
  const [expanded, setExpanded] = useState(false);
  return (
    <p className="text-sm leading-relaxed text-foreground">
      <span className="font-medium">{label}: </span>
      <span className={isLong && !expanded ? "line-clamp-3" : undefined}>{text}</span>
      {isLong && (
        <Button
          type="button"
          onClick={() => setExpanded((x) => !x)}
          variant="link"
          className="ml-1 h-auto p-0 font-medium text-primary hover:underline"
        >
          {expanded ? "Show less" : "Read more"}
        </Button>
      )}
    </p>
  );
}

/** Race facts data as loaded by the event page loader (server-side, accepted facts only). */
export type RaceFactsProps = { facts: { field: string; value: string }[]; lastChecked: string };

/** Renders the race details briefing only when the race has accepted facts; null otherwise. */
export function RaceFactsSection({ facts }: { facts: RaceFactsProps }) {
  const row = new Map<string, string>();
  for (const f of facts.facts) {
    row.set(
      f.field,
      row.has(f.field) && row.get(f.field) !== f.value
        ? `${row.get(f.field)}; ${f.value}`
        : f.value,
    );
  }

  const badges = BADGE_FIELDS.filter(([k]) => row.has(k));
  const groups = PROSE_GROUPS.map((g) => ({
    ...g,
    items: g.fields.filter(([k]) => row.has(k)),
  })).filter((g) => g.items.length);

  if (!badges.length && !groups.length) return null;
  return (
    <section className="mt-8 border-b border-border pb-6">
      <p className="text-sm text-muted-foreground">What you need to know</p>
      <h2 className="mt-1 font-display text-3xl font-semibold text-foreground">Race details</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Look out for announcements about changes, updates or amendments to this event.
      </p>

      {badges.length > 0 && (
        <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 border-y border-border py-5 sm:grid-cols-4">
          {badges.map(([k, label]) => {
            const value = row.get(k);
            if (value === undefined) return null;
            return (
              <li key={k} className="min-w-0">
                <span className="block text-sm text-muted-foreground">{label}</span>
                <span className="mt-1 block break-words font-display text-xl font-semibold text-foreground">
                  {show(k, value)}
                </span>
              </li>
            );
          })}
        </ul>
      )}

      <div className="mt-6 grid gap-x-8 gap-y-6 sm:grid-cols-2">
        {groups.map((g) => (
          <div key={g.title} className="min-w-0">
            <h3 className="mb-2 font-display text-xl font-semibold text-foreground">{g.title}</h3>
            <div className="space-y-1.5">
              {g.items.map(([k, label]) => {
                const value = row.get(k);
                return value === undefined ? null : (
                  <ProseFact key={k} field={k} label={label} value={value} />
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/** The organiser's own words, shown exactly as sent and clearly marked. */
export function OrganiserWords({ facts }: { facts: RaceFactsProps }) {
  const words = facts.facts.find((f) => f.field === "organiser_words")?.value;
  if (!words) return null;
  return (
    <figure className="mt-6 border-y border-border py-5">
      <figcaption className="font-display text-xl font-semibold text-foreground">
        From the organiser
      </figcaption>
      <blockquote className="mt-2 max-w-2xl text-base leading-relaxed text-foreground">
        {words}
      </blockquote>
    </figure>
  );
}

export function formatConfirmedMonth(iso: string): string {
  return iso
    ? new Date(iso).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" })
    : "";
}

export function RaceFactsContactLine() {
  return (
    <p className="text-sm text-muted-foreground">
      We will add further updates when available.{" "}
      <Link to="/contact" className="underline text-foreground">
        Contact us
      </Link>{" "}
      if you have more information about this event.
    </p>
  );
}
