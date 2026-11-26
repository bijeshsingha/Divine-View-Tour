// Starts a local app with a synthetic Sheet and no real delivery credentials.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { setTimeout as delay } from "node:timers/promises";

const rows = [];
let requests = 0;
let sheetMode = "success";
const sheet = createServer(async (req, res) => {
  requests++;
  res.setHeader("Content-Type", "application/json");
  if (req.method === "GET") return res.end(JSON.stringify({ success: true, enquiries: rows }));
  const payload = JSON.parse(Buffer.concat(await Array.fromAsync(req)).toString());
  if (sheetMode === "http-error") res.statusCode = 502;
  if (sheetMode !== "success") return res.end(JSON.stringify({ status: sheetMode === "http-error" ? "success" : "error" }));
  rows.push(payload);
  res.end(JSON.stringify({ status: "success", reference: payload.reference, serialNumber: rows.length }));
});
await new Promise((resolve) => sheet.listen(0, "127.0.0.1", resolve));
const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !/^(SMTP_|ENABLE_FORMSUBMIT|BOOKING_NOTIFICATION_EMAIL|GOOGLE_SHEETS_|VERCEL|NODE_ENV|ADMIN_)/.test(key)));
const password = randomUUID();
const mode = process.argv[2] || "human";
const port = process.argv[3] || "39841";
const app = spawn(process.execPath, ["node_modules/next/dist/bin/next", "dev", "-H", "127.0.0.1", "-p", port], {
  stdio: "inherit",
  env: { ...env, GOOGLE_SHEETS_WEBHOOK_URL: `http://127.0.0.1:${sheet.address().port}`, ADMIN_PASSWORD: mode === "defaults" ? "" : password,
    DVT_BOTID_TEST: mode === "bot" ? "BAD-BOT" : "", NEXT_TELEMETRY_DISABLED: "1",
    SMTP_HOST: "", SMTP_USER: "", SMTP_PASS: "", ENABLE_FORMSUBMIT: "false", ADMIN_USERNAME: "admin", ADMIN_SESSION_SECRET: randomUUID() },
});
const base = `http://127.0.0.1:${port}`;
const req = (path, init) => fetch(base + path, { signal: AbortSignal.timeout(45000), ...init });
const post = (body, path = "/api/enquiries") => req(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
const enquiry = { type: "package", customerName: "Synthetic Traveller", phone: "+91 7000000191", email: "synthetic@example.com", utm_source: "fixture", packageTitle: "Synthetic test", submissionId: randomUUID() };

try {
  let ready;
  for (let n = 0; n < 60; n++) {
    ready = await req("/api/enquiries").catch(() => null);
    if (ready) break;
    if (app.exitCode !== null) break;
    await delay(500);
  }
  assert.equal(ready?.status, 401);
  const unverified = await req("/api/enquiries?ref=synthetic-only");
  assert.equal(unverified.status, 401);
  assert.match(unverified.headers.get("cache-control"), /no-store/);
  assert.equal(requests, 0);

  if (mode === "bot") {
    assert.equal((await post(enquiry)).status, 403);
    assert.equal(requests, 0);
  } else if (mode === "defaults") {
    assert.equal((await post({ username: "admin", password: "" }, "/api/admin/login")).status, 401);
    assert.equal(requests, 0);
  } else {
    assert.equal((await post({ ...enquiry, website_hp: "filled by synthetic bot" })).status, 403);
    assert.equal((await post(null)).status, 400);
    assert.equal((await post({ ...enquiry, notes: "x".repeat(17000) })).status, 413);
    assert.equal(requests, 0);

    for (const noWrite of ["http-error", "app-error"]) {
      sheetMode = noWrite;
      const failed = await post(enquiry);
      assert.equal(failed.status, 503);
      assert.equal((await failed.json()).success, false);
    }
    assert.equal(rows.length, 0);

    sheetMode = "success";
    const submissions = await Promise.all([post(enquiry), post(enquiry)]);
    for (const submission of submissions) assert.equal(submission.status, 201);
    const receipts = await Promise.all(submissions.map((result) => result.json()));
    assert.equal(receipts[0].reference, receipts[1].reference);
    assert.equal(rows.length, 1);
    assert.equal(rows[0].campaignSource, "fixture");
    assert.deepEqual(Object.keys(receipts[0]).sort(), ["reference", "serialNumber", "success"]);
    for (const type of ["contact_message", "custom_trip", "vehicle_hire", "international"]) {
      const contact = type === "international" ? { phone: "", preferredContact: "email" } : {};
      assert.equal((await post({ ...enquiry, ...contact, type })).status, 201, type);
    }

    const login = await post({ username: "admin", password }, "/api/admin/login");
    assert.equal(login.status, 200);
    const cookie = login.headers.get("set-cookie").split(";")[0];
    const admin = await req("/api/enquiries", { headers: { Cookie: cookie } });
    assert.equal((await admin.json()).total, 5);
    const exact = await req(`/api/enquiries?ref=${receipts[0].reference}`, { headers: { Cookie: cookie } });
    assert.equal((await exact.json()).enquiry.email, "synthetic@example.com");
    const fake = await req("/enquiry/received?ref=synthetic-only");
    assert.equal(fake.status, 200);
    assert.doesNotMatch(await fake.text(), /Request Successfully Received/);
  }
  console.log(`Enquiry tests passed (${mode})`);
} finally {
  app.kill("SIGTERM");
  sheet.close();
}
