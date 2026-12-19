import { pageMetadata } from "@/lib/page-metadata";
import PageHeading from "@/components/ui/PageHeading";
import StatsSection from "@/components/home/StatsSection";
import TeamSection from "@/components/about/TeamSection";
import TabStrip from "@/components/about/TabStrip";
import CtaBand from "@/components/ui/CtaBand";

export const metadata = pageMetadata(
  "Meet Our London Dealership Team | V12 Automobil",
  "Meet founder Josh Apps and Head of Operations Georgi Vasilev. Read about their experience in prestige car sourcing and customer service at V12 Automobil.",
  "/meet-the-team",
);

export default function MeetTheTeamPage() {
  return (
    <>
      <PageHeading
        bgSrc="/images/large_porsche_911_turbo.jpg"
        eyebrow="We Are"
        title="More Than Just Cars."
        intro="V12 Automobil is a specialist dealer with an uncompromising passion for the machines that defined an era. Every car we present has been driven, assessed and approved by people who genuinely care."
      />
      <TabStrip active="Meet the Team" />
      <TeamSection />
      <StatsSection />
      <CtaBand />
    </>
  );
}
