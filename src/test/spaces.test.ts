import { describe, expect, it } from "vitest";

import { PROPERTIES } from "@/data/properties";
import { estimateStay, filterSpaces, nightsBetween, sortSpaces } from "@/lib/spaces";

describe("space filters", () => {
  it("only returns spaces in the chosen location", () => {
    const result = filterSpaces(PROPERTIES, { location: "yaba" });
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((p) => p.location === "yaba")).toBe(true);
  });

  it("matches the concierge example: 2 bedrooms in Yaba for 4 guests under ₦100,000", () => {
    const result = filterSpaces(PROPERTIES, {
      location: "yaba",
      beds: 2,
      guests: 4,
      maxPrice: 100000,
    });
    expect(result.map((p) => p.slug)).toEqual(["herbert-macaulay-residence"]);
  });

  it("requires every selected amenity", () => {
    const result = filterSpaces(PROPERTIES, { amenities: ["Swimming pool", "Gym"] });
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((p) => p.amenities.includes("Swimming pool") && p.amenities.includes("Gym"))).toBe(true);
    expect(result.length).toBeLessThan(PROPERTIES.length);
  });
});

describe("space sorting", () => {
  it("sorts lowest price first and highest price first", () => {
    const asc = sortSpaces(PROPERTIES, "price-asc").map((p) => p.nightlyRate);
    expect(asc).toEqual([...asc].sort((a, b) => a - b));
    const desc = sortSpaces(PROPERTIES, "price-desc").map((p) => p.nightlyRate);
    expect(desc).toEqual([...desc].sort((a, b) => b - a));
  });

  it("puts the most recently added space first", () => {
    expect(sortSpaces(PROPERTIES, "newest")[0]?.slug).toBe("chevron-drive-penthouse");
  });
});

describe("stay estimate", () => {
  it("counts nights between check-in and check-out", () => {
    expect(nightsBetween("2027-01-08", "2027-01-10")).toBe(2);
    expect(nightsBetween("2027-01-10", "2027-01-08")).toBe(0);
    expect(nightsBetween("", "2027-01-08")).toBe(0);
  });

  it("is nightly rate x nights plus the cleaning fee, with the caution deposit kept separate", () => {
    const est = estimateStay({ nightlyRate: 100000, cleaningFee: 8000, cautionDeposit: 30000 }, 2);
    expect(est.accommodation).toBe(200000);
    expect(est.total).toBe(208000);
    expect(est.cautionDeposit).toBe(30000);
  });
});
