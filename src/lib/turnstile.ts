import type { SupabaseClient } from "@supabase/supabase-js";

const SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
let loading: Promise<void> | null = null;

function load() {
  loading ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SRC;
    script.onload = () => resolve();
    script.onerror = () => {
      loading = null;
      reject(new Error("Could not load the spam check"));
    };
    document.head.appendChild(script);
  });
  return loading;
}

// Shows a box only if Cloudflare needs the visitor to interact.
async function getToken(): Promise<string> {
  await load();
  const box = document.createElement("div");
  box.style.cssText = "position:fixed;left:12px;bottom:12px;z-index:100";
  document.body.appendChild(box);
  return new Promise<string>((resolve, reject) => {
    (window as any).turnstile.render(box, {
      sitekey: import.meta.env["VITE_TURNSTILE_SITE_KEY"],
      appearance: "interaction-only",
      callback: resolve,
      "error-callback": () => reject(new Error("Spam check failed")),
    });
  }).finally(() => setTimeout(() => box.remove(), 500));
}

// ?utm_source=instagram wins; otherwise the referring website; otherwise "direct"
function findSource() {
  if (typeof window === "undefined") return "direct";
  const tag = new URLSearchParams(window.location.search).get("utm_source");
  const ref = document.referrer ? new URL(document.referrer).hostname : "";
  const found = tag || (ref && ref !== window.location.hostname ? ref : "");
  try {
    if (found) sessionStorage.setItem("source", found);
    return (found || sessionStorage.getItem("source") || "direct").slice(0, 100);
  } catch {
    return (found || "direct").slice(0, 100);
  }
}
const source = findSource();

export async function sendLead(client: SupabaseClient, lead: Record<string, unknown>) {
  try {
    const token = await getToken();
    const { error } = await client.functions.invoke("submit-lead", { body: { token, lead: { ...lead, source } } });
    return { error };
  } catch (e) {
    return { error: e as Error };
  }
}
