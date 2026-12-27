import fs from "node:fs";

const read = (f) => fs.readFileSync(f, "utf8").replace(/\r\n/g, "\n");
const root = "src/routes/__root.tsx";
const logo = "src/components/Logo.tsx";
const oldLink = /\{ rel: "icon", href: "\/favicon\.svg", type: "image\/svg\+xml" \},/;
const oldStar = /<svg viewBox="0 0 48 48"[\s\S]*?<\/svg>/;

if (!oldLink.test(read(root)) || !oldStar.test(read(logo))) throw new Error("Already run, or the files have changed. Nothing was changed.");

fs.writeFileSync(root, read(root).replace(oldLink, `{ rel: "icon", href: "/favicon.ico", sizes: "48x48" },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },`));
fs.writeFileSync(logo, read(logo).replace(oldStar, '<img src="/logo-mark.png" alt="" className="h-7 w-auto shrink-0" />'));
fs.rmSync("public/favicon.svg", { force: true });
console.log("Done. Astra logo is in place.");
