const RECEIPT_KEY = "dvt-enquiry-receipt";
const RECEIPT_TTL = 30 * 60 * 1000;
export const ENQUIRY_ERROR = "We couldn’t confirm your enquiry. Please try again or contact us on WhatsApp.";
let latestReceipt;

export async function submitEnquiry(payload, attempt) {
  const body = JSON.stringify(payload);
  if (attempt.current?.body !== body) {
    attempt.current = { body, submissionId: crypto.randomUUID() };
  }
  const res = await fetch("/api/enquiries", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...payload, submissionId: attempt.current.submissionId }),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok || data?.success !== true || typeof data.reference !== "string" || !data.reference.trim()) {
    const error = new Error(data?.errors ? Object.values(data.errors).join(" ") : data?.error || ENQUIRY_ERROR);
    error.fields = data?.errors;
    throw error;
  }

  latestReceipt = { reference: data.reference, type: payload.type, expiresAt: Date.now() + RECEIPT_TTL };
  try {
    sessionStorage.setItem(RECEIPT_KEY, JSON.stringify(latestReceipt));
  } catch {
    // It still works during client-side navigation if browser storage is disabled.
  }
  attempt.current = null;
  return data;
}

export function readEnquiryReceipt() {
  try {
    const receipt = latestReceipt || JSON.parse(sessionStorage.getItem(RECEIPT_KEY));
    if (receipt?.expiresAt > Date.now() && typeof receipt.reference === "string") return JSON.stringify(receipt);
  } catch {
    // Storage isn't required.
  }
  return null;
}
