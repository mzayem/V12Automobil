import { cache } from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { getAllStock } from "@/actions/get-stocks";
import { models, stockForModel } from "@/lib/models";
import { pageMetadata } from "@/lib/page-metadata";

export const dynamicParams = false;
export const revalidate = 60;
export function generateStaticParams() {
  return models.map(({ slug }) => ({ slug }));
}
// Keep the title and visible stock consistent for each render.
const getModel = cache(async (slug: string) => {
  const model = models.find((entry) => entry.slug === slug) ?? notFound();
  const stock = await getAllStock().catch(() => {
    console.warn("Could not refresh stock for model", model.slug);
    return null;
  });
  const cars = stock ? stockForModel(model, stock) : [];
  return { model, cars, unavailable: stock === null };
});

export async function generateMetadata({
  params,
}: PageProps<"/models/[slug]">) {
  const { model, cars } = await getModel((await params).slug);
  const focus = cars.length ? "for Sale in London" : "Versions and Sourcing";
  return pageMetadata(
    `${model.name} ${focus} | V12 Automobil`,
    model.intro,
    model.href,
  );
}

export default async function ModelPage({
  params,
}: PageProps<"/models/[slug]">) {
  const { model, cars, unavailable } = await getModel((await params).slug);
  return (
    <article className="mx-auto max-w-6xl px-6 py-12 sm:py-16">
      <Link
        className="inline-flex items-center gap-2 text-sm text-bianco/75 hover:text-bianco"
        href="/models"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Browse by model
      </Link>
      <header className="my-10 max-w-4xl sm:my-14">
        <h1 className="font-display text-5xl tracking-wide sm:text-7xl">
          {model.name}
          <span className="mt-2 block text-2xl tracking-widest text-bianco/75">
            {cars.length ? "For sale in London" : "Versions and sourcing"}
          </span>
        </h1>
        <span className="my-6 block h-px w-16 bg-rosso" />
        <p className="max-w-3xl text-lg leading-relaxed text-bianco/85 sm:text-xl">
          {model.intro}
        </p>
      </header>
      <section
        aria-labelledby="stock-heading"
        className="border-t border-white/15 py-8"
      >
        <h2 id="stock-heading" className="font-display text-3xl tracking-wide">
          Current availability
        </h2>
        {cars.length ? (
          <ul className="mt-6 grid gap-7 md:grid-cols-2">
            {cars.map((car) => (
              <li key={car.href}>
                <Link href={car.href} prefetch={false} className="group block">
                  {car.image && (
                    <div className="relative mb-5 aspect-[16/10] overflow-hidden rounded-lg">
                      <Image
                        unoptimized
                        src={car.image}
                        alt=""
                        fill
                        className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-105"
                      />
                    </div>
                  )}
                  <span className="flex items-center justify-between gap-4 text-lg font-medium">
                    {car.name}
                    <ArrowUpRight
                      aria-hidden
                      className="size-5 shrink-0 group-hover:text-rosso"
                    />
                  </span>
                  <span className="mt-2 flex flex-wrap gap-x-5 text-sm text-bianco/75">
                    {Number.isFinite(car.price) && car.price > 0 && (
                      <span>£{car.price.toLocaleString("en-GB")}</span>
                    )}
                    {Number.isFinite(car.mileage) && car.mileage >= 0 && (
                      <span>{car.mileage.toLocaleString("en-GB")} miles</span>
                    )}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-bianco/80">
            {!unavailable
              ? "There are no matching cars on our stock list at present."
              : "We cannot load the stock list at the moment."}{" "}
            <Link
              href="/services/vehicle-sourcing"
              className="underline decoration-rosso underline-offset-4"
            >
              Ask us to find a {model.name}
            </Link>
          </p>
        )}
      </section>
      <section className="grid gap-5 border-t border-white/15 py-10 md:grid-cols-3">
        <h2 className="font-display text-3xl tracking-wide">
          Choosing a {model.model}
        </h2>
        <div className="md:col-span-2">
          <p className="leading-7 text-bianco/85">{model.compare}</p>
          <nav
            aria-label="Buyer’s guides"
            className="mt-6 flex flex-wrap gap-6"
          >
            {model.reading.map((g) => (
              <Link
                key={g.href}
                className="inline-flex items-center gap-2 underline decoration-rosso underline-offset-4"
                href={g.href}
              >
                {g.name} buyer’s guide{" "}
                <ArrowUpRight className="size-4 shrink-0" aria-hidden />
              </Link>
            ))}
          </nav>
        </div>
      </section>
      <section className="grid gap-5 border-t border-white/15 py-10 md:grid-cols-3">
        <h2 className="font-display text-3xl tracking-wide">
          Your specification
        </h2>
        <div className="md:col-span-2">
          <p className="leading-7 text-bianco/85">{model.brief}</p>
          <div className="mt-6 flex flex-wrap items-center gap-6">
            <Link
              className="rounded-full bg-rosso px-6 py-3 font-display tracking-widest text-white"
              href="/services/vehicle-sourcing"
            >
              Request a car
            </Link>
            <Link
              className="text-sm underline underline-offset-4"
              href="/inventory"
            >
              All current stock
            </Link>
          </div>
        </div>
      </section>
    </article>
  );
}
