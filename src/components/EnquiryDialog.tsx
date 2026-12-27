import { saveLead } from "@/lib/leads";
import { useState, type FormEvent, type ReactNode } from "react";

import { Field } from "@/components/Field";
import { RequestReady } from "@/components/RequestReady";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { Property } from "@/data/properties";
import { formatNaira } from "@/lib/site";
import { estimateStay, nightsBetween } from "@/lib/spaces";

type Values = {
  name: string;
  phone: string;
  email: string;
  checkIn: string;
  checkOut: string;
  guests: string;
  notes: string;
};
type Errors = Partial<Record<keyof Values, string>>;

const empty: Values = { name: "", phone: "", email: "", checkIn: "", checkOut: "", guests: "", notes: "" };

function validate(v: Values, p: Property): Errors {
  const e: Errors = {};
  if (v.name.trim().length < 2) e.name = "Please enter your full name.";
  if (v.phone.replace(/\D/g, "").length < 10) e.phone = "Please enter a valid phone number.";
  if (v.email.trim() && !/^\S+@\S+\.\S+$/.test(v.email.trim())) e.email = "Please enter a valid email address.";
  if (!v.checkIn) e.checkIn = "Choose a check-in date.";
  else if (v.checkIn < new Date().toLocaleDateString("en-CA")) e.checkIn = "Check-in cannot be in the past.";
  if (!v.checkOut) e.checkOut = "Choose a check-out date.";
  const nights = nightsBetween(v.checkIn, v.checkOut);
  if (v.checkIn && v.checkOut && nights === 0) e.checkOut = "Check-out must be after check-in.";
  else if (nights > 0 && nights < p.minStay) e.checkOut = `Minimum stay is ${p.minStay} nights.`;
  const guests = Number(v.guests);
  if (!Number.isInteger(guests) || guests < 1) e.guests = "Enter the number of guests.";
  else if (guests > p.maxGuests) e.guests = `This space takes up to ${p.maxGuests} guests.`;
  return e;
}

export function EnquiryDialog({ property, children }: { property: Property; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState<Values>(empty);
  const [errors, setErrors] = useState<Errors>({});
  const [ready, setReady] = useState(false);

  const set = (key: keyof Values) => (ev: { target: { value: string } }) =>
    setValues((prev) => ({ ...prev, [key]: ev.target.value }));

  const nights = nightsBetween(values.checkIn, values.checkOut);
  const estimate = estimateStay(property, nights);

  function onSubmit(ev: FormEvent) {
    ev.preventDefault();
    const found = validate(values, property);
    setErrors(found);
    if (Object.keys(found).length === 0) {
      setReady(true);
      void saveLead({
        kind: "property", name: values.name.trim(), phone: values.phone.trim(), email: values.email.trim() || null,
        check_in: values.checkIn, check_out: values.checkOut, guests: Number(values.guests),
        notes: [property.name, values.notes.trim()].filter(Boolean).join(": ").slice(0, 600),
      });
    }
  }

  const message = [
    "Hello Astra Spaces, I'd like to check availability.",
    `Space: ${property.name} (${property.area})`,
    `Check-in: ${values.checkIn}`,
    `Check-out: ${values.checkOut} (${nights} night${nights === 1 ? "" : "s"})`,
    `Guests: ${values.guests}`,
    `Name: ${values.name.trim()}`,
    `Phone: ${values.phone.trim()}`,
    values.email.trim() ? `Email: ${values.email.trim()}` : "",
    values.notes.trim() ? `Notes: ${values.notes.trim()}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="text-2xl">Check availability</DialogTitle>
          <DialogDescription>
            {property.name} · {formatNaira(property.nightlyRate)} per night
          </DialogDescription>
        </DialogHeader>

        {ready ? (
          <RequestReady
            title="Your booking request is ready"
            message={message}
            onEdit={() => setReady(false)}
            rows={[
              { label: "Dates", value: `${values.checkIn} to ${values.checkOut}` },
              { label: "Guests", value: values.guests },
              {
                label: `${formatNaira(property.nightlyRate)} x ${nights} night${nights === 1 ? "" : "s"}`,
                value: formatNaira(estimate.accommodation),
              },
              { label: "Cleaning fee", value: formatNaira(estimate.cleaningFee) },
              { label: "Estimated total", value: formatNaira(estimate.total) },
              { label: "Refundable caution deposit", value: formatNaira(estimate.cautionDeposit) },
            ]}
          />
        ) : (
          <form onSubmit={onSubmit} noValidate className="grid gap-4 sm:grid-cols-2">
            <Field id="enq-name" label="Full name" error={errors.name} className="sm:col-span-2">
              <Input id="enq-name" value={values.name} onChange={set("name")} autoComplete="name" maxLength={100} />
            </Field>
            <Field id="enq-phone" label="Phone number" error={errors.phone}>
              <Input id="enq-phone" type="tel" value={values.phone} onChange={set("phone")} autoComplete="tel" maxLength={20} />
            </Field>
            <Field id="enq-email" label="Email address" optional error={errors.email}>
              <Input id="enq-email" type="email" value={values.email} onChange={set("email")} autoComplete="email" maxLength={200} />
            </Field>
            <Field id="enq-in" label="Check-in date" error={errors.checkIn}>
              <Input id="enq-in" type="date" value={values.checkIn} onChange={set("checkIn")} />
            </Field>
            <Field id="enq-out" label="Check-out date" error={errors.checkOut}>
              <Input id="enq-out" type="date" value={values.checkOut} min={values.checkIn || undefined} onChange={set("checkOut")} />
            </Field>
            <Field id="enq-guests" label="Number of guests" error={errors.guests} className="sm:col-span-2">
              <Input id="enq-guests" type="number" inputMode="numeric" min={1} max={property.maxGuests} value={values.guests} onChange={set("guests")} />
            </Field>
            <Field id="enq-notes" label="Anything we should know?" optional className="sm:col-span-2">
              <Textarea id="enq-notes" value={values.notes} onChange={set("notes")} rows={3} maxLength={600} />
            </Field>

            {nights > 0 && (
              <p className="text-sm text-muted-foreground sm:col-span-2">
                Estimate for {nights} night{nights === 1 ? "" : "s"}:{" "}
                <span className="font-semibold text-foreground">{formatNaira(estimate.total)}</span> including the
                cleaning fee. Astra confirms the final price in your quotation.
              </p>
            )}

            <p className="text-xs text-muted-foreground sm:col-span-2">We save these details so our team can follow up.</p>
<Button type="submit" variant="gold" size="xl" className="sm:col-span-2">
              Review my request
            </Button>
            <p className="text-xs text-muted-foreground sm:col-span-2">
              Sending a request does not reserve the space. We confirm availability first.
            </p>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
