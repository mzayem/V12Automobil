import type { DealerKitVehicle } from "@/public/type";

const BASE_URL = process.env.CODEWEAVERS_BASE_URL!;
const API_KEY = process.env.CODEWEAVERS_API_KEY!;
const SYSTEM_KEY = process.env.CODEWEAVERS_SYSTEM_KEY!;

// Client-agreed defaults: 60 months, 10% deposit, 10,000 miles per annum.
export const FINANCE_DEFAULTS = {
  term: 60,
  depositPercentage: 10,
  annualMileage: 5000,
};

export interface FinanceProductOptions {
  key: string;
  name: string;
  lender: string | null;
  isDefault: boolean;
  terms: number[];
  deposit: { min: number; max: number };
  mileages: number[];
}

export interface FinanceQuoteDetail {
  key: string;
  label: string;
  value: string;
  tooltip: string | null;
}

export interface FinanceQuote {
  productKey: string;
  productName: string;
  lender: string | null;
  error: string | null;
  regularPayment: number | null;
  apr: number | null;
  isRepresentativeExample: boolean;
  details: FinanceQuoteDetail[];
}

export interface FinanceSelection {
  term: number;
  deposit: number;
  annualMileage: number;
}

interface CwError {
  UserMessage: string | null;
  TechnicalMessage: string | null;
}

interface CwListBounds {
  Default: number;
  Values: number[];
}

interface CwProduct {
  HasError: boolean;
  Error: CwError | null;
  Key: string;
  Name: string;
  Lender: string | null;
  IsDefault: boolean;
  Term: CwListBounds;
  AnnualMileage: CwListBounds;
  Deposit: { Default: number; Minimum: number; Maximum: number };
}

interface CwDisplayDetail {
  Key: string;
  Label: string;
  DisplayValue: string;
  Tooltip: string | null;
}

interface CwQuotation {
  HasError: boolean;
  Error: CwError | null;
  Finance: {
    Key: string;
    Quote: {
      RegularPayment: number;
      Apr: number;
      IsRepresentativeExample: boolean;
    } | null;
    Product: { Key: string; Name: string; Lender: string | null } | null;
  } | null;
  Blocks: { Details: CwDisplayDetail[] | null }[] | null;
}

interface CwCalculateResponse {
  Vehicles: {
    Id: string;
    HasError: boolean;
    Error: CwError | null;
    FinanceQuotations: CwQuotation[] | null;
  }[];
}

function errorMessage(error: CwError | null, fallback: string) {
  return error?.UserMessage || error?.TechnicalMessage || fallback;
}

async function codeweaversPost<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-CW-ApiKey": `${SYSTEM_KEY}-${API_KEY}`,
    },
    body: JSON.stringify(body),
    cache: "no-store",
  });

  if (!response.ok) {
    const data = (await response.json().catch(() => null)) as {
      Error?: CwError;
    } | null;
    throw new Error(
      `Codeweavers API Error (${response.status}): ${errorMessage(
        data?.Error ?? null,
        response.statusText,
      )}`,
    );
  }

  return response.json() as Promise<T>;
}

function toPhysicalVehicle(car: DealerKitVehicle) {
  const { vehicle, prices } = car;
  return {
    Type: "Car",
    Status: "PreOwned",
    ExternalVehicleId: car.id,
    Vin: vehicle.vin,
    OnTheRoadPrice: prices.cash.amount,
    Mileage: vehicle.mileage,
    MileageUnit: "Miles",
    Registration: {
      RegistrationNumber: vehicle.registration,
      DateRegisteredWithDvla: vehicle.registration_date,
    },
  };
}

export async function getFinanceProducts(
  car: DealerKitVehicle,
): Promise<FinanceProductOptions[]> {
  const data = await codeweaversPost<{ Products: CwProduct[] | null }>(
    "/api/finance/defaults",
    { PhysicalVehicle: toPhysicalVehicle(car) },
  );

  return (data.Products ?? [])
    .filter((product) => !product.HasError)
    .map((product) => ({
      key: product.Key,
      name: product.Name,
      lender: product.Lender,
      isDefault: product.IsDefault,
      terms: product.Term.Values,
      deposit: {
        min: product.Deposit.Minimum,
        max: product.Deposit.Maximum,
      },
      mileages: product.AnnualMileage.Values,
    }));
}

// Starting selection using the client defaults, clamped to what the lender allows.
export function defaultSelection(
  car: DealerKitVehicle,
  product: FinanceProductOptions,
): FinanceSelection {
  const { term, depositPercentage, annualMileage } = FINANCE_DEFAULTS;
  const deposit = Math.round(
    (car.prices.cash.amount * depositPercentage) / 100,
  );

  return {
    term: product.terms.includes(term) ? term : product.terms.at(-1) ?? term,
    deposit: Math.min(
      Math.max(deposit, Math.ceil(product.deposit.min)),
      product.deposit.max,
    ),
    annualMileage: annualMileage,
  };
}

