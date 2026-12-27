import { PROPERTIES, type Property } from "@/data/properties";
import { supabase } from "@/lib/leads";

const PLACEHOLDER = "/placeholder.svg";
let cache: { at: number; list: Property[] } | null = null;

export function useListings(list: Property[] | null) {
  // null means Supabase is not configured, so the samples stay (used by tests).
  if (list) PROPERTIES.splice(0, PROPERTIES.length, ...list);
}

export async function fetchListings(): Promise<Property[] | null> {
  if (!supabase) return null;
  if (cache && Date.now() - cache.at < 30_000) {
    useListings(cache.list);
    return cache.list;
  }
  const { data, error } = await supabase
    .from("properties")
    .select("*, property_images(*)")
    .eq("published", true)
    .order("featured", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) console.error("Could not load listings:", error.message);

  const list = (data ?? []).map((r: any, i: number): Property => {
    const gallery = [...r.property_images]
      .sort((a: any, b: any) => a.position - b.position)
      .map((p: any, n: number) => ({
        src: supabase!.storage.from("property-images").getPublicUrl(p.path).data.publicUrl,
        label: p.label || "Photo " + (n + 1),
      }));
    return {
      slug: r.slug, name: r.name, location: r.location, area: r.area, type: r.type,
      summary: r.summary, description: r.description, bedrooms: r.bedrooms,
      bathrooms: r.bathrooms, maxGuests: r.max_guests, beds: r.beds,
      nightlyRate: r.nightly_rate, minStay: r.min_stay, cleaningFee: r.cleaning_fee,
      cautionDeposit: r.caution_deposit, verified: r.verified, featured: r.featured,
      addedOn: r.created_at.slice(0, 10), recommendedRank: i + 1, amenities: r.amenities,
      practical: r.practical, rules: r.rules,
      image: gallery[0]?.src ?? PLACEHOLDER,
      gallery: gallery.length ? gallery : [{ src: PLACEHOLDER, label: "Photo coming soon" }],
    };
  });

  if (!error) cache = { at: Date.now(), list };
  useListings(list);
  return list;
}
