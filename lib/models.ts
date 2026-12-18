import type { DealerKitVehicle } from "@/public/type";
import entries from "@/content/models.json";
import { guides, matchesModel } from "@/lib/buyers-guides";
import { liveAdvertPath } from "@/lib/live-stock";
import { stockIdentity } from "@/lib/stock-title";

// One model can have multiple generation guides, but only one sales destination.
export const models = entries.flatMap((entry) => {
  const reading = guides.filter(
    (guide) =>
      (guide.generation ? guide.slug.replace(/-\d+$/, "") : guide.slug) ===
      entry.slug,
  );
  if (!reading.length) return [];
  const { make, model, aliases } = reading[0];
  return [
    {
      ...entry,
      make,
      model,
      aliases,
      name: make + " " + model,
      href: "/models/" + entry.slug,
      reading,
    },
  ];
});

export function stockForModel(
  model: (typeof models)[number],
  stock: DealerKitVehicle[],
) {
  const seen = new Set<string>();
  return stock.flatMap((car) => {
    const href = liveAdvertPath(car.id, car.meta?.status);
    if (!href || !car.vehicle || seen.has(href)) return [];
    const identity = stockIdentity(car.vehicle);
    // A verified 911 belongs here even if DealerKit has no generation field.
    if (!matchesModel(model, identity)) return [];
    seen.add(href);
    const image = car.media?.images
      ?.slice()
      .sort((a, b) => a.order - b.order)
      .find((photo) =>
        /^https:\/\/(?:acdn\.uk|[\w-]+\.atcdn\.co\.uk)\//i.test(photo.url),
      )?.url;
    return [
      {
        href,
        name: identity.name,
        image,
        price: car.prices?.cash?.amount,
        mileage: car.vehicle.mileage,
      },
    ];
  });
}
