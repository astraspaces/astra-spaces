import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <svg viewBox="0 0 48 48" className="size-7 shrink-0 text-gold" aria-hidden="true">
        <path d="M24 2 L29.5 18.5 L46 24 L29.5 29.5 L24 46 L18.5 29.5 L2 24 L18.5 18.5 Z" fill="currentColor" />
      </svg>
      <span className="font-display text-lg font-semibold uppercase tracking-[0.16em]">
        Astra <span className="font-light">Spaces</span>
      </span>
    </span>
  );
}
