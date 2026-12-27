import { createFileRoute } from "@tanstack/react-router";

import { PageHero } from "@/components/PageHero";

export const Route = createFileRoute("/terms")({
  head: () => ({ meta: [{ title: "Terms and Conditions | Astra Spaces" }] }),
  component: Page,
});

function Page() {
  return (
    <>
      <PageHero eyebrow="Draft" title="Terms and Conditions">
        This page is a draft. The full text is still to be supplied.
      </PageHero>
      <section className="container-page py-16 md:py-24">
        <div className="mx-auto max-w-2xl space-y-4">
          <p>A request is not a reservation.</p>
          <p>A booking is confirmed only after Astra Spaces confirms availability and receives payment.</p>
        </div>
      </section>
    </>
  );
}
