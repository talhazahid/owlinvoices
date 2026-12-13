import { isStandaloneAmountMode } from "./invoice-calculations.js?v=20260803a";

const CURRENCY_DETAILS = {
  USD: { countryCode: "US", country: "United States", symbol: "$" },
  GBP: { countryCode: "GB", country: "United Kingdom", symbol: "\u00a3" },
  EUR: { countryCode: "DE", country: "Germany", symbol: "\u20ac" },
  PKR: { countryCode: "PK", country: "Pakistan", symbol: "Rs" },
  AED: { countryCode: "AE", country: "United Arab Emirates", symbol: "\u062f.\u0625" },
  INR: { countryCode: "IN", country: "India", symbol: "\u20b9" },
  CAD: { countryCode: "CA", country: "Canada", symbol: "$" },
  AUD: { countryCode: "AU", country: "Australia", symbol: "$" },
  SAR: { countryCode: "SA", country: "Saudi Arabia", symbol: "\u0631.\u0633" }
};

export function getInvoiceCurrencyCode(state) {
  const nestedCode = typeof state?.currency?.code === "string" ? state.currency.code : "";
  const flatCode = typeof state?.currencyCode === "string" ? state.currencyCode : "";
  return String(nestedCode || flatCode || "USD").trim().toUpperCase() || "USD";
}

export function buildCurrencyFromCode(code, fallback = {}) {
  const normalizedCode = String(code || "USD").trim().toUpperCase() || "USD";
  const details = CURRENCY_DETAILS[normalizedCode] || {};
  return {
    ...(details.countryCode || details.country || details.symbol ? details : {}),
    ...(fallback && typeof fallback === "object" ? fallback : {}),
    ...details,
    code: normalizedCode
  };
}

export function prepareInvoiceForApi(state) {
  const invoice = clone(state || {});
  const currencyCode = getInvoiceCurrencyCode(invoice);
  invoice.currencyCode = currencyCode;
  invoice.currency = buildCurrencyFromCode(currencyCode, invoice.currency);

  if (isStandaloneAmountMode(invoice)) {
    invoice.items = (Array.isArray(invoice.items) ? invoice.items : []).map((item) => {
      const enteredAmount = Number(item?.amount);
      const fallbackAmount = Number(item?.quantity || 0) * Number(item?.rate || 0);
      const amount = Number.isFinite(enteredAmount) ? enteredAmount : fallbackAmount;
      return {
        ...item,
        amount,
        quantity: 1,
        rate: amount,
        tax: 0
      };
    });
  }

  return invoice;
}

export function normalizeRemoteInvoiceState(remoteInvoice, baseState = {}) {
  const remote = clone(remoteInvoice || {});
  const base = clone(baseState || {});
  const merged = { ...base, ...remote };
  const remoteCurrencyCode = remote?.currency?.code || remote?.currencyCode;
  const currencyCode = String(remoteCurrencyCode || getInvoiceCurrencyCode(base) || "USD").trim().toUpperCase();

  merged.currencyCode = currencyCode;
  merged.currency = buildCurrencyFromCode(currencyCode, remote.currency || base.currency);

  merged.company = mergeParty(base.company, remote.company, ["name", "owner", "address", "country"]);
  merged.client = mergeParty(base.client, remote.client, ["company", "address", "country"]);

  if (!Array.isArray(remote.hiddenColumns) && Array.isArray(base.hiddenColumns)) {
    merged.hiddenColumns = [...base.hiddenColumns];
  }
  if (!Array.isArray(remote.hiddenSections) && Array.isArray(base.hiddenSections)) {
    merged.hiddenSections = [...base.hiddenSections];
  }

  if (isStandaloneAmountMode(merged)) {
    merged.items = (Array.isArray(merged.items) ? merged.items : []).map((item) => {
      const amount = Number(item?.amount);
      if (Number.isFinite(amount)) return { ...item, amount };
      const derivedAmount = Number(item?.quantity || 0) * Number(item?.rate || 0);
      return { ...item, amount: Number.isFinite(derivedAmount) ? derivedAmount : 0 };
    });
  }

  return merged;
}

function mergeParty(baseParty, remoteParty, fields) {
  const base = baseParty && typeof baseParty === "object" ? baseParty : {};
  const remote = remoteParty && typeof remoteParty === "object" ? remoteParty : {};
  const merged = { ...base, ...remote };
  fields.forEach((field) => {
    if (Object.prototype.hasOwnProperty.call(remote, field)) {
      merged[field] = String(remote[field] ?? "");
    } else if (Object.prototype.hasOwnProperty.call(base, field)) {
      merged[field] = String(base[field] ?? "");
    }
  });
  return merged;
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}
