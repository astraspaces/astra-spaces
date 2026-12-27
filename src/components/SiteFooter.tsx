import { Link } from "@tanstack/react-router";

import { Logo } from "@/components/Logo";
import { LOCATIONS } from "@/data/locations";
import { IS_PLACEHOLDER_INSTAGRAM, IS_PLACEHOLDER_TIKTOK, SITE, whatsappLink } from "@/lib/site";

const linkClass = "text-sm text-deep-foreground/70 transition-colors hover:text-gold";

export function SiteFooter() {
  return (
    <footer className="bg-deep text-deep-foreground">
      <div className="container-page grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-deep-foreground/70">
            Thoughtfully selected short-let apartments in Lagos, with a team that stays with you from enquiry to
            checkout.
          </p>
          <p className="mt-6 font-display text-sm uppercase tracking-[0.16em] text-gold">{SITE.tagline}</p>
        </div>

        <div>
          <h2 className="eyebrow text-deep-foreground/50">Astra</h2>
          <ul className="mt-5 space-y-3">
            <li><Link to="/about" className={linkClass}>About Astra</Link></li>
            <li><Link to="/spaces" className={linkClass}>Explore Spaces</Link></li>
            <li><Link to="/concierge" className={linkClass}>Concierge</Link></li>
            <li><Link to="/how-it-works" className={linkClass}>How It Works</Link></li>
            <li><Link to="/faqs" className={linkClass}>FAQs</Link></li>
            <li><Link to="/contact" className={linkClass}>Contact</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="eyebrow text-deep-foreground/50">Locations</h2>
          <ul className="mt-5 space-y-3">
            {LOCATIONS.map((l) => (
              <li key={l.slug}>
                <Link to="/locations/$location" params={{ location: l.slug }} className={linkClass}>
                  Shortlets in {l.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="eyebrow text-deep-foreground/50">Connect</h2>
          <ul className="mt-5 space-y-3">
            <li>
              <a href={whatsappLink()} target="_blank" rel="noreferrer" className={linkClass}>
                WhatsApp · {SITE.whatsappDisplay}
              </a>
            </li>
            {!IS_PLACEHOLDER_INSTAGRAM && (
              <li>
                <a href={SITE.instagramUrl} target="_blank" rel="noreferrer" className={linkClass}>Instagram</a>
              </li>
            )}
            {!IS_PLACEHOLDER_TIKTOK && (
              <li>
                <a href={SITE.tiktokUrl} target="_blank" rel="noreferrer" className={linkClass}>TikTok</a>
              </li>
            )}
          </ul>
        </div>
      </div>

      <div className="border-t border-deep-foreground/10">
        <div className="container-page flex flex-col gap-3 py-6 text-xs text-deep-foreground/50 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Astra Spaces. Lagos, Nigeria.</p>
          <div className="flex gap-6">
            <Link to="/privacy" className="hover:text-gold">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-gold">Terms and Conditions</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
