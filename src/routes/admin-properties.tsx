import { AdminShell } from "@/components/AdminShell";
import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { LOCATIONS } from "@/data/locations";
import { AMENITIES, PROPERTY_TYPES } from "@/data/properties";
import { supabase } from "@/lib/leads";

export const Route = createFileRoute("/admin-properties")({
  head: () => ({ meta: [{ title: "Properties | Astra Admin" }, { name: "robots", content: "noindex" }] }),
  component: PropertiesPage,
});

type Photo = { id: string; path: string; position: number };
type Row = Record<string, any> & { id: string; name: string; published: boolean; property_images: Photo[] };

const NUMBERS = [
  ["bedrooms", "Bedrooms", 1], ["bathrooms", "Bathrooms", 1], ["max_guests", "Maximum guests", 2],
  ["nightly_rate", "Nightly rate (₦)", ""], ["min_stay", "Minimum nights", 1],
  ["cleaning_fee", "Cleaning fee (₦)", 0], ["caution_deposit", "Caution deposit (₦)", 0],
] as const;
const PRACTICAL = ["electricity", "water", "security", "internet", "cleaning", "visitors", "checkIn", "checkOut"];
const RULES = ["parties", "smoking", "visitors", "pets", "cancellation"];
const label = (s: string) => (s === "checkIn" ? "Check-in time" : s === "checkOut" ? "Check-out time" : s.charAt(0).toUpperCase() + s.slice(1));
const box = "h-10 w-full rounded-md border border-input bg-background px-3";
const photoUrl = (path: string) => supabase!.storage.from("property-images").getPublicUrl(path).data.publicUrl;

