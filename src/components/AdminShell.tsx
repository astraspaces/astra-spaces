import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { Logo } from "@/components/Logo";
import { supabase } from "@/lib/leads";

const tab = "border-b-2 border-transparent py-3 font-semibold text-deep-foreground/70 data-[status=active]:border-gold data-[status=active]:text-gold";

export function AdminShell({ title, children }: { title: string; children: ReactNode }) {
  async function signOut() {
    await supabase?.auth.signOut();
    window.location.assign("/admin");
  }
  return (
    <div className="min-h-screen text-sm">
      <header className="bg-deep text-deep-foreground">
        <div className="container-page flex items-center justify-between py-4">
          <Logo />
          <div className="flex gap-4">
            <a href="/" className="hover:text-gold">View site</a>
            <button onClick={() => void signOut()} className="hover:text-gold">Sign out</button>
          </div>
        </div>
        <nav className="container-page flex gap-8" aria-label="Admin">
          <Link to="/admin" activeOptions={{ exact: true }} className={tab}>Enquiries</Link>
          <Link to="/admin-properties" className={tab}>Properties</Link>
          <Link to="/admin-finance" className={tab}>Finance</Link>
        </nav>
      </header>
      <section className="container-page py-8">
        <h1 className="mb-6 text-2xl font-semibold">{title}</h1>
        {children}
      </section>
    </div>
  );
}
