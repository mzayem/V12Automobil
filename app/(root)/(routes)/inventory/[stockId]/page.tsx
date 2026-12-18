import { cache, Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Mail, Phone } from "lucide-react";
import { getStock } from "@/actions/get-stock";
import { engineLabel } from "@/lib/engine-label";
import { stockIdentity, stockTitle } from "@/lib/stock-title";
import { advertGuide } from "@/lib/buyers-guides";
import { pageMetadata } from "@/lib/page-metadata";
import BuyerAdvice from "@/components/inventory/BuyerAdvice";
import VehicleGallery from "@/components/inventory/VehicleGallery";
import ShareButton from "@/components/inventory/ShareButton";
import EnquireDialog from "@/components/inventory/EnquireDialog";
import RepresentativeExample from "@/components/inventory/RepresentativeExample";
import FinanceCalculator from "@/components/finance/FinanceCalculator";
import {
  getPromotedQuotes,
  promotedQuote,
  getVehicleFinance,
} from "@/lib/codeweavers";
import SpecAccordionGroup from "@/components/inventory/SpecAccordionGroup";
import ListingComments from "@/components/inventory/ListingComments";
import VehicleVideoButton from "@/components/inventory/VehicleVideoButton";
import type { VehicleImage } from "@/public/type";
import StockCarousel from "@/components/home/StockCarousel";
import { getAllStock } from "@/actions/get-stocks";
import { sortStock } from "@/lib/inventory-filters";
import { FadeIn, StaggerGroup, StaggerItem } from "@/components/motion/Reveal";
import CtaBand from "@/components/ui/CtaBand";

function pickImage(images: VehicleImage[], seed: string) {
  if (images.length === 0) return null;
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return images[hash % images.length];
}

interface InventoryDetailParams {
  params: Promise<{ stockId: string }>;
}

// Share the current check between metadata and the page for this request only.
// A provider outage must not turn a genuine advert into a permanent 404.
const loadStock = cache(async (stockId: string) => {
  const stock = await getStock(stockId);
  if (!stock) notFound();
  return stock.data;
});

export async function generateMetadata({
  params,
}: InventoryDetailParams): Promise<Metadata> {
  const { stockId } = await params;
  const car = await loadStock(stockId);

  return pageMetadata(
    stockTitle(car.vehicle),
    [
      `${stockIdentity(car.vehicle).name} at V12 Automobil.`,
      car.advertising.attention_grabber?.trim(),
    ]
      .filter(Boolean)
      .join(" "),
    `/inventory/${encodeURIComponent(car.id)}`,
  );
}

function SpecRow({
  label,
  value,
}: {
  label: string;
  value?: string | number | null;
}) {
  if (value === undefined || value === null || value === "") return null;
  return (
    <div className="flex items-baseline justify-between gap-4 py-3">
      <dt className="font-serif text-sm text-muted uppercase tracking-wide">
        {label}
      </dt>
      <dd className="text-sm text-bianco">{value}</dd>
    </div>
  );
}

// Fetch related quotes alongside the main quote without delaying the advert.
async function getLatestStock(currentId: string) {
  try {
    const stock = sortStock(await getAllStock(), "latest")
      .filter((item) => item.id !== currentId)
      .slice(0, 12);
    if (!stock.length) return null;
    return { stock, quotes: await getPromotedQuotes(stock) };
  } catch {
    console.warn("Related stock unavailable");
    return null;
  }
}

async function LatestStock({
  data,
}: {
  data: ReturnType<typeof getLatestStock>;
}) {
  const carousel = await data;
  if (!carousel) return null;
  return (
    <section className="mt-16 border-t border-white/10 pt-8">
      <StockCarousel {...carousel} />
    </section>
  );
}

