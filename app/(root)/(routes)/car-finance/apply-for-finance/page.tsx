import { pageMetadata } from "@/lib/page-metadata";
import PageHeading from "@/components/ui/PageHeading";
import ApplyFinanceForm from "@/components/car-finance/ApplyFinanceForm";
import CtaBand from "@/components/ui/CtaBand";

export const metadata = pageMetadata(
  "Apply for Finance | V12 Automobil",
  "Apply for car finance with V12 Automobil. Share a few details and our team will be in touch to discuss your options.",
  "/car-finance/apply-for-finance",
);

export default function ApplyForFinancePage() {
  return (
    <>
      <PageHeading
        eyebrow="Car Finance"
        title="Apply for Finance"
        intro="Share a few details below and a member of our team will be in touch to discuss the best finance options for you."
        showRepresentativeApr
      />
      <ApplyFinanceForm />
      <CtaBand />
    </>
  );
}
