/*
 * FITPASS Elite Brands — brand & offer catalogue
 * ------------------------------------------------------------------
 * Offer wording and validity dates below are PLACEHOLDERS: confirm with each brand.
 *
 * Fields
 *   id          unique slug (also used for brand-specific codes on the server)
 *   name        brand name
 *   category    key from CATEGORIES
 *   logo        path to logo (transparent PNG/SVG works best)
 *   url         page the customer is sent to in order to redeem
 *   offer       big headline value, e.g. "30% off"
 *   offerTitle  what the value applies to
 *   detail      one-line description / conditions
 *   validTill   shown on the card
 *   tint        soft background for the logo band (keep it light)
 *   badge       small label on the card ("Exclusive", "New launch", …)
 */
window.CATEGORIES = {
  fitness:   "Fitness",
  gear:      "Fitness Gear",
  recovery:  "Recovery",
  nutrition: "Nutrition",
};

window.BRANDS = [
  {
    id: "fitpass",
    name: "FITPASS",
    category: "fitness",
    logo: "assets/img/brands/fitpass.svg",
    url: "https://fitpass.co.in/",
    offer: "30% off",
    offerTitle: "FITPASS memberships",
    detail: "One membership for 12,000+ gyms & studios across 150+ cities, plus AI coaching and nutrition plans.",
    validTill: "31 Mar 2027",
    tint: "#FBEFEE",
    badge: "Exclusive",
  },
  {
    id: "stoga",
    name: "Stoga",
    category: "gear",
    logo: "assets/img/brands/stoga.svg",
    url: "https://stoga.fit/",
    offer: "20% off",
    offerTitle: "premium fitness gear",
    detail: "QUICKSHIFT PRO, lever belts and strength, yoga & home-workout accessories.",
    validTill: "31 Mar 2027",
    tint: "#F1F3F1",
    badge: "Exclusive",
  },
  {
    id: "salt-theory",
    name: "Salt Theory",
    category: "recovery",
    logo: "assets/img/brands/salt-theory.svg",
    url: "https://mysalttheory.com/",
    offer: "25% off",
    offerTitle: "the magnesium recovery range",
    detail: "Recovery lotion, body wash and spray powered by fast-absorbing magnesium.",
    validTill: "31 Mar 2027",
    tint: "#EEF1F6",
    badge: "Exclusive",
  },
  {
    id: "bff",
    name: "BFF — Best For Fitness",
    category: "nutrition",
    logo: "assets/img/brands/bff.svg",
    url: "https://bestforfitness.in/",
    offer: "15% off",
    offerTitle: "your first BFF order",
    detail: "Farm-sourced makhana snacks — healthy snacking without compromising on taste.",
    validTill: "31 Mar 2027",
    tint: "#FDF5E7",
    badge: "New launch",
  },
];
