import { NextResponse } from "next/server";
import { readPricing } from "@/lib/pricingStore";
import { persistPricing } from "@/lib/pricingResponse";

export function GET() {
  return NextResponse.json(readPricing().vehicleRates, { headers: { "Cache-Control": "no-store" } });
}

export function POST(request) {
  return persistPricing(request, (vehicleRates) => ({ updates: { vehicleRates } }));
}
