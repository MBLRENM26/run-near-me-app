import { beforeEach, describe, expect, it, vi } from "vitest";
import { loadOrganiserWidget } from "./organiser-races.server";
import { DISCOVERY_EVENT_COLUMNS, UK_BOUNDS_OR_NULL } from "./events-query";

const db = vi.hoisted(() => ({ from: vi.fn() }));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: db }));
function query(data: unknown, error: unknown = null) {
  const chain = Object.fromEntries(["select", "eq", "in", "gte", "or", "order", "range", "maybeSingle"].map((name) => [name, vi.fn()]));
  for (const fn of Object.values(chain)) fn.mockReturnValue(chain);
  return Object.assign(chain, { then: (resolve: (value: unknown) => unknown) => Promise.resolve({ data, error }).then(resolve) });
}
const race = (slug: string, extra = {}) => ({
  slug, name: slug, sort_date: "2099-01-31", date_is_estimated: false,
  town: "Town", distances: "10 km", entry_url: "https://example.org/race", organiser_url: null,
  governance: null, source_url: "private", ...extra,
});
function identity() { db.from.mockReturnValueOnce(query({ canonical_name: "Organiser" })); }
beforeEach(() => vi.resetAllMocks());

describe("own-race organiser widgets", () => {
  it("requires an approved identity without guessing by name or domain", async () => {
    const organisation = query(null);
    db.from.mockReturnValueOnce(organisation);
    await expect(loadOrganiserWidget("org")).resolves.toBeNull();
    expect(organisation["eq"]).toHaveBeenCalledWith("status", "approved");
    expect(db.from).toHaveBeenCalledTimes(1);
  });
  it("reads only this organiser's accepted verified organising links", async () => {
    identity();
    const links = query([{ event_id: "own" }]);
    const events = query([race("own")]);
    db.from.mockReturnValueOnce(links).mockReturnValueOnce(events);
    const result = await loadOrganiserWidget("org");
    for (const [key, value] of [["organisation_id", "org"], ["relationship", "organises"], ["review_status", "accepted"], ["confidence", "verified"]]) {
      expect(links["eq"]).toHaveBeenCalledWith(key, value);
    }
    expect(events["in"]).toHaveBeenCalledWith("id", ["own"]);
    expect(db.from).toHaveBeenCalledWith("events_public_v1");
    expect(events["select"]).toHaveBeenCalledWith(DISCOVERY_EVENT_COLUMNS);
    expect(result?.races).toEqual([{ slug: "own", name: "own", when: "31 Jan 2099", town: "Town", distances: "10 km" }]);
  });
  it("excludes estimated, past, undated and aggregator-only races", async () => {
    identity();
    db.from.mockReturnValueOnce(query([{ event_id: "own" }]));
    const events = query([race("good"), race("estimated", { date_is_estimated: true }), race("past", { sort_date: "2000-01-01" }), race("undated", { sort_date: null }), race("aggregator", { entry_url: "https://findarace.com/race" })]);
    db.from.mockReturnValueOnce(events);
    expect((await loadOrganiserWidget("org"))?.races.map((r) => r.slug)).toEqual(["good"]);
    expect(events["eq"]).toHaveBeenCalledWith("date_is_estimated", false);
    expect(events["gte"]).toHaveBeenCalledWith("sort_date", new Date().toISOString().slice(0, 10));
    expect(events["or"]).toHaveBeenCalledWith(UK_BOUNDS_OR_NULL);
  });
  it("keeps an installed portfolio working when only one upcoming race remains", async () => {
    identity();
    db.from.mockReturnValueOnce(query([{ event_id: "one" }]));
    db.from.mockReturnValueOnce(query([race("one")]));
    expect((await loadOrganiserWidget("org"))?.races).toHaveLength(1);
  });
  it("sorts the whole portfolio across chunks and deduplicates relationships", async () => {
    identity();
    db.from.mockReturnValueOnce(query([...Array.from({ length: 101 }, (_, i) => ({ event_id: `r${i}` })), { event_id: "r0" }]));
    const first = query([race("later", { sort_date: "2099-02-01" })]);
    const second = query([race("earlier")]);
    db.from.mockReturnValueOnce(first).mockReturnValueOnce(second);
    expect((await loadOrganiserWidget("org"))?.races.map((r) => r.slug)).toEqual(["earlier", "later"]);
    expect(second["in"]).toHaveBeenCalledWith("id", ["r100"]);
  });
  it("fails rather than publishing a partial portfolio on a database error", async () => {
    identity();
    db.from.mockReturnValueOnce(query([{ event_id: "one" }]));
    db.from.mockReturnValueOnce(query(null, { message: "private diagnostic" }));
    await expect(loadOrganiserWidget("org")).rejects.toThrow("Organiser races unavailable");
  });
});