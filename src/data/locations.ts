const yaba = { url: "/placeholder.svg" };
const shomolu = { url: "/placeholder.svg" };
const surulere = { url: "/placeholder.svg" };
const lekki = { url: "/placeholder.svg" };

export type LocationSlug = "yaba" | "shomolu" | "surulere" | "lekki";

export interface LocationInfo {
  slug: LocationSlug;
  name: string;
  tagline: string;
  intro: string[];
  landmarks: string[];
  attractions: string[];
  stayInfo: string;
  faqs: { q: string; a: string }[];
  image: string;
}

export const LOCATIONS: LocationInfo[] = [
  {
    slug: "yaba",
    name: "Yaba",
    tagline: "Lagos' tech and campus quarter",
    intro: [
      "Yaba sits at the heart of the Lagos mainland, home to universities, start-up offices and some of the city's liveliest food spots.",
      "It suits guests who want quick access to the Third Mainland Bridge, the island and the rest of the mainland without paying island prices.",
    ],
    landmarks: ["University of Lagos (UNILAG)", "Yaba College of Technology", "Tejuosho Market", "Herbert Macaulay Way"],
    attractions: ["E-Centre (Ozone Cinemas)", "Sabo food and cafe strip", "UNILAG Lagoon Front", "Yaba tech hub offices"],
    stayInfo:
      "Most Astra spaces in Yaba are one- and two-bedroom apartments in gated compounds, popular with business visitors, students' families and weekend guests.",
    faqs: [
      { q: "Is Yaba a good base for getting to the Island?", a: "Yes. The Third Mainland Bridge is minutes away, so Ikoyi and Victoria Island are a short drive outside rush hour." },
      { q: "Are there places to eat nearby?", a: "Plenty. Sabo and Herbert Macaulay Way have restaurants, cafes and supermarkets within a short ride of most apartments." },
    ],
    image: yaba.url,
  },
  {
    slug: "shomolu",
    name: "Shomolu",
    tagline: "Calm, central and well priced",
    intro: [
      "Shomolu is a residential mainland neighbourhood next to Yaba and Gbagada, known for its print district and quiet side streets.",
      "It is a practical choice for guests who want more space for their budget while staying close to the centre of the mainland.",
    ],
    landmarks: ["Bajulaiye Road", "Palmgrove", "Shomolu print district", "Gbagada Expressway"],
    attractions: ["Gbagada restaurants and lounges", "Onipanu and Palmgrove shopping", "Easy access to Ikorodu Road", "Short drive to Yaba and Maryland"],
    stayInfo:
      "Astra spaces in Shomolu range from cosy one-bedroom apartments to family-sized terraces, usually at friendlier nightly rates than neighbouring areas.",
    faqs: [
      { q: "Who is Shomolu best for?", a: "Families, groups and longer stays. You get more room per naira and a quieter street than the busier hubs." },
      { q: "How far is the airport?", a: "Murtala Muhammed Airport is typically a 25 to 40 minute drive, depending on traffic." },
    ],
    image: shomolu.url,
  },
  {
    slug: "surulere",
    name: "Surulere",
    tagline: "The mainland's social heart",
    intro: [
      "Surulere blends old Lagos character with shopping streets, sports and nightlife. It is one of the mainland's best-loved neighbourhoods.",
      "Stay here for events at the National Stadium, shopping on Adeniran Ogunsanya, or simply a lively base with everything close by.",
    ],
    landmarks: ["National Stadium", "Adeniran Ogunsanya Street", "Bode Thomas Street", "Teslim Balogun Stadium"],
    attractions: ["Adeniran Ogunsanya Shopping Mall", "National Arts Theatre (nearby)", "Restaurants along Bode Thomas", "Ojuelegba nightlife"],
    stayInfo:
      "Expect studios and two-bedroom serviced apartments close to shops and restaurants, well suited to event weekends and short business trips.",
    faqs: [
      { q: "Is Surulere good for event weekends?", a: "Yes. Many event centres and both stadiums are within the neighbourhood, so you can avoid long cross-city drives." },
      { q: "Can I get around without a car?", a: "Ride-hailing is easy to find and many restaurants and shops are within walking distance of the main streets." },
    ],
    image: surulere.url,
  },
  {
    slug: "lekki",
    name: "Lekki",
    tagline: "Island living by the lagoon",
    intro: [
      "Lekki is Lagos' modern island corridor, with waterfront views, beaches, restaurants and newer apartment buildings.",
      "It is the pick for staycations, celebrations and visitors who want to be close to Victoria Island and Ikoyi.",
    ],
    landmarks: ["Lekki-Ikoyi Link Bridge", "Admiralty Way", "Lekki Phase 1", "Chevron Drive"],
    attractions: ["Lekki Conservation Centre", "Nike Art Gallery", "Elegushi and Landmark beaches", "Restaurants and lounges on Admiralty Way"],
    stayInfo:
      "Astra spaces in Lekki are typically newer apartments and penthouses with extras such as pools and gyms, at a higher nightly rate than the mainland.",
    faqs: [
      { q: "Are Lekki apartments more expensive?", a: "Generally yes. You are paying for newer buildings, island location and facilities such as pools and gyms." },
      { q: "Is Lekki good for a celebration stay?", a: "It is popular for birthdays and staycations. Each space lists its own party and visitor rules, so check them before you enquire." },
    ],
    image: lekki.url,
  },
];

export function getLocation(slug: string): LocationInfo | undefined {
  return LOCATIONS.find((l) => l.slug === slug);
}

export function locationName(slug: string): string {
  return getLocation(slug)?.name ?? slug;
}
