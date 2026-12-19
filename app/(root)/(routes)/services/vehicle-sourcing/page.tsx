import { pageMetadata } from "@/lib/page-metadata";
import PageHeading from "@/components/ui/PageHeading";
import VehicleSourcingBenefits from "@/components/services/VehicleSourcingBenefits";
import VehicleSourcingForm from "@/components/services/VehicleSourcingForm";
import CtaBand from "@/components/ui/CtaBand";

export const metadata = pageMetadata(
  "Source Your Supercar | Luxury Car Sourcing | V12 Automobil",
  "Looking for a particular model, colour or specification? Tell V12 Automobil what you have in mind and enquire about our car sourcing service.",
  "/services/vehicle-sourcing",
);

export default function VehicleSourcingPage() {
  return (
    <>
      <PageHeading
        eyebrow="Services"
        title="Let Us Source Your Next Car"
        intro="We specialise in sourcing luxury and high-performance vehicles, using our wide network to find the perfect car that matches your needs."
        bgSrc="/images/large_porsche_911_turbo.jpg"
        ctaLabel="Source Vehicle"
        ctaHref="#form"
      />

      <VehicleSourcingBenefits />
      <VehicleSourcingForm />
      <CtaBand />
    </>
  );
}
