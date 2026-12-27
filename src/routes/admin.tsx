import { BookingConfirmation } from "@/components/BookingConfirmation";
import { LeadCrm } from "@/components/LeadCrm";
import { EnableNotifications } from "@/components/EnableNotifications";
import { AdminShell } from "@/components/AdminShell";
import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/lib/leads";

const STATUSES = [
  "New enquiry", "Contacted", "Qualified", "Options sent", "Availability checking",
  "Quotation sent", "Awaiting payment", "Booking confirmed", "Completed", "Lost", "Cancelled",
];

function tone(status: string) {
  if (status === "New enquiry") return "bg-gold text-deep";
  if (status === "Awaiting payment") return "bg-orange-100 text-orange-900";
  if (status === "Booking confirmed" || status === "Completed") return "bg-emerald-100 text-emerald-900";
  if (status === "Lost" || status === "Cancelled") return "bg-neutral-200 text-neutral-700";
  return "bg-violet-100 text-violet-900";
}

type Lead = {
  id: string; created_at: string; kind: string; status: string; name: string; phone: string;
  email: string | null; preferred_location: string | null; check_in: string | null;
  check_out: string | null; guests: number | null; bedrooms: number | null;
  budget: number | null; amenities: string[]; notes: string | null;
};

const day = (d: string) => new Date(d).toLocaleDateString("en-NG", { day: "numeric", month: "short" });

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin | Astra Spaces" }, { name: "robots", content: "noindex" }], links: [{ rel: "manifest", href: "/admin.webmanifest" }, { rel: "apple-touch-icon", href: "/apple-touch-icon.png" }] }),
  component: AdminPage,
});

