import { Link } from "@tanstack/react-router";
import { Calendar, MapPin, Star, ArrowUpRight, Repeat } from "lucide-react";
import { formatDistance } from "@/lib/distance";
import { cn } from "@/lib/utils";
import { getEventImage } from "@/lib/event-images";

export interface EventCardData {
  id: string;
  slug: string | null;
  name: string;
  date_raw: string | null;
  town: string | null;
  county: string | null;
  distance_type: string | null;
  entry_fee: string | null;
  entry_url: string | null;
  organiser_url: string | null;
  is_featured: boolean;
  sort_date?: string | null;
  date_is_estimated?: boolean | null;
  is_recurring?: boolean | null;
  distanceMiles?: number;
}

export function isParkrunEvent(e: Pick<EventCardData, "name">): boolean {
  return e.name.toLowerCase().includes("parkrun");
}

function detailRoute(e: EventCardData): "/parkrun-events/$slug" | "/events/$slug" {
  return isParkrunEvent(e) ? "/parkrun-events/$slug" : "/events/$slug";
}

export function EventCard({ event }: { event: EventCardData }) {
  const photo = event.is_featured ? getEventImage(event.slug) : null;
  const dateLabel =
    event.date_raw ??
    (isParkrunEvent(event)
      ? event.name.toLowerCase().includes("junior")
        ? "Every Sunday at 9:30am"
        : "Every Saturday at 9:00am"
      : null);

  return (
    <article
      className={cn(
        "race-card group relative flex min-h-64 flex-col overflow-hidden rounded-lg border p-5",
        photo ? "race-card-photo border-signal" : "border-border bg-card",
        event.is_featured && !photo && "border-signal",
      )}
    >
      {photo && (
        <>
          <img
            src={photo.image}
            alt={photo.alt}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="race-photo-shade absolute inset-0" />
        </>
      )}
      {event.slug && (
        <Link
          to={detailRoute(event)}
          params={{ slug: event.slug }}
          className="absolute inset-0 z-10 rounded-lg"
          aria-label={event.name}
        >
          <span className="sr-only">{event.name}</span>
        </Link>
      )}
      <div
        className={cn(
          "relative flex min-h-12 flex-wrap items-start justify-between gap-2 border-b pb-3",
          photo ? "border-media-foreground/30" : "border-border",
        )}
      >
        {dateLabel && (
          <div className="flex items-center gap-2">
            <Calendar
              className={cn(
                "h-4 w-4 shrink-0",
                photo ? "text-media-foreground" : "text-muted-foreground",
              )}
            />
            <span
              className={cn(
                "font-display text-xl font-semibold tabular-nums",
                photo ? "text-media-foreground" : "text-foreground",
              )}
            >
              {dateLabel}
              {event.date_is_estimated && (
                <span className="ml-1 font-sans text-xs font-normal">(date TBC)</span>
              )}
            </span>
          </div>
        )}
        {event.is_featured && (
          <span
            className={cn(
              "inline-flex items-center gap-1 text-xs font-semibold",
              photo ? "text-media-foreground" : "text-signal",
            )}
          >
            <Star className="h-3 w-3 fill-current" />
            Featured race
          </span>
        )}
      </div>
      <h3
        className={cn(
          "relative mt-4 font-display text-2xl font-semibold leading-tight",
          photo ? "text-media-foreground" : "text-foreground",
        )}
      >
        {event.name}
      </h3>
      <div
        className={cn(
          "relative mt-3 flex items-start gap-2 text-sm",
          photo ? "text-media-foreground" : "text-muted-foreground",
        )}
      >
        <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
        <span>
          {[event.town, event.county].filter(Boolean).join(", ") || "UK"}
          {event.distanceMiles !== undefined && (
            <span className="font-semibold"> · {formatDistance(event.distanceMiles)}</span>
          )}
        </span>
      </div>
      <div
        className={cn(
          "relative mt-auto flex flex-wrap items-center justify-between gap-2 pt-5 text-sm",
          photo ? "text-media-foreground" : "text-foreground",
        )}
      >
        <div className="flex flex-wrap items-center gap-2">
          {event.distance_type && (
            <span
              className={cn(
                "rounded-sm px-2 py-1 font-semibold",
                photo ? "bg-media-foreground/15" : "bg-secondary",
              )}
            >
              {event.distance_type}
            </span>
          )}
          {event.is_recurring && (
            <span
              className="inline-flex items-center gap-1 text-xs"
              title="This event runs on a recurring schedule — multiple dates available."
            >
              <Repeat className="h-3 w-3" />
              Recurring
            </span>
          )}
        </div>
        {event.slug && (
          <ArrowUpRight aria-hidden="true" className={cn("h-5 w-5", !photo && "text-primary")} />
        )}
      </div>
    </article>
  );
}
