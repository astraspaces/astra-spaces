import { createFileRoute, Link } from "@tanstack/react-router";

import { PageHero } from "@/components/PageHero";
import { PropertyCard } from "@/components/PropertyCard";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LOCATIONS } from "@/data/locations";
import { AMENITIES, PROPERTIES, PROPERTY_TYPES } from "@/data/properties";
import { formatNaira } from "@/lib/site";
import { filterSpaces, sortSpaces, type SpaceSort } from "@/lib/spaces";

type SpacesSearch = {
  location?: string;
  beds?: number;
  guests?: number;
  maxPrice?: number;
  type?: string;
  amenities?: string;
  sort?: string;
};

function str(v: unknown): string | undefined {
  return typeof v === "string" && v.length > 0 && v.length < 200 ? v : undefined;
}
function num(v: unknown): number | undefined {
  const n = typeof v === "number" ? v : typeof v === "string" ? Number(v) : NaN;
  return Number.isFinite(n) && n > 0 ? n : undefined;
}

const SORTS: { value: SpaceSort; label: string }[] = [
  { value: "recommended", label: "Recommended" },
  { value: "price-asc", label: "Lowest price" },
  { value: "price-desc", label: "Highest price" },
  { value: "newest", label: "Recently added" },
];
const PRICE_CAPS = [50000, 75000, 100000, 150000, 250000];
const ANY = "any";

