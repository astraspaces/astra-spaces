import { createFileRoute, Link } from "@tanstack/react-router";

import { PageHero, SectionHeading } from "@/components/PageHero";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    q: "Is an enquiry a confirmed booking?",
    a: "No. An enquiry is a request. Astra confirms availability and price first, then sends a quotation. Your booking is confirmed only after availability is confirmed and payment is received.",
  },
  {
    q: "What fees are shown on a property page?",
    a: "Each listing shows the nightly rate, a one-off cleaning fee and a refundable caution deposit. These are listed before you send a request.",
  },
  {
    q: "Can I book instantly on the website?",
    a: "No. You send a request through the enquiry form or WhatsApp, and Astra confirms availability before any booking is made.",
  },
  {
    q: "How do I pay?",
    a: "Astra sends a quotation after confirming availability. You pay against the quotation to secure the booking.",
  },
];

export const Route = createFileRoute("/faqs")({
  head: () => ({
    meta: [
      { title: "FAQs | Astra Spaces" },
      {
        name: "description",
        content: "Common questions about booking short-let apartments with Astra Spaces in Lagos.",
      },
      { property: "og:title", content: "FAQs | Astra Spaces" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Faqs,
});

function Faqs() {
  return (
    <>
      <PageHero eyebrow="FAQs" title="Questions about booking with Astra">
        Can't see your question? Our team is happy to help.
      </PageHero>

      <section className="container-page py-20 md:py-28 max-w-2xl">
        <Accordion type="single" collapsible className="border-t border-border">
          {faqs.map((f) => (
            <AccordionItem key={f.q} value={f.q}>
              <AccordionTrigger className="text-left text-base font-semibold">
                {f.q}
              </AccordionTrigger>
              <AccordionContent className="leading-relaxed text-muted-foreground">
                {f.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button asChild variant="gold" size="xl" className="w-full sm:w-auto">
            <Link to="/spaces">Explore Spaces</Link>
          </Button>
        </div>
      </section>
    </>
  );
}
