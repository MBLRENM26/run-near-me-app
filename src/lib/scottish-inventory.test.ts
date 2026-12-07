import { describe, expect, it } from "vitest";
import { readScottishInventory } from "./scottish-inventory";
import { planScottishAthleticsBatch, type JustGoEvent } from "./sync-scottish-athletics-plan";

describe("Scottish sync inventory", () => {
  it("finds occupied race slugs beyond the first 1000 rows before planning an insert", async () => {
    const inventory = Array.from({ length: 8074 }, (_, i) => ({
      slug: i === 8073 ? "10-mile-turkey-trot" : `race-${i}`,
      norm_id: i === 8073 ? "runabc-10-mile-turkey-trot" : `other-${i}`,
    }));
    const ranges: number[][] = [];
    const rows = await readScottishInventory(async (from, to) => {
      ranges.push([from, to]);
      return { data: inventory.slice(from, to + 1), error: null };
    });
    expect(rows).toHaveLength(8074);
    expect(ranges).toHaveLength(9);
    expect(ranges.at(-1)).toEqual([8000, 8999]);
    const event: JustGoEvent = {
      DocId: 1,
      EventName: "10 Mile Turkey Trot",
      EventCategory: "Road Race / Multi Terrain",
      Directlink: "https://scottishathletics.justgo.com/booking?ref=132E00000000000000000000000000000000BF18",
      Address: { Town: "Test", County: "Fife", Postcode: null, Country: "Scotland" },
      Latlng: { Lat: "56", Lng: "-3" },
      EntityInfo: { Name: "Test Club" },
      Starts: { Date: "Date(2026,11,13)" },
      Ends: { Date: "Date(2026,11,13)" },
      PriceSettings: { DisplayPrice: null },
    };
    const plan = planScottishAthleticsBatch({
      records: [event], existingRows: [],
      globalSlugOwners: new Map(rows.map((row) => [row.slug, row.norm_id])),
      todayISO: "2026-12-07",
    });
    expect(plan.rows).toHaveLength(1);
    expect(plan.rows[0]?.slug).toBe("10-mile-turkey-trot-2026-12-13");
  });

  it("reads another page at an exact 1000-row boundary", async () => {
    const calls: number[] = [];
    const rows = await readScottishInventory(async (from) => {
      calls.push(from);
      return { data: from === 0 ? Array.from({ length: 1000 }, (_, i) => i) : [], error: null };
    });
    expect(rows).toHaveLength(1000);
    expect(calls).toEqual([0, 1000]);
  });

  it("aborts on a later-page error instead of returning a partial inventory", async () => {
    await expect(readScottishInventory(async (from) => from === 0
      ? { data: Array.from({ length: 1000 }, (_, i) => i), error: null }
      : { data: null, error: { message: "inventory unavailable" } },
    )).rejects.toThrow("inventory unavailable");
  });

  it("does not treat a missing result as an empty successful page", async () => {
    await expect(readScottishInventory(async () => ({ data: null, error: null })))
      .rejects.toThrow("Scottish inventory returned no data");
  });
});