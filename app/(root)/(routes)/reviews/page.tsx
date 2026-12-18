import { pageMetadata } from "@/lib/page-metadata";
import PageHeading from "@/components/ui/PageHeading";
import TabStrip from "@/components/about/TabStrip";
import TrustindexWidget from "@/components/about/TrustindexWidget";
import CtaBand from "@/components/ui/CtaBand";

export const metadata = pageMetadata(
  "Customer Reviews | V12 Automobil London",
  "Read reviews from V12 Automobil customers about their experience with our London dealership and get in touch with the team about your next car.",
  "/reviews",
);

export default function ReviewsPage() {
  return (
    <>
      <PageHeading
        eyebrow="What Our Customers Say"
        title="Reviews"
        intro="See what our customers are saying about us."
      />
      <TabStrip active="Reviews" />
      <section className="mx-auto max-w-6xl px-6 pb-24">
        <TrustindexWidget />
      </section>
      <CtaBand />
    </>
  );
}
