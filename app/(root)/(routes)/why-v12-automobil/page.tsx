import { pageMetadata } from "@/lib/page-metadata";
import PageHeading from "@/components/ui/PageHeading";
import TabStrip from "@/components/about/TabStrip";
import WhyV12Section from "@/components/about/WhyV12Section";
import CtaBand from "@/components/ui/CtaBand";

export const metadata = pageMetadata(
  "Why Buy a Prestige Car from V12 Automobil?",
  "Find out how V12 Automobil selects its cars and supports you from your first enquiry to collection. Read what customers say about the team.",
  "/why-v12-automobil",
);

export default function WhyV12AutomobilPage() {
  return (
    <>
      <PageHeading
        eyebrow="Why V12"
        title="Why V12 Automobil?"
        intro="The difference isn't just in the cars we sell it's in how we sell them."
      />
      <TabStrip active="Why V12 Automobil" />
      <WhyV12Section />
      <CtaBand />
    </>
  );
}
