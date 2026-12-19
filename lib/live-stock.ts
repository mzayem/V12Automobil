// DealerKit supplies free-text statuses. Keep unknown and non-live states out.
const liveStatuses = new Set([
  "active",
  "advertised",
  "available",
  "for sale",
  "in stock",
  "live",
  "published",
]);

export function isLiveStatus(value: unknown) {
  return (
    typeof value === "string" &&
    liveStatuses.has(
      value
        .trim()
        .toLowerCase()
        .replace(/[-_\s]+/g, " "),
    )
  );
}

export function isStockId(value: unknown): value is string {
  return typeof value === "string" && /^[A-Za-z0-9_-]+$/.test(value);
}

// Use the same eligibility rule on lists, detail pages and enquiries.
export function liveAdvertPath(id: unknown, status: unknown) {
  if (isStockId(id) && isLiveStatus(status)) {
    return `/inventory/${id}`;
  }
}
