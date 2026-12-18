"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";
import type {
  FinanceProductOptions,
  FinanceQuote,
  FinanceSelection,
} from "@/lib/codeweavers";

const currency = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
});

const DEPOSIT_STEP = 100;

function clampToProduct(
  selection: FinanceSelection,
  product: FinanceProductOptions,
): FinanceSelection {
  const closest = (values: number[], target: number) =>
    values.reduce(
      (best, v) => (Math.abs(v - target) < Math.abs(best - target) ? v : best),
      values[0] ?? target,
    );

  return {
    term: closest(product.terms, selection.term),
    deposit: Math.min(
      Math.max(selection.deposit, Math.ceil(product.deposit.min)),
      product.deposit.max,
    ),
    annualMileage: product.mileages.length
      ? closest(product.mileages, selection.annualMileage)
      : selection.annualMileage,
  };
}

function ControlRow({
  label,
  value,
  children,
}: {
  label: string;
  value: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-3 flex items-baseline justify-between gap-4">
        <span className="font-serif text-sm uppercase tracking-wide text-muted">
          {label}
        </span>
        <span className="font-display text-lg tracking-widest text-bianco">
          {value}
        </span>
      </div>
      {children}
    </div>
  );
}

// Slider over a list of allowed values (terms / mileages aren't always contiguous).
function ValuesSlider({
  values,
  value,
  onChange,
  label,
}: {
  values: number[];
  value: number;
  onChange: (value: number) => void;
  label: string;
}) {
  return (
    <Slider
      aria-label={label}
      min={0}
      max={values.length - 1}
      step={1}
      value={[Math.max(values.indexOf(value), 0)]}
      onValueChange={(next) => {
        const index = Array.isArray(next) ? next[0] : next;
        onChange(values[index]);
      }}
    />
  );
}

export default function FinanceCalculator({
  stockId,
  products,
  initialSelection,
  initialQuotes,
}: {
  stockId: string;
  products: FinanceProductOptions[];
  initialSelection: FinanceSelection;
  initialQuotes: FinanceQuote[];
}) {
  const [productKey, setProductKey] = useState(
    (products.find((p) => p.isDefault) ?? products[0]).key,
  );
  const [selection, setSelection] = useState(initialSelection);
  const [quotes, setQuotes] = useState(initialQuotes);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lastRequested = useRef(JSON.stringify(initialSelection));

  const product = products.find((p) => p.key === productKey) ?? products[0];
  const quote = quotes.find((q) => q.productKey === productKey);

  // Recalculate (debounced) whenever the selection changes.
  useEffect(() => {
    const key = JSON.stringify(selection);
    if (key === lastRequested.current) return;

    const controller = new AbortController();
    const timeout = setTimeout(async () => {
      setLoading(true);
      try {
        const response = await fetch("/api/finance/quote", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ stockId, ...selection }),
          signal: controller.signal,
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);
        lastRequested.current = key;
        setQuotes(data.quotes);
        setError(null);
      } catch (err) {
        if (controller.signal.aborted) return;
        setError(
          err instanceof Error && err.message
            ? err.message
            : "Unable to calculate finance right now",
        );
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 350);

    return () => {
      clearTimeout(timeout);
      controller.abort();
      setLoading(false);
    };
  }, [selection, stockId]);

  function selectProduct(next: FinanceProductOptions) {
    setProductKey(next.key);
    setSelection((current) => clampToProduct(current, next));
  }

  return (
    <div className="rounded-lg border border-white/10 bg-white/5">
      {products.length > 1 && (
        <div className="grid grid-cols-2 border-b border-white/10 sm:flex">
          {products.map((p) => (
            <button
              key={p.key}
              type="button"
              onClick={() => selectProduct(p)}
              aria-pressed={p.key === productKey}
              className={cn(
                "flex-1 border-b-2 px-4 py-4 font-serif text-sm uppercase tracking-wide transition-colors",
                p.key === productKey
                  ? "border-rosso text-bianco"
                  : "border-transparent text-muted/70 hover:text-bianco",
              )}
            >
              {p.name}
            </button>
          ))}
        </div>
      )}

      <div className="grid gap-10 p-6 sm:p-8 lg:grid-cols-2">
        <div className="flex flex-col gap-8">
          <ControlRow
            label="Deposit"
            value={currency.format(selection.deposit)}
          >
            <Slider
              aria-label="Deposit"
              min={Math.ceil(product.deposit.min)}
              max={Math.floor(product.deposit.max)}
              step={DEPOSIT_STEP}
              value={[selection.deposit]}
              onValueChange={(next) => {
                const deposit = Array.isArray(next) ? next[0] : next;
                setSelection((s) => ({ ...s, deposit }));
              }}
            />
            <div className="mt-2 flex justify-between font-serif text-xs text-muted/60">
              <span>{currency.format(product.deposit.min)}</span>
              <span>{currency.format(product.deposit.max)}</span>
            </div>
          </ControlRow>

          {product.terms.length > 0 && (
            <ControlRow label="Term" value={`${selection.term} months`}>
              <ValuesSlider
                label="Term"
                values={product.terms}
                value={selection.term}
                onChange={(term) => setSelection((s) => ({ ...s, term }))}
              />
            </ControlRow>
          )}

          {product.mileages.length > 0 && (
            <ControlRow
              label="Annual Mileage"
              value={`${selection.annualMileage.toLocaleString()} miles`}
            >
              <ValuesSlider
                label="Annual mileage"
                values={product.mileages}
                value={selection.annualMileage}
                onChange={(annualMileage) =>
                  setSelection((s) => ({ ...s, annualMileage }))
                }
              />
            </ControlRow>
          )}
        </div>

        <div
          className={cn(
            "transition-opacity duration-200",
            loading && "opacity-60",
          )}
          aria-live="polite"
          aria-busy={loading}
        >
          {error ? (
            <p className="font-serif text-sm text-rosso">{error}</p>
          ) : quote?.error ? (
            <p className="font-serif text-sm text-rosso">{quote.error}</p>
          ) : quote ? (
            <>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-serif text-sm uppercase tracking-wide text-muted">
                    {selection.term} monthly payments of
                  </p>
                  <p className="font-display mt-1 text-4xl tracking-widest text-rosso">
                    {quote.regularPayment !== null
                      ? currency.format(quote.regularPayment)
                      : "—"}
                  </p>
                  {quote.apr !== null && (
                    <p className="mt-1 font-serif text-sm text-muted">
                      {quote.apr}% APR
                      {quote.isRepresentativeExample && " Representative"}
                    </p>
                  )}
                </div>
                {loading && (
                  <Loader2 className="size-5 animate-spin text-muted" />
                )}
              </div>

              <dl className="mt-6 divide-y divide-white/10 border-y border-white/10">
                {quote.details.map((detail) => (
                  <div
                    key={detail.key}
                    title={detail.tooltip ?? undefined}
                    className="flex items-baseline justify-between gap-4 py-2.5"
                  >
                    <dt className="font-serif text-sm text-muted/80">
                      {detail.label}
                    </dt>
                    <dd className="text-right font-serif text-sm font-bold text-bianco">
                      {detail.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </>
          ) : (
            <p className="font-serif text-sm text-muted">
              No quote available for this product.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
