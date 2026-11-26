import { after, NextResponse } from "next/server";
import { createHash, randomUUID } from "node:crypto";
import { checkBotId } from "botid/server";
import nodemailer from "nodemailer";
import siteConfig from "@/data/siteConfig.json";
import { appendBookingToGoogleSheet, fetchBookingsFromGoogleSheet } from "@/lib/googleSheets";
import { verifyAdminRequest } from "@/lib/adminAuth";

// Allowlist of supported enquiry types
export const maxDuration = 30;

const ALLOWED_TYPES = ["package", "custom_trip", "vehicle_hire", "contact_message", "international"];
const ALLOWED_CONTACT_METHODS = ["whatsapp", "phone", "email"];

// Helper to sanitize string inputs (strips dangerous HTML/script tags and control characters)
function sanitizeString(str, maxLength = 255) {
  if (typeof str !== "string") return "";
  return str
    .replace(/[<>]/g, "") // Strip angle brackets to prevent HTML injection
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "") // Remove control characters
    .trim()
    .slice(0, maxLength);
}

// Basic phone validation (digits, spaces, plus, hyphens, parentheses, 7 to 20 chars)
function isValidPhone(phone) {
  if (typeof phone !== "string") return false;
  const cleaned = phone.replace(/[\s\-\(\)]/g, "");
  return /^\+?[0-9]{7,15}$/.test(cleaned);
}

