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

type Lead = {
  id: string; created_at: string; kind: string; status: string; name: string; phone: string;
  email: string | null; preferred_location: string | null; check_in: string | null;
  check_out: string | null; guests: number | null; bedrooms: number | null;
  budget: number | null; amenities: string[]; notes: string | null;
};

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin | Astra Spaces" }, { name: "robots", content: "noindex" }], links: [{ rel: "manifest", href: "/admin.webmanifest" }, { rel: "apple-touch-icon", href: "/apple-touch-icon.png" }] }),
  component: AdminPage,
});

function AdminPage() {
  const [signedIn, setSignedIn] = useState(false);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [message, setMessage] = useState("");
  const [filter, setFilter] = useState("All");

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

  async function signOut() {
    await supabase?.auth.signOut();
    setSignedIn(false);
    setLeads([]);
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

  return (
    <AdminShell title="Enquiries">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {([
          ["All enquiries", leads.length],
          ["New", leads.filter((l) => l.status === "New enquiry").length],
          ["Awaiting payment", leads.filter((l) => l.status === "Awaiting payment").length],
          ["Confirmed", leads.filter((l) => l.status === "Booking confirmed").length],
        ] as const).map(([title, count]) => (
          <div key={title} className="border border-border border-t-4 border-t-gold bg-card p-4">
            <p className="text-xs text-muted-foreground">{title}</p>
            <p className="mt-1 text-3xl font-semibold">{count}</p>
          </div>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <select aria-label="Filter by status" value={filter} onChange={(e) => setFilter(e.target.value)} className="h-10 rounded-md border border-input bg-card px-3 text-sm">
          <option>All</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <Button variant="outline" onClick={() => void load()}>Refresh</Button>
        <EnableNotifications />
      </div>
      {message && <p role="alert" className="mt-4 text-sm">{message}</p>}

      <ul className="mt-8 grid gap-4">
        {leads.filter((l) => filter === "All" || l.status === filter).map((l) => (
          <li key={l.id} className="border border-border bg-card p-4 text-sm">
            <div className="flex flex-wrap justify-between gap-3">
              <div>
                <p className="font-semibold">{l.name}</p>
                <a href={`https://wa.me/${l.phone.replace(/\D/g, "").replace(/^0/, "234")}`} target="_blank" rel="noreferrer" className="underline">
                  {l.phone}
                </a>
                {l.email && <p>{l.email}</p>}
              </div>
              <select
                aria-label={`Status for ${l.name}`}
                value={l.status}
                onChange={(e) => void setStatus(l.id, e.target.value)}
                className="h-10 rounded-md border border-input bg-background px-3"
              >
                {STATUSES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
            <dl className="mt-3 grid gap-1">
  {[
    ["Type", l.kind],
    ["Received", new Date(l.created_at).toLocaleString("en-NG")],
    ["Location", l.preferred_location],
    ["Check-in", l.check_in],
    ["Check-out", l.check_out],
    ["Guests", l.guests],
    ["Bedrooms", l.bedrooms],
    ["Budget per night", l.budget && `₦${l.budget.toLocaleString("en-NG")}`],
    ["Amenities", l.amenities.join(", ")],
  ]
    .filter(([, value]) => value)
    .map(([title, value]) => (
      <div key={String(title)} className="flex gap-2">
        <dt className="text-muted-foreground">{title}:</dt>
        <dd>{value}</dd>
      </div>
    ))}
</dl>
            {l.notes && <p className="mt-2">{l.notes}</p>}
            <LeadCrm lead={l} all={leads} />
            {l.status === "Booking confirmed" && <BookingConfirmation lead={l} />}
          </li>
        ))}
      </ul>
    </AdminShell>
  );
}
