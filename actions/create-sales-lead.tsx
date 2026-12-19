"use server";

const BASE_URL = process.env.DEALERKIT_BASE_URL!;
const DEALER_ID = process.env.DEALERKIT_ID!;
const TOKEN = process.env.DEALERKIT_TOKEN!;

import { getStock } from "@/actions/get-stock";
import { CreateSaleLeadPayload, LeadResponse } from "@/public/type";
import { readLeadError, DealerKitResult } from "@/lib/dealerkit-error";

export async function createSalesLead(
  payload: CreateSaleLeadPayload,
): Promise<DealerKitResult<LeadResponse>> {
  // A buyer may still have an advert open after the car has sold.
  try {
    if (!(await getStock(payload.stock_listing_id))) {
      return {
        ok: false,
        status: 409,
        message:
          "This car is no longer available. Please contact us to discuss alternatives.",
      };
    }
  } catch {
    return {
      ok: false,
      status: 503,
      message: "We could not confirm availability. Please try again shortly.",
    };
  }

  const url = `${BASE_URL}/leads?dealer_id=${DEALER_ID}`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    return readLeadError(response);
  }

  const data = (await response.json()) as LeadResponse;
  return { ok: true, data };
}