// Basic email validation
function isValidEmail(email) {
  if (!email) return true; // optional
  if (typeof email !== "string" || email.length > 100) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Format and dispatch booking notification email
async function sendBookingNotificationEmail(enquiry) {
  const recipients =
    process.env.BOOKING_NOTIFICATION_EMAIL ||
    siteConfig.bookingEmail ||
    "bookings@divineviewtours.com";

  const cleanPhone = (enquiry.phone || "").replace(/[^0-9]/g, "");
  const subject = `[New Booking ${enquiry.serialNumber == null ? "pending" : "#" + enquiry.serialNumber}] ${enquiry.reference} - ${enquiry.customerName} (${(enquiry.type || "Tour").toUpperCase()})`;

  const html = `
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #172C26; max-width: 600px; margin: 0 auto; border: 1px solid #DEDCCD; border-radius: 12px; overflow: hidden; background-color: #FFFDF7;">
      <div style="background-color: #082D27; color: #F7F3E9; padding: 24px; text-align: center;">
        <h2 style="margin: 0; font-size: 22px; color: #D9A441; letter-spacing: 1px;">DIVINE VIEW TOURS</h2>
        <p style="margin: 4px 0 0; font-size: 13px; opacity: 0.9;">New Online Booking Request Logged</p>
      </div>

      <div style="padding: 24px;">
        <div style="background-color: #E9F0EA; border-left: 4px solid #103F36; padding: 12px 16px; margin-bottom: 20px; border-radius: 4px;">
          <strong style="color: #103F36; font-size: 14px;">Serial Number:</strong> ${enquiry.serialNumber == null ? "pending" : "#" + enquiry.serialNumber}<br>
          <strong style="color: #103F36; font-size: 14px;">Enquiry Reference:</strong> <span style="font-family: monospace; font-size: 16px; font-weight: bold; color: #103F36;">${enquiry.reference}</span><br>
          <strong style="color: #103F36; font-size: 14px;">Booking Type:</strong> ${(enquiry.type || "").toUpperCase()}
        </div>

        <h3 style="color: #103F36; border-bottom: 1px solid #DEDCCD; padding-bottom: 6px; margin-top: 0;">Guest Contact Details</h3>
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 14px;">
          <tr>
            <td style="padding: 6px 0; color: #59665E; width: 140px;"><strong>Full Name:</strong></td>
            <td style="padding: 6px 0; color: #172C26;"><strong>${enquiry.customerName}</strong></td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #59665E;"><strong>Phone / WhatsApp:</strong></td>
            <td style="padding: 6px 0;"><a href="tel:${enquiry.phone}" style="color: #103F36; font-weight: bold;">${enquiry.phone}</a></td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #59665E;"><strong>Email:</strong></td>
            <td style="padding: 6px 0;">${enquiry.email ? `<a href="mailto:${enquiry.email}" style="color: #103F36;">${enquiry.email}</a>` : '<em style="color: #888;">Not provided</em>'}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #59665E;"><strong>Preferred Contact:</strong></td>
            <td style="padding: 6px 0; text-transform: capitalize;">${enquiry.preferredContact}</td>
          </tr>
          ${enquiry.countryOfResidence ? `<tr><td style="padding: 6px 0; color: #59665E;"><strong>Country:</strong></td><td style="padding: 6px 0;">${enquiry.countryOfResidence}</td></tr>` : ""}
        </table>

        ${
          enquiry.utm_source || enquiry.landing_page
            ? `
          <h3 style="color: #103F36; border-bottom: 1px solid #DEDCCD; padding-bottom: 6px;">Campaign Attribution</h3>
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 13px;">
            ${enquiry.utm_source ? `<tr><td style="padding: 4px 0; color: #59665E; width: 140px;"><strong>Source / Medium:</strong></td><td style="padding: 4px 0; font-weight: bold; color: #103F36;">${enquiry.utm_source} / ${enquiry.utm_medium || "none"}</td></tr>` : ""}
            ${enquiry.utm_campaign ? `<tr><td style="padding: 4px 0; color: #59665E; width: 140px;"><strong>Campaign:</strong></td><td style="padding: 4px 0;">${enquiry.utm_campaign}</td></tr>` : ""}
            ${enquiry.landing_page ? `<tr><td style="padding: 4px 0; color: #59665E; width: 140px;"><strong>Landing Page:</strong></td><td style="padding: 4px 0;">${enquiry.landing_page}</td></tr>` : ""}
            ${enquiry.gclid ? `<tr><td style="padding: 4px 0; color: #59665E; width: 140px;"><strong>Google Click ID:</strong></td><td style="padding: 4px 0; font-family: monospace;">${enquiry.gclid}</td></tr>` : ""}
          </table>
        `
            : ""
        }

        <h3 style="color: #103F36; border-bottom: 1px solid #DEDCCD; padding-bottom: 6px;">Trip / Itinerary Details</h3>
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 14px;">
          ${enquiry.packageTitle ? `<tr><td style="padding: 6px 0; color: #59665E; width: 140px;"><strong>Package:</strong></td><td style="padding: 6px 0; font-weight: bold; color: #103F36;">${enquiry.packageTitle}</td></tr>` : ""}
          ${enquiry.tier ? `<tr><td style="padding: 6px 0; color: #59665E; width: 140px;"><strong>Tier Selected:</strong></td><td style="padding: 6px 0; font-weight: bold; color: #D9A441; background-color: #103F36; padding: 4px 8px; border-radius: 4px; display: inline-block;">${enquiry.tier}</td></tr>` : ""}
          ${enquiry.routeName ? `<tr><td style="padding: 6px 0; color: #59665E; width: 140px;"><strong>Vehicle Route:</strong></td><td style="padding: 6px 0; font-weight: bold; color: #103F36;">${enquiry.routeName}</td></tr>` : ""}
          ${enquiry.vehicleType ? `<tr><td style="padding: 6px 0; color: #59665E;"><strong>Vehicle Selected:</strong></td><td style="padding: 6px 0; font-weight: bold;">${enquiry.vehicleType}</td></tr>` : ""}
          ${enquiry.startDate ? `<tr><td style="padding: 6px 0; color: #59665E;"><strong>Start Date:</strong></td><td style="padding: 6px 0; font-weight: bold;">${enquiry.startDate}</td></tr>` : ""}
          ${enquiry.travelMonth || enquiry.flexibleMonth ? `<tr><td style="padding: 6px 0; color: #59665E;"><strong>Travel Month:</strong></td><td style="padding: 6px 0; font-weight: bold;">${enquiry.travelMonth || enquiry.flexibleMonth}</td></tr>` : ""}
          ${enquiry.tripDuration ? `<tr><td style="padding: 6px 0; color: #59665E;"><strong>Trip Duration:</strong></td><td style="padding: 6px 0;">${enquiry.tripDuration}</td></tr>` : ""}
          ${enquiry.days ? `<tr><td style="padding: 6px 0; color: #59665E;"><strong>Total Days:</strong></td><td style="padding: 6px 0;">${enquiry.days} Days</td></tr>` : ""}
          ${enquiry.travellers ? `<tr><td style="padding: 6px 0; color: #59665E;"><strong>Travellers:</strong></td><td style="padding: 6px 0;">${enquiry.travellers}</td></tr>` : ""}
          ${enquiry.adults ? `<tr><td style="padding: 6px 0; color: #59665E;"><strong>Group:</strong></td><td style="padding: 6px 0;">${enquiry.adults} Adults${enquiry.childrenCount ? `, ${enquiry.childrenCount} Children` : ""}${enquiry.seniorCount ? `, ${enquiry.seniorCount} Seniors` : ""}</td></tr>` : ""}
          ${enquiry.destinations?.length ? `<tr><td style="padding: 6px 0; color: #59665E;"><strong>Destinations:</strong></td><td style="padding: 6px 0;">${enquiry.destinations.join(" · ")}</td></tr>` : ""}
          ${enquiry.startingCity ? `<tr><td style="padding: 6px 0; color: #59665E;"><strong>Starting City:</strong></td><td style="padding: 6px 0;">${enquiry.startingCity}</td></tr>` : ""}
          ${enquiry.pickup ? `<tr><td style="padding: 6px 0; color: #59665E;"><strong>Pickup Location:</strong></td><td style="padding: 6px 0;">${enquiry.pickup}</td></tr>` : ""}
          ${enquiry.stayPreference ? `<tr><td style="padding: 6px 0; color: #59665E;"><strong>Stay Category:</strong></td><td style="padding: 6px 0; text-transform: capitalize;">${enquiry.stayPreference}</td></tr>` : ""}
          ${enquiry.budget || enquiry.budgetRange ? `<tr><td style="padding: 6px 0; color: #59665E;"><strong>Budget Range:</strong></td><td style="padding: 6px 0;">${enquiry.budget || enquiry.budgetRange}</td></tr>` : ""}
          ${enquiry.interests?.length ? `<tr><td style="padding: 6px 0; color: #59665E;"><strong>Interests:</strong></td><td style="padding: 6px 0;">${enquiry.interests.join(", ")}</td></tr>` : ""}
          ${enquiry.subject ? `<tr><td style="padding: 6px 0; color: #59665E;"><strong>Subject:</strong></td><td style="padding: 6px 0;">${enquiry.subject}</td></tr>` : ""}
        </table>

        ${
          enquiry.notes || enquiry.specialRequests || enquiry.specialWishes || enquiry.message
            ? `
          <div style="background-color: #F7F3E9; padding: 12px 16px; border-radius: 8px; margin-bottom: 20px;">
            <strong style="color: #103F36; font-size: 13px; text-transform: uppercase;">Special Requests & Notes:</strong>
            <p style="margin: 6px 0 0; font-size: 14px; color: #172C26;">${
              enquiry.notes || enquiry.specialRequests || enquiry.specialWishes || enquiry.message
            }</p>
          </div>
        `
            : ""
        }

        <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #DEDCCD;">
          <a href="https://wa.me/${cleanPhone}" style="display: inline-block; background-color: #237A50; color: #ffffff; padding: 10px 20px; border-radius: 20px; text-decoration: none; font-weight: bold; font-size: 14px; margin-right: 10px;">
            Chat on WhatsApp
          </a>
          <a href="tel:${enquiry.phone}" style="display: inline-block; background-color: #103F36; color: #ffffff; padding: 10px 20px; border-radius: 20px; text-decoration: none; font-weight: bold; font-size: 14px;">
            Call Traveler
          </a>
        </div>
      </div>

      <div style="background-color: #F7F3E9; padding: 12px 24px; text-align: center; font-size: 11px; color: #59665E;">
        Divine View Tours Operations Desk · Guwahati, Assam · Phone: ${siteConfig.phone}
      </div>
    </div>
  `;

  const text = `
NEW BOOKING ENQUIRY - DIVINE VIEW TOURS
---------------------------------------
Serial Number: ${enquiry.serialNumber == null ? "pending" : "#" + enquiry.serialNumber}
Reference: ${enquiry.reference}
Type: ${(enquiry.type || "").toUpperCase()}
Date Logged: ${enquiry.createdAt}

CUSTOMER DETAILS:
- Name: ${enquiry.customerName}
- Phone: ${enquiry.phone}
- Email: ${enquiry.email || "Not provided"}
- Preferred Contact: ${enquiry.preferredContact}

TRIP DETAILS:
${enquiry.packageTitle ? `- Package: ${enquiry.packageTitle}\n` : ""}${enquiry.routeName ? `- Vehicle Route: ${enquiry.routeName}\n` : ""}${enquiry.vehicleType ? `- Vehicle: ${enquiry.vehicleType}\n` : ""}${enquiry.startDate ? `- Start Date: ${enquiry.startDate}\n` : ""}${enquiry.travelMonth ? `- Travel Month: ${enquiry.travelMonth}\n` : ""}${enquiry.tripDuration ? `- Duration: ${enquiry.tripDuration}\n` : ""}${enquiry.days ? `- Days: ${enquiry.days}\n` : ""}${enquiry.travellers ? `- Travellers: ${enquiry.travellers}\n` : ""}${enquiry.adults ? `- Group: ${enquiry.adults} Adults, ${enquiry.childrenCount || 0} Children, ${enquiry.seniorCount || 0} Seniors\n` : ""}${enquiry.destinations?.length ? `- Destinations: ${enquiry.destinations.join(", ")}\n` : ""}${enquiry.pickup ? `- Pickup: ${enquiry.pickup}\n` : ""}${enquiry.notes || enquiry.specialRequests || enquiry.specialWishes || enquiry.message ? `- Notes: ${enquiry.notes || enquiry.specialRequests || enquiry.specialWishes || enquiry.message}\n` : ""}
CONNECT:
- WhatsApp: https://wa.me/${cleanPhone}
- Call: tel:${enquiry.phone}
`;

  const smtpHost = process.env.SMTP_HOST;
  const smtpPort = Number(process.env.SMTP_PORT) || 587;
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = (process.env.SMTP_PASS || "").replace(/\s+/g, "");
  const smtpSecure = process.env.SMTP_SECURE === "true";
  const smtpFrom =
    process.env.SMTP_FROM ||
    `"Divine View Tours Desk" <${smtpUser || "info@divineviewtours.com"}>`;

  let smtpResult = null;
  if (smtpHost && smtpUser && smtpPass) {
    try {
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpSecure,
        auth: { user: smtpUser, pass: smtpPass },
        connectionTimeout: 5000,
        greetingTimeout: 5000,
        socketTimeout: 8000,
      });

      const delivery = await transporter.sendMail({
        from: smtpFrom,
        to: recipients,
        replyTo: enquiry.email || undefined,
        subject,
        text,
        html,
      });

      if (!delivery.accepted?.length) throw new Error("SMTP accepted no recipients");
      console.log(`[Email Dispatched via SMTP] Booking ${enquiry.serialNumber == null ? "pending" : "#" + enquiry.serialNumber} sent to ${recipients}`);
      smtpResult = { sent: true, provider: "smtp", recipient: recipients };
    } catch (mailErr) {
      console.error("[SMTP Error] Failed to dispatch email:", mailErr.message);
      smtpResult = { sent: false, provider: "smtp", error: mailErr.message };
    }
  }

  // FormSubmit relay (completely disabled unless explicitly enabled via ENABLE_FORMSUBMIT=true)
  let relayResult = null;
  if (!smtpResult?.sent && process.env.ENABLE_FORMSUBMIT === "true") {
    const primaryEmail = (recipients.split(",")[0] || "info@divineviewtours.com").trim();
    try {
      const relayRes = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(primaryEmail)}`, {
        method: "POST",
        signal: AbortSignal.timeout(6000),
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
          "Referer": "https://www.divineviewtours.com",
          "Origin": "https://www.divineviewtours.com",
        },
        body: JSON.stringify({
          _subject: subject,
          Reference_Code: enquiry.reference,
          Serial: `${enquiry.serialNumber == null ? "pending" : "#" + enquiry.serialNumber}`,
          Customer_Name: enquiry.customerName,
          Phone: enquiry.phone,
          Email: enquiry.email || "Not provided",
          Preferred_Contact: enquiry.preferredContact,
          Booking_Type: (enquiry.type || "").toUpperCase(),
          Package_or_Route: enquiry.packageTitle || enquiry.routeName || enquiry.type,
          Vehicle_Type: enquiry.vehicleType || "Private Transport",
          Start_Date: enquiry.startDate || enquiry.travelMonth || "Flexible",
          Duration: enquiry.days ? `${enquiry.days} Days` : (enquiry.tripDuration || "Standard"),
          Travellers: enquiry.travellers || `${enquiry.adults || 2} Adults`,
          Notes: enquiry.notes || enquiry.specialRequests || enquiry.specialWishes || enquiry.message || "None",
        }),
      });

      const relayJson = await relayRes.json();
      if (!relayRes.ok || ![true, "true"].includes(relayJson?.success)) throw new Error("Relay did not acknowledge the enquiry");
      relayResult = { sent: true, provider: "formsubmit", response: relayJson };
    } catch (relayErr) {
      console.warn("[Live Email Relay Notice]:", relayErr.message);
      relayResult = { sent: false, provider: "formsubmit", error: relayErr.message };
    }
  }

  return {
    sent: Boolean(smtpResult?.sent || relayResult?.sent),
    recipient: recipients,
    smtp: smtpResult,
    relay: relayResult,
  };
}

function json(body, init) {
  return NextResponse.json(body, { ...init, headers: { "Cache-Control": "private, no-store" } });
}

// Coalesce concurrent retries within the same server instance. The reference is
// stable across instances for the same attempt; Sheets can use it to deduplicate.
const attempts = new Map();
async function recordOnce(key, type, data) {
  const now = Date.now();
  for (const [id, entry] of attempts) {
    if (entry.expires <= now) attempts.delete(id);
  }
  if (attempts.has(key)) return attempts.get(key).promise;
  if (attempts.size >= 500) return null;

  const promise = (async () => {
    const reference = `DVT-${new Date().getUTCFullYear()}-${key.slice(0, 20).toUpperCase()}`;
    const enquiry = {
      id: reference,
      reference,
      serialNumber: null,
      type,
      status: "new",
      createdAt: new Date().toISOString(),
      ...data,
    };
    const sheet = await appendBookingToGoogleSheet(enquiry);
    if (sheet.sent) {
      if (typeof sheet.reference === "string" && /^DVT-[0-9]{4}-[0-9A-Z]{4,32}$/i.test(sheet.reference)) {
        enquiry.reference = sheet.reference;
      }
      enquiry.serialNumber = Number.isInteger(sheet.serialNumber) ? sheet.serialNumber : null;
      // The record is already saved. Run the notification after responding.
      after(() => sendBookingNotificationEmail(enquiry).catch(() => {}));
    } else {
      const email = await sendBookingNotificationEmail(enquiry).catch(() => ({ sent: false }));
      if (!email.sent) return null;
    }
    return { reference: enquiry.reference, serialNumber: enquiry.serialNumber };
  })();
  attempts.set(key, { promise, expires: now + 10 * 60 * 1000 });
  try {
    const result = await promise;
    if (!result) attempts.delete(key);
    return result;
  } catch (err) {
    attempts.delete(key);
    throw err;
  }
}

export async function POST(request) {
  try {
    if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
      return json({ success: false, error: "Expected a JSON enquiry." }, { status: 415 });
    }
    const reader = request.body?.getReader();
    const decoder = new TextDecoder();
    let rawBody = "";
    let size = 0;
    if (reader) {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > 16384) {
          await reader.cancel();
          break;
        }
        rawBody += decoder.decode(value, { stream: true });
      }
      rawBody += decoder.decode();
    }
    if (size > 16384) {
      return json(
        { success: false, error: "Payload exceeds size limit (16KB maximum)" },
        { status: 413 }
      );
    }

    let body;
    try {
      body = JSON.parse(rawBody);
    } catch {
      return json(
        { success: false, error: "Invalid JSON format" },
        { status: 400 }
      );
    }

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return json({ success: false, error: "Invalid enquiry payload." }, { status: 400 });
    }

    if (body.website_hp != null && body.website_hp !== "") {
      return json({ success: false, error: "Couldn’t verify the submission. Please refresh and try again." }, { status: 403 });
    }

    // 2. Validate enquiry type
    const enquiryType = body.type;
    if (!enquiryType || !ALLOWED_TYPES.includes(enquiryType)) {
      return json(
        { success: false, error: `Invalid enquiry type. Must be one of: ${ALLOWED_TYPES.join(", ")}` },
        { status: 400 }
      );
    }

    const errors = {};

    // 3. Validate name (supports customerName or name)
    const rawName = body.customerName || body.name;
    const name = sanitizeString(rawName, 100);
    if (!name || name.length < 2) {
      errors.name = "Full name is required (minimum 2 characters).";
    }

    // 4. Validate phone
    const phone = sanitizeString(body.phone, 25);
    if ((!phone && !(enquiryType === "international" && body.email)) || (phone && !isValidPhone(phone))) {
      errors.phone = "A valid contact phone or WhatsApp number is required.";
    }

    // 5. Validate email (optional)
    const email = body.email ? sanitizeString(body.email, 100) : "";
    if (email && !isValidEmail(email)) {
      errors.email = "Please provide a valid email address.";
    }

    // 6. Validate contact preference
    const preferredContact = ALLOWED_CONTACT_METHODS.includes(body.preferredContact)
      ? body.preferredContact
      : phone ? "whatsapp" : "email";

    if (Object.keys(errors).length > 0) {
      return json(
        { success: false, error: "Validation failed", errors },
        { status: 400 }
      );
    }

    // Extract Campaign Attribution and Country
    const utm_source = sanitizeString(body.utm_source, 100);
    const utm_medium = sanitizeString(body.utm_medium, 100);
    const utm_campaign = sanitizeString(body.utm_campaign, 100);
    const utm_term = sanitizeString(body.utm_term, 100);
    const utm_content = sanitizeString(body.utm_content, 100);
    const gclid = sanitizeString(body.gclid, 150);
    const landing_page = sanitizeString(body.landing_page, 200);
    const countryOfResidence = sanitizeString(body.countryOfResidence, 80);

    // 7. Sanitize and bound optional payload fields based on enquiry type
    const sanitizedData = {
      customerName: name,
      phone,
      email: email || undefined,
      preferredContact,
      countryOfResidence: countryOfResidence || "India",
      utm_source: utm_source || undefined,
      utm_medium: utm_medium || undefined,
      utm_campaign: utm_campaign || undefined,
      utm_term: utm_term || undefined,
      utm_content: utm_content || undefined,
      gclid: gclid || undefined,
      landing_page: landing_page || undefined,
      stage: "Enquiry received",
      isTest:
        Boolean(body.isTest) ||
        /\[test|test\s*lead/i.test(name) ||
        /test/i.test(utm_campaign || "") ||
        /@example\.com/i.test(email || ""),
    };

    if (enquiryType === "package" || enquiryType === "international") {
      sanitizedData.packageId = sanitizeString(body.packageId, 100);
      sanitizedData.packageTitle = sanitizeString(body.packageTitle, 150);
      sanitizedData.tier = sanitizeString(body.tier || body.serviceTier || body.accommodationTier, 50);
      sanitizedData.startDate = sanitizeString(body.startDate, 30);
      sanitizedData.flexibleMonth = sanitizeString(body.flexibleMonth, 50);
      sanitizedData.travellers = sanitizeString(body.travellers, 30);
      sanitizedData.adults = typeof body.adults === "number" ? Math.min(Math.max(1, body.adults), 50) : (parseInt(body.adults, 10) || 2);
      sanitizedData.childrenCount = typeof body.childrenCount === "number" ? Math.min(Math.max(0, body.childrenCount), 30) : (parseInt(body.childrenCount, 10) || 0);
      sanitizedData.pickup = sanitizeString(body.pickup, 100);
      sanitizedData.budget = sanitizeString(body.budget, 100);
      sanitizedData.notes = sanitizeString(body.notes, 1000);
    } else if (enquiryType === "custom_trip") {
      sanitizedData.destinations = Array.isArray(body.destinations)
        ? body.destinations.map((d) => sanitizeString(d, 50)).slice(0, 10)
        : [];
      sanitizedData.travelMonth = sanitizeString(body.travelMonth, 50);
      sanitizedData.tripDuration = sanitizeString(body.tripDuration, 50);
      sanitizedData.startingCity = sanitizeString(body.startingCity, 100);
      sanitizedData.adults = typeof body.adults === "number" ? Math.min(Math.max(1, body.adults), 50) : 2;
      sanitizedData.childrenCount = typeof body.childrenCount === "number" ? Math.min(Math.max(0, body.childrenCount), 30) : 0;
      sanitizedData.seniorCount = typeof body.seniorCount === "number" ? Math.min(Math.max(0, body.seniorCount), 30) : 0;
      sanitizedData.interests = Array.isArray(body.interests)
        ? body.interests.map((i) => sanitizeString(i, 80)).slice(0, 15)
        : [];
      sanitizedData.pace = sanitizeString(body.pace, 100);
      sanitizedData.stayPreference = sanitizeString(body.stayPreference, 100);
      sanitizedData.vehiclePreference = sanitizeString(body.vehiclePreference, 100);
      sanitizedData.budgetRange = sanitizeString(body.budgetRange, 100);
      sanitizedData.specialWishes = sanitizeString(body.specialWishes, 1000);
      sanitizedData.accessibilityNotes = sanitizeString(body.accessibilityNotes, 1000);
    } else if (enquiryType === "vehicle_hire") {
      sanitizedData.routeName = sanitizeString(body.routeName, 150);
      sanitizedData.vehicleType = sanitizeString(body.vehicleType, 50);
      sanitizedData.days = typeof body.days === "number" ? Math.min(Math.max(1, body.days), 60) : 5;
      sanitizedData.startDate = sanitizeString(body.startDate, 30);
      sanitizedData.specialRequests = sanitizeString(body.specialRequests, 1000);
    } else if (enquiryType === "contact_message") {
      sanitizedData.subject = sanitizeString(body.subject, 100);
      sanitizedData.message = sanitizeString(body.message, 2000);
    }

    const testBot = process.env.NODE_ENV === "development" && process.env.DVT_BOTID_TEST === "BAD-BOT";
    let verification;
    try {
      verification = await checkBotId({
        advancedOptions: { checkLevel: "basic" },
        ...(testBot ? { developmentOptions: { bypass: "BAD-BOT" } } : {}),
      });
    } catch {
      return json({ success: false, error: "Verification is temporarily unavailable. Please try again." }, { status: 503 });
    }
    if (verification.isBot !== false) {
      return json({ success: false, error: "Couldn’t verify the submission. Please refresh and try again." }, { status: 403 });
    }

    const submissionId = typeof body.submissionId === "string" && /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(body.submissionId)
      ? body.submissionId.toLowerCase()
      : randomUUID();
    const attemptKey = createHash("sha256")
      .update(JSON.stringify([submissionId, enquiryType, sanitizedData]))
      .digest("hex");
    const result = await recordOnce(attemptKey, enquiryType, sanitizedData);
    if (!result) {
      return json({ success: false, error: "We couldn’t confirm receipt. Please try again or contact our team." }, { status: 503 });
    }
    return json({ success: true, ...result }, { status: 201 });
  } catch (error) {
    // Sanitize server-side error logging: never log sensitive request payloads
    console.error("Enquiry API internal processing error:", error.message);
    return json(
      { success: false, error: "An unexpected error occurred. Please try again or contact us via WhatsApp." },
      { status: 500 }
    );
  }
}

export async function GET(request) {
  try {
    // A reference is a receipt number, never an access credential.
    if (!(await verifyAdminRequest(request))) {
      return json({ success: false, error: "Admin authentication required." }, { status: 401 });
    }

    const enquiries = await fetchBookingsFromGoogleSheet();
    if (!Array.isArray(enquiries)) {
      return json({ success: false, error: "The enquiry register is temporarily unavailable." }, { status: 503 });
    }
    const ref = new URL(request.url).searchParams.get("ref")?.trim().toLowerCase();
    if (ref) {
      const enquiry = enquiries.find((row) =>
        [row.reference, row.id].some((value) => typeof value === "string" && value.toLowerCase() === ref)
      );
      return enquiry
        ? json({ success: true, enquiry })
        : json({ success: false, error: "Enquiry not found." }, { status: 404 });
    }

    return json({ success: true, total: enquiries.length, enquiries, source: "google_sheets" });
  } catch {
    return json({ success: false, error: "Failed to retrieve enquiries data." }, { status: 500 });
  }
}
