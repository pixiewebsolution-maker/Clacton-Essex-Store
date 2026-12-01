/** UK formats shared by the checkout and the wholesale application form. */
export const UK_POSTCODE = /^([A-Z]{1,2}\d[A-Z\d]?)\s*(\d[A-Z]{2})$/i;
export const UK_PHONE = /^(?:\+44\s?|0)(?:\d\s?){9,10}$/;
/** 9 digits, or 12 for a branch, with or without GB (or XI for Northern Ireland) */
export const UK_VAT = /^(?:GB|XI)?\d{9}(?:\d{3})?$/i;
