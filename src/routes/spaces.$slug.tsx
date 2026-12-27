import { createFileRoute, Link, notFound, type ErrorComponentProps } from "@tanstack/react-router";
import { Bath, BedDouble, Check, Home, MapPin, Share2, ShieldCheck, Users } from "lucide-react";
import { toast } from "sonner";

import { EnquiryDialog } from "@/components/EnquiryDialog";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { Button } from "@/components/ui/button";
import { locationName } from "@/data/locations";
import { bedroomLabel, getProperty } from "@/data/properties";
import { formatNaira, whatsappLink } from "@/lib/site";

export const Route = createFileRoute("/spaces/$slug")({
  loader: ({ params }) => {
    const property = getProperty(params.slug);
    if (!property) throw notFound();
    return { property };
  },
  head: ({ loaderData }) => {
    const p = loaderData?.property;
    if (!p) return { meta: [{ title: "Space not found | Astra Spaces" }, { name: "robots", content: "noindex" }] };
    const title = `${p.name}, ${p.area} | Astra Spaces`;
    const description = `${p.summary} From ${formatNaira(p.nightlyRate)} per night.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        ...(p.image.startsWith("http")
  ? [
      { property: "og:image", content: p.image },
      { name: "twitter:image", content: p.image },
    ]
  : []),
      ],
    };
  },
  notFoundComponent: SpaceNotFound,
  errorComponent: SpaceError,
  component: SpacePage,
});

function SpaceNotFound() {
  return (
    <div className="container-page py-28 text-center">
      <h1 className="text-4xl font-semibold">We couldn't find that space</h1>
      <p className="mt-4 text-muted-foreground">It may have been removed or the link may be incorrect.</p>
      <Button asChild variant="gold" size="xl" className="mt-8"><Link to="/spaces">Explore Spaces</Link></Button>
    </div>
  );
}

function SpaceError({ error }: ErrorComponentProps) {
  console.error(error);
  return (
    <div className="container-page py-28 text-center">
      <h1 className="text-4xl font-semibold">This space didn't load</h1>
      <p className="mt-4 text-muted-foreground">Please refresh the page or go back to all spaces.</p>
      <Button asChild variant="gold" size="xl" className="mt-8"><Link to="/spaces">Explore Spaces</Link></Button>
    </div>
  );
}

function SpacePage() {
  const { property: p } = Route.useLoaderData();
  const [main, ...rest] = p.gallery;

  async function share() {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: p.name, url });
      else {
        await navigator.clipboard.writeText(url);
        toast.success("Link copied");
      }
    } catch {
      /* share sheet dismissed */
    }
  }

  const practical: [string, string][] = [
    ["Electricity", p.practical.electricity],
    ["Water supply", p.practical.water],
    ["Security", p.practical.security],
    ["Internet", p.practical.internet],
    ["Cleaning", p.practical.cleaning],
    ["Visitors", p.practical.visitors],
    ["Check-in", p.practical.checkIn],
    ["Checkout", p.practical.checkOut],
  ];
  const rules: [string, string][] = [
    ["Maximum occupancy", `${p.maxGuests} guests`],
    ["Parties", p.rules.parties],
    ["Smoking", p.rules.smoking],
    ["Visitors", p.rules.visitors],
    ["Pets", p.rules.pets],
    ["Cancellation", p.rules.cancellation],
  ];

  return (
    <div className="container-page py-8 md:py-12">
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
        <Link to="/spaces" className="hover:text-primary">Explore Spaces</Link>
        <span className="mx-2">/</span>
        <Link to="/locations/$location" params={{ location: p.location }} className="hover:text-primary">
          {locationName(p.location)}
        </Link>
        <span className="mx-2">/</span>
        <span className="text-foreground">{p.name}</span>
      </nav>

      <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="eyebrow inline-flex items-center gap-1.5 text-primary">
            <MapPin className="size-4" /> {p.area}, Lagos
          </p>
          <h1 className="mt-3 text-4xl font-semibold leading-tight md:text-5xl">{p.name}</h1>
          <p className="mt-3 inline-flex items-center gap-2 text-sm font-semibold">
            {p.verified ? (
              <><ShieldCheck className="size-4 text-primary" /> Astra Verified</>
            ) : (
              <span className="text-muted-foreground">Verification in progress</span>
            )}
          </p>
        </div>
        <Button variant="outline" onClick={share}><Share2 /> Share this space</Button>
      </div>

      {/* Photography */}
      <div className="mt-8 grid gap-2 md:grid-cols-4 md:grid-rows-2">
        {main && (
          <figure className="relative md:col-span-2 md:row-span-2">
            <img src={main.src} alt={`${p.name}: ${main.label}`} fetchPriority="high" className="aspect-[4/3] size-full object-cover" />
            <figcaption className="absolute bottom-0 left-0 bg-deep px-3 py-1.5 text-xs font-semibold text-deep-foreground">{main.label}</figcaption>
          </figure>
        )}
        {rest.slice(0, 4).map((g) => (
          <figure key={g.label} className="relative">
            <img src={g.src} alt={`${p.name}: ${g.label}`} loading="lazy" className="aspect-[4/3] size-full object-cover" />
            <figcaption className="absolute bottom-0 left-0 bg-deep px-3 py-1.5 text-xs font-semibold text-deep-foreground">{g.label}</figcaption>
          </figure>
        ))}
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        Illustrative photos for this sample listing. Real photographs of the apartment will replace them.
      </p>

      <div className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,1fr)_22rem]">
        {/* Pricing + CTA */}
        <aside className="lg:order-last">
          <div className="border border-border bg-card p-6 lg:sticky lg:top-24">
            <p>
              <span className="font-display text-3xl font-semibold">{formatNaira(p.nightlyRate)}</span>
              <span className="text-muted-foreground"> / night</span>
            </p>
            <dl className="mt-5 divide-y divide-border border-y border-border text-sm">
              {(
                [
                  ["Minimum stay", `${p.minStay} night${p.minStay === 1 ? "" : "s"}`],
                  ["Cleaning fee (one-off)", formatNaira(p.cleaningFee)],
                  ["Refundable caution deposit", formatNaira(p.cautionDeposit)],
                ] as const
              ).map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 py-3">
                  <dt className="text-muted-foreground">{k}</dt>
                  <dd className="font-semibold">{v}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-xs text-muted-foreground">No other compulsory fees. Your quotation confirms the final amount.</p>
            <EnquiryDialog property={p}>
              <Button variant="gold" size="xl" className="mt-5 w-full">Check Availability</Button>
            </EnquiryDialog>
            <Button asChild variant="outline" size="xl" className="mt-3 w-full">
              <a href={whatsappLink(`Hello Astra Spaces, I have a question about ${p.name} (${p.area}).`)} target="_blank" rel="noreferrer">
                <WhatsAppIcon className="size-5" /> Ask on WhatsApp
              </a>
            </Button>
            <p className="mt-4 text-xs text-muted-foreground">
              Sending a request does not reserve the space. We confirm availability first.
            </p>
          </div>
        </aside>

        <div className="space-y-14">
          <section>
            <ul className="grid grid-cols-2 gap-px border border-border bg-border sm:grid-cols-4">
              {(
                [
                  [Home, p.type],
                  [BedDouble, bedroomLabel(p)],
                  [Bath, `${p.bathrooms} bathroom${p.bathrooms === 1 ? "" : "s"}`],
                  [Users, `Up to ${p.maxGuests} guests`],
                ] as const
              ).map(([Icon, text]) => (
                <li key={text} className="bg-card p-5">
                  <Icon className="size-5 text-primary" strokeWidth={1.5} />
                  <p className="mt-3 text-sm font-semibold">{text}</p>
                </li>
              ))}
            </ul>
            <h2 className="mt-10 text-2xl font-semibold">About this space</h2>
            {p.description.map((d) => (
              <p key={d} className="mt-4 leading-relaxed text-muted-foreground">{d}</p>
            ))}
            <p className="mt-4 text-sm"><span className="font-semibold">Bed arrangements:</span> {p.beds.join(", ")}</p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold">Confirmed amenities</h2>
            <p className="mt-2 text-sm text-muted-foreground">We only list amenities our team has confirmed.</p>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {p.amenities.map((a) => (
                <li key={a} className="flex items-center gap-3 text-sm font-semibold">
                  <Check className="size-4 text-primary" /> {a}
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold">Practical information</h2>
            <p className="mt-2 text-sm text-muted-foreground">The details that matter most for a comfortable stay in Lagos.</p>
            <DetailList rows={practical} />
          </section>

          <section>
            <h2 className="text-2xl font-semibold">House rules</h2>
            <DetailList rows={rules} />
          </section>
        </div>
      </div>
    </div>
  );
}

function DetailList({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="mt-6 divide-y divide-border border-y border-border">
      {rows.map(([k, v]) => (
        <div key={k} className="grid gap-1 py-4 sm:grid-cols-[12rem_minmax(0,1fr)] sm:gap-6">
          <dt className="text-sm font-semibold">{k}</dt>
          <dd className="text-sm leading-relaxed text-muted-foreground">{v}</dd>
        </div>
      ))}
    </dl>
  );
}