export interface VehicleFinance {
  products: FinanceProductOptions[];
  selection: FinanceSelection;
  quotes: FinanceQuote[];
}

// Products + quotes at the default selection. Returns null when finance is
// unavailable so vehicle pages still render without it.
export async function getVehicleFinance(
  car: DealerKitVehicle,
): Promise<VehicleFinance | null> {
  try {
    const products = await getFinanceProducts(car);
    const primary = products.find((p) => p.isDefault) ?? products[0];
    if (!primary) return null;

    const selection = defaultSelection(car, primary);
    const quotes = await calculateFinance(car, selection);
    return { products, selection, quotes };
  } catch (error) {
    console.error(`Failed to load finance for stock ${car.id}:`, error);
    return null;
  }
}

export const PROMOTED_PRODUCT_KEY = "LP";

export function promotedQuote(quotes: FinanceQuote[]): FinanceQuote | null {
  const valid = quotes.filter(
    (quote) => !quote.error && quote.regularPayment !== null,
  );
  return (
    valid.find((quote) => quote.productKey === PROMOTED_PRODUCT_KEY) ??
    valid.find((quote) => quote.isRepresentativeExample) ??
    valid.reduce<FinanceQuote | null>(
      (best, quote) =>
        !best || quote.regularPayment! < best.regularPayment! ? quote : best,
      null,
    )
  );
}

function toVehicleRequest(car: DealerKitVehicle, selection: FinanceSelection) {
  return {
    Id: car.id,
    Parameters: {
      Term: selection.term,
      CashDeposit: selection.deposit,
      DepositType: "Amount",
      AnnualMileage: selection.annualMileage,
      AnnualMileageUnit: "Miles",
    },
    PhysicalVehicle: toPhysicalVehicle(car),
  };
}

export async function calculateFinance(
  car: DealerKitVehicle,
  selection: FinanceSelection,
): Promise<FinanceQuote[]> {
  const data = await codeweaversPost<CwCalculateResponse>(
    "/api/finance/calculatefordisplay",
    { VehicleRequests: [toVehicleRequest(car, selection)] },
  );

  const result = data.Vehicles?.[0];
  if (!result || result.HasError) {
    throw new Error(
      errorMessage(result?.Error ?? null, "No finance available for vehicle"),
    );
  }

  return toFinanceQuotes(result.FinanceQuotations);
}

// Representative quote for each car at the client defaults, priced in a single
// Codeweavers request so stock listings don't make one call per car. Cars
// without finance are omitted. Never throws, so listings still render.
export async function getPromotedQuotes(
  cars: DealerKitVehicle[],
): Promise<Record<string, FinanceQuote>> {
  if (cars.length === 0) return {};

  const { term, depositPercentage, annualMileage } = FINANCE_DEFAULTS;
  try {
    const data = await codeweaversPost<CwCalculateResponse>(
      "/api/finance/calculatefordisplay",
      {
        VehicleRequests: cars.map((car) =>
          toVehicleRequest(car, {
            term,
            deposit: Math.round(
              (car.prices.cash.amount * depositPercentage) / 100,
            ),
            annualMileage,
          }),
        ),
      },
    );

    const quotes: Record<string, FinanceQuote> = {};
    for (const result of data.Vehicles ?? []) {
      if (result.HasError) continue;
      const quote = promotedQuote(toFinanceQuotes(result.FinanceQuotations));
      if (quote) quotes[result.Id] = quote;
    }
    return quotes;
  } catch (error) {
    console.error("Failed to load listing finance quotes:", error);
    return {};
  }
}

function toFinanceQuotes(quotations: CwQuotation[] | null): FinanceQuote[] {
  return (quotations ?? []).map((quotation) => {
    const finance = quotation.Finance;
    const quote = finance?.Quote;

    return {
      productKey: finance?.Product?.Key ?? finance?.Key ?? "",
      productName: finance?.Product?.Name ?? "Finance",
      lender: finance?.Product?.Lender ?? null,
      error: quotation.HasError
        ? errorMessage(quotation.Error, "Unable to calculate this quote")
        : null,
      regularPayment: quote?.RegularPayment ?? null,
      apr: quote?.Apr ?? null,
      isRepresentativeExample: quote?.IsRepresentativeExample ?? false,
      details: (quotation.Blocks ?? []).flatMap((block) =>
        (block.Details ?? []).map((detail) => ({
          key: detail.Key,
          label: detail.Label,
          value: detail.DisplayValue,
          tooltip: detail.Tooltip,
        })),
      ),
    };
  });
}
