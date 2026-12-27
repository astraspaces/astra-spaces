import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { Logo } from "@/components/Logo";
import { supabase } from "@/lib/leads";

const TABS = [["/admin", "Enquiries"], ["/admin-properties", "Properties"], ["/admin-finance", "Finance"]] as const;

const motion = `
@media (prefers-reduced-motion: no-preference) {
  .admin-in { animation: admin-in .35s ease-out both; }
  @keyframes admin-in { from { opacity: 0; translate: 0 10px; } }
}`;

export function AdminShell({ title, children }: { title: string; children: ReactNode }) {
  async function signOut() {
    await supabase?.auth.signOut();
    window.location.assign("/admin");
  }
  const tabs = (base: string) =>
    TABS.map(([to, label]) => (
      <Link key={to} to={to} activeOptions={{ exact: true }} className={base}>{label}</Link>
    ));

  return (
    <div className="min-h-screen pb-24 text-sm sm:pb-8">
      <style>{motion}</style>
      <header className="sticky top-0 z-20 bg-deep pt-[env(safe-area-inset-top)] text-deep-foreground">
        <div className="container-page flex flex-wrap items-center justify-between gap-3 py-3">
          <Logo />
          <nav aria-label="Admin" className="hidden gap-1 rounded-full bg-white/10 p-1 sm:flex">
            {tabs("rounded-full px-5 py-2 font-semibold transition-colors data-[status=active]:bg-gold data-[status=active]:text-deep")}
          </nav>
          <div className="flex gap-4">
            <a href="/" className="hover:text-gold">View site</a>
            <button onClick={() => void signOut()} className="hover:text-gold">Sign out</button>
          </div>
        </div>
      </header>
      <main className="container-page py-6">
        <h1 className="mb-5 text-2xl font-semibold">{title}</h1>
        <div className="admin-in">{children}</div>
      </main>
      <nav aria-label="Admin" className="fixed inset-x-0 bottom-0 z-20 flex bg-deep pb-[env(safe-area-inset-bottom)] text-deep-foreground/70 sm:hidden">
        {tabs("flex-1 border-t-2 border-transparent py-4 text-center font-semibold data-[status=active]:border-gold data-[status=active]:text-gold")}
      </nav>
    </div>
  );
}
