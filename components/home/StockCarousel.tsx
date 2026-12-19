import StockCard from "@/components/ui/StockCard";
import ListingRepresentativeExample from "@/components/finance/ListingRepresentativeExample";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { DealerKitVehicle } from "@/public/type";
import { FadeIn } from "@/components/motion/Reveal";
import { toStockCardVehicle } from "@/lib/stock-card";
import { getPromotedQuotes } from "@/lib/codeweavers";

export default async function StockCarousel({
  stock,
  quotes,
  showExample = false,
}: {
  stock: DealerKitVehicle[];
  quotes?: Awaited<ReturnType<typeof getPromotedQuotes>>;
  showExample?: boolean;
}) {
  const financeQuotes = quotes ?? (await getPromotedQuotes(stock));

  return (
    <section className="mx-auto max-w-7xl px-6 md-pb-24">
      <Carousel opts={{ align: "start" }}>
        <FadeIn className="mb-12 flex items-end justify-between">
          <h2 className="font-display font-bold text-3xl text-bianco sm:text-4xl">
            New Into Stock
          </h2>
          <div className="hidden gap-3 sm:flex">
            <CarouselNav />
          </div>
        </FadeIn>

        {showExample && (
          <ListingRepresentativeExample
            cars={stock}
            quotes={financeQuotes}
            className="mb-8"
          />
        )}

        <CarouselContent className="-ml-6">
          {stock.map((car) => (
            <CarouselItem
              key={car.id}
              className="pl-6 sm:basis-1/2 lg:basis-1/3"
            >
              <StockCard
                car={toStockCardVehicle(car, financeQuotes[car.id] ?? null)}
              />
            </CarouselItem>
          ))}
        </CarouselContent>

        {/* Mobile controls */}
        <div className="mt-8 flex justify-center gap-3 sm:hidden">
          <CarouselNav />
        </div>
      </Carousel>
    </section>
  );
}

function CarouselNav() {
  return (
    <>
      <CarouselPrevious className="static size-14 translate-y-0 border-white/15 bg-transparent text-bianco hover:border-rosso hover:bg-white/10 hover:text-rosso disabled:opacity-30" />
      <CarouselNext className="static size-14 translate-y-0 border-white/15 bg-transparent text-bianco hover:border-rosso hover:bg-white/10 hover:text-rosso disabled:opacity-30" />
    </>
  );
}
