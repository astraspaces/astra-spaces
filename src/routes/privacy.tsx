import { createFileRoute } from "@tanstack/react-router";

import { PageHero } from "@/components/PageHero";

export const Route = createFileRoute("/privacy")({
  head: () => ({ meta: [{ title: "Privacy Policy | Astra Spaces" }] }),
  component: Page,
});

function Page() {
  return (
    <>
      <PageHero eyebrow="Draft" title="Privacy Policy">
        This page is a draft. The full text is still to be supplied.
      </PageHero>
      <section className="container-page py-16 md:py-24">
        <div className="mx-auto max-w-2xl space-y-4">
          <p>Our forms ask for details such as your name, phone number, email address, travel dates and requirements.</p>
          <p>The forms prepare a WhatsApp message. We receive your details only if you send it.</p>
        </div>
      </section>
    </>
  );
}
