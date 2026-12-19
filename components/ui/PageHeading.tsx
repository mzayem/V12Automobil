import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { FadeIn } from "@/components/motion/Reveal";
import RepresentativeApr from "@/components/finance/RepresentativeApr";

export default function PageHeading({
  title,
  intro,
  bgSrc,
  ctaLabel,
  ctaHref,
  showRepresentativeApr,
}: {
  eyebrow: string;
  title: string;
  intro?: string;
  bgSrc?: string;
  ctaLabel?: string;
  ctaHref?: string;
  showRepresentativeApr?: boolean;
}) {
  return (
    <div
      className={cn(
        "relative overflow-hidden",
        bgSrc && "flex min-h-105 items-center justify-center",
      )}
    >
      {bgSrc && (
        <>
          <Image
            src={bgSrc}
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-linear-to-t from-night to-night/40" />
        </>
      )}

      <FadeIn
        y={16}
        amount={0}
        className="relative mx-auto max-w-4xl px-6 pb-16 pt-24 text-center"
      >
        <h1 className="font-display text-5xl text-bianco sm:text-7xl">
          {title}
        </h1>
        {intro && (
          <p className="mt-6 font-serif text-lg leading-relaxed text-bianco/85">
            {intro}
          </p>
        )}
        {ctaLabel && ctaHref && (
          <Link
            href={ctaHref}
            className="mt-8 inline-flex items-center rounded-full bg-rosso px-8 py-3 font-display text-sm uppercase tracking-[0.15em] text-white transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-rosso/25"
          >
            {ctaLabel}
          </Link>
        )}
        {showRepresentativeApr && <RepresentativeApr className="mt-4" />}
      </FadeIn>
    </div>
  );
}
