import { describe, expect, it } from "vitest";
import { filterMonthNearby } from "./month-nearby";
import { haversineMiles } from "./distance";
const point = { lat: 51.5, lng: 0, postcode: "DA9" };
const near = { id: "near", lat: 51.5, lng: 0.1 };
const far = { id: "far", lat: 54, lng: -2 };
describe("monthly nearby filtering", () => {
  it("keeps in-range races and excludes out-of-range races", () => {
    expect(filterMonthNearby([near, far], point, 25).events.map(e => e.id)).toEqual(["near"]);
  });
  it("includes the exact radius boundary but not a point beyond it", () => {
    const miles = haversineMiles(point.lat, point.lng, near.lat, near.lng);
    expect(filterMonthNearby([near], point, miles).events).toHaveLength(1);
    expect(filterMonthNearby([near], point, miles - 0.001).events).toHaveLength(0);
  });
  it("counts unmeasurable races without treating missing coordinates as zero", () => {
    const result = filterMonthNearby([{ lat: null, lng: 0 }, { lat: 51, lng: null }, near], point, 25);
    expect(result.missing).toBe(2);
    expect(result.events).toHaveLength(1);
  });
  it("leaves the full list unchanged without a postcode", () => {
    const events = [near, far, { id: "unknown", lat: null, lng: null }];
    expect(filterMonthNearby(events, null, 25)).toEqual({ events, missing: 0 });
  });
});

import { matchedBucket, nearbyUsageProps } from "./month-nearby";

describe("nearby usage records", () => {
  it("buckets result counts", () => {
    expect([0, 1, 2, 3, 9, 10, 250].map(matchedBucket)).toEqual(["0", "1-2", "1-2", "3-9", "3-9", "10+", "10+"]);
  });
  it("never includes the postcode or coordinates", () => {
    const point = { lat: 53.7997, lng: -1.5492, postcode: "LS1 4AP" };
    const props = nearbyUsageProps("half-marathon", "2027-03", [{ lat: 53.8, lng: -1.55 }, { lat: 51.5, lng: -0.1 }, { lat: null, lng: null }], point, 25);
    expect(props).toEqual({ list: "half-marathon", month: "2027-03", radius: 25, matched: "1-2", full_postcode: true });
    const text = JSON.stringify(props);
    for (const secret of ["LS1", "4AP", "53.79", "-1.54"]) expect(text).not.toContain(secret);
    expect(nearbyUsageProps("all", "2027-03", [], { ...point, postcode: "M1" }, 10)).toMatchObject({ matched: "0", full_postcode: false });
  });
});
