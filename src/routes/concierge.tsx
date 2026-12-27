import { saveLead } from "@/lib/leads";
import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";

import { Field } from "@/components/Field";
import { PageHero } from "@/components/PageHero";
import { RequestReady } from "@/components/RequestReady";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { LOCATIONS, locationName } from "@/data/locations";
import { AMENITIES } from "@/data/properties";
import { formatNaira } from "@/lib/site";
import { nightsBetween } from "@/lib/spaces";

const empty = {
  name: "", phone: "", email: "", location: "", checkIn: "", checkOut: "",
  guests: "", bedrooms: "", budget: "", notes: "",
};
type Values = typeof empty;
type Errors = Partial<Record<keyof Values, string>>;

function validate(v: Values): Errors {
  const e: Errors = {};
  const today = new Date().toLocaleDateString("en-CA");
  if (v.name.trim().length < 2) e.name = "Please enter your full name.";
  if (v.phone.replace(/\D/g, "").length < 10) e.phone = "Please enter a valid phone number.";
  if (v.email.trim() && !/^\S+@\S+\.\S+$/.test(v.email.trim())) e.email = "Please enter a valid email address.";
  if (!v.checkIn) e.checkIn = "Choose a check-in date.";
  else if (v.checkIn < today) e.checkIn = "Check-in cannot be in the past.";
  if (!v.checkOut) e.checkOut = "Choose a check-out date.";
  else if (v.checkIn && !nightsBetween(v.checkIn, v.checkOut)) e.checkOut = "Check-out must be after check-in.";
  const guests = Number(v.guests);
  if (!Number.isInteger(guests) || guests < 1) e.guests = "Enter the number of guests.";
  return e;
}

export const Route = createFileRoute("/concierge")({
  head: () => ({
    meta: [
      { title: "Concierge | Astra Spaces" },
      { name: "description", content: "Tell us what you need and we'll help you find a space in Lagos." },
    ],
  }),
  component: ConciergePage,
});

const selectClass = "h-10 w-full rounded-md border border-input bg-background px-3 text-sm";

function ConciergePage() {
  const [values, setValues] = useState<Values>(empty);
  const [amenities, setAmenities] = useState<string[]>([]);
  const [errors, setErrors] = useState<Errors>({});
  const [ready, setReady] = useState(false);

  const set = (key: keyof Values) => (ev: { target: { value: string } }) =>
    setValues((prev) => ({ ...prev, [key]: ev.target.value }));

  const toggle = (a: string) =>
    setAmenities((prev) => (prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]));

  function onSubmit(ev: FormEvent) {
    ev.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length === 0) {
      setReady(true);
      void saveLead({
        kind: "concierge", name: values.name.trim(), phone: values.phone.trim(), email: values.email.trim() || null,
        preferred_location: values.location || null,
        check_in: values.checkIn, check_out: values.checkOut, guests: Number(values.guests),
        bedrooms: values.bedrooms ? Number(values.bedrooms) : null,
        budget: values.budget ? Math.round(Number(values.budget)) : null,
        amenities, notes: values.notes.trim() || null,
      });
    }
  }

  const area = LOCATIONS.find((l) => l.slug === values.location);
  const place = area ? locationName(area.slug) : "Any location";
  const budget = values.budget ? formatNaira(Number(values.budget)) : "Any";

  const rows = [
    { label: "Location", value: place },
    { label: "Dates", value: `${values.checkIn} to ${values.checkOut}` },
    { label: "Guests", value: values.guests },
    { label: "Bedrooms", value: values.bedrooms || "Any" },
    { label: "Budget per night", value: budget },
    { label: "Amenities", value: amenities.join(", ") || "Any" },
  ];

  const message = [
    "Hello Astra Spaces, I'd like help finding a place to stay.",
    `Name: ${values.name.trim()}`,
    `Phone: ${values.phone.trim()}`,
    values.email.trim() ? `Email: ${values.email.trim()}` : "",
    ...rows.map((r) => `${r.label}: ${r.value}`),
    values.notes.trim() ? `Special requirements: ${values.notes.trim()}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const input = (key: keyof Values, label: string, props: React.ComponentProps<"input"> = {}, optional = false) => (
    <Field id={`cn-${key}`} label={label} optional={optional} error={errors[key]}>
      <Input id={`cn-${key}`} value={values[key]} onChange={set(key)} {...props} />
    </Field>
  );

  return (
    <>
      <PageHero eyebrow="Concierge" title="Find My Perfect Stay">
        Tell us what you need. We'll help you find it.
      </PageHero>

      <section className="container-page py-16 md:py-24">
        <div className="mx-auto max-w-2xl">
          {ready ? (
            <RequestReady title="Your request is ready" rows={rows} message={message} onEdit={() => setReady(false)} />
          ) : (
            <form onSubmit={onSubmit} noValidate className="grid gap-4 sm:grid-cols-2">
              {input("name", "Full name", { autoComplete: "name", maxLength: 100 })}
              {input("phone", "Phone number", { type: "tel", autoComplete: "tel", maxLength: 20 })}
              {input("email", "Email address", { type: "email", autoComplete: "email" }, true)}
              <Field id="cn-location" label="Preferred location" optional>
                <select id="cn-location" value={values.location} onChange={set("location")} className={selectClass}>
                  <option value="">Any location</option>
                  {LOCATIONS.map((l) => (
                    <option key={l.slug} value={l.slug}>{l.name}</option>
                  ))}
                </select>
              </Field>
              {input("checkIn", "Check-in date", { type: "date" })}
              {input("checkOut", "Check-out date", { type: "date", min: values.checkIn || undefined })}
              {input("guests", "Number of guests", { type: "number", min: 1 })}
              {input("bedrooms", "Bedrooms", { type: "number", min: 1 }, true)}
              {input("budget", "Budget per night (₦)", { type: "number", min: 0 }, true)}

              <fieldset className="sm:col-span-2">
                <legend className="text-sm font-semibold">Preferred amenities</legend>
                <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {AMENITIES.map((a) => (
                    <label key={a} className="flex items-center gap-2 text-sm">
                      <input type="checkbox" checked={amenities.includes(a)} onChange={() => toggle(a)} />
                      {a}
                    </label>
                  ))}
                </div>
              </fieldset>

              <Field id="cn-notes" label="Special requirements" optional className="sm:col-span-2">
                <Textarea id="cn-notes" value={values.notes} onChange={set("notes")} rows={3} maxLength={600} />
              </Field>

              <p className="text-xs text-muted-foreground sm:col-span-2">We save these details so our team can follow up.</p>
<Button type="submit" variant="gold" size="xl" className="sm:col-span-2">Find My Space</Button>
              <p className="text-xs text-muted-foreground sm:col-span-2">
                Sending a request does not reserve a space. We confirm availability first.
              </p>
            </form>
          )}
        </div>
      </section>
    </>
  );
}