export const Route = createFileRoute("/spaces/")({
  validateSearch: (s: Record<string, unknown>): SpacesSearch => {
    const out: SpacesSearch = {};
    const location = str(s["location"]);
    const beds = num(s["beds"]);
    const guests = num(s["guests"]);
    const maxPrice = num(s["maxPrice"]);
    const type = str(s["type"]);
    const amenities = str(s["amenities"]);
    const sort = str(s["sort"]);
    if (location) out.location = location;
    if (beds) out.beds = beds;
    if (guests) out.guests = guests;
    if (maxPrice) out.maxPrice = maxPrice;
    if (type) out.type = type;
    if (amenities) out.amenities = amenities;
    if (sort) out.sort = sort;
    return out;
  },
  head: () => ({
    meta: [
      { title: "Explore Spaces | Short-let apartments in Lagos | Astra Spaces" },
      {
        name: "description",
        content: "Browse Astra's short-let apartments in Yaba, Shomolu, Surulere and Lekki. Filter by location, price, bedrooms, guests and amenities.",
      },
      { property: "og:title", content: "Explore Spaces | Astra Spaces" },
      { property: "og:description", content: "Browse and compare short-let apartments across Lagos with clear nightly prices." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SpacesPage,
});

function SpacesPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();

  const selectedAmenities = search.amenities ? search.amenities.split(",").filter(Boolean) : [];
  const sort: SpaceSort = SORTS.find((s) => s.value === search.sort)?.value ?? "recommended";

  const filters = {
    ...(search.location ? { location: search.location } : {}),
    ...(search.beds ? { beds: search.beds } : {}),
    ...(search.guests ? { guests: search.guests } : {}),
    ...(search.maxPrice ? { maxPrice: search.maxPrice } : {}),
    ...(search.type ? { type: search.type } : {}),
    ...(selectedAmenities.length ? { amenities: selectedAmenities } : {}),
  };
  const results = sortSpaces(filterSpaces(PROPERTIES, filters), sort);
  const hasFilters = Object.keys(filters).length > 0;

  function setParam(key: keyof SpacesSearch, value: string | number | undefined) {
    void navigate({
      to: ".",
      replace: true,
      resetScroll: false,
      search: (prev) => {
        const next: Record<string, string | number> = { ...prev };
        delete next[key];
        if (value !== undefined) next[key] = value;
        return next as SpacesSearch;
      },
    });
  }

  const pick = (key: keyof SpacesSearch, numeric = false) => (v: string) =>
    setParam(key, v === ANY ? undefined : numeric ? Number(v) : v);

  function toggleAmenity(a: string) {
    const next = selectedAmenities.includes(a) ? selectedAmenities.filter((x) => x !== a) : [...selectedAmenities, a];
    setParam("amenities", next.length ? next.join(",") : undefined);
  }

  return (
    <>
      <PageHero eyebrow="Explore spaces" title="Find the space that fits your stay">
        Every space is selected by our team. Prices are shown per night, with fees listed on each page.
      </PageHero>

      <section className="container-page py-12 md:py-16">
        <div className="border border-border bg-card p-5 md:p-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
            <FilterSelect label="Location" value={search.location ?? ANY} onChange={pick("location")} anyLabel="All locations"
              options={LOCATIONS.map((l) => ({ value: l.slug, label: l.name }))} />
            <FilterSelect label="Max price / night" value={search.maxPrice ? String(search.maxPrice) : ANY} onChange={pick("maxPrice", true)} anyLabel="Any price"
              options={PRICE_CAPS.map((c) => ({ value: String(c), label: `Up to ${formatNaira(c)}` }))} />
            <FilterSelect label="Bedrooms" value={search.beds ? String(search.beds) : ANY} onChange={pick("beds", true)} anyLabel="Any"
              options={[1, 2, 3].map((n) => ({ value: String(n), label: `${n}+ bedroom${n === 1 ? "" : "s"}` }))} />
            <FilterSelect label="Guests" value={search.guests ? String(search.guests) : ANY} onChange={pick("guests", true)} anyLabel="Any"
              options={[1, 2, 3, 4, 5, 6].map((n) => ({ value: String(n), label: `${n} guest${n === 1 ? "" : "s"}` }))} />
            <FilterSelect label="Property type" value={search.type ?? ANY} onChange={pick("type")} anyLabel="All types"
              options={PROPERTY_TYPES.map((t) => ({ value: t, label: t }))} className="col-span-2 lg:col-span-1" />
          </div>

          <fieldset className="mt-5">
            <legend className="eyebrow text-muted-foreground">Amenities</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {AMENITIES.map((a) => {
                const on = selectedAmenities.includes(a);
                return (
                  <button
                    key={a}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggleAmenity(a)}
                    className={`cursor-pointer border px-3 py-1.5 text-sm font-semibold transition-colors ${
                      on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background hover:border-primary"
                    }`}
                  >
                    {a}
                  </button>
                );
              })}
            </div>
          </fieldset>
        </div>

        <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground" aria-live="polite">
            <span className="font-semibold text-foreground">{results.length}</span> {results.length === 1 ? "space" : "spaces"} found
            {hasFilters && (
              <Link to="/spaces" className="ml-3 font-semibold text-primary underline-offset-4 hover:underline">
                Clear filters
              </Link>
            )}
          </p>
          <div className="flex items-center gap-3">
            <span id="sort-label" className="text-sm font-semibold">Sort by</span>
            <Select value={sort} onValueChange={(v) => setParam("sort", v === "recommended" ? undefined : v)}>
              <SelectTrigger className="w-44 bg-card" aria-labelledby="sort-label">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SORTS.map((s) => (
                  <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {results.length > 0 ? (
          <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((p) => (
              <PropertyCard key={p.slug} property={p} />
            ))}
          </div>
        ) : (
          <div className="mt-8 border border-border bg-card px-6 py-16 text-center">
            <h2 className="text-2xl font-semibold">No spaces match those filters yet</h2>
            <p className="mx-auto mt-3 max-w-md text-muted-foreground">
              Tell our concierge what you need and we'll look for a space that fits.
            </p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <Button asChild variant="gold" size="xl"><Link to="/concierge">Let Astra Help</Link></Button>
              <Button asChild variant="outline" size="xl"><Link to="/spaces">Clear filters</Link></Button>
            </div>
          </div>
        )}
      </section>
    </>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
  anyLabel,
  className,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  anyLabel: string;
  className?: string;
}) {
  const known = value === ANY || options.some((o) => o.value === value);
  return (
    <div className={className}>
      <span className="eyebrow mb-2 block text-muted-foreground">{label}</span>
      <Select value={known ? value : ANY} onValueChange={onChange}>
        <SelectTrigger aria-label={label} className="bg-background">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ANY}>{anyLabel}</SelectItem>
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
