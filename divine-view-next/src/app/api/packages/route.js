import { NextResponse } from "next/server";
import { verifyAdminRequest } from "@/lib/adminAuth";
import { canSavePricing, PricingError, readPricing } from "@/lib/pricingStore";
import { persistPricing } from "@/lib/pricingResponse";

export async function GET(request) {
  const isDashboard = new URL(request.url).searchParams.get("view") === "pricing";
  if (isDashboard && !(await verifyAdminRequest(request))) {
    return NextResponse.json({ success: false, error: "Admin authentication required." }, { status: 401 });
  }
  const pricing = readPricing();
  return NextResponse.json(isDashboard ? { ...pricing, canSave: canSavePricing() } : pricing.packages, {
    headers: { "Cache-Control": "no-store" },
  });
}

export function POST(request) {
  return persistPricing(request, (packages) => ({ updates: { packages } }));
}

export function PUT(request) {
  return persistPricing(request, (body) => {
    if (!body || !Array.isArray(body.packages) || !Array.isArray(body.vehicleRates?.routes)
      || (body.revision !== null && typeof body.revision !== "string")) {
      throw new PricingError("Package prices, vehicle rates, and a revision are required.");
    }
    return { updates: { packages: body.packages, vehicleRates: body.vehicleRates }, expectedRevision: body.revision };
  });
}
