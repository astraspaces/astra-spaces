import { sendLead } from "@/lib/turnstile";
import { createClient } from "@supabase/supabase-js";

const url = import.meta.env["VITE_SUPABASE_URL"];
const key = import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"];
export const supabase = url && key ? createClient(url, key) : null;

let lastSaved = "";

export async function saveLead(lead: Record<string, unknown>) {
  const snapshot = JSON.stringify(lead);
  if (!supabase || snapshot === lastSaved) return;
  lastSaved = snapshot;
  const { error } = await sendLead(supabase, lead);
  if (error) {
    lastSaved = "";
    console.error("Could not save enquiry:", error.message);
  }
}
