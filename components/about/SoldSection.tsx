import { engineLabel } from "@/lib/engine-label";
import Image from "next/image";
import { CarFront, Video } from "lucide-react";
import type { AutotraderStockItem } from "@/public/autotrader-type";

export default function SoldSection({
  stock,
}: {
  stock: AutotraderStockItem[];
}) {
  if (stock.length === 0) {
    return (
      <section className="mx-auto max-w-7xl border-t border-white/10 px-6 py-24 text-center">
        <CarFront className="mx-auto size-8 text-muted/50" />
        <p className="mt-4 font-display text-xl text-bianco">
          No Vehicles Found
        </p>
        <p className="mt-2 font-serif text-sm text-muted">
          Check back soon we&apos;re always adding newly sold cars to this list.
        </p>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-7xl border-t border-white/10 px-6 py-24">
      <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4">
        {stock.map((item) => {
          const image = item.media.images[0];
          const videoHref = item.media.video?.href;
          const engineDisplay = engineLabel(
            item.vehicle.engineCapacityCC,
            item.vehicle.cylinders,
          );

          return (
            <div
              key={item.metadata.stockId}
              className="overflow-hidden rounded-lg border border-white/10 bg-white/5 transition-all duration-300 hover:-translate-y-1 hover:border-rosso/50"
            >
              <div className="relative flex aspect-4/3 items-center justify-center bg-linear-to-br from-white/10 to-transparent">
                <span className="absolute left-3 top-3 z-10 rounded-full bg-rosso px-3 py-1 font-display text-[11px] font-bold uppercase tracking-widest text-white">
                  Sold
                </span>
                {image && (
                  <Image
                    src={image.href}
                    alt={`${item.vehicle.make} ${item.vehicle.model}`}
                    fill
                    sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
                    className="object-cover"
                  />
                )}
              </div>
              <div className="flex items-center justify-between gap-2 p-4">
                <h3 className="font-display text-sm text-bianco">
                  {item.vehicle.make} {item.vehicle.model}{" "}
                  {engineDisplay && engineDisplay}
                </h3>
                {videoHref && (
                  <a
                    href={videoHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex shrink-0 items-center gap-1.5 font-serif text-xs text-muted transition-colors hover:text-rosso"
                  >
                    <Video className="size-3.5" />
                    Video
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
