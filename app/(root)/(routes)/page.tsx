import { connection } from "next/server";
import Hero from "@/components/home/Hero";
import AboutSection from "@/components/home/AboutSection";
import StatsSection from "@/components/home/StatsSection";
import StockCarousel from "@/components/home/StockCarousel";
import SellCarForm from "@/components/sell/SellCarForm";
import CtaBand from "@/components/ui/CtaBand";
import { getAllStock } from "@/actions/get-stocks";
import { sortStock } from "@/lib/inventory-filters";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata = pageMetadata(
  "Prestige & Performance Cars in London | V12 Automobil",
  "Explore the latest prestige and performance cars for sale at V12 Automobil in London. View individual adverts or request a valuation for your own car.",
  "/",
);

export default async function HomePage() {
  // Finance quotes require current request data. Keep the stock fetch cache.
  await connection();
  const stock = await getAllStock();
  const sorted = sortStock(stock, "latest");
  return (
    <>
      <Hero />
      <AboutSection />
      <StatsSection />
      <StockCarousel stock={sorted.slice(0, 12)} showExample />
      <SellCarForm />
      <CtaBand />
    </>
  );
}
