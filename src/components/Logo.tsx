import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-3", className)}>
      <img src="/logo-mark.png" alt="" className="h-9 w-auto shrink-0" />
      <img src="/logo-text.png" alt="Astra Spaces" className="h-10 w-auto shrink-0" />
    </span>
  );
}
