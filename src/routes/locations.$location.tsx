import { createFileRoute, Link, notFound, type ErrorComponentProps } from "@tanstack/react-router";

import { SectionHeading } from "@/components/PageHero";
import { PropertyCard } from "@/components/PropertyCard";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { getLocation } from "@/data/locations";
import { PROPERTIES } from "@/data/properties";

export const Route = createFileRoute("/locations/$location")({
  loader: ({ params }) => {
    const location = getLocation(params.location);
    if (!location) throw notFound();
    return { location };
  },
  head: ({ loaderData }) => {
    const l = loaderData?.location;
    if (!l) return { meta: [{ title: "Location not found | Astra Spaces" }, { name: "robots", content: "noindex" }] };
    const title = `Shortlet apartments in ${l.name}, Lagos | Astra Spaces`;
    const description = `Short-let apartments in ${l.name}. ${l.intro[0] ?? ""}`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  notFoundComponent: () => (
    <div className="container-page py-28 text-center">
      <h1 className="text-4xl font-semibold">We're not in that area yet</h1>
      <p className="mt-4 text-muted-foreground">Astra Spaces currently covers Yaba, Shomolu, Surulere and Lekki.</p>
      <Button asChild variant="gold" size="xl" className="mt-8"><Link to="/locations">See our locations</Link></Button>
    </div>
  ),
  errorComponent: ({ error }: ErrorComponentProps) => {
    console.error(error);
    return (
      <div className="container-page py-28 text-center">
        <h1 className="text-4xl font-semibold">This page didn't load</h1>
        <Button asChild variant="gold" size="xl" className="mt-8"><Link to="/locations">See our locations</Link></Button>
      </div>
    );
  },
  component: LocationPage,
});

function LocationPage() {
  const { location: l } = Route.useLoaderData();
  const spaces = PROPERTIES.filter((p) => p.location === l.slug).sort((a, b) => a.recommendedRank - b.recommendedRank);

  return (
    <>
      <section className="relative isolate overflow-hidden bg-deep text-deep-foreground">
        <img src={l.image} alt={`${l.name}, Lagos`} fetchPriority="high" className="absolute inset-0 -z-10 size-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-deep/75" />
        <div className="container-page py-20 md:py-32">
          <p className="eyebrow text-gold">{l.tagline}</p>
          <h1 className="mt-4 max-w-3xl text-4xl font-semibold leading-[1.1] md:text-6xl">Shortlets in {l.name}</h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-deep-foreground/85">{l.intro[0]}</p>
        </div>
      </section>

      <section className="container-page grid gap-12 py-16 md:py-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div>
          <SectionHeading eyebrow={`About ${l.name}`} title={`Staying in ${l.name}`} />
          {l.intro.slice(1).map((t) => (
            <p key={t} className="mt-5 leading-relaxed text-muted-foreground">{t}</p>
          ))}
          <p className="mt-5 leading-relaxed text-muted-foreground">{l.stayInfo}</p>
        </div>
        <div className="grid gap-px self-start border border-border bg-border sm:grid-cols-2">
          <div className="bg-card p-6">
            <h3 className="eyebrow text-primary">Popular landmarks</h3>
            <ul className="mt-4 space-y-2 text-sm">{l.landmarks.map((x) => <li key={x}>{x}</li>)}</ul>
          </div>
          <div className="bg-card p-6">
            <h3 className="eyebrow text-primary">Nearby attractions</h3>
            <ul className="mt-4 space-y-2 text-sm">{l.attractions.map((x) => <li key={x}>{x}</li>)}</ul>
          </div>
        </div>
      </section>

      <section className="bg-secondary">
        <div className="container-page py-16 md:py-24">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <SectionHeading eyebrow="Available spaces" title={`Our spaces in ${l.name}`} />
            <Link to="/spaces" search={{ location: l.slug }} className="text-sm font-bold text-primary hover:underline">
              Filter spaces in {l.name}
            </Link>
          </div>
          <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {spaces.map((p) => <PropertyCard key={p.slug} property={p} />)}
          </div>
        </div>
      </section>

      <section className="container-page grid gap-12 py-16 md:py-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <SectionHeading eyebrow="FAQs" title={`Questions about ${l.name}`}>
          Can't see your question? Our team is happy to help.
        </SectionHeading>
        <Accordion type="single" collapsible className="border-t border-border">
          {l.faqs.map((f) => (
            <AccordionItem key={f.q} value={f.q}>
              <AccordionTrigger className="text-left text-base font-semibold">{f.q}</AccordionTrigger>
              <AccordionContent className="leading-relaxed text-muted-foreground">{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>
    </>
  );
}
