import Link from "next/link";
import { pageMetadata } from "@/lib/page-metadata";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import PageHeading from "@/components/ui/PageHeading";
import StockCard from "@/components/ui/StockCard";
import { getAllStock } from "@/actions/get-stocks";
import { toStockCardVehicle } from "@/lib/stock-card";
import { getPromotedQuotes } from "@/lib/codeweavers";
import PerPageSelect from "@/components/inventory/PerPageSelect";
import InventorySort from "@/components/inventory/InventorySort";
import InventoryFilters from "@/components/inventory/InventoryFilters";
import InventoryPagination from "@/components/inventory/InventoryPagination";
import CtaBand from "@/components/ui/CtaBand";
import ListingRepresentativeExample from "@/components/finance/ListingRepresentativeExample";
import {
  INVENTORY_PER_PAGE_COOKIE,
  INVENTORY_PER_PAGE_OPTIONS,
  INVENTORY_FILTERS_OPEN_COOKIE,
  getDefaultInventoryPerPage,
} from "@/lib/inventory-per-page";
import {
  filterStock,
  sortStock,
  getMakeFacets,
  getBodyStyleFacets,
  getModelFacets,
  getColourFacets,
  getTransmissionFacets,
  getFuelTypeFacets,
  getPriceBounds,
  parseListParam,
} from "@/lib/inventory-filters";

// Only the page number identifies a distinct unfiltered inventory page.
// Never echo free text or tracking parameters into public metadata.
function inventoryPageNumber(page?: string) {
  const n = Number(page);
  return Number.isSafeInteger(n) && n > 0 ? n : 1;
}

async function inventoryParams(
  searchParams: PageProps<"/inventory">["searchParams"],
) {
  const params = await searchParams;
  return Object.fromEntries(
    Object.entries(params).map(([key, value]) => [
      key,
      Array.isArray(value) ? value[0] : value,
    ]),
  ) as Record<string, string | undefined>;
}

export async function generateMetadata({
  searchParams,
}: PageProps<"/inventory">) {
  const params = await inventoryParams(searchParams);
  const page = inventoryPageNumber(params.page);
  const filtered = [
    "q",
    "make",
    "model",
    "body",
    "colour",
    "transmission",
    "fuel",
    "minPrice",
    "maxPrice",
    "sort",
  ].some((key) => params[key]?.trim());

  const path = page > 1 ? `/inventory?page=${page}` : "/inventory";
  const title = "Prestige and Performance Cars for Sale";
  const meta = pageMetadata(
    `${title}${page > 1 ? ` | Page ${page}` : ""} | V12 Automobil`,
    page > 1
      ? `Browse page ${page} of the V12 Automobil collection. Compare mileage, specification and prices, then arrange a viewing in London.`
      : "Browse prestige and performance cars for sale at V12 Automobil in London. Compare specifications, mileage and prices or arrange a viewing.",
    path,
  );
  // A filtered page 3 may have nothing in common with the main page 3.
  // Keep search combinations out of the index without blocking advert links.
  return filtered
    ? { ...meta, alternates: undefined, robots: { index: false, follow: true } }
    : meta;
}

