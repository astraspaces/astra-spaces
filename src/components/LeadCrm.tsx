import { useState } from "react";

import { Button } from "@/components/ui/button";
import { supabase } from "@/lib/leads";

const field = "rounded-md border border-input bg-background px-3 py-2";
const digits = (phone: string) => phone.replace(/\D/g, "").slice(-10);

export function LeadCrm({ lead, all }: { lead: any; all: any[] }) {
  const [notes, setNotes] = useState<string>(lead.admin_notes ?? "");
  const [date, setDate] = useState<string>(lead.follow_up ?? "");
  const [owner, setOwner] = useState<string>(lead.assigned_to ?? "");
  const [status, setStatus] = useState("");

  const others = all.filter((x) => x.id !== lead.id && digits(x.phone) === digits(lead.phone));
  const due = date && date <= new Date().toLocaleDateString("en-CA");

  async function save() {
    const changes = { admin_notes: notes || null, follow_up: date || null, assigned_to: owner || null };
    const { error } = await supabase!.from("leads").update(changes).eq("id", lead.id);
    if (!error) Object.assign(lead, changes);
    setStatus(error ? error.message : "Saved");
  }

  return (
    <div className="mt-4 grid gap-2 border-t border-border pt-3">
      <p>
        Source: {lead.source ?? "unknown"}
        {others.length > 0 && <span className="ml-3 bg-gold px-2">Repeat contact: {others.length + 1} enquiries</span>}
        {due && <span className="ml-3 bg-secondary px-2 font-semibold">Follow-up due</span>}
      </p>
      <textarea aria-label="Private notes" placeholder="Private notes and calls made" value={notes}
        onChange={(e) => { setNotes(e.target.value); setStatus(""); }} className={field} rows={2} />
      <div className="flex flex-wrap items-center gap-3">
        <label>Follow up <input type="date" value={date} onChange={(e) => { setDate(e.target.value); setStatus(""); }} className={field} /></label>
        <label>Handled by <input value={owner} onChange={(e) => { setOwner(e.target.value); setStatus(""); }} className={field} /></label>
        <Button variant="outline" onClick={() => void save()}>Save</Button>
        <span role="status">{status}</span>
      </div>
    </div>
  );
}
