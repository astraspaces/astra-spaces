import { createFileRoute, Link } from "@tanstack/react-router";

import { PageHero, SectionHeading } from "@/components/PageHero";
import { Button } from "@/components/ui/button";

const steps = [
  { title: "Find a space", text: "Browse our short-let apartments across Lagos, or ask our concierge to shortlist one for you." },
  { title: "Send a request", text: "Share your dates, number of guests and any requirements through the enquiry form or WhatsApp." },
  { title: "Astra confirms availability and price", text: "We check with the property and confirm the nightly rate, cleaning fee and caution deposit." },
  { title: "Receive a quotation", text: "Astra sends a written quotation confirming the final amount for your stay." },
  { title: "Pay", text: "Pay against the quotation to secure the booking." },
  { title: "Get confirmation", text: "Your booking is confirmed once Astra has confirmed availability and received payment." },
  { title: "Enjoy your stay", text: "Check in with our team on hand throughout your stay." },
];

export const Route = createFileRoute("/how-it-works")({
  head: () => ({
    meta: [
      { title: "How It Works | Astra Spaces" },
      {
        name: "description",
        content: "From first look to check-in: find a space, send a request, receive a quotation, pay and confirm your stay with Astra Spaces.",
      },
      { property: "og:title", content: "How It Works | Astra Spaces" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HowItWorks,
});

function HowItWorks() {
  return (
    <>
      <PageHero eyebrow="How it works" title="From first look to check-in">
        Seven steps, with the Astra team with you at each one.
      </PageHero>

      <section className="container-page py-20 md:py-28">
        <ol className="grid gap-10 sm:grid-cols-2 lg:grid-cols-7">
          {steps.map((s, i) => (
            <li key={s.title} className="border-t border-border pt-6 lg:col-span-1">
              <span className="font-display text-4xl font-light text-gold">0{i + 1}</span>
              <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-secondary container-page py-20 md:py-28">
        <div className="bg-card border border-border p-8">
          <h3 className="text-lg font-semibold">An enquiry is not a confirmed booking</h3>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Sending a request does not reserve the space. Astra confirms availability first, then sends a quotation.
            Your booking is confirmed only after Astra confirms availability and receives payment.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Button asChild variant="gold" size="xl" className="w-full sm:w-auto">
              <Link to="/spaces">Explore Spaces</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
