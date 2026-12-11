/**
 * POST /.netlify/functions/validate-policy
 * Body: { name, policyNumber, mobile }
 *
 * 1. Validates the input.
 * 2. Checks the policy with the insurance partner's API (or runs in TEST MODE if
 *    PARTNER_API_URL is not set).
 * 3. Optionally logs the lead to a webhook (Google Sheet / CRM / Zapier).
 * 4. Returns the voucher code(s). Codes live only on the server, never in the browser bundle.
 *
 * Environment variables (Netlify → Site configuration → Environment variables):
 *   VOUCHER_CODE        Code shown to every verified customer (dummy default: FPELITE26)
 *   PARTNER_API_URL     Insurer's policy-verification endpoint. Unset = TEST MODE.
 *   PARTNER_API_KEY     Sent as "Authorization: Bearer <key>" to the partner API.
 *   LEAD_WEBHOOK_URL    Google Apps Script web-app URL that appends each verified submission
 *                       to your Google Sheet (see google-sheet/Code.gs).
 *   LEAD_WEBHOOK_SECRET Shared secret checked by the Apps Script, so only this site can write rows.
 */
import BRAND_CODES from "./brand-codes.mjs";

const json = (status, body) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });

const RULES = {
  name: /^[\p{L}][\p{L} .'-]{1,79}$/u,
  policyNumber: /^[A-Z0-9][A-Z0-9\/\- ]{3,39}$/,
  mobile: /^[6-9]\d{9}$/,
};

async function verifyWithPartner({ name, policyNumber, mobile }) {
  const url = process.env.PARTNER_API_URL;

  // ---------- TEST MODE ----------
  // No partner API configured yet: every well-formed policy is accepted,
  // except ones containing "INVALID" (so you can test the error state).
  if (!url) return { valid: !policyNumber.includes("INVALID"), testMode: true };

  // ---------- LIVE MODE ----------
  // Adjust the request/response mapping below to match the partner's API spec.
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  try {
    const res = await fetch(url, {
      method: "POST",
      signal: ctrl.signal,
      headers: {
        "Content-Type": "application/json",
        ...(process.env.PARTNER_API_KEY ? { Authorization: `Bearer ${process.env.PARTNER_API_KEY}` } : {}),
      },
      body: JSON.stringify({ policyNumber, mobile, name }),
    });
    if (!res.ok) throw new Error(`Partner API responded ${res.status}`);
    const data = await res.json();
    // Expecting something like { valid: true } or { status: "ACTIVE" }
    const valid = data.valid === true || String(data.status || "").toUpperCase() === "ACTIVE";
    return { valid, testMode: false };
  } finally {
    clearTimeout(timer);
  }
}

async function logLead(payload) {
  const hook = process.env.LEAD_WEBHOOK_URL;
  if (!hook) return;
  try {
    await fetch(hook, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
  } catch (e) {
    console.error("Lead webhook failed:", e.message);
  }
}

export default async (req) => {
  if (req.method !== "POST") return json(405, { ok: false, message: "Method not allowed." });

  let body;
  try { body = await req.json(); } catch { return json(400, { ok: false, message: "Invalid request." }); }

  // Honeypot: bots fill hidden fields. Pretend failure without detail.
  if (body.company) return json(400, { ok: false, message: "We couldn't verify this policy." });

  const name = String(body.name || "").trim().replace(/\s+/g, " ");
  const policyNumber = String(body.policyNumber || "").trim().toUpperCase();
  const mobile = String(body.mobile || "").replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "");

  if (!RULES.name.test(name)) return json(422, { ok: false, message: "Please enter your full name." });
  if (!RULES.policyNumber.test(policyNumber)) return json(422, { ok: false, message: "Please enter a valid policy number." });
  if (!RULES.mobile.test(mobile)) return json(422, { ok: false, message: "Enter a valid 10-digit Indian mobile number." });

  let result;
  try {
    result = await verifyWithPartner({ name, policyNumber, mobile });
  } catch (e) {
    console.error("Verification error:", e.message);
    return json(502, { ok: false, message: "We couldn't verify your policy right now. Please try again in a few minutes." });
  }

  if (!result.valid) {
    return json(403, {
      ok: false,
      message: "We couldn't find an active policy with these details. Please check your policy number and mobile, or contact care@elitebrands.co.in.",
    });
  }

  await logLead({
    timestamp: new Date().toISOString(),
    name,
    policyNumber,
    mobile,
    status: result.testMode ? "verified (test mode)" : "verified",
    code: process.env.VOUCHER_CODE || "FPELITE26",
    secret: process.env.LEAD_WEBHOOK_SECRET || "",
  });

  return json(200, {
    ok: true,
    code: process.env.VOUCHER_CODE || "FPELITE26",
    brandCodes: BRAND_CODES,
    testMode: result.testMode,
  });
};
