import { CheckCircle2 } from "lucide-react";

import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { Button } from "@/components/ui/button";
import { whatsappLink } from "@/lib/site";

/** Shown after a form is filled in. Nothing is sent until the guest taps the WhatsApp button. */
export function RequestReady({
  title,
  rows,
  message,
  onEdit,
}: {
  title: string;
  rows: { label: string; value: string }[];
  message: string;
  onEdit: () => void;
}) {
  return (
    <div role="status">
      <div className="flex items-start gap-3">
        <CheckCircle2 className="mt-0.5 size-6 shrink-0 text-primary" />
        <div>
          <h3 className="text-xl font-semibold">{title}</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Send it to our team on WhatsApp. We'll confirm availability and pricing, then send your quotation.
          </p>
        </div>
      </div>

      <dl className="mt-5 divide-y divide-border border-y border-border text-sm">
        {rows.map((r) => (
          <div key={r.label} className="flex justify-between gap-6 py-2.5">
            <dt className="text-muted-foreground">{r.label}</dt>
            <dd className="text-right font-semibold">{r.value}</dd>
          </div>
        ))}
      </dl>

      <p className="mt-4 bg-secondary px-4 py-3 text-sm font-semibold text-secondary-foreground">
        This is a request, not a confirmed reservation. Your booking is confirmed only after Astra confirms
        availability and receives payment.
      </p>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <Button asChild variant="gold" size="xl" className="flex-1">
          <a href={whatsappLink(message)} target="_blank" rel="noreferrer">
            <WhatsAppIcon className="size-5" /> Send on WhatsApp
          </a>
        </Button>
        <Button variant="outline" size="xl" onClick={onEdit}>
          Edit details
        </Button>
      </div>
    </div>
  );
}
