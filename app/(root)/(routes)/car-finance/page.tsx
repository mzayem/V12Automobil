import { pageMetadata } from "@/lib/page-metadata";
import PageHeading from "@/components/ui/PageHeading";
import OtherFinanceOptions from "@/components/car-finance/OtherFinanceOptions";
import CtaBand from "@/components/ui/CtaBand";

export const metadata = pageMetadata(
  "Prestige and Performance Car Finance | V12 Automobil",
  "Compare hire purchase, PCP and lease purchase for prestige and performance cars. Explore refinancing and equity release with V12 Automobil.",
  "/car-finance",
);

export default function CarFinancePage() {
  return (
    <>
      <PageHeading
        eyebrow="Funding"
        title="Car Finance"
        intro="Tailored funding for Prestige and Performance Cars, arranged through specialist lenders who understand the market."
        ctaLabel="Apply for Finance"
        ctaHref="/car-finance/apply-for-finance"
        showRepresentativeApr
      />
      <OtherFinanceOptions heading="Explore our finance options" />
      <CtaBand />
    </>
  );
}
