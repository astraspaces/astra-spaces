import type { Property } from "@/data/properties";

export interface SpaceFilters {
  location?: string;
  beds?: number;
  guests?: number;
  maxPrice?: number;
  type?: string;
  amenities?: string[];
}

export type SpaceSort = "recommended" | "price-asc" | "price-desc" | "newest";

export function filterSpaces(list: Property[], f: SpaceFilters): Property[] {
  return list.filter((p) => {
    if (f.location && p.location !== f.location) return false;
    if (f.beds !== undefined && p.bedrooms < f.beds) return false;
    if (f.guests !== undefined && p.maxGuests < f.guests) return false;
    if (f.maxPrice !== undefined && p.nightlyRate > f.maxPrice) return false;
    if (f.type && p.type !== f.type) return false;
    if (f.amenities && !f.amenities.every((a) => (p.amenities as string[]).includes(a))) {
      return false;
    }
    return true;
  });
}

export function sortSpaces(list: Property[], sort: SpaceSort): Property[] {
  const copy = [...list];
  switch (sort) {
    case "price-asc":
      return copy.sort((a, b) => a.nightlyRate - b.nightlyRate);
    case "price-desc":
      return copy.sort((a, b) => b.nightlyRate - a.nightlyRate);
    case "newest":
      return copy.sort((a, b) => b.addedOn.localeCompare(a.addedOn));
    case "recommended":
      return copy.sort((a, b) => a.recommendedRank - b.recommendedRank);
  }
}

function toUtcDay(value: string): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!m) return null;
  return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])) / 86_400_000;
}

/** Whole nights between two YYYY-MM-DD dates; 0 when either is missing or the order is wrong. */
export function nightsBetween(checkIn: string, checkOut: string): number {
  const a = toUtcDay(checkIn);
  const b = toUtcDay(checkOut);
  if (a === null || b === null || b <= a) return 0;
  return b - a;
}

export interface StayEstimate {
  nights: number;
  accommodation: number;
  cleaningFee: number;
  total: number;
  cautionDeposit: number;
}

/** Estimate only: nightly rate x nights plus the one-off cleaning fee. The refundable caution deposit is shown separately. */
export function estimateStay(
  p: Pick<Property, "nightlyRate" | "cleaningFee" | "cautionDeposit">,
  nights: number,
): StayEstimate {
  const accommodation = p.nightlyRate * nights;
  return {
    nights,
    accommodation,
    cleaningFee: p.cleaningFee,
    total: accommodation + p.cleaningFee,
    cautionDeposit: p.cautionDeposit,
  };
}
