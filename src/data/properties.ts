const sabo = { url: "/placeholder.svg" };
const herbert = { url: "/placeholder.svg" };
const bajulaiye = { url: "/placeholder.svg" };
const palmgrove = { url: "/placeholder.svg" };
const adeniran = { url: "/placeholder.svg" };
const bodeThomas = { url: "/placeholder.svg" };
const admiralty = { url: "/placeholder.svg" };
const chevron = { url: "/placeholder.svg" };
const bedroomA = { url: "/placeholder.svg" };
const bedroomB = { url: "/placeholder.svg" };
const kitchen = { url: "/placeholder.svg" };
const bathroom = { url: "/placeholder.svg" };
const exterior = { url: "/placeholder.svg" };
import type { LocationSlug } from "./locations";

export const AMENITIES = [
  "Wi-Fi",
  "Air conditioning",
  "Smart TV",
  "Kitchen",
  "Parking",
  "Workspace",
  "Washing machine",
  "Swimming pool",
  "Gym",
] as const;
export type Amenity = (typeof AMENITIES)[number];

export const PROPERTY_TYPES = ["Studio", "Apartment", "Terrace", "Penthouse"] as const;
export type PropertyType = (typeof PROPERTY_TYPES)[number];

export interface Property {
  slug: string;
  name: string;
  location: LocationSlug;
  area: string;
  type: PropertyType;
  summary: string;
  description: string[];
  bedrooms: number;
  bathrooms: number;
  maxGuests: number;
  beds: string[];
  nightlyRate: number;
  minStay: number;
  cleaningFee: number;
  cautionDeposit: number;
  verified: boolean;
  featured: boolean;
  addedOn: string;
  recommendedRank: number;
  amenities: Amenity[];
  practical: {
    electricity: string;
    water: string;
    security: string;
    internet: string;
    cleaning: string;
    visitors: string;
    checkIn: string;
    checkOut: string;
  };
  rules: {
    parties: string;
    smoking: string;
    visitors: string;
    pets: string;
    cancellation: string;
  };
  image: string;
  gallery: { src: string; label: string }[];
}

const basePractical: Property["practical"] = {
  electricity: "Grid power backed by an inverter and a standby generator.",
  water: "Borehole with treated water and overhead storage tanks.",
  security: "Gated compound with a security guard on duty day and night.",
  internet: "Fibre Wi-Fi included in the nightly rate.",
  cleaning: "Cleaned before arrival. Extra cleaning can be arranged on request.",
  visitors: "Day visitors are welcome and must be registered at the gate.",
  checkIn: "From 2:00 pm",
  checkOut: "By 12:00 noon",
};

const baseRules: Property["rules"] = {
  parties: "No parties or loud gatherings.",
  smoking: "No smoking indoors.",
  visitors: "Visitors leave by 10:00 pm unless agreed in advance.",
  pets: "Pets are not allowed.",
  cancellation: "Free cancellation up to 72 hours before check-in. Later cancellations forfeit one night.",
};

function gallery(main: string, twoBedrooms: boolean): Property["gallery"] {
  const shots = [
    { src: main, label: "Living room" },
    { src: bedroomA.url, label: "Bedroom" },
    { src: kitchen.url, label: "Kitchen" },
    { src: bathroom.url, label: "Bathroom" },
    { src: exterior.url, label: "Exterior" },
  ];
  if (twoBedrooms) shots.splice(2, 0, { src: bedroomB.url, label: "Second bedroom" });
  return shots;
}