export default async function InventoryDetailPage({
  params,
}: InventoryDetailParams) {
  const { stockId } = await params;
  const car = await loadStock(stockId);
  const latestStock = getLatestStock(car.id);
  const finance = await getVehicleFinance(car);
  const headlineQuote = finance ? promotedQuote(finance.quotes) : null;

  const { vehicle, prices, advertising, media, location } = car;

  const backgroundImage = pickImage(media.images, car.id);

  const identity = stockIdentity(vehicle);
  const title = identity.name;
  const advice = advertGuide(identity, car.meta?.status);

  const engineDisplay = engineLabel(vehicle.engine_size, vehicle.cylinders);

  const optionItems = vehicle.specifications?.options?.items ?? [];
  const optionRows: (typeof optionItems)[number][][] = [];
  for (let i = 0; i < optionItems.length; i += 2) {
    optionRows.push(optionItems.slice(i, i + 2));
  }

  const overviewSpecs: { label: string; value?: string | number | null }[] = [
    { label: "Colour", value: vehicle.colour },
    { label: "Trim", value: vehicle.trim },
    { label: "Year", value: vehicle.year },
    {
      label: "Mileage",
      value: vehicle.mileage
        ? `${vehicle.mileage.toLocaleString()} miles`
        : undefined,
    },
    { label: "Engine", value: engineDisplay || undefined },
    { label: "Transmission", value: vehicle.transmission_type },
    { label: "Body Style", value: vehicle.body_type },
    { label: "Fuel", value: vehicle.fuel_type },
  ];

  return (
    <>
      <div className="mx-auto max-w-7xl px-6 py-10 sm:py-14">
        <Link
          href="/inventory"
          className="inline-flex items-center gap-2 font-serif text-sm text-muted transition-colors hover:text-rosso"
        >
          <ArrowLeft className="size-4" />
          Back to Inventory
        </Link>

        <div className="mt-6">
          <VehicleGallery images={media.images} name={title}>
            <div>
              <h1 className="font-display text-3xl text-bianco tracking-wide text-balance wrap-anywhere sm:text-4xl">
                {title}
              </h1>

              {advertising.attention_grabber && (
                <p className="mt-3 font-serif text-base italic leading-relaxed text-bianco/85">
                  {advertising.attention_grabber}
                </p>
              )}

              <p className="font-display mt-5 text-3xl text-rosso tracking-widest">
                £{prices.cash.amount.toLocaleString()}
              </p>
              {headlineQuote && <RepresentativeExample quote={headlineQuote} />}

              <dl className="mt-6 divide-y divide-white/10 border-y border-white/10">
                {overviewSpecs.map((s) => (
                  <SpecRow key={s.label} label={s.label} value={s.value} />
                ))}
              </dl>

              {advice && (
                <a
                  href="#buyers-guide"
                  className="mt-5 inline-flex text-sm text-bianco underline decoration-rosso underline-offset-4 hover:decoration-bianco"
                >
                  {advice.guide.name} buyer’s guide
                </a>
              )}
              <div className="mt-6 flex flex-col gap-3">
                <div className="flex gap-2 items-between">
                  <EnquireDialog stockListingId={car.id} className="flex-1" />
                  <ShareButton title={title} className="flex-1" />
                </div>
                <VehicleVideoButton videos={media.videos} name={title} />
                {/* {car.links?.silent_salesman && (
                <a
                  href={car.links.silent_salesman}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 font-serif text-sm text-muted transition-colors hover:text-rosso"
                >
                  <FileText className="size-4" />
                  Download Brochure
                </a>
              )} */}
              </div>
            </div>
          </VehicleGallery>
        </div>

        {advertising.comments && (
          <section className="relative mt-16 ml-[calc(50%-50vw)] mr-[calc(50%-50vw)] w-screen overflow-hidden bg-night">
            {backgroundImage && (
              <Image
                src={backgroundImage.url}
                alt=""
                fill
                sizes="100vw"
                className="object-cover object-right"
                aria-hidden
              />
            )}
            <div className="absolute inset-0 bg-linear-to-r from-black via-black/80 to-transparent" />

            <div className="relative mx-auto max-w-7xl px-6 py-16 sm:px-12">
              <FadeIn className="max-w-3xl">
                <h2 className="font-display text-2xl text-bianco tracking-widest">
                  Technical Information
                </h2>
                <span className="mt-2 mb-6 block h-px w-16 bg-rosso" />
                <ListingComments comments={advertising.comments} />
              </FadeIn>
            </div>
          </section>
        )}

        <section className="mt-16">
          <FadeIn>
            <h2 className="font-display tracking-widest text-2xl text-bianco">
              Technical Specification
            </h2>
            <span className="mt-2 mb-8 block h-px w-16 bg-rosso" />
          </FadeIn>

          <StaggerGroup className="grid gap-10 sm:grid-cols-3">
            <StaggerItem>
              <SpecAccordionGroup
                title="Engine &amp; Drivetrain"
                rows={[
                  {
                    label: "Engine Capacity",
                    value: vehicle.engine_size
                      ? `${vehicle.engine_size.toLocaleString()} cc`
                      : undefined,
                  },
                  { label: "Cylinders", value: vehicle.cylinders },
                  { label: "Fuel Type", value: vehicle.fuel_type },
                  { label: "Transmission", value: vehicle.transmission_type },
                  { label: "Drivetrain", value: vehicle.drive_train },
                ]}
              />
            </StaggerItem>
            <StaggerItem>
              <SpecAccordionGroup
                title="Dimensions"
                rows={[
                  {
                    label: "Length",
                    value: vehicle.length_mm
                      ? `${(vehicle.length_mm / 1000).toFixed(2)} m`
                      : undefined,
                  },
                  {
                    label: "Width",
                    value: vehicle.width_mm
                      ? `${(vehicle.width_mm / 1000).toFixed(2)} m`
                      : undefined,
                  },
                  {
                    label: "Height",
                    value: vehicle.height_mm
                      ? `${(vehicle.height_mm / 1000).toFixed(2)} m`
                      : undefined,
                  },
                  {
                    label: "Wheelbase",
                    value: vehicle.wheelbase_mm
                      ? `${(vehicle.wheelbase_mm / 1000).toFixed(2)} m`
                      : undefined,
                  },
                  {
                    label: "Fuel Tank",
                    value: vehicle.fuel_tank_capacity_litres
                      ? `${vehicle.fuel_tank_capacity_litres} L`
                      : undefined,
                  },
                ]}
              />
            </StaggerItem>
            {/* <StaggerItem>
            <SpecAccordionGroup
              title="Ownership"
              rows={[
                { label: "Registration", value: vehicle.registration },
                { label: "VIN", value: vehicle.vin },
                { label: "Reg. Date", value: vehicle.registration_date },
                { label: "Owners", value: car.owners },
                { label: "Previous Keepers", value: car.previous_keepers },
                { label: "Doors", value: vehicle.number_of_doors },
                { label: "Seats", value: vehicle.number_of_seats },
              ]}
            />
          </StaggerItem> */}
            <StaggerItem>
              <SpecAccordionGroup
                title="Running Costs"
                rows={[
                  {
                    label: "MPG (Combined)",
                    value: vehicle.mpg_combined
                      ? `${vehicle.mpg_combined} mpg`
                      : undefined,
                  },
                  {
                    label: "Road Tax (6 Mths)",
                    value: vehicle.road_tax?.six_monthly_rate
                      ? `£${vehicle.road_tax.six_monthly_rate.toLocaleString()}`
                      : undefined,
                  },
                  {
                    label: "Road Tax (12 Mths)",
                    value: vehicle.road_tax?.twelve_monthly_rate
                      ? `£${vehicle.road_tax.twelve_monthly_rate.toLocaleString()}`
                      : undefined,
                  },
                ]}
              />
            </StaggerItem>
          </StaggerGroup>
        </section>

        {optionItems.length ? (
          <section className="mt-16 border-t border-white/10 pt-8">
            <FadeIn>
              <h2 className="font-display tracking-widest text-2xl text-bianco">
                Factory Options
              </h2>
              <span className="mt-2 mb-2 block h-px w-16 bg-rosso" />
              <p className="mb-6 font-serif text-sm uppercase tracking-wide text-muted">
                Optional extras
                {vehicle.specifications?.options?.value
                  ? ` · Worth £${vehicle.specifications.options.value.toLocaleString()}`
                  : ""}
              </p>
            </FadeIn>

            <StaggerGroup className="overflow-hidden rounded-lg border border-white/10">
              {optionRows.map((row, i) => (
                <StaggerItem key={i}>
                  <div
                    className={`grid gap-x-6 gap-y-1 px-5 py-3 sm:grid-cols-2 ${
                      i % 2 === 1 ? "bg-white/2" : ""
                    } ${i !== optionRows.length - 1 ? "border-b border-white/10" : ""}`}
                  >
                    {row.map((item, j) => (
                      <p key={j} className="font-serif text-sm text-muted">
                        {item.label}
                      </p>
                    ))}
                  </div>
                </StaggerItem>
              ))}
            </StaggerGroup>
          </section>
        ) : null}

        {advice && <BuyerAdvice {...advice} />}

        {finance && (
          <section id="finance" className="mt-16 scroll-mt-32">
            <FadeIn>
              <h2 className="font-display text-2xl text-bianco tracking-widest">
                Finance Calculator
              </h2>
              <span className="mt-2 mb-8 block h-px w-16 bg-rosso" />
            </FadeIn>
            <FinanceCalculator
              stockId={car.id}
              products={finance.products}
              initialSelection={finance.selection}
              initialQuotes={finance.quotes}
            />
          </section>
        )}

        <section className="mt-16 border-t border-white/10 pt-8">
          <FadeIn>
            <h2 className="font-display tracking-widest text-2xl text-bianco">
              Vehicle Location
            </h2>
            <span className="mt-2 mb-8 block h-px w-16 bg-rosso" />

            <div className="flex flex-col gap-3 font-serif text-lg text-muted sm:flex-row sm:items-center sm:gap-8">
              <span className="font-bold text-lg text-bianco">
                {location.name}
              </span>
              {location.telephone && (
                <a
                  href={`tel:${location.telephone.replace(/[^+\d]/g, "")}`}
                  className="inline-flex items-center gap-2 transition-colors hover:text-rosso"
                >
                  <Phone className="size-4" />
                  {location.telephone}
                </a>
              )}
              {location.email && (
                <a
                  href={`mailto:${location.email}`}
                  className="inline-flex items-center gap-2 transition-colors hover:text-rosso"
                >
                  <Mail className="size-4" />
                  {location.email}
                </a>
              )}
            </div>
            <p className="mt-6 font-serif text-md leading-relaxed text-muted/70">
              While we make every effort to ensure the accuracy of the
              information and specification listed for this vehicle, details are
              provided in good faith and should be verified before purchase.
              Please contact us to confirm specification, history and
              availability.
            </p>
          </FadeIn>
        </section>
        <Suspense fallback={null}>
          <LatestStock data={latestStock} />
        </Suspense>
      </div>
      <CtaBand />
    </>
  );
}
