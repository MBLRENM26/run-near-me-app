import { haversineMiles } from "./distance";

export type MonthLocation = { lat: number; lng: number; postcode: string };
export const MONTH_RADII = [10, 25, 50, 100] as const;
export type MonthRadius = (typeof MONTH_RADII)[number];

/** View-only filter; never changes national eligibility or metadata. */
export function filterMonthNearby<T extends { lat: number | null; lng: number | null }>(
  events: T[], point: MonthLocation | null, radius: number,
): { events: (T & { distanceMiles?: number })[]; missing: number } {
  if (!point) return { events, missing: 0 };
  let missing = 0;
  const nearby: (T & { distanceMiles?: number })[] = [];
  for (const event of events) {
    if (event.lat == null || event.lng == null || !Number.isFinite(event.lat) || !Number.isFinite(event.lng)) {
      missing++;
      continue;
    }
    const distanceMiles = haversineMiles(point.lat, point.lng, event.lat, event.lng);
    if (distanceMiles <= radius) nearby.push({ ...event, distanceMiles });
  }
  return { events: nearby, missing };
}

export type MonthNearbyAction = "search" | "radius" | "clear" | "restore";

/** Coarse result size, so exact counts for small areas are never recorded. */
export function matchedBucket(count: number): "0" | "1-2" | "3-9" | "10+" {
  if (count <= 0) return "0";
  if (count <= 2) return "1-2";
  if (count <= 9) return "3-9";
  return "10+";
}

/**
 * Properties for the nearby usage records. Built only from the list, month,
 * radius and a result bucket: the postcode and coordinates never leave the page.
 */
export function nearbyUsageProps<T extends { lat: number | null; lng: number | null }>(
  list: string, month: string, events: T[], point: MonthLocation, radius: number,
) {
  return {
    list, month, radius,
    matched: matchedBucket(filterMonthNearby(events, point, radius).events.length),
    full_postcode: /\s|^[A-Za-z]{1,2}\d[A-Za-z\d]?\d[A-Za-z]{2}$/.test(point.postcode.trim()),
  };
}
