export const SITE = {
  name: "Astra Spaces",
  tagline: "Your Space, Your Comfort.",
  whatsappDisplay: "0905 290 6756",
  whatsappIntl: "2349052906756",
  // Placeholders until the real details are supplied.
  email: "your-email@example.com",
  instagramUrl: "https://www.instagram.com/",
  tiktokUrl: "https://www.tiktok.com/",
} as const;

export function whatsappLink(message?: string): string {
  const base = `https://wa.me/${SITE.whatsappIntl}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export function formatNaira(amount: number): string {
  return `₦${amount.toLocaleString("en-NG")}`;
}
