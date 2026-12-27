import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BadgeCheck, HeartHandshake, Headset, ReceiptText } from "lucide-react";

const heroImage = { url: "/placeholder.svg" };
import { SectionHeading } from "@/components/PageHero";
import { PropertyCard } from "@/components/PropertyCard";
import { Button } from "@/components/ui/button";
import { LOCATIONS } from "@/data/locations";
import { PROPERTIES } from "@/data/properties";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Astra Spaces | Short-let apartments in Lagos" },
      {
        name: "description",
        content:
          "Discover thoughtfully selected short-let apartments in Yaba, Shomolu, Surulere and Lekki. Clear prices, real support, comfortable stays.",
      },
      { property: "og:title", content: "Astra Spaces | Your Space, Your Comfort." },
      {
        property: "og:description",
        content: "Thoughtfully selected short-let apartments in Lagos, with a team that stays with you from enquiry to checkout.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const pillars = [
  { icon: BadgeCheck, title: "Carefully Selected Spaces", text: "A small, curated collection. Every space is checked against our standards before it is listed." },
  { icon: ReceiptText, title: "Transparent Pricing", text: "Nightly rates, fees and deposits are shown up front, so your quotation holds no surprises." },
  { icon: HeartHandshake, title: "Personalised Assistance", text: "Tell us what you need and our team recommends the spaces that genuinely fit." },
  { icon: Headset, title: "Reliable Guest Support", text: "We stay with you before, during and after your stay. You always know who to call." },
];

const steps = [
  { title: "Discover your space", text: "Browse our spaces or ask our concierge to shortlist for you." },
  { title: "Send an enquiry", text: "Share your dates and the number of guests." },
  { title: "Confirm availability", text: "We check with the property and confirm the price." },
  { title: "Secure your booking", text: "Pay against your quotation and receive confirmation." },
  { title: "Enjoy your stay", text: "Check in with our team on hand throughout." },
];

const journey = [
  "A clear booking confirmation",
  "Check-in instructions before you arrive",
  "A named contact during your stay",
  "A follow-up after checkout",
];

function Index() {
  const featured = PROPERTIES.filter((p) => p.featured)
    .sort((a, b) => a.recommendedRank - b.recommendedRank)
    .slice(0, 6);

  return (
    <>
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-deep text-deep-foreground">
        <img
          src={heroImage.url}
          alt="A warmly lit living room in a modern Lagos apartment at dusk"
          fetchPriority="high"
          className="absolute inset-0 -z-10 size-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-deep/70" />
        <div className="container-page flex min-h-[78vh] flex-col justify-center py-24">
          <p className="eyebrow text-gold">Short-let stays in Lagos</p>
          <h1 className="mt-6 max-w-4xl text-5xl font-semibold uppercase leading-[1.02] sm:text-6xl md:text-7xl lg:text-8xl">
            Your Space, <span className="text-gold">Your Comfort.</span>
          </h1>
          <p className="mt-8 max-w-xl text-lg leading-relaxed text-deep-foreground/85">
            Discover thoughtfully selected short-let apartments designed to make every stay in Lagos comfortable,
            convenient and memorable.
          </p>
          <div className="mt-10 flex flex-col gap-4 sm:flex-row">
            <Button asChild variant="gold" size="xl">
              <Link to="/spaces">Explore Spaces</Link>
            </Button>
            <Button asChild variant="onDark" size="xl">
              <Link to="/concierge">Find My Perfect Stay</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Featured */}
      <section className="container-page py-20 md:py-28">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading eyebrow="Featured spaces" title="Stays we're proud to recommend">
            A selection from our collection across the mainland and the island.
          </SectionHeading>
          <Link to="/spaces" className="inline-flex items-center gap-2 text-sm font-bold text-primary hover:underline">
            View all spaces <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((p) => (
            <PropertyCard key={p.slug} property={p} />
          ))}
        </div>
      </section>

      {/* Locations */}
      <section className="bg-secondary">
        <div className="container-page py-20 md:py-28">
          <SectionHeading eyebrow="Explore by location" title="Four neighbourhoods, each with its own rhythm" />
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {LOCATIONS.map((l) => (
              <Link
                key={l.slug}
                to="/locations/$location"
                params={{ location: l.slug }}
                className="group relative isolate flex aspect-[4/5] flex-col justify-end overflow-hidden bg-deep p-6 text-deep-foreground"
              >
                <img
                  src={l.image}
                  alt={`${l.name}, Lagos`}
                  loading="lazy"
                  className="absolute inset-0 -z-10 size-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
                <div className="absolute inset-x-0 bottom-0 -z-10 h-2/3 bg-linear-to-t from-deep to-transparent" />
                <h3 className="text-3xl font-semibold">{l.name}</h3>
                <p className="mt-1 text-sm text-deep-foreground/80">{l.tagline}</p>
                <span className="mt-4 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-gold">
                  Shortlets in {l.name} <ArrowRight className="size-4" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Why */}
      <section className="container-page py-20 md:py-28">
        <SectionHeading eyebrow="Why Astra Spaces?" title="We don't just list apartments. We look after your stay.">
          More than a place to stay. An experience to remember.
        </SectionHeading>
        <div className="mt-12 grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {pillars.map((p) => (
            <div key={p.title} className="bg-card p-8">
              <p.icon className="size-7 text-primary" strokeWidth={1.5} />
              <h3 className="mt-6 text-lg font-semibold">{p.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{p.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-deep text-deep-foreground">
        <div className="container-page py-20 md:py-28">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <p className="eyebrow text-gold">How it works</p>
              <h2 className="mt-3 text-3xl font-semibold leading-tight md:text-4xl">From first look to check-in, in five steps</h2>
            </div>
            <Link to="/how-it-works" className="inline-flex items-center gap-2 text-sm font-bold text-gold hover:underline">
              See the full process <ArrowRight className="size-4" />
            </Link>
          </div>
          <ol className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-5">
            {steps.map((s, i) => (
              <li key={s.title} className="border-t border-deep-foreground/20 pt-6">
                <span className="font-display text-4xl font-light text-gold">0{i + 1}</span>
                <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-deep-foreground/70">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Guest experience */}
      <section className="container-page grid gap-12 py-20 md:py-28 lg:grid-cols-2 lg:items-center">
        <SectionHeading eyebrow="Guest experience" title="We stay involved long after you've paid">
          Every Astra stay comes with a team that knows your booking. Guest reviews will appear here once our first
          guests have completed their stays, and only from people who have actually booked with us.
        </SectionHeading>
        <ul className="grid gap-px border border-border bg-border sm:grid-cols-2">
          {journey.map((item, i) => (
            <li key={item} className="bg-card p-6">
              <span className="eyebrow text-primary">Step {i + 1}</span>
              <p className="mt-3 font-display text-lg font-semibold leading-snug">{item}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Concierge CTA */}
      <section className="bg-primary text-primary-foreground">
        <div className="container-page flex flex-col gap-8 py-20 md:flex-row md:items-center md:justify-between md:py-24">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-semibold leading-tight md:text-5xl">Not sure which space is right for you?</h2>
            <p className="mt-4 text-lg text-primary-foreground/80">Tell us what you need. We'll help you find it.</p>
          </div>
          <Button asChild variant="gold" size="xl" className="shrink-0">
            <Link to="/concierge">Let Astra Help</Link>
          </Button>
        </div>
      </section>
    </>
  );
}
