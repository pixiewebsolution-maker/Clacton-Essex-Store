/**
 * Store-wide settings. Anything marked TODO needs the shop's real details before launch.
 */
export const site = {
  name: "Clacton Essex Store's",
  legalName: "Clacton Essex Store's Ltd",
  tagline: "Friend & Partner",
  established: 2023,
  description:
    "Asian groceries, cookware, kitchen appliances and footwear from our shop in Clacton-on-Sea. Order online for local delivery or free click and collect.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",

  phone: "+44 7442 322362",
  phoneHref: "tel:+447442322362",
  whatsapp: "447442322362", // international format, digits only
  email: "maneshuk@outlook.com",
  address: { line1: "74 St. Osyth Road", city: "Clacton-on-Sea", county: "Essex", postcode: "CO15 3BU", country: "United Kingdom" },
  company: {
    number: "15032591", // Companies House registration
    vat: "GB456432781",
    eori: "GB456432781000",
  },
  // TODO: confirm opening hours with the shop
  hours: [
    { days: "Monday to Saturday", time: "9am to 9pm" },
    { days: "Sunday", time: "10am to 6pm" },
  ],
  social: { facebook: "#", instagram: "#", tiktok: "#" },

  currency: "GBP",
  locale: "en-GB",
} as const;

/** The shop's message for the season. It shows only while the Christmas theme is on. */
export const SEASON_CAPTION = "Enjoy your Christmas and New Year shopping this festive season with the Clacton digital platform";

/** Delivery & fulfilment rules, server re-checks these at checkout. */
export const delivery = {
  freeThreshold: 40, // free local delivery over £40
  fee: 3.99,
  minimumOrder: 15,
  // Postcode areas served for home delivery (outward code prefixes). Collection is always available.
  areas: ["CO"],
  slots: ["9am to 12pm", "12pm to 3pm", "3pm to 6pm", "6pm to 9pm"],
  leadDays: 1,
} as const;

/**
 * Which products appear in "Enjoy soon", by the number of days left before their date.
 * `from` leaves out products that are too close to their date. TODO: confirm these with the shop.
 */
export const enjoySoon = {
  useBy: { from: 2, to: 5 },
  bestBefore: { from: 7, to: 60 },
} as const;

export const nav = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/shop" },
  { label: "Kitchen", href: "/category/kitchenware" },
  { label: "Footwear", href: "/category/footwear" },
  { label: "Brands", href: "/brands" },
  { label: "Wholesale", href: "/wholesale" },
  { label: "Offers", href: "/deals" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
] as const;