function PropertiesPage() {
  const [allowed, setAllowed] = useState(false);
  const [rows, setRows] = useState<Row[]>([]);
  const [editing, setEditing] = useState<Row | "new" | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [view, setView] = useState("grid");

  useEffect(() => {
    try { setView(localStorage.getItem("property-view") ?? "grid"); } catch {}
  }, []);

  const editingId = editing === "new" ? "new" : editing?.id;
  useEffect(() => {
    if (editingId) document.getElementById("property-form")?.scrollIntoView({ behavior: "smooth" });
  }, [editingId]);

  function chooseView(next: string) {
    setView(next);
    try { localStorage.setItem("property-view", next); } catch {}
  }

  async function load() {
    if (!supabase) return;
    const { data: isAdmin } = await supabase.rpc("is_admin");
    setAllowed(Boolean(isAdmin));
    if (!isAdmin) return;
    const { data, error } = await supabase.from("properties").select("*, property_images(*)").order("created_at", { ascending: false });
    if (error) return setMessage(error.message);
    const list = (data as Row[]).map((r) => ({ ...r, property_images: [...r.property_images].sort((a, b) => a.position - b.position) }));
    setRows(list);
    setEditing((cur) => (cur && cur !== "new" ? (list.find((r) => r.id === cur.id) ?? null) : cur));
  }

  useEffect(() => {
    void load();
  }, []);

  async function save(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    if (!supabase || !editing) return;
    const f = new FormData(ev.currentTarget);
    const text = (k: string) => String(f.get(k) ?? "").trim();
    const lines = (k: string) => text(k).split("\n").map((s) => s.trim()).filter(Boolean);
    const record: Record<string, unknown> = {
      name: text("name"), location: text("location"), type: text("type"), area: text("area"),
      summary: text("summary"), description: lines("description"), beds: lines("beds"),
      amenities: f.getAll("amenities"), verified: f.has("verified"), featured: f.has("featured"),
      practical: Object.fromEntries(PRACTICAL.map((k) => [k, text(`practical.${k}`)])),
      rules: Object.fromEntries(RULES.map((k) => [k, text(`rules.${k}`)])),
    };
    for (const [k] of NUMBERS) record[k] = Number(text(k));
    if (editing === "new") {
      const base = text("name").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      record["slug"] = `${base}-${Date.now().toString(36).slice(-4)}`;
    }
    setBusy(true);
    const query = editing === "new"
      ? supabase.from("properties").insert(record)
      : supabase.from("properties").update(record).eq("id", editing.id);
    const { data, error } = await query.select("*, property_images(*)").single();
    setBusy(false);
    if (error) return setMessage(error.message);
    setMessage("Saved.");
    setEditing(data as Row);
    await load();
  }

  async function upload(row: Row, files: FileList | null) {
    if (!supabase || !files?.length) return;
    setBusy(true);
    let position = Math.max(-1, ...row.property_images.map((p) => p.position));
    for (const file of Array.from(files)) {
      const path = `${row.id}/${crypto.randomUUID()}.${file.name.split(".").pop()}`;
      const up = await supabase.storage.from("property-images").upload(path, file);
      const error = up.error ?? (await supabase.from("property_images").insert({ property_id: row.id, path, position: ++position })).error;
      if (error) {
        setMessage(error.message);
        break;
      }
    }
    setBusy(false);
    await load();
  }

  async function removePhoto(p: Photo) {
    if (!supabase || !window.confirm("Delete this photo?")) return;
    const { error } = await supabase.from("property_images").delete().eq("id", p.id);
    if (error) return setMessage(error.message);
    await supabase.storage.from("property-images").remove([p.path]);
    await load();
  }

  async function makeCover(row: Row, p: Photo) {
    const position = Math.min(...row.property_images.map((x) => x.position)) - 1;
    const { error } = await supabase!.from("property_images").update({ position }).eq("id", p.id);
    if (error) return setMessage(error.message);
    await load();
  }

  async function togglePublish(row: Row) {
    if (!row.published && !row.property_images.length) return setMessage("Add at least one photo before publishing.");
    const { error } = await supabase!.from("properties").update({ published: !row.published }).eq("id", row.id);
    if (error) return setMessage(error.message);
    setMessage("");
    await load();
  }

  if (!allowed) {
    return (
      <section className="container-page py-20">
        <Link to="/admin" className="underline">Sign in as admin</Link>, then come back to this page.
      </section>
    );
  }

  const cur = editing && editing !== "new" ? editing : null;

  return (
    <AdminShell title="Properties">
            <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-muted-foreground">{rows.length} in total</p>
        <div className="flex items-center gap-3">
          <div className="flex rounded-full border border-border bg-card p-1">
            {["grid", "list"].map((v) => (
              <button key={v} aria-pressed={view === v} onClick={() => chooseView(v)}
                className={`rounded-full px-4 py-1.5 font-semibold capitalize transition-colors ${view === v ? "bg-deep text-deep-foreground" : ""}`}>{v}</button>
            ))}
          </div>
          <Button variant="gold" onClick={() => { setEditing("new"); setMessage(""); }}>Add property</Button>
        </div>
      </div>
      {message && <p role="alert" className="mt-4">{message}</p>}
      {rows.length === 0 && <p className="mt-8 text-muted-foreground">No properties yet. Tap Add property to create one.</p>}

      <ul className={`mt-5 grid gap-4 ${view === "grid" ? "sm:grid-cols-2 lg:grid-cols-3" : ""}`}>
        {rows.map((r) => (
          <li key={r.id} className={`flex overflow-hidden rounded-xl border border-border bg-card transition-shadow hover:shadow-lg ${view === "grid" ? "flex-col" : "flex-wrap items-center gap-3 p-3"}`}>
            <img src={r.property_images[0] ? photoUrl(r.property_images[0].path) : "/placeholder.svg"} alt=""
              className={view === "grid" ? "aspect-4/3 w-full object-cover" : "h-16 w-20 rounded-md object-cover"} />
            <div className={`min-w-0 flex-1 ${view === "grid" ? "p-4" : ""}`}>
              <p className="truncate text-base font-semibold">{r.name}</p>
              <p className="capitalize text-muted-foreground">{r["location"]}, ₦{Number(r["nightly_rate"]).toLocaleString("en-NG")} a night</p>
              <span className={`mt-1 inline-block rounded-full px-3 py-0.5 text-xs font-semibold ${r.published ? "bg-gold text-deep" : "bg-secondary"}`}>{r.published ? "Published" : "Hidden"}</span>
            </div>
            <div className={`flex gap-2 ${view === "grid" ? "px-4 pb-4" : ""}`}>
              <Button variant="outline" onClick={() => { setEditing(r); setMessage(""); }}>Edit</Button>
              <Button variant="outline" onClick={() => void togglePublish(r)}>{r.published ? "Unpublish" : "Publish"}</Button>
            </div>
          </li>
        ))}
      </ul>

      {editing && (
        <div id="property-form" className="mt-10 max-w-2xl scroll-mt-24 rounded-xl border border-border bg-card p-4">
          <h2 className="text-xl font-semibold">{cur ? `Edit ${cur.name}` : "New property"}</h2>

          {cur && (
            <div className="mt-4">
              <label className="font-semibold">
                Add photos
                <input type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={busy} className="mt-2 block"
                  onChange={(e) => { void upload(cur, e.target.files); e.target.value = ""; }} />
              </label>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {cur.property_images.map((p, i) => (
                  <div key={p.id}>
                    <img src={photoUrl(p.path)} alt="" className="aspect-4/3 w-full object-cover" />
                    <div className="mt-1 flex gap-3">
                      {i === 0 ? <span>Cover</span> : <button className="underline" onClick={() => void makeCover(cur, p)}>Make cover</button>}
                      <button className="underline" onClick={() => void removePhoto(p)}>Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <form key={cur?.id ?? "new"} onSubmit={save} className="mt-6 grid gap-4 sm:grid-cols-2">
            <label>Name<Input name="name" required defaultValue={cur?.name} /></label>
            <label>Area or street<Input name="area" defaultValue={cur?.["area"]} /></label>
            <label>Location
              <select name="location" className={box} defaultValue={cur?.["location"]}>
                {LOCATIONS.map((l) => <option key={l.slug} value={l.slug}>{l.name}</option>)}
              </select>
            </label>
            <label>Type
              <select name="type" className={box} defaultValue={cur?.["type"] ?? "Apartment"}>
                {PROPERTY_TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
            </label>
            {NUMBERS.map(([k, title, initial]) => (
              <label key={k}>{title}<Input name={k} type="number" min={k === "max_guests" || k === "min_stay" ? 1 : 0} required defaultValue={cur?.[k] ?? initial} /></label>
            ))}
            <label className="sm:col-span-2">Short summary<Textarea name="summary" defaultValue={cur?.["summary"]} /></label>
            <label className="sm:col-span-2">Description (one paragraph per line)<Textarea name="description" rows={4} defaultValue={cur?.["description"]?.join("\n")} /></label>
            <label className="sm:col-span-2">Beds (one per line)<Textarea name="beds" defaultValue={cur?.["beds"]?.join("\n")} /></label>
            <fieldset className="grid grid-cols-2 gap-2 sm:col-span-2">
              <legend className="font-semibold">Confirmed amenities</legend>
              {AMENITIES.map((a) => (
                <label key={a} className="flex gap-2"><input type="checkbox" name="amenities" value={a} defaultChecked={cur?.["amenities"]?.includes(a)} />{a}</label>
              ))}
            </fieldset>
            {PRACTICAL.map((k) => (
              <label key={k}>{label(k)}<Input name={`practical.${k}`} defaultValue={cur?.["practical"]?.[k]} /></label>
            ))}
            {RULES.map((k) => (
              <label key={k} className="sm:col-span-2">Rule: {label(k)}<Input name={`rules.${k}`} defaultValue={cur?.["rules"]?.[k]} /></label>
            ))}
            <label className="flex gap-2"><input type="checkbox" name="verified" defaultChecked={cur?.["verified"]} />Inspected and verified</label>
            <label className="flex gap-2"><input type="checkbox" name="featured" defaultChecked={cur?.["featured"]} />Feature on homepage</label>
            <Button type="submit" variant="gold" disabled={busy}>Save property</Button>
            <Button type="button" variant="outline" onClick={() => setEditing(null)}>Close</Button>
          </form>
        </div>
      )}
    </AdminShell>
  );
}
