import { models } from "@/lib/models";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { getAllStock } from "@/actions/get-stocks";
import { guides, stockForGuide } from "@/lib/buyers-guides";
import { pageMetadata } from "@/lib/page-metadata";

export const dynamicParams = false;
export const revalidate = 60;

async function matchingCars(slug: string) {
  const stock = await getAllStock().catch(() => {
    // Keep the guide and sourcing links usable during a stock outage.
    console.warn("Could not refresh stock for guide", slug);
    return [];
  });
  return stockForGuide(slug, stock);
}

export function generateStaticParams() {
  return guides.map(({ slug }) => ({ slug }));
}

async function getGuide({ params }: PageProps<"/buyers-guides/[slug]">) {
  const { slug } = await params;
  return guides.find((entry) => entry.slug === slug) ?? notFound();
}

export async function generateMetadata(
  props: PageProps<"/buyers-guides/[slug]">,
) {
  const guide = await getGuide(props);
  return pageMetadata(
    `${guide.name} Buyer’s Guide | V12 Automobil`,
    guide.intro,
    guide.href,
  );
}

export default async function BuyersGuidePage(
  props: PageProps<"/buyers-guides/[slug]">,
) {
  const guide = await getGuide(props);
  const model = models.find((item) => item.reading.includes(guide));
  const cars = await matchingCars(guide.slug);
  const related = guides.filter(
    (item) => item.make === guide.make && item.slug !== guide.slug,
  );
  return (
    <article className="mx-auto max-w-5xl px-6 py-12 sm:py-16">
      <Link
        href="/buyers-guides"
        className="inline-flex items-center gap-2 text-sm text-bianco/75 hover:text-bianco"
      >
        <ArrowLeft aria-hidden className="size-4" /> All buyer’s guides
      </Link>
      <header className="my-12 max-w-3xl sm:my-16">
        <h1 className="font-display text-5xl tracking-wide sm:text-7xl">
          {guide.name}
          <span className="mt-3 block text-2xl tracking-widest text-bianco/75">
            Buyer’s guide
          </span>
        </h1>
        <span className="my-6 block h-px w-16 bg-rosso" />
        <p className="text-lg leading-relaxed text-bianco/85 sm:text-xl">
          {guide.intro}
        </p>
      </header>
      {guide.checks.map(({ question, answer }) => (
        <section
          key={question}
          className="grid gap-4 border-t border-white/15 py-8 md:grid-cols-5 md:gap-12"
        >
          <h2 className="text-xl font-medium tracking-tight text-bianco md:col-span-2">
            {question}
          </h2>
          <p className="leading-7 text-bianco/80 md:col-span-3">{answer}</p>
        </section>
      ))}
      {cars.length > 0 && (
        <nav
          aria-label="Matching cars in stock"
          className="border-t border-white/15 py-8"
        >
          <h2 className="font-display text-2xl tracking-widest">
            Currently in stock
          </h2>
          <ul className="mt-4 space-y-3">
            {cars.map(({ href, name }) => (
              <li key={href}>
                <Link
                  href={href}
                  prefetch={false}
                  className="inline-flex items-center gap-3 underline decoration-rosso underline-offset-4 hover:decoration-bianco"
                >
                  {name} <ArrowRight aria-hidden className="size-4 shrink-0" />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
      <div className="flex flex-wrap items-center gap-6 border-t border-white/15 pt-9">
        <Link
          href={model?.href ?? "/inventory"}
          className="inline-flex items-center gap-3 rounded-full bg-rosso px-6 py-3 font-display tracking-widest text-white"
        >
          {model ? `Explore ${model.name} stock` : "View current stock"}{" "}
          <ArrowRight aria-hidden className="size-4" />
        </Link>
        <Link
          href="/services/vehicle-sourcing"
          className="text-sm text-bianco underline underline-offset-4"
        >
          Ask V12 to source a car
        </Link>
      </div>
      {related.length > 0 && (
        <nav aria-label={`Other ${guide.make} guides`} className="mt-14">
          <h2 className="font-display text-2xl tracking-widest">
            More {guide.make} guides
          </h2>
          <ul className="mt-4 flex flex-wrap gap-x-8 gap-y-3">
            {related.map((item) => (
              <li key={item.slug}>
                <Link
                  className="underline decoration-rosso underline-offset-4 hover:decoration-bianco"
                  href={item.href}
                >
                  {item.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </article>
  );
}
