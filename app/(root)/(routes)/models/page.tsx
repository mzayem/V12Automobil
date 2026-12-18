import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import PageHeading from "@/components/ui/PageHeading";
import { models } from "@/lib/models";
import { pageMetadata } from "@/lib/page-metadata";

const intro =
  "Find a model, compare versions and see what is available at our London showroom. If you have a particular car in mind, tell us what to look for.";
export const metadata = pageMetadata(
  "Browse Prestige Cars and Supercars by Model | V12 Automobil",
  intro,
  "/models",
);

export default function ModelDirectory() {
  return (
    <>
      <PageHeading
        eyebrow="V12 Automobil"
        title="Browse by model"
        intro={intro}
        bgSrc="/images/large_porsche_911_turbo.jpg"
      />
      <div className="mx-auto max-w-6xl px-6 py-12">
        <nav
          aria-label="Browse cars"
          className="mb-10 flex flex-wrap gap-8 text-sm underline decoration-rosso underline-offset-4"
        >
          <Link href="/inventory">All current stock</Link>
          <Link href="/buyers-guides">Buyer’s guides</Link>
          <Link href="/services/vehicle-sourcing">Request a car</Link>
        </nav>
        {Array.from(new Set(models.map((item) => item.make))).map((make) => (
          <section
            key={make}
            className="grid gap-4 border-t border-white/15 py-7 md:grid-cols-3"
          >
            <h2 className="font-display text-3xl tracking-wide">{make}</h2>
            <ul className="grid gap-x-10 sm:grid-cols-2 md:col-span-2">
              {models
                .filter((m) => m.make === make)
                .map((m) => (
                  <li key={m.slug}>
                    <Link
                      prefetch={false}
                      href={m.href}
                      className="group flex items-center justify-between gap-3 py-3 text-lg"
                    >
                      {m.model}
                      <ArrowUpRight
                        aria-hidden
                        className="size-5 text-bianco/60 group-hover:text-rosso"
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
