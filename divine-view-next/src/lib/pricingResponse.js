import { NextResponse } from "next/server";
import { verifyAdminRequest } from "@/lib/adminAuth";
import { PricingError, savePricing } from "@/lib/pricingStore";

export async function persistPricing(request, selectUpdate) {
  if (!(await verifyAdminRequest(request))) {
    return NextResponse.json({ success: false, error: "Admin authentication required." }, { status: 401 });
  }

  try {
    const raw = await request.text();
    if (Buffer.byteLength(raw) > 131072) throw new PricingError("Pricing update is too large.", 413);
    const body = JSON.parse(raw);
    const { updates, expectedRevision } = selectUpdate(body);
    const revision = savePricing(updates, expectedRevision);
    return NextResponse.json({ success: true, revision });
  } catch (error) {
    const clientError = error instanceof PricingError || error instanceof SyntaxError;
    if (!clientError) console.error("Could not save pricing:", error.message);
    const message = error instanceof PricingError ? error.message : clientError ? "Invalid pricing data." : "Pricing could not be saved.";
    return NextResponse.json({ success: false, error: message }, { status: clientError ? error.status || 400 : 500 });
  }
}
