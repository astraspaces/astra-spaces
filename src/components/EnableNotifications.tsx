import { useState } from "react";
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
