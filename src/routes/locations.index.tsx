import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { PageHero } from "@/components/PageHero";
import { LOCATIONS } from "@/data/locations";
import { PROPERTIES } from "@/data/properties";

export const Route = createFileRoute("/locations/")({
  head: () => ({
    meta: [
      { title: "Locations | Shortlets in Yaba, Shomolu, Surulere and Lekki | Astra Spaces" },
      { name: "description", content: "Explore Astra Spaces' short-let apartments by neighbourhood: Yaba, Shomolu, Surulere and Lekki." },
      { property: "og:title", content: "Locations | Astra Spaces" },
      { property: "og:description", content: "Short-let apartments in four Lagos neighbourhoods." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LocationsPage,
});

function LocationsPage() {
  return (
    <>
      <PageHero eyebrow="Locations" title="Where would you like to stay?">
        We're starting in four Lagos neighbourhoods we know well.
      </PageHero>
      <section className="container-page grid gap-8 py-16 md:grid-cols-2 md:py-24">
        {LOCATIONS.map((l) => {
          const count = PROPERTIES.filter((p) => p.location === l.slug).length;
          return (
            <Link
              key={l.slug}
              to="/locations/$location"
              params={{ location: l.slug }}
              className="group grid grid-cols-[8rem_minmax(0,1fr)] border border-border bg-card sm:grid-cols-[12rem_minmax(0,1fr)]"
            >
              <img src={l.image} alt={`${l.name}, Lagos`} loading="lazy" className="size-full object-cover" />
              <div className="p-6">
                <p className="eyebrow text-primary">{count} {count === 1 ? "space" : "spaces"}</p>
                <h2 className="mt-2 text-2xl font-semibold">Shortlets in {l.name}</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{l.intro[0]}</p>
                <span className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-primary group-hover:underline">
                  Explore {l.name} <ArrowRight className="size-4" />
                </span>
              </div>
            </Link>
          );
        })}
      </section>
    </>
  );
}
