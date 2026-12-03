import { describe, expect, it } from "vitest";
import { decideFact, decideImage, findDayMonths, quoteAppears } from "./organiser-pack-rules";

const script = "The annual Rotary Baddow Races will be staged at the Great Baddow Recreation Ground on Sunday 16 May 2027. The chip-timed 10 Mile Road Race. All Races finishers will receive a medal. Entry is £18.";
const ctx = { sourceText: script, eventDate: "2027-05-16", heldFields: new Set(["start_time"]) };

describe("pictures from organisers", () => {
  it("never shows an advert carrying last year's date", () => {
    const d = decideImage({ kind: "advert", visibleText: "Make sure Sunday 17 May is in your diary! Early-early bird rates apply", childrenMainSubject: true }, "2027-05-16");
    expect(d.decision).toBe("never");
    expect(d.reason).toContain("17 may");
  });
  it("never shows a picture with a different year", () => {
    expect(decideImage({ kind: "banner", visibleText: "Baddow Races 2026", childrenMainSubject: false }, "2027-05-16").decision).toBe("never");
  });
  it("never shows a price or an offer", () => {
    expect(decideImage({ kind: "banner", visibleText: "Enter for £15", childrenMainSubject: false }, "2027-05-16").decision).toBe("never");
  });
  it("holds an internal order sheet", () => {
    expect(decideImage({ kind: "photo", visibleText: "ORDER REFERENCE CA-RI10950 QUANTITY 750 Rotary Baddow Races 2027", childrenMainSubject: false }, "2027-05-16").decision).toBe("held");
  });
  it("shows a short advert strip as a banner but never a busy one", () => {
    expect(decideImage({ kind: "advert", visibleText: "ENTER NOW AT BADDOWRACES.CO.UK 2 MILE FUN RUN 10 MILE ROAD RACE BADDOW RACES Proudly organised by: Rotary", childrenMainSubject: false }, "2027-05-16")).toMatchObject({ decision: "published", mediaKind: "banner" });
    expect(decideImage({ kind: "advert", visibleText: "Race starts 10:00 at the recreation ground", childrenMainSubject: false }, "2027-05-16").decision).toBe("never");
  });
  it("holds a photo where children are the main subject", () => {
    expect(decideImage({ kind: "photo", visibleText: "", childrenMainSubject: true }, "2027-05-16").decision).toBe("held");
  });
  it("publishes a clean logo and a clean banner", () => {
    expect(decideImage({ kind: "logo", visibleText: "BADDOW RACES 2027", childrenMainSubject: false }, "2027-05-16")).toMatchObject({ decision: "published", mediaKind: "logo" });
    expect(decideImage({ kind: "banner", visibleText: "ENTER NOW AT BADDOWRACES.CO.UK 2 MILE FUN RUN 10 MILE ROAD RACE", childrenMainSubject: false }, "2027-05-16")).toMatchObject({ decision: "published", mediaKind: "banner" });
  });
});

describe("details from organisers", () => {
  it("drops a detail whose words are not in what was sent", () => {
    expect(decideFact({ field: "parking", value: "Free parking", quote: "free parking on site", relation: "none" }, ctx).decision).toBe("dropped");
  });
  it("publishes a new detail backed by the organiser's words", () => {
    expect(decideFact({ field: "medal", value: "All finishers", quote: "All Races finishers will receive a medal", relation: "none" }, ctx).decision).toBe("published");
  });
  it("never publishes a price or entry availability", () => {
    expect(decideFact({ field: "on_the_day", value: "Entry is £18", quote: "Entry is £18", relation: "none" }, ctx).decision).toBe("never");
    expect(decideFact({ field: "entries_status", value: "open", quote: "chip-timed 10 Mile Road Race", relation: "none" }, ctx).decision).toBe("never");
  });
  it("confirms a matching date and holds a different one", () => {
    expect(decideFact({ field: "race_date", value: "2027-05-16", quote: "Sunday 16 May 2027", relation: "same" }, ctx).decision).toBe("confirmed");
    expect(decideFact({ field: "race_date", value: "2027-05-23", quote: "Sunday 16 May 2027", relation: "contradicts" }, ctx).decision).toBe("held");
  });
  it("keeps our value unless the organiser contradicts it", () => {
    expect(decideFact({ field: "start_time", value: "10:00", quote: "chip-timed 10 Mile Road Race", relation: "same" }, ctx).decision).toBe("confirmed");
    expect(decideFact({ field: "start_time", value: "09:30", quote: "chip-timed 10 Mile Road Race", relation: "contradicts" }, ctx).decision).toBe("published");
  });
  it("only accepts the organiser's own words word for word", () => {
    expect(decideFact({ field: "organiser_words", value: "A brilliant day out for all.", quote: "All Races finishers will receive a medal", relation: "none" }, ctx).decision).toBe("dropped");
  });
});

describe("reading helpers", () => {
  it("finds dates in either order and ignores curly quotes in quotes", () => {
    expect(findDayMonths("Sunday 17 May and June 3rd")).toEqual([{ day: 17, month: 5 }, { day: 3, month: 6 }]);
    expect(quoteAppears("it\u2019s  chip-timed", "Yes, it's chip-timed today")).toBe(true);
  });
});
