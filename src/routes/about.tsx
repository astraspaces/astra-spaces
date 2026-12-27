import { createFileRoute } from "@tanstack/react-router";

import { PageHero, SectionHeading } from "@/components/PageHero";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Astra Spaces" },
      {
        name: "description",
        content: "Astra Spaces offers thoughtfully selected short-let apartments in Lagos, with a team that stays with you from enquiry to checkout.",
      },
      { property: "og:title", content: "About Astra Spaces" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: About,
});

function About() {
  return (
    <>
      <PageHero eyebrow="About Astra" title="Your Space, Your Comfort.">
        Thoughtfully selected short-let apartments in Lagos, with a team that stays with you from enquiry to checkout.
      </PageHero>

      <section className="container-page py-20 md:py-28">
        <SectionHeading eyebrow="Our approach" title="A curated collection, not a marketplace">
          Every space on Astra Spaces is checked against our standards before it is listed. We keep the collection small so we can stay involved in each stay.
        </SectionHeading>
        <p className="mt-8 max-w-2xl leading-relaxed text-muted-foreground">
          We don't just list apartments. From your first enquiry to check-out, the Astra team helps with availability, pricing and any questions during your stay.
        </p>
      </section>
    </>
  );
}
