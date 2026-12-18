"use server";

const BASE_URL = process.env.DEALERKIT_BASE_URL!;
const DEALER_ID = process.env.DEALERKIT_ID!;
const TOKEN = process.env.DEALERKIT_TOKEN!;

import type { Stock } from "@/public/type";
import { isStockId, isLiveStatus } from "@/lib/live-stock";

export async function getStock(id: string): Promise<Stock | null> {
  if (!isStockId(id)) return null;

  const url = `${BASE_URL}/stock/${id}?dealer_id=${DEALER_ID}`;
  const response = await fetch(url, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${TOKEN}`,
    },

    // Do not reuse an earlier availability check for a viewing or quote.
    cache: "no-store",
  });

  if (response.status === 404 || response.status === 410) return null;
  if (!response.ok) {
    throw new Error(
      `DealerKit API Error (${response.status}): ${response.statusText}`,
    );
  }

  const stock = (await response.json()) as Stock;
  if (stock?.data?.id !== id || !isLiveStatus(stock.data.meta?.status))
    return null;
  return stock;
}
