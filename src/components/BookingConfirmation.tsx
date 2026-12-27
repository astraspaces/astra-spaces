import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/lib/leads";
import { formatNaira, SITE } from "@/lib/site";

type Lead = {
  id: string; name: string; phone: string; property_id?: string | null;
  check_in: string | null; check_out: string | null; guests: number | null;
};
type Booking = {
  reference: string; apartment: string; check_in: string; check_out: string;
  guests: number; total: number; paid: number;
};

export function BookingConfirmation({ lead }: { lead: Lead }) {
  const [open, setOpen] = useState(false);
  const [booking, setBooking] = useState<Booking | null>(null);
  const [apartment, setApartment] = useState("");
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState("");

  async function start() {
    if (!supabase) return;
    const { data, error } = await supabase.from("booking_confirmations").select("*").eq("lead_id", lead.id).maybeSingle();
    if (error) return setMessage(error.message);
    if (data) setBooking(data as Booking);
    else if (lead.property_id) {
      const property = await supabase.from("properties").select("name").eq("id", lead.property_id).maybeSingle();
      setApartment(property.data?.name ?? "");
    }
    setOpen(true);
  }

  async function save(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    if (!supabase) return;
    const form = new FormData(ev.currentTarget);
    const row = {
      lead_id: lead.id,
      apartment: String(form.get("apartment")).trim(),
      check_in: String(form.get("check_in")),
      check_out: String(form.get("check_out")),
      guests: Number(form.get("guests")),
      total: Number(form.get("total")),
      paid: Number(form.get("paid")),
    };
    const { data, error } = await supabase.from("booking_confirmations").upsert(row, { onConflict: "lead_id" }).select().single();
    if (error) return setMessage(error.message);
    setMessage("");
    setBooking(data as Booking);
    setEditing(false);
  }

  if (!open) {
    return (
      <div className="mt-3">
        <Button variant="outline" onClick={() => void start()}>Booking confirmation</Button>
        {message && <p role="alert">{message}</p>}
      </div>
    );
  }

  const text = booking && [
    `${SITE.name}: Booking Confirmation`,
    `Reference: ${booking.reference}`,
    `Guest: ${lead.name}`,
    `Apartment: ${booking.apartment}`,
    `Check-in: ${booking.check_in}`,
    `Check-out: ${booking.check_out}`,
    `Guests: ${booking.guests}`,
    `Amount paid: ${formatNaira(booking.paid)}`,
    `Outstanding balance: ${formatNaira(booking.total - booking.paid)}`,
    `Support (WhatsApp): ${SITE.whatsappDisplay}`,
    SITE.tagline,
  ].join("\n");
  const phone = lead.phone.replace(/\D/g, "").replace(/^0/, "234");

  if (booking && text && !editing) {
    return (
      <div className="mt-3 grid justify-items-start gap-3 border border-border p-3">
        <pre className="whitespace-pre-wrap font-sans">{text}</pre>
        <Button asChild variant="gold">
          <a href={`https://wa.me/${phone}?text=${encodeURIComponent(text)}`} target="_blank" rel="noreferrer">Send on WhatsApp</a>
        </Button>
        <Button variant="outline" onClick={() => setEditing(true)}>Edit</Button>
      </div>
    );
  }

  const fields = [
    ["apartment", "Apartment", "text", booking?.apartment ?? apartment],
    ["check_in", "Check-in", "date", booking?.check_in ?? lead.check_in],
    ["check_out", "Check-out", "date", booking?.check_out ?? lead.check_out],
    ["guests", "Guests", "number", booking?.guests ?? lead.guests],
    ["total", "Total price (₦)", "number", booking?.total],
    ["paid", "Amount paid (₦)", "number", booking?.paid],
  ] as const;

  return (
    <form onSubmit={save} className="mt-3 grid gap-2 border border-border p-3">
      {fields.map(([name, label, type, value]) => (
        <label key={name} className="grid gap-1">
          {label}
          <Input name={name} type={type} defaultValue={value ?? ""} required min={type === "number" ? 0 : undefined} />
        </label>
      ))}
      <label className="flex gap-2"><input type="checkbox" required /> Payment checked in our account</label>
      <label className="flex gap-2"><input type="checkbox" required /> Property manager confirmed in writing</label>
      <Button type="submit" variant="gold">Save confirmation</Button>
      {message && <p role="alert">{message}</p>}
    </form>
  );
}
