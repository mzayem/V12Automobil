import { DealerKitVehicle, VehicleImage } from "@/public/type";
import type { FinanceQuote } from "@/lib/codeweavers";
import { stockIdentity } from "@/lib/stock-title";

const MAX_CARD_PHOTOS = 10;

export interface StockCardVehicle {
  id: string;
  images: VehicleImage[];
  manufacturer: string;
  model: string;
  year: number;
  mileage: number;
  bodyType: string;
  colour: string;
  price: number;
  engineSize: number;
  cylinders: number;
  financeQuote: FinanceQuote | null;
}

export function toStockCardVehicle(
  car: DealerKitVehicle,
  financeQuote: FinanceQuote | null = null,
): StockCardVehicle {
  const identity = stockIdentity(car.vehicle);
  return {
    id: car.id,
    // Send only the slides the card displays. Keep the full gallery untouched.
    images: [...car.media.images]
      .sort((a, b) => a.order - b.order)
      .slice(0, MAX_CARD_PHOTOS),
    manufacturer: identity.make,
    model: identity.modelName,
    year: car.vehicle.year,
    mileage: car.vehicle.mileage,
    bodyType: car.vehicle.body_type,
    colour: car.vehicle.colour,
    price: car.prices.cash.amount,
    engineSize: car.vehicle.engine_size,
    cylinders: car.vehicle.cylinders,
    financeQuote,
  };
}
