import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";

import { AdminShell } from "@/components/AdminShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/lib/leads";
import { formatNaira } from "@/lib/site";

export const Route = createFileRoute("/admin-finance")({
  head: () => ({ meta: [{ title: "Finance | Astra Admin" }, { name: "robots", content: "noindex" }] }),
  component: FinancePage,
});

type Row = Record<string, any> & { id: string; date: string };
type Table = "bookings" | "expenses";
type Field = [key: string, label: string, type: "date" | "text" | "number"];

const FIELDS: Record<Table, Field[]> = {
  bookings: [
    ["date", "Check-in date", "date"], ["guest", "Guest", "text"], ["property", "Property", "text"],
    ["paid", "Guest paid, without deposit (₦)", "number"], ["supplier_cost", "Owed to supplier (₦)", "number"],
    ["supplier_paid", "Already paid to supplier (₦)", "number"], ["fees", "Fees and booking costs (₦)", "number"],
    ["refunds", "Refunded to guest (₦)", "number"], ["note", "Note or payment reference", "text"],
  ],
  expenses: [
    ["date", "Date", "date"], ["category", "Category (e.g. Marketing)", "text"],
    ["amount", "Amount (₦)", "number"], ["note", "Note or receipt reference", "text"],
  ],
};
const sum = (rows: Row[], key: string) => rows.reduce((total, r) => total + (r[key] ?? 0), 0);
const money = (n: number) => (n < 0 ? "−" : "") + formatNaira(Math.abs(n));

function FinancePage() {
  const [allowed, setAllowed] = useState(false);
  const [data, setData] = useState<Record<Table, Row[]>>({ bookings: [], expenses: [] });
  const [month, setMonth] = useState(() => new Date().toLocaleDateString("en-CA").slice(0, 7));
  const [form, setForm] = useState<{ table: Table; row: Row | null } | null>(null);
  const [message, setMessage] = useState("");

  async function load() {
    if (!supabase) return;
    const { data: isAdmin } = await supabase.rpc("is_admin");
    setAllowed(Boolean(isAdmin));
    if (!isAdmin) return;
    const [b, e] = await Promise.all(
      (["bookings", "expenses"] as const).map((t) => supabase!.from(t).select("*").order("date", { ascending: false })),
    );
    setMessage(b?.error?.message ?? e?.error?.message ?? "");
    setData({ bookings: (b?.data as Row[]) ?? [], expenses: (e?.data as Row[]) ?? [] });
  }

  useEffect(() => {
    void load();
  }, []);

  async function save(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    if (!supabase || !form) return;
    const input = new FormData(ev.currentTarget);
    const record = Object.fromEntries(
      FIELDS[form.table].map(([key, , type]) => {
        const value = String(input.get(key) ?? "").trim();
        return [key, type === "number" ? Number(value) : value];
      }),
    );
    const query = form.row
      ? supabase.from(form.table).update(record).eq("id", form.row.id)
      : supabase.from(form.table).insert(record);
    const { error } = await query;
    if (error) return setMessage(error.message);
    setForm(null);
    await load();
  }

  async function remove(table: Table, id: string) {
    if (!supabase || !window.confirm("Delete this record permanently?")) return;
    const { error } = await supabase.from(table).delete().eq("id", id);
    if (error) return setMessage(error.message);
    await load();
  }

  if (!allowed) {
    return (
      <AdminShell title="Finance">
        <Link to="/admin" className="underline">Sign in as admin</Link>, then come back.
      </AdminShell>
    );
  }

  const bookings = data.bookings.filter((r) => r.date.startsWith(month));
  const expenses = data.expenses.filter((r) => r.date.startsWith(month));
  const margin = sum(bookings, "paid") - sum(bookings, "supplier_cost") - sum(bookings, "fees") - sum(bookings, "refunds");
  const cards = [
    ["Guest payments", sum(bookings, "paid")],
    ["Booking margin", margin],
    ["Expenses", sum(expenses, "amount")],
    ["Net profit", margin - sum(expenses, "amount")],
    ["Owed to suppliers (all time)", sum(data.bookings, "supplier_cost") - sum(data.bookings, "supplier_paid")],
  ] as const;

  return (
    <AdminShell title="Finance">
      <label>Month <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} className="rounded-md border border-input bg-card px-3 py-2" /></label>
      {message && <p role="alert" className="mt-3">{message}</p>}
            <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-5">
        {cards.map(([title, value]) => (
          <div key={title} className={`rounded-xl border p-4 ${title === "Net profit" ? "col-span-2 border-deep bg-deep text-deep-foreground lg:col-span-1" : "border-border bg-card"}`}>
            <p className="text-2xl font-semibold">{money(value)}</p>
            <p className="text-xs">{title}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 flex gap-3">
        <Button variant="gold" onClick={() => setForm({ table: "bookings", row: null })}>Add booking</Button>
        <Button variant="outline" onClick={() => setForm({ table: "expenses", row: null })}>Add expense</Button>
      </div>

      {form && (
        <form key={form.row?.id ?? form.table} onSubmit={save} className="mt-4 grid gap-3 border border-border bg-card p-4 sm:grid-cols-2">
          {FIELDS[form.table].map(([key, label, type]) => (
            <label key={key}>
              {label}
              <Input name={key} type={type} min={type === "number" ? 0 : undefined} required={key !== "note"}
                defaultValue={form.row?.[key] ?? (type === "number" && key !== "amount" ? 0 : "")} />
            </label>
          ))}
          <div className="flex gap-3 sm:col-span-2">
            <Button type="submit" variant="gold">Save</Button>
            <Button type="button" variant="outline" onClick={() => setForm(null)}>Cancel</Button>
          </div>
        </form>
      )}

            {(["bookings", "expenses"] as const).map((table) => {
        const list = table === "bookings" ? bookings : expenses;
        return (
          <div key={table} className="mt-8">
            <h2 className="text-lg font-semibold capitalize">{table}</h2>
            {list.length === 0 && <p className="mt-2 text-muted-foreground">No {table} recorded this month.</p>}
            <ul className="mt-3 grid gap-3">
              {list.map((r) => {
                const owed = (r["supplier_cost"] ?? 0) - (r["supplier_paid"] ?? 0);
                return (
                  <li key={r.id} className="rounded-xl border border-border bg-card p-4 transition-shadow hover:shadow-lg">
                    <div className="flex justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-semibold">{table === "bookings" ? r["guest"] : r["category"]}</p>
                        <p className="text-muted-foreground">{table === "bookings" ? `${r["property"]}, ` : ""}{r.date}</p>
                      </div>
                      <p className="text-lg font-semibold">{money(table === "bookings" ? r["paid"] : r["amount"])}</p>
                    </div>
                    {table === "bookings" && (owed < 0
                      ? <p className="mt-2 rounded-md bg-orange-100 p-2 text-orange-900">Paid to supplier is {money(-owed)} more than what is owed. Tap Edit and check both amounts.</p>
                      : <p className="mt-2">Still to pay supplier: {money(owed)}</p>)}
                    {r["note"] && <p className="mt-1">{r["note"]}</p>}
                    <div className="mt-3 flex gap-4">
                      <button className="underline" onClick={() => setForm({ table, row: r })}>Edit</button>
                      <button className="underline" onClick={() => void remove(table, r.id)}>Delete</button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}

    </AdminShell>
  );
}
