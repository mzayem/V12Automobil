import { pageMetadata } from "@/lib/page-metadata";
import PageHeading from "@/components/ui/PageHeading";
import WhySellSection from "@/components/sell/WhySellSection";
import SellCarForm from "@/components/sell/SellCarForm";
import CtaBand from "@/components/ui/CtaBand";

export const metadata = pageMetadata(
  "Sell Your Car | V12 Automobil",
  "Tell V12 Automobil about your car, request a valuation and discuss your options for selling a prestige or performance vehicle.",
  "/sell-your-car",
);

export default function SellYourCarPage() {
  return (
    <>
      <PageHeading
        eyebrow="Sell Your Car"
        title="Sell Your Car"
        intro="Enquire with us to get a bespoke valuation for your vehicle."
        bgSrc="/images/large_range_rover.jpg"
      />

      <SellCarForm />
      <WhySellSection />
      <CtaBand />
    </>
  );
}
