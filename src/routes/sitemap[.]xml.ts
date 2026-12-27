import { createFileRoute } from "@tanstack/react-router";

import { LOCATIONS } from "@/data/locations";
import { fetchListings } from "@/lib/catalog";

const SITE_URL = "https://astraspaces-astra-spaces.astraspaces.workers.dev";
const PAGES = ["/", "/spaces", "/locations", "/concierge", "/how-it-works", "/about", "/faqs", "/contact"];

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const listings = (await fetchListings()) ?? [];
        const paths = [
          ...PAGES,
          ...LOCATIONS.map((l) => "/locations/" + l.slug),
          ...listings.map((p) => "/spaces/" + p.slug),
        ];
        const xml =
          '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
          paths.map((p) => "<url><loc>" + SITE_URL + p + "</loc></url>").join("") +
          "</urlset>";
        return new Response(xml, { headers: { "content-type": "application/xml" } });
      },
    },
  },
});
