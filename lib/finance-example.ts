import type { FinanceQuote } from "@/lib/codeweavers";

// Keep the lender's wording and precision. Only remove a redundant APR
// suffix when the table label already identifies the annual rate.
export function exampleDetails(quote: FinanceQuote) {
  let hasApr = false;
  const details = quote.details.map((detail) => {
    const aprLabel = /\bAPR\b/i.test(detail.label);
    if (!aprLabel && !/^apr$/i.test(detail.key)) return detail;
    if (detail.value?.trim()) hasApr = true;
    if (!aprLabel) return detail;
    return {
      ...detail,
      value: detail.value?.replace(/(%)\s*APR\s*$/i, "$1"),
    };
  });
  if (hasApr || quote.apr == null) return details;
  const fallback = {
    key: "Apr",
    label: "APR",
    value: `${quote.apr}%`,
    tooltip: null,
  };
  const empty = details.findIndex(
    (detail) => /^apr$/i.test(detail.key) || /\bAPR\b/i.test(detail.label),
  );
  if (empty < 0) details.push(fallback);
  else details[empty] = { ...details[empty], value: fallback.value };
  return details;
}

export function exampleSummary(quote: FinanceQuote) {
  return exampleDetails(quote)
    .filter((detail) => detail.key !== "FinanceProductName")
    .map((detail) => `${detail.label} ${detail.value}`)
    .join(" · ");
}
