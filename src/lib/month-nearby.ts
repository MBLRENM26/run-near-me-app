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
