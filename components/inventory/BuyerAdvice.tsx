import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { advertGuide } from "@/lib/buyers-guides";

export default function BuyerAdvice({
  guide,
  check,
}: NonNullable<ReturnType<typeof advertGuide>>) {
  return (
    <section
      id="buyers-guide"
      aria-labelledby="buyers-guide-title"
      className="mt-16 scroll-mt-32 grid gap-6 border-y border-white/15 py-10 md:grid-cols-3 md:gap-12"
    >
      <div>
        <h2
          id="buyers-guide-title"
          className="font-display text-2xl tracking-widest text-bianco"
        >
          Buyer’s guide
        </h2>
        <span className="my-3 block h-px w-16 bg-rosso" />
        <p className="text-sm text-bianco/70">{guide.name}</p>
      </div>
      <div className="max-w-2xl md:col-span-2">
        <h3 className="text-xl font-medium tracking-tight text-bianco sm:text-2xl">
          {check.question}
        </h3>
        <p className="mt-3 leading-7 text-bianco/80">{check.answer}</p>
        <Link
          href={guide.href}
          className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-bianco underline decoration-rosso underline-offset-8 transition-colors hover:decoration-bianco"
        >
          Read the {guide.name} buyer’s guide
          <ArrowUpRight className="size-4 shrink-0" aria-hidden />
        </Link>
      </div>
    </section>
  );
}
