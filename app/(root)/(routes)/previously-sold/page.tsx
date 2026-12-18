import { pageMetadata } from "@/lib/page-metadata";
import PageHeading from "@/components/ui/PageHeading";
// import SoldSection from "@/components/about/SoldSection";
import PreviouslySoldLocalGrid from "@/components/about/PreviouslySoldLocalGrid";
import CtaBand from "@/components/ui/CtaBand";
// import AutotraderErrorToast from "@/components/about/AutotraderErrorToast";
// import InventoryPagination from "@/components/inventory/InventoryPagination";
// import { getPreviouslySoldStock } from "@/actions/get-previously-sold-stock";

export const metadata = pageMetadata(
  "Previously Sold | V12 Automobil",
  "Browse a selection of prestige and performance cars previously sold by V12 Automobil and explore the models that have passed through our showroom.",
  "/previously-sold",
);

// const PAGE_SIZE = 12;

// export default async function PreviouslySoldPage({
//   searchParams,
// }: {
//   searchParams: Promise<{ page?: string }>;
// }) {
//   const params = await searchParams;
//   const requestedPage = Number(params.page) || 1;

//   const result = await getPreviouslySoldStock(requestedPage, PAGE_SIZE);
//   const stock = result.ok ? result.data.results : [];
//   const totalResults = result.ok ? result.data.totalResults : 0;
//   const lastPage = Math.max(1, Math.ceil(totalResults / PAGE_SIZE));

//   if (result.ok && requestedPage > lastPage && totalResults > 0) {
//     redirect(
//       lastPage > 1 ? `/previously-sold?page=${lastPage}` : "/previously-sold",
//     );
//   }

//   const pageNo = Math.min(requestedPage, lastPage);
//   const start = (pageNo - 1) * PAGE_SIZE;

// Served from local data. Live Autotrader sold stock is being trialled on
// /previously-sold-testing (cached, at most three Stock API runs per day).
export default function PreviouslySoldPage() {
  return (
    <>
      <PageHeading eyebrow="Previously Sold" title="Previously Sold" intro="" />
      {/* {totalResults > 0 && (
        <p className="mx-auto max-w-7xl px-6 py-4 text-md text-neutral-200">
          {`Showing ${start + 1} to ${Math.min(start + PAGE_SIZE, totalResults)} of ${totalResults} results`}
        </p>
      )}
      <SoldSection stock={stock} />

      {/* <PreviouslySoldLocalGrid /> */}
      {/* <InventoryPagination
        currentPage={pageNo}
        lastPage={lastPage}
        searchParams={params}
        basePath="/previously-sold"
      />
      {!result.ok && <AutotraderErrorToast message={result.message} />} */}
      <PreviouslySoldLocalGrid />
      <CtaBand />
    </>
  );
}
