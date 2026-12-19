import type { DealerKitVehicle } from "@/public/type";
import entries from "@/content/buyers-guides.json";
import { isLiveStatus, liveAdvertPath } from "@/lib/live-stock";
import { stockIdentity } from "@/lib/stock-title";

type Check = { question: string; answer: string; variant?: string };
type Guide = {
  make: string;
  model: string;
  generation?: string;
  aliases?: string[];
  slug: string;
  intro: string;
  checks: Check[];
  draft?: boolean;
};

const library: Guide[] = entries;

// One catalogue powers the index, static routes, advert links and sitemap.
export const guides = library
  .filter((entry) => !entry.draft)
  .map((entry) => ({
    ...entry,
    name: [entry.make, entry.model, entry.generation && `(${entry.generation})`]
      .filter(Boolean)
      .join(" "),
    href: `/buyers-guides/${entry.slug}`,
  }));

// DealerKit can supply Huracan without the accent and split xDrive 40d.
function words(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[-\s]+/g, " ")
    .replace(/\bxdrive (?=\d)/g, "xdrive")
    .trim();
}

export function matchesModel(
  guide: Pick<Guide, "make" | "model" | "aliases">,
  car: ReturnType<typeof stockIdentity>,
) {
  return (
    words(guide.make) === words(car.make) &&
    [guide.model, ...(guide.aliases ?? [])].some(
      (model) => words(model) === words(car.model),
    )
  );
}

export function advertGuide(
  car: ReturnType<typeof stockIdentity>,
  status: unknown,
) {
  if (!isLiveStatus(status)) return;
  const matches = guides.filter(
    (guide) =>
      matchesModel(guide, car) &&
      guide.generation === car.generation?.split(".")[0],
  );
  if (matches.length !== 1) return;
  const [guide] = matches;
  const name = ` ${words(car.name)} `;
  const check =
    guide.checks.find(
      (item) => item.variant && name.includes(` ${words(item.variant)} `),
    ) ?? guide.checks.find((item) => !item.variant);
  if (check) return { guide, check };
}

// Reverse the advert match rather than assigning another model from free text.
export function stockForGuide(slug: string, stock: DealerKitVehicle[]) {
  const results = new Map<string, string>();
  for (const car of stock) {
    const href = liveAdvertPath(car.id, car.meta?.status);
    if (!href || !car.vehicle || results.has(href)) continue;
    const identity = stockIdentity(car.vehicle);
    if (advertGuide(identity, car.meta.status)?.guide.slug === slug) {
      results.set(href, identity.name);
    }
  }
  return [...results].map(([href, name]) => ({ href, name }));
}
