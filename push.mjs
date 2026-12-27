import { createECDH, randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync, appendFileSync } from "node:fs";

const page = "src/routes/admin.tsx";
if (!existsSync(page) || !existsSync(".env")) throw new Error("Run this inside your project folder.");
const env = readFileSync(".env", "utf8");
const url = env.match(/VITE_SUPABASE_URL=["']?([^"'\s]+)/)?.[1]?.replace(/\/$/, "");
if (!url) throw new Error("VITE_SUPABASE_URL is missing from .env");

if (!env.includes("VITE_VAPID_PUBLIC_KEY")) {
  const ec = createECDH("prime256v1");
  ec.generateKeys();
  const pub = ec.getPublicKey().toString("base64url");
  const priv = Buffer.concat([Buffer.alloc(32), ec.getPrivateKey()]).subarray(-32).toString("base64url");
  const secret = randomBytes(24).toString("hex");
  mkdirSync("push-setup", { recursive: true });
  appendFileSync(".gitignore", "\npush-setup/\n");
  appendFileSync(".env", `\nVITE_VAPID_PUBLIC_KEY=${pub}\n`);

  writeFileSync("push-setup/1-database.sql", `create extension if not exists pg_net;
drop trigger if exists email_new_lead on public.leads;

create table if not exists public.push_subscriptions (
  endpoint text primary key,
  subscription jsonb not null,
  created_at timestamptz not null default now()
);
alter table public.push_subscriptions enable row level security;
create policy "admins manage subscriptions" on public.push_subscriptions
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
grant select, insert, update, delete on public.push_subscriptions to authenticated;

create or replace function public.push_new_lead()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  perform net.http_post(
    url := '${url}/functions/v1/notify',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-hook-secret', '${secret}'),
    body := jsonb_build_object(
      'title', 'New enquiry',
      'body', new.name || ' (' || new.kind || ')',
      'subs', (select coalesce(jsonb_agg(subscription), '[]'::jsonb) from public.push_subscriptions)));
  return new;
exception when others then
  return new;
end $$;

drop trigger if exists push_new_lead on public.leads;
create trigger push_new_lead after insert on public.leads
for each row execute function public.push_new_lead();
`);

  writeFileSync("push-setup/2-function.txt", `import webpush from "npm:web-push@3.6.7";

webpush.setVapidDetails(
  "mailto:astraspaces001@gmail.com",
  Deno.env.get("VAPID_PUBLIC_KEY")!,
  Deno.env.get("VAPID_PRIVATE_KEY")!,
);

Deno.serve(async (req) => {
  if (req.headers.get("x-hook-secret") !== Deno.env.get("HOOK_SECRET")) {
    return new Response("Not allowed", { status: 401 });
  }
  const { title, body, subs } = await req.json();
  const results = await Promise.allSettled(
    subs.map((s: any) => webpush.sendNotification(s, JSON.stringify({ title, body }))),
  );
  results.forEach((r) => r.status === "rejected" && console.error(String(r.reason)));
  return Response.json({
    sent: results.filter((r) => r.status === "fulfilled").length,
    total: results.length,
  });
});
`);

  writeFileSync("push-setup/3-secrets.txt", `VAPID_PUBLIC_KEY=${pub}
VAPID_PRIVATE_KEY=${priv}
HOOK_SECRET=${secret}
`);
}

writeFileSync("src/components/EnableNotifications.tsx", `import { useState } from "react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/lib/leads";

export function EnableNotifications() {
  const [label, setLabel] = useState("Enable notifications");

  async function enable() {
    try {
      if (!("Notification" in window) || !("serviceWorker" in navigator)) {
        return setLabel("Open the installed app first");
      }
      if ((await Notification.requestPermission()) !== "granted") return setLabel("Notifications blocked");
      await navigator.serviceWorker.register("/admin-sw.js", { scope: "/admin" });
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: import.meta.env["VITE_VAPID_PUBLIC_KEY"],
      });
      const { error } = await supabase!
        .from("push_subscriptions")
        .upsert({ endpoint: subscription.endpoint, subscription: subscription.toJSON() });
      if (error) throw error;
      setLabel("Notifications on");
    } catch (error) {
      console.error(error);
      setLabel("Could not enable. Tap to retry");
    }
  }

  return <Button variant="gold" onClick={() => void enable()}>{label}</Button>;
}
`);

let code = readFileSync(page, "utf8");
if (!code.includes("EnableNotifications")) {
  const refresh = /<Button variant="outline" onClick=\{\(\) => void load\(\)\}>Refresh<\/Button>/;
  if (!refresh.test(code)) throw new Error("Could not find the Refresh button. Send me admin.tsx.");
  code = `import { EnableNotifications } from "@/components/EnableNotifications";\n` +
    code.replace(refresh, (m) => `${m}\n        <EnableNotifications />`);
  writeFileSync(page, code);
}
console.log("Done. Open the push-setup folder and follow steps 1 to 3.");
