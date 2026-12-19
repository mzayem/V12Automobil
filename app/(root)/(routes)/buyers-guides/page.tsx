import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { guides } from "@/lib/buyers-guides";
import { pageMetadata } from "@/lib/page-metadata";
import PageHeading from "@/components/ui/PageHeading";

const intro =
  "Compare models, explore the options and discover what each car is like to drive, from a family SUV to a V12 supercar.";
export const metadata = pageMetadata(
  "Supercar & Prestige Car Buyer’s Guides | V12 Automobil",
  intro,
  "/buyers-guides",
);

export default function BuyersGuidesPage() {
  const makes = [...new Set(guides.map((guide) => guide.make))];
  return (
    <>
      <PageHeading
        eyebrow="V12 Automobil"
        title="Buyer’s guides"
        intro={intro}
        bgSrc="/images/large_purple_car_detail.jpg"
      />
      <div className="mx-auto max-w-5xl px-6 py-12 sm:py-16">
        {makes.map((make) => (
          <section
            key={make}
            className="grid gap-3 border-t border-white/15 py-6 sm:grid-cols-3"
          >
            <h2 className="font-display text-2xl tracking-widest sm:py-2">
              {make}
            </h2>
            <ul className="sm:col-span-2">
              {guides
                .filter((guide) => guide.make === make)
                .map((guide) => (
                  <li key={guide.slug}>
                    <Link
                      href={guide.href}
                      prefetch={false}
                      className="group flex items-center justify-between gap-4 py-3 text-lg"
                    >
                      {guide.name}
                      <ArrowUpRight
                        aria-hidden
                        className="size-5 shrink-0 text-bianco/60 group-hover:text-rosso"
                      />
                    </Link>
                  </li>
                ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
