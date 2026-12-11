/*
 * Site-wide settings. Edit here — no other file needs to change.
 */
window.ELITE_CONFIG = {
  // Insurance partner name, shown in the unlock form. "" = generic wording ("your insurer").
  partnerName: "",

  // Seconds after page load before the unlock form opens (first visit in a session).
  unlockDelaySeconds: 4,

  // Serverless endpoint that verifies the policy and returns the voucher code.
  validateEndpoint: "/.netlify/functions/validate-policy",

  // Only used when the page is opened without the Netlify function (e.g. double-clicking index.html).
  allowDemoFallback: true,

  company: {
    legalName: "FITPASS ELITE BRANDS PRIVATE LIMITED",
    cin: "U86900DL2024PTC435604",
    gstin: "07AAGCF0411K1ZX",
    address: "First Floor, Plot No. 02, Block 3E, Jhandewalan Extension, New Delhi, Delhi 110055",
    contactPerson: "Elite Brands Representative",
    email: "care@elitebrands.co.in",
  },
};
