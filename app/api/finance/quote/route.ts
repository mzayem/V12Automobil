import { NextRequest } from "next/server";
import { z } from "zod";
import { getStock } from "@/actions/get-stock";
import { calculateFinance } from "@/lib/codeweavers";

const quoteRequestSchema = z.object({
  stockId: z.string().min(1),
  term: z.number().int().positive(),
  deposit: z.number().nonnegative(),
  annualMileage: z.number().int().positive(),
});

export async function POST(request: NextRequest) {
  const parsed = quoteRequestSchema.safeParse(
    await request.json().catch(() => null),
  );

  if (!parsed.success) {
    return Response.json({ error: "Invalid quote request" }, { status: 400 });
  }

  const { stockId, ...selection } = parsed.data;

  // Price and vehicle details always come from DealerKit, never the client.
  let stock;
  try {
    stock = await getStock(stockId);
  } catch {
    return Response.json(
      { error: "Unable to check availability right now" },
      { status: 503 },
    );
  }
  if (!stock)
    return Response.json({ error: "Vehicle not found" }, { status: 404 });

  try {
    const quotes = await calculateFinance(stock.data, selection);
    return Response.json({ quotes });
  } catch (error) {
    console.error(error);
    return Response.json(
      { error: "Unable to calculate finance right now" },
      { status: 502 },
    );
  }
}