function AdminPage() {
  const [signedIn, setSignedIn] = useState(false);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [message, setMessage] = useState("");
  const [filter, setFilter] = useState("All");
  const [openId, setOpenId] = useState<string | null>(null);

  async function load() {
    if (!supabase) return setMessage("Supabase is not configured. Check your .env file.");
    const { data: session } = await supabase.auth.getSession();
    if (!session.session) return setSignedIn(false);
    const { data: isAdmin } = await supabase.rpc("is_admin");
    if (!isAdmin) {
      await supabase.auth.signOut();
      return setMessage("This account is not an admin.");
    }
    setSignedIn(true);
    const { data, error } = await supabase.from("leads").select("*").order("created_at", { ascending: false });
    setMessage(error ? error.message : "");
    setLeads((data as Lead[]) ?? []);
  }

  useEffect(() => {
    void load();
    void navigator.serviceWorker?.register("/admin-sw.js", { scope: "/admin" });
  }, []);

  async function signIn(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    if (!supabase) return;
    const form = new FormData(ev.currentTarget);
    const { error } = await supabase.auth.signInWithPassword({
      email: String(form.get("email")),
      password: String(form.get("password")),
    });
    if (error) return setMessage(error.message);
    await load();
  }

  async function setStatus(id: string, status: string) {
    if (!supabase) return;
    const { error } = await supabase.from("leads").update({ status }).eq("id", id);
    if (error) return setMessage(error.message);
    setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)));
  }

  if (!signedIn) {
    return (
      <section className="container-page py-20">
        <form onSubmit={signIn} className="mx-auto grid max-w-sm gap-4">
          <h1 className="text-2xl font-semibold">Admin sign in</h1>
          <Input name="email" type="email" placeholder="Email" aria-label="Email" required />
          <Input name="password" type="password" placeholder="Password" aria-label="Password" required />
          <Button type="submit" variant="gold">Sign in</Button>
          {message && <p role="alert" className="text-sm">{message}</p>}
        </form>
      </section>
    );
  }

  const shown = leads.filter((l) => filter === "All" || l.status === filter);
  const tiles = [["All", "All enquiries"], ["New enquiry", "New"], ["Awaiting payment", "Awaiting payment"], ["Booking confirmed", "Confirmed"]] as const;

  return (
    <AdminShell title="Enquiries">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {tiles.map(([value, title]) => (
          <button key={value} aria-pressed={filter === value} onClick={() => setFilter(value)}
            className={`rounded-xl border p-4 text-left transition-colors ${filter === value ? "border-deep bg-deep text-deep-foreground" : "border-border bg-card hover:border-gold"}`}>
            <span className="block text-3xl font-semibold">{value === "All" ? leads.length : leads.filter((l) => l.status === value).length}</span>
            <span className="text-xs">{title}</span>
          </button>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <select aria-label="Filter by status" value={filter} onChange={(e) => setFilter(e.target.value)} className="h-10 rounded-md border border-input bg-card px-3">
          <option>All</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <Button variant="outline" onClick={() => void load()}>Refresh</Button>
        <EnableNotifications />
      </div>
      {message && <p role="alert" className="mt-4">{message}</p>}
      {shown.length === 0 && <p className="mt-8 text-muted-foreground">No enquiries here yet. Choose All to see the rest.</p>}

      <ul className="mt-5 space-y-3">
        {shown.map((l) => {
          const open = openId === l.id;
          const phone = l.phone.replace(/\D/g, "").replace(/^0/, "234");
          const summary = [l.preferred_location, l.check_in && l.check_out && `${day(l.check_in)} to ${day(l.check_out)}`].filter(Boolean).join(", ") || l.kind;
          return (
            <li key={l.id} className={`overflow-hidden rounded-xl border bg-card transition-shadow ${open ? "border-gold shadow-lg" : "border-border"}`}>
              <button aria-expanded={open} onClick={() => setOpenId(open ? null : l.id)} className="flex w-full items-center gap-3 p-4 text-left">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-deep font-semibold uppercase text-gold">{l.name.charAt(0)}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{l.name}</span>
                  <span className="block truncate capitalize text-muted-foreground">{summary}</span>
                </span>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${tone(l.status)}`}>{l.status}</span>
              </button>
              <div className={`grid transition-[grid-template-rows,visibility] duration-300 motion-reduce:transition-none ${open ? "visible grid-rows-[1fr]" : "invisible grid-rows-[0fr]"}`}>
                <div className="min-h-0 overflow-hidden">
                  <div className="border-t border-border p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <Button asChild variant="gold"><a href={`https://wa.me/${phone}`} target="_blank" rel="noreferrer">WhatsApp</a></Button>
                      <Button asChild variant="outline"><a href={`tel:+${phone}`}>Call</a></Button>
                      <select aria-label={`Status for ${l.name}`} value={l.status} onChange={(e) => void setStatus(l.id, e.target.value)} className="h-10 rounded-md border border-input bg-background px-3">
                        {STATUSES.map((s) => <option key={s}>{s}</option>)}
                      </select>
                    </div>
                    <dl className="my-4 grid gap-1">
                      {[
                        ["Phone", l.phone],
                        ["Email", l.email],
                        ["Type", l.kind],
                        ["Received", new Date(l.created_at).toLocaleString("en-NG")],
                        ["Location", l.preferred_location],
                        ["Check-in", l.check_in],
                        ["Check-out", l.check_out],
                        ["Guests", l.guests],
                        ["Bedrooms", l.bedrooms],
                        ["Budget per night", l.budget && `₦${l.budget.toLocaleString("en-NG")}`],
                        ["Amenities", l.amenities.join(", ")],
                        ["Message", l.notes],
                      ]
                        .filter(([, value]) => value)
                        .map(([title, value]) => (
                          <div key={String(title)} className="flex gap-2">
                            <dt className="shrink-0 text-muted-foreground">{title}:</dt>
                            <dd className="min-w-0 break-words">{value}</dd>
                          </div>
                        ))}
                    </dl>
                    <LeadCrm lead={l} all={leads} />
                    {l.status === "Booking confirmed" && <BookingConfirmation lead={l} />}
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </AdminShell>
  );
}
