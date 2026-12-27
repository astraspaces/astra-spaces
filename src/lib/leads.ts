import { createClient } from "@supabase/supabase-js";

const url = import.meta.env["VITE_SUPABASE_URL"];
const key = import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"];
export const supabase = url && key ? createClient(url, key) : null;

let lastSaved = "";

export async function saveLead(lead: Record<string, unknown>) {
  const snapshot = JSON.stringify(lead);
  if (!supabase || snapshot === lastSaved) return;
  lastSaved = snapshot;
  const { error } = await supabase.from("leads").insert(lead);
  if (error) {
    lastSaved = "";
    console.error("Could not save enquiry:", error.message);
  }
}
