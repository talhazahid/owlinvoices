const PAYMENT_DETAILS_KEY = "invos.user.paymentDetails.v1";
const GOOGLE_SESSION_KEY = "invos.google.session";
const ALLOWED_TYPES = ["IBAN", "PayPal", "Wise", "Payoneer"];

export function listPaymentDetails() {
  try {
    const raw = localStorage.getItem(getPaymentDetailsKey());
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed
      .map((item) => normalizeEntry(item))
      .filter(Boolean);
  } catch {
    return [];
  }
}

export function savePaymentDetails(details) {
  const normalized = Array.isArray(details)
    ? details.map((item) => normalizeEntry(item)).filter(Boolean)
    : [];
  localStorage.setItem(getPaymentDetailsKey(), JSON.stringify(normalized));
  return normalized;
}

function normalizeEntry(item) {
  const type = String(item?.type || "").trim();
  const value = String(item?.value || "").trim();
  if (!ALLOWED_TYPES.includes(type) || !value) {
    return null;
  }
  return { type, value };
}

function getPaymentDetailsKey() {
  return `${PAYMENT_DETAILS_KEY}.${getStorageScope()}`;
}

function getStorageScope() {
  try {
    const raw = localStorage.getItem(GOOGLE_SESSION_KEY);
    if (!raw) return "guest";
    const session = JSON.parse(raw);
    const email = typeof session?.email === "string" ? session.email.trim().toLowerCase() : "";
    if (!email) return "guest";
    return `u:${encodeURIComponent(email)}`;
  } catch {
    return "guest";
  }
}
