import { Link } from "@tanstack/react-router";
import { ChevronDown, Menu } from "lucide-react";
import { useState } from "react";

import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { LOCATIONS } from "@/data/locations";

const navLink =
  "text-sm font-semibold text-deep-foreground/80 transition-colors hover:text-gold data-[status=active]:text-gold";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className="sticky top-0 z-40 border-b border-deep-foreground/10 bg-deep text-deep-foreground">
      <div className="container-page flex h-18 items-center justify-between gap-6">
        <Link to="/" aria-label="Astra Spaces home">
          <Logo />
        </Link>

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Main">
          <Link to="/spaces" className={navLink}>
            Explore Spaces
          </Link>
          <DropdownMenu>
            <DropdownMenuTrigger className={`${navLink} inline-flex cursor-pointer items-center gap-1 outline-hidden`}>
              Locations <ChevronDown className="size-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="min-w-44">
              {LOCATIONS.map((l) => (
                <DropdownMenuItem key={l.slug} asChild>
                  <Link to="/locations/$location" params={{ location: l.slug }}>
                    Shortlets in {l.name}
                  </Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <Link to="/how-it-works" className={navLink}>
            How It Works
          </Link>
          <Link to="/about" className={navLink}>
            About
          </Link>
          <Link to="/contact" className={navLink}>
            Contact
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <Button asChild variant="gold" className="hidden sm:inline-flex">
            <Link to="/concierge">Find My Perfect Stay</Link>
          </Button>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="onDark" size="icon" className="lg:hidden" aria-label="Open menu">
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="border-deep-foreground/10 bg-deep text-deep-foreground">
              <SheetHeader>
                <SheetTitle className="text-left text-deep-foreground">
                  <Logo />
                </SheetTitle>
              </SheetHeader>
              <nav className="mt-4 flex flex-col px-4" aria-label="Mobile">
                {(
                  [
                    ["/spaces", "Explore Spaces"],
                    ["/locations", "Locations"],
                    ["/concierge", "Concierge"],
                    ["/how-it-works", "How It Works"],
                    ["/about", "About"],
                    ["/faqs", "FAQs"],
                    ["/contact", "Contact"],
                  ] as const
                ).map(([to, label]) => (
                  <Link
                    key={to}
                    to={to}
                    onClick={close}
                    className="border-b border-deep-foreground/10 py-4 font-display text-lg data-[status=active]:text-gold"
                  >
                    {label}
                  </Link>
                ))}
                <Button asChild variant="gold" size="xl" className="mt-8">
                  <Link to="/concierge" onClick={close}>
                    Find My Perfect Stay
                  </Link>
                </Button>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
