"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { REVEAL_EASE } from "@/components/motion/Reveal";
import type { StockCardVehicle } from "@/lib/stock-card";

const currency = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
});

export default function StockCard({ car }: { car: StockCardVehicle }) {
  const [loaded, setLoaded] = useState<Record<number, boolean>>({});
  const [index, setIndex] = useState(0);
  const [api, setApi] = useState<CarouselApi>();
  // Only the first photo downloads until the visitor interacts with the card.
  const [active, setActive] = useState(false);
  const activate = () => setActive(true);

  const { images } = car;
  const hasMultiple = images.length > 1;

  // The current photo and its neighbours, wrapping round like the carousel.
  const shouldLoad = (i: number) => {
    const distance = Math.abs(i - index);
    return (
      i === 0 || (active && Math.min(distance, images.length - distance) <= 1)
    );
  };

  useEffect(() => {
    if (!api) return;
    const onSelect = () => setIndex(api.selectedScrollSnap());
    api.on("select", onSelect);
    return () => {
      api.off("select", onSelect);
    };
  }, [api]);

  const goPrev = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    api?.scrollPrev();
  };

  const goNext = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    api?.scrollNext();
  };

  const viewCar = (
    <Link
      href={`/inventory/${car.id}`}
      className="
      group/btn shrink-0 rounded-md inline-flex items-center gap-2 border
      border-rosso px-5 py-2 font-display text-xs uppercase
      tracking-[0.2em] text-rosso transition-colors
      hover:bg-rosso hover:text-white"
    >
      View Car
      <span className="transition-transform group-hover/btn:translate-x-1">
        &rarr;
      </span>
    </Link>
  );

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      whileHover={{ y: -6 }}
      transition={{ duration: 0.6, ease: REVEAL_EASE }}
      className="group"
    >
      <div
        onPointerEnter={activate}
        onTouchStart={activate}
        onFocus={activate}
        className="relative aspect-4/3 overflow-hidden rounded-lg bg-white/5"
      >
        <Carousel
          setApi={setApi}
          opts={{ loop: hasMultiple }}
          className="h-full"
        >
          <CarouselContent className="ml-0 h-full">
            {images.map((image, i) => (
              <CarouselItem key={image.url} className="h-full basis-full pl-0">
                <Link
                  href={`/inventory/${car.id}`}
                  className="relative block h-full w-full"
                >
                  {!loaded[i] && (
                    <Skeleton className="absolute inset-0 rounded-none bg-white/10" />
                  )}
                  {shouldLoad(i) && (
                    <Image
                      src={image.url}
                      alt={`${car.manufacturer} ${car.model} photo ${i + 1}`}
                      fill
                      quality={100}
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      className={cn(
                        "object-cover transition-all duration-500",
                        loaded[i] ? "opacity-100" : "opacity-0",
                      )}
                      onLoad={() => setLoaded((prev) => ({ ...prev, [i]: true }))}
                    />
                  )}
                </Link>
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>

        {hasMultiple && (
          <>
            <button
              type="button"
              aria-label="Previous photo"
              onClick={goPrev}
              className="absolute top-1/2 left-3 flex size-8 -translate-y-1/2 items-center justify-center rounded-full bg-night/70 text-bianco opacity-0 backdrop-blur-sm transition-opacity hover:bg-rosso group-hover:opacity-100"
            >
              <ChevronLeft className="size-4" />
            </button>
            <button
              type="button"
              aria-label="Next photo"
              onClick={goNext}
              className="absolute top-1/2 right-3 flex size-8 -translate-y-1/2 items-center justify-center rounded-full bg-night/70 text-bianco opacity-0 backdrop-blur-sm transition-opacity hover:bg-rosso group-hover:opacity-100"
            >
              <ChevronRight className="size-4" />
            </button>
            <div className="pointer-events-none absolute top-3 right-3 rounded-full bg-night/70 px-2 py-0.5 font-serif text-xs text-bianco backdrop-blur-sm">
              {index + 1} / {images.length}
            </div>
          </>
        )}
      </div>

      <div className="mt-7 flex items-center justify-between border-b border-white/10 pb-5">
        <p className="font-serif text-sm text-muted">
          {car.year} &middot; {car.mileage.toLocaleString()} mi
        </p>
        <p className="font-serif text-sm font-bold text-muted uppercase tracking-wide">
          {car.bodyType}
        </p>
      </div>

      <Link
        href={`/inventory/${car.id}`}
        className="mt-3 flex items-start justify-between gap-3"
      >
        <h3 className="font-display text-2xl tracking-wide text-bianco transition-colors group-hover:text-rosso">
          {car.manufacturer} {car.model}
        </h3>
        <p className="font-display shrink-0 text-xl font-bold tracking-wide text-bianco">
          £{car.price.toLocaleString()}
        </p>
      </Link>

      {/* <p className="mt-3 font-serif text-sm text-muted">
        <span className="text-muted/70">Colour:</span>{" "}
        <span className="font-bold">{car.colour}</span>
      </p> */}

      <div className="mt-5 flex items-center justify-between gap-3">
        {viewCar}
        {car.financeQuote?.regularPayment != null && (
          <p className="text-right font-serif text-sm text-muted">
            <span className="font-bold text-bianco">
              {currency.format(car.financeQuote.regularPayment)}
            </span>{" "}
            / month
            {/* {car.financeQuote.apr !== null && ` · ${car.financeQuote.apr}% APR`} */}
          </p>
        )}
      </div>
    </motion.article>
  );
}
