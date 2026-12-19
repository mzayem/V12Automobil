import { guides } from "@/lib/buyers-guides";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

// Point readers to current listings instead of copying prices or availability.
export function GET() {
  const lines = [
    "# V12 Automobil",
    "",
    "> V12 Automobil is a prestige and performance car dealer in London. Check each advert for specification and contact the showroom to confirm availability.",
    "",
    "## Cars and services",
    "",
    `- [Browse by model](${SITE_URL}/models)`,
    `- [Current cars for sale](${SITE_URL}/inventory)`,
    `- [Vehicle sourcing](${SITE_URL}/services/vehicle-sourcing)`,
    `- [Car finance](${SITE_URL}/car-finance)`,
    `- [Sell your car](${SITE_URL}/sell-your-car)`,
    `- [Contact V12 Automobil](${SITE_URL}/contact-us)`,
    "",
    "## Buyer’s guides",
    "",
    `- [All buyer’s guides](${SITE_URL}/buyers-guides)`,
    ...guides.map(({ name, href }) => `- [${name}](${SITE_URL}${href})`),
    "",
  ];
  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