// Sample listings for the first version of the site. Replace with real, verified spaces.
export const PROPERTIES: Property[] = [
  {
    slug: "the-sabo-loft",
    name: "The Sabo Loft",
    location: "yaba",
    area: "Sabo, Yaba",
    type: "Apartment",
    summary: "A compact one-bedroom loft a short walk from Yaba's cafes and tech offices.",
    description: [
      "The Sabo Loft is a bright one-bedroom apartment with an industrial feel, a proper work desk and a comfortable lounge.",
      "It works well for solo business trips and couples who want to be close to Herbert Macaulay Way and the Third Mainland Bridge.",
    ],
    bedrooms: 1,
    bathrooms: 1,
    maxGuests: 2,
    beds: ["1 king bed"],
    nightlyRate: 55000,
    minStay: 1,
    cleaningFee: 5000,
    cautionDeposit: 20000,
    verified: true,
    featured: true,
    addedOn: "2026-11-02",
    recommendedRank: 2,
    amenities: ["Wi-Fi", "Air conditioning", "Smart TV", "Kitchen", "Workspace"],
    practical: basePractical,
    rules: baseRules,
    image: sabo.url,
    gallery: gallery(sabo.url, false),
  },
  {
    slug: "herbert-macaulay-residence",
    name: "Herbert Macaulay Residence",
    location: "yaba",
    area: "Alagomeji, Yaba",
    type: "Apartment",
    summary: "A two-bedroom apartment with open-plan living and dining for up to four guests.",
    description: [
      "This two-bedroom apartment has an open living and dining area, a fitted kitchen and two en-suite bedrooms.",
      "It is a dependable choice for small groups and families visiting the mainland.",
    ],
    bedrooms: 2,
    bathrooms: 2,
    maxGuests: 4,
    beds: ["1 king bed", "1 queen bed"],
    nightlyRate: 95000,
    minStay: 1,
    cleaningFee: 8000,
    cautionDeposit: 30000,
    verified: true,
    featured: true,
    addedOn: "2026-10-12",
    recommendedRank: 1,
    amenities: ["Wi-Fi", "Air conditioning", "Smart TV", "Kitchen", "Parking", "Washing machine"],
    practical: basePractical,
    rules: baseRules,
    image: herbert.url,
    gallery: gallery(herbert.url, true),
  },
  {
    slug: "bajulaiye-court",
    name: "Bajulaiye Court",
    location: "shomolu",
    area: "Bajulaiye Road, Shomolu",
    type: "Apartment",
    summary: "A cosy, well-priced one-bedroom on a quiet Shomolu street.",
    description: [
      "Bajulaiye Court is a warm one-bedroom apartment with a comfortable lounge and a fully equipped kitchen.",
      "It suits guests who want a calm base close to Yaba and Gbagada at a friendlier nightly rate.",
    ],
    bedrooms: 1,
    bathrooms: 1,
    maxGuests: 2,
    beds: ["1 queen bed"],
    nightlyRate: 45000,
    minStay: 1,
    cleaningFee: 5000,
    cautionDeposit: 15000,
    verified: true,
    featured: false,
    addedOn: "2026-09-20",
    recommendedRank: 6,
    amenities: ["Wi-Fi", "Air conditioning", "Smart TV", "Kitchen", "Parking"],
    practical: {
      ...basePractical,
      electricity: "Grid power backed by an inverter. Generator runs from 6:00 pm to 6:00 am.",
    },
    rules: baseRules,
    image: bajulaiye.url,
    gallery: gallery(bajulaiye.url, false),
  },
  {
    slug: "palmgrove-terrace",
    name: "Palmgrove Terrace",
    location: "shomolu",
    area: "Palmgrove, Shomolu",
    type: "Terrace",
    summary: "A three-bedroom terrace home with room for families and groups of six.",
    description: [
      "Palmgrove Terrace is spread over two floors, with a large family lounge, a dining area and three bedrooms.",
      "It is ideal for families, wedding guests and groups who want to stay together.",
    ],
    bedrooms: 3,
    bathrooms: 3,
    maxGuests: 6,
    beds: ["1 king bed", "2 queen beds"],
    nightlyRate: 120000,
    minStay: 2,
    cleaningFee: 10000,
    cautionDeposit: 50000,
    verified: true,
    featured: true,
    addedOn: "2026-11-18",
    recommendedRank: 4,
    amenities: ["Wi-Fi", "Air conditioning", "Smart TV", "Kitchen", "Parking", "Washing machine"],
    practical: basePractical,
    rules: baseRules,
    image: palmgrove.url,
    gallery: gallery(palmgrove.url, true),
  },
  {
    slug: "adeniran-ogunsanya-suites",
    name: "Adeniran Ogunsanya Suites",
    location: "surulere",
    area: "Adeniran Ogunsanya, Surulere",
    type: "Apartment",
    summary: "A serviced two-bedroom with a private terrace, minutes from the mall.",
    description: [
      "An elegant two-bedroom serviced apartment with a private terrace, close to Surulere's shops and restaurants.",
      "A strong option for event weekends and short business stays.",
    ],
    bedrooms: 2,
    bathrooms: 2,
    maxGuests: 4,
    beds: ["1 king bed", "1 queen bed"],
    nightlyRate: 85000,
    minStay: 1,
    cleaningFee: 8000,
    cautionDeposit: 30000,
    verified: true,
    featured: true,
    addedOn: "2026-10-30",
    recommendedRank: 3,
    amenities: ["Wi-Fi", "Air conditioning", "Smart TV", "Kitchen", "Parking", "Workspace"],
    practical: basePractical,
    rules: baseRules,
    image: adeniran.url,
    gallery: gallery(adeniran.url, true),
  },
  {
    slug: "bode-thomas-studio",
    name: "Bode Thomas Studio",
    location: "surulere",
    area: "Bode Thomas, Surulere",
    type: "Studio",
    summary: "A neat studio with a kitchenette, made for solo stays and couples.",
    description: [
      "A thoughtfully laid out studio with a double bed, kitchenette and a small dining corner.",
      "Simple, comfortable and close to everything on Bode Thomas Street.",
    ],
    bedrooms: 1,
    bathrooms: 1,
    maxGuests: 2,
    beds: ["1 double bed"],
    nightlyRate: 50000,
    minStay: 1,
    cleaningFee: 5000,
    cautionDeposit: 15000,
    verified: false,
    featured: false,
    addedOn: "2026-12-10",
    recommendedRank: 7,
    amenities: ["Wi-Fi", "Air conditioning", "Smart TV", "Kitchen"],
    practical: {
      ...basePractical,
      security: "Gated building with CCTV and a daytime security guard.",
    },
    rules: baseRules,
    image: bodeThomas.url,
    gallery: gallery(bodeThomas.url, false),
  },
  {
    slug: "admiralty-way-apartment",
    name: "Admiralty Way Apartment",
    location: "lekki",
    area: "Lekki Phase 1",
    type: "Apartment",
    summary: "A lagoon-view two-bedroom with pool and gym access in Lekki Phase 1.",
    description: [
      "Floor-to-ceiling windows, lagoon views and a calm, modern interior make this two-bedroom a favourite for staycations.",
      "Guests have access to the building's swimming pool and gym.",
    ],
    bedrooms: 2,
    bathrooms: 2,
    maxGuests: 4,
    beds: ["1 king bed", "1 queen bed"],
    nightlyRate: 150000,
    minStay: 2,
    cleaningFee: 10000,
    cautionDeposit: 50000,
    verified: true,
    featured: true,
    addedOn: "2026-12-01",
    recommendedRank: 5,
    amenities: [
      "Wi-Fi",
      "Air conditioning",
      "Smart TV",
      "Kitchen",
      "Parking",
      "Workspace",
      "Swimming pool",
      "Gym",
    ],
    practical: {
      ...basePractical,
      electricity: "24-hour power from the estate's central supply with generator backup.",
    },
    rules: baseRules,
    image: admiralty.url,
    gallery: gallery(admiralty.url, true),
  },
  {
    slug: "chevron-drive-penthouse",
    name: "Chevron Drive Penthouse",
    location: "lekki",
    area: "Chevron Drive, Lekki",
    type: "Penthouse",
    summary: "A three-bedroom penthouse with a private terrace and plunge pool.",
    description: [
      "A double-height living room, three en-suite bedrooms and a private terrace with a plunge pool.",
      "Our most spacious Lekki stay, suited to celebrations with family and close friends.",
    ],
    bedrooms: 3,
    bathrooms: 4,
    maxGuests: 6,
    beds: ["2 king beds", "1 queen bed"],
    nightlyRate: 220000,
    minStay: 2,
    cleaningFee: 15000,
    cautionDeposit: 100000,
    verified: true,
    featured: true,
    addedOn: "2026-12-18",
    recommendedRank: 8,
    amenities: [
      "Wi-Fi",
      "Air conditioning",
      "Smart TV",
      "Kitchen",
      "Parking",
      "Washing machine",
      "Swimming pool",
      "Gym",
    ],
    practical: {
      ...basePractical,
      electricity: "24-hour power from the estate's central supply with generator backup.",
    },
    rules: {
      ...baseRules,
      parties: "Small gatherings of up to 10 people with prior approval. No loud music after 10:00 pm.",
    },
    image: chevron.url,
    gallery: gallery(chevron.url, true),
  },
];

export function getProperty(slug: string): Property | undefined {
  return PROPERTIES.find((p) => p.slug === slug);
}

export function bedroomLabel(p: Pick<Property, "type" | "bedrooms">): string {
  if (p.type === "Studio") return "Studio";
  return `${p.bedrooms} bedroom${p.bedrooms === 1 ? "" : "s"}`;
}
