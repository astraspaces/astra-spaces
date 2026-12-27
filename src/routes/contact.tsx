import { saveLead } from "@/lib/leads";
import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";

import { Field } from "@/components/Field";
import { PageHero } from "@/components/PageHero";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { IS_PLACEHOLDER_EMAIL, SITE, whatsappLink } from "@/lib/site";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact | Astra Spaces" },
      { name: "description", content: "Get in touch with Astra Spaces." },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  const [values, setValues] = useState({ name: "", phone: "", message: "" });
  const [errors, setErrors] = useState<Partial<typeof values>>({});
  const [ready, setReady] = useState(false);

  const set = (key: keyof typeof values) => (ev: { target: { value: string } }) =>
    setValues((prev) => ({ ...prev, [key]: ev.target.value }));

  function onSubmit(ev: FormEvent) {
    ev.preventDefault();
    const e: Partial<typeof values> = {};
    if (values.name.trim().length < 2) e.name = "Please enter your full name.";
    if (values.phone.replace(/\D/g, "").length < 10) e.phone = "Please enter a valid phone number.";
    if (!values.message.trim()) e.message = "Please enter your message.";
    setErrors(e);
    if (Object.keys(e).length === 0) {
      setReady(true);
      void saveLead({ kind: "contact", name: values.name.trim(), phone: values.phone.trim(), notes: values.message.trim().slice(0, 600) });
    }
  }

  const text = `Hello Astra Spaces.\nName: ${values.name.trim()}\nPhone: ${values.phone.trim()}\nMessage: ${values.message.trim()}`;

  return (
    <>
      <PageHero eyebrow="Contact" title="Talk to us">
        Send us a message on WhatsApp.
      </PageHero>
      <section className="container-page py-16 md:py-24">
        <div className="mx-auto max-w-xl">
          <p className="mb-8 text-sm">
            WhatsApp: {SITE.whatsappDisplay}
            {!IS_PLACEHOLDER_EMAIL && (
              <>
                {" · "}
                <a href={`mailto:${SITE.email}`} className="underline">{SITE.email}</a>
              </>
            )}
          </p>
          {ready ? (
            <div role="status">
              <h2 className="text-xl font-semibold">Your message is ready</h2>
              <p className="mt-2 text-sm text-muted-foreground">It is not sent until you send it on WhatsApp.</p>
              <p className="my-5 whitespace-pre-line border-y border-border py-4 text-sm">{text}</p>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Button asChild variant="gold" size="xl">
                  <a href={whatsappLink(text)} target="_blank" rel="noreferrer">Send on WhatsApp</a>
                </Button>
                <Button variant="outline" size="xl" onClick={() => setReady(false)}>Edit message</Button>
              </div>
            </div>
          ) : (
            <form onSubmit={onSubmit} noValidate className="grid gap-4">
              <Field id="ct-name" label="Full name" error={errors.name}>
                <Input id="ct-name" value={values.name} onChange={set("name")} autoComplete="name" />
              </Field>
              <Field id="ct-phone" label="Phone number" error={errors.phone}>
                <Input id="ct-phone" type="tel" value={values.phone} onChange={set("phone")} autoComplete="tel" />
              </Field>
              <Field id="ct-message" label="Message" error={errors.message}>
                <Textarea id="ct-message" value={values.message} onChange={set("message")} rows={5} maxLength={600} />
              </Field>
              <p className="text-xs text-muted-foreground sm:col-span-2">We save these details so our team can follow up.</p>
<Button type="submit" variant="gold" size="xl">Review my message</Button>
            </form>
          )}
        </div>
      </section>
    </>
  );
}
