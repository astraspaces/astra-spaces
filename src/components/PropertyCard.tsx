import { Link } from "@tanstack/react-router";
import { ArrowUpRight, BedDouble, ShieldCheck, Users } from "lucide-react";

import { bedroomLabel, type Property } from "@/data/properties";
import { formatNaira } from "@/lib/site";

export function PropertyCard({ property: p }: { property: Property }) {
  return (
    <article className="group relative flex flex-col border border-border bg-card">
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        <img
          src={p.image}
          alt={`${p.name}, ${p.area}`}
          loading="lazy"
          className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <span
          className={`absolute left-0 top-4 inline-flex items-center gap-1.5 px-3 py-1.5 text-[0.7rem] font-bold uppercase tracking-[0.12em] ${
            p.verified ? "bg-deep text-deep-foreground" : "bg-card text-muted-foreground"
          }`}
        >
          {p.verified && <ShieldCheck className="size-3.5 text-gold" />}
          {p.verified ? "Astra Verified" : "Verification in progress"}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="eyebrow text-primary">{p.area}</p>
        <h3 className="mt-2 text-xl font-semibold leading-snug">
          <Link to="/spaces/$slug" params={{ slug: p.slug }} className="after:absolute after:inset-0">
            {p.name}
          </Link>
        </h3>

        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <BedDouble className="size-4" /> {bedroomLabel(p)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Users className="size-4" /> Up to {p.maxGuests} guests
          </span>
        </div>

        <p className="mt-3 text-sm text-muted-foreground">{p.amenities.slice(0, 4).join(" · ")}</p>

        <div className="mt-5 flex items-end justify-between border-t border-border pt-4">
          <p>
            <span className="font-display text-xl font-semibold">{formatNaira(p.nightlyRate)}</span>
            <span className="text-sm text-muted-foreground"> / night</span>
          </p>
          <span className="inline-flex items-center gap-1 text-sm font-bold text-primary">
            View Details <ArrowUpRight className="size-4" />
          </span>
        </div>
      </div>
    </article>
  );
}
