const SESSION_MAX_AGE = 60 * 60 * 24 * 7;
const encoder = new TextEncoder();

export function getAdminUsername() {
  return process.env.ADMIN_USERNAME || "admin";
}

export function getAdminPassword() {
  const password = process.env.ADMIN_PASSWORD;
  return password && password !== "divineview2026" ? password : null;
}

export function isAdminConfigured() {
  return Boolean(getAdminPassword());
}

function getSigningKey() {
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(process.env.ADMIN_SESSION_SECRET || getAdminPassword()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

function getSessionPayload(expiresAt) {
  return encoder.encode(JSON.stringify([getAdminUsername(), getAdminPassword(), expiresAt]));
}

export async function generateAdminToken() {
  if (!isAdminConfigured()) return null;
  const expiresAt = Math.floor(Date.now() / 1000) + SESSION_MAX_AGE;
  const signature = await crypto.subtle.sign("HMAC", await getSigningKey(), getSessionPayload(expiresAt));
  const hex = Array.from(new Uint8Array(signature), (byte) => byte.toString(16).padStart(2, "0")).join("");
  return `${expiresAt}.${hex}`;
}

export async function verifyAdminToken(token) {
  if (!isAdminConfigured() || typeof token !== "string") return false;
  const match = /^(\d{10})\.([a-f0-9]{64})$/.exec(token);
  if (!match) return false;
  const expiresAt = Number(match[1]);
  if (expiresAt <= Math.floor(Date.now() / 1000)) return false;

  const signature = Uint8Array.from(match[2].match(/../g), (byte) => Number.parseInt(byte, 16));
  return crypto.subtle.verify("HMAC", await getSigningKey(), signature, getSessionPayload(expiresAt));
}

export async function verifyAdminRequest(request) {
  return verifyAdminToken(request.cookies.get("dvt_admin_session")?.value);
}

export { SESSION_MAX_AGE };