export default async function InventoryPage({
  searchParams,
}: PageProps<"/inventory">) {
  const params = await inventoryParams(searchParams);
  const cookieStore = await cookies();

  const filtersOpen =
    cookieStore.get(INVENTORY_FILTERS_OPEN_COOKIE)?.value === "true";

  const cookiePerPage = Number(
    cookieStore.get(INVENTORY_PER_PAGE_COOKIE)?.value,
  );
  const perPage = INVENTORY_PER_PAGE_OPTIONS.includes(
    cookiePerPage as (typeof INVENTORY_PER_PAGE_OPTIONS)[number],
  )
    ? cookiePerPage
    : getDefaultInventoryPerPage(filtersOpen);

  const allStock = await getAllStock();

  const makes = getMakeFacets(allStock);
  const bodyStyles = getBodyStyleFacets(allStock);
  const models = getModelFacets(allStock);
  const colours = getColourFacets(allStock);
  const transmissions = getTransmissionFacets(allStock);
  const fuelTypes = getFuelTypeFacets(allStock);
  const priceBounds = getPriceBounds(allStock);

  const selectedMakes = parseListParam(params.make);
  const selectedBodyStyles = parseListParam(params.body);
  const selectedModels = parseListParam(params.model);
  const selectedColours = parseListParam(params.colour);
  const selectedTransmissions = parseListParam(params.transmission);
  const selectedFuelTypes = parseListParam(params.fuel);
  const query = params.q?.trim() ?? "";
  const minPrice = params.minPrice ? Number(params.minPrice) : undefined;
  const maxPrice = params.maxPrice ? Number(params.maxPrice) : undefined;

  const filtered = filterStock(allStock, {
    makes: selectedMakes,
    bodyStyles: selectedBodyStyles,
    models: selectedModels,
    colours: selectedColours,
    transmissions: selectedTransmissions,
    fuelTypes: selectedFuelTypes,
    query,
    minPrice,
    maxPrice,
  });
  const sorted = sortStock(filtered, params.sort);

  const total = sorted.length;
  const lastPage = Math.max(1, Math.ceil(total / perPage));
  const requestedPage = inventoryPageNumber(params.page);

  if (requestedPage > lastPage && total > 0) {
    const params2 = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (key !== "page" && value) params2.set(key, String(value));
    }
    if (lastPage > 1) params2.set("page", String(lastPage));
    const qs = params2.toString();
    redirect(qs ? `/inventory?${qs}` : "/inventory");
  }

  const pageNo = Math.min(Math.max(requestedPage, 1), lastPage);
  const start = (pageNo - 1) * perPage;
  const pageItems = sorted.slice(start, start + perPage);
  const financeQuotes = await getPromotedQuotes(pageItems);

  return (
    <>
      <PageHeading
        eyebrow=""
        title={pageNo > 1 ? `Cars For Sale | Page ${pageNo}` : "Cars For Sale"}
        intro="Every car in our collection has been driven, assessed and approved before it earns its place on the grid."
      />
      <div className="mx-auto max-w-7xl px-6">
        <ListingRepresentativeExample cars={pageItems} quotes={financeQuotes} />
      </div>
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-md text-neutral-200">
          {total > 0
            ? `Showing ${start + 1} to ${Math.min(start + perPage, total)} of ${total} results`
            : "No vehicles match your filters"}
        </p>
        <div className="flex flex-wrap gap-3">
          <InventorySort sort={params.sort} />
          <PerPageSelect perPage={perPage} />
        </div>
      </div>
      <InventoryFilters
        defaultOpen={filtersOpen}
        makes={makes}
        bodyStyles={bodyStyles}
        models={models}
        colours={colours}
        transmissions={transmissions}
        fuelTypes={fuelTypes}
        selectedMakes={selectedMakes}
        selectedBodyStyles={selectedBodyStyles}
        selectedModels={selectedModels}
        selectedColours={selectedColours}
        selectedTransmissions={selectedTransmissions}
        selectedFuelTypes={selectedFuelTypes}
        query={query}
        priceBounds={priceBounds}
        selectedMinPrice={minPrice}
        selectedMaxPrice={maxPrice}
        resultCount={total}
      >
        {pageItems.map((car) => (
          <StockCard
            key={car.id}
            car={toStockCardVehicle(car, financeQuotes[car.id] ?? null)}
          />
        ))}
      </InventoryFilters>
      <InventoryPagination
        currentPage={pageNo}
        lastPage={lastPage}
        searchParams={params}
      />
      <nav aria-label="Model directory" className="mx-auto max-w-7xl px-6 py-8">
        <Link
          href="/models"
          className="underline decoration-rosso underline-offset-4"
        >
          Browse by model and compare versions
        </Link>
      </nav>
      <CtaBand />
    </>
  );
}
