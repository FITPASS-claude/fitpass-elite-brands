# Elite Brands by FITPASS

The policyholder benefits website for **FITPASS Elite Brands Private Limited**. It's a static site with one Netlify Function and has no build step.

**Customer flow:** the visitor lands on the page → the unlock form opens after 4 seconds (full name, policy number, mobile) → the policy is verified on the server → the Elite code is shown with a copy button → the visitor clicks **Get code** on any brand → the brand's website opens in a new tab and the code is copied and shown.

Partner brands: FITPASS, Stoga, Salt Theory and BFF (Best For Fitness).

## Project structure

```
index.html                              Landing page, offers, unlock + code modals
privacy.html, terms.html                Legal pages (DRAFT: get them legally reviewed)
assets/css/styles.css                   Styling
assets/js/config.js                     Partner name, popup delay, company details
assets/js/brands.js                     Brands & offers  ← edit offers here
assets/js/app.js                        Behaviour
assets/img/                             Elite Brands logo, favicon, brand logos
netlify/functions/validate-policy.mjs   Policy check, Google Sheet logging, returns code
netlify/functions/brand-codes.mjs       Optional per-brand codes (server-side only)
google-sheet/Code.gs                    Apps Script that writes each unlock to a Google Sheet
netlify.toml                            Netlify config + security headers
```

## Deploy on Netlify (one-time)

1. Netlify → **Add new site → Import an existing project → GitHub**, then choose this repo.
   Leave the build command empty and set the publish directory to `.`. Click **Deploy**.
2. **Site configuration → Environment variables**:

   | Variable | Value |
   |---|---|
   | `VOUCHER_CODE` | Code shown to verified customers (dummy default: `FPELITE26`) |
   | `LEAD_WEBHOOK_URL` | Google Apps Script web-app URL (see below) |
   | `LEAD_WEBHOOK_SECRET` | Same secret as in `google-sheet/Code.gs` |
   | `PARTNER_API_URL` | Insurer verification endpoint. **Leave unset = TEST MODE** |
   | `PARTNER_API_KEY` | Insurer API key |

3. **Domain management → Add a domain**: add your domain and follow Netlify's DNS steps. HTTPS is automatic.

## Google Sheet logging

1. Create a Google Sheet, open **Extensions → Apps Script**, and paste in `google-sheet/Code.gs`.
2. Change `SECRET` to a long random string.
3. Go to **Deploy → New deployment → Web app**. Set *Execute as: Me* and *Access: Anyone*, then copy the URL.
4. Add `LEAD_WEBHOOK_URL` and `LEAD_WEBHOOK_SECRET` in Netlify, then redeploy.
   Each verified unlock is added as a row: timestamp (IST), name, policy number, mobile, status, code.

## Test mode

While `PARTNER_API_URL` is unset, any properly formatted policy number is accepted. A policy number containing `INVALID` shows the error state.
Opening `index.html` directly from your computer (without Netlify) shows the demo code `ELITE-DEMO`.

## Common edits

- **Offers, validity, brand URLs:** `assets/js/brands.js`.
- **Brand-specific codes:** `netlify/functions/brand-codes.mjs`.
- **Insurer name in the form:** `partnerName` in `assets/js/config.js`.
- **Live insurer API:** adjust `verifyWithPartner()` in `validate-policy.mjs` to their spec.

Codes never appear in the front-end code. They're returned only after verification.
