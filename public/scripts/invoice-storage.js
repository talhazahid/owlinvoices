import { calculateLineAmount, calculateTaxAmount } from "./invoice-calculations.js?v=20260803a";
import { getInvoiceCurrencyCode } from "./invoice-persistence.js?v=20260804a";

const DRAFT_STORE_KEY = "invos.invoice.drafts.v2";
const ACTIVE_DRAFT_KEY = "invos.invoice.active.v2";
const INVOICE_SEQUENCE_KEY = "invos.invoice.sequence.v1";
const GOOGLE_SESSION_KEY = "invos.google.session";

export function createDraft(initialState, options = {}) {
  const store = readDraftStore();
  const id = options.id || crypto.randomUUID();
  const now = new Date().toISOString();

  store[id] = {
    id,
    state: clone(options.state || initialState),
    remoteMeta: options.remoteMeta ? clone(options.remoteMeta) : null,
    createdAt: now,
    updatedAt: now
  };

  writeDraftStore(store);
  setActiveDraftId(id);
  return clone(store[id]);
}

export function getDraft(id) {
  const store = readDraftStore();
  return store[id] ? clone(store[id]) : null;
}

export function saveDraft(record) {
  const store = readDraftStore();
  const existing = store[record.id];
  const now = new Date().toISOString();

  store[record.id] = {
    id: record.id,
    state: clone(record.state),
    remoteMeta: record.remoteMeta ? clone(record.remoteMeta) : null,
    createdAt: existing?.createdAt || record.createdAt || now,
    updatedAt: record.updatedAt || now
  };

  writeDraftStore(store);
  setActiveDraftId(record.id);
  return clone(store[record.id]);
}

export function deleteDraft(id) {
  const store = readDraftStore();
  delete store[id];
  writeDraftStore(store);

  if (getActiveDraftId() === id) {
    const next = Object.values(store)
      .sort((left, right) => new Date(right.updatedAt) - new Date(left.updatedAt))
      .at(0);
    setActiveDraftId(next?.id || "");
  }
}

export function listDrafts() {
  return Object.values(readDraftStore())
    .sort((left, right) => new Date(right.updatedAt) - new Date(left.updatedAt))
    .map((draft) => clone(draft));
}

export function findDraftByRemoteId(remoteId) {
  return listDrafts().find((draft) => draft.remoteMeta?.id === remoteId) || null;
}

export function getActiveDraftId() {
  return localStorage.getItem(getActiveDraftKey()) || "";
}

export function setActiveDraftId(id) {
  const key = getActiveDraftKey();
  if (!id) {
    localStorage.removeItem(key);
    return;
  }

  localStorage.setItem(key, id);
}

export function clearCurrentUserDrafts() {
  localStorage.removeItem(getDraftStoreKey());
  localStorage.removeItem(getActiveDraftKey());
}

export function allocateNextInvoiceNumber() {
  const key = getInvoiceSequenceKey();
  const nextValue = readInvoiceSequenceValue();
  localStorage.setItem(key, String(nextValue + 1));
  return formatInvoiceNumber(nextValue);
}

export function peekNextInvoiceNumber() {
  return formatInvoiceNumber(readInvoiceSequenceValue());
}

export function buildDraftSummary(record) {
  const items = Array.isArray(record.state?.items) ? record.state.items : [];
  const subtotal = items.reduce((sum, item) => sum + calculateLineAmount(item, record.state), 0);
  const taxTotal = items.reduce((sum, item) => sum + calculateTaxAmount(item, record.state), 0);
  const grandTotal = roundMoney(subtotal + taxTotal);
  const clientCompany = record.state?.client?.company || "Customer";
  const invoiceNumber = record.state?.meta?.invoiceNumber || "INV-001";
  const derivedTitle = `${clientCompany} ${invoiceNumber}`.trim();

  return {
    id: record.id,
    title: record.state?.title || derivedTitle || "INVOICE",
    invoiceNumber,
    clientCompany,
    invoiceDate: record.state?.meta?.invoiceDate || "",
    dueDate: record.state?.meta?.dueDate || "",
    grandTotal,
    currencyCode: getInvoiceCurrencyCode(record.state),
    remoteMeta: record.remoteMeta || null,
    updatedAt: record.updatedAt,
    createdAt: record.createdAt
  };
}

export function isSeedDraftRecord(record) {
  if (!record?.state || record?.remoteMeta?.id) {
    return false;
  }

  const state = record.state;
  if (state.savedManually === true) {
    return false;
  }

  const company = state.company || {};
  const client = state.client || {};
  const items = Array.isArray(state.items) ? state.items : [];
  const paymentMethods = Array.isArray(state.paymentMethods) ? state.paymentMethods : [];
  const hiddenColumns = Array.isArray(state.hiddenColumns) ? state.hiddenColumns : [];
  const customColumns = Array.isArray(state.customColumns) ? state.customColumns : [];
  const adjustments = Array.isArray(state.adjustments) ? state.adjustments : [];

  if (
    String(state.title || "").trim() !== "Invoice" ||
    String(company.name || "").trim() !== "My Brand Name" ||
    String(company.owner || "").trim() !== "Your Name" ||
    String(company.address || "").trim() !== "123 Business Avenue" ||
    String(company.country || "").trim() !== "United States" ||
    String(client.company || "").trim() !== "Customer Name" ||
    String(client.address || "").trim() !== "456 Client Street" ||
    String(client.country || "").trim() !== "United States" ||
    String(state.notes || "").trim() !== "Thank you for your business." ||
    String(state.terms || "").trim() !== "Payment due within 14 days." ||
    String(state.logo || "").trim() !== ""
  ) {
    return false;
  }

  if (paymentMethods.length > 0 || hiddenColumns.length > 0 || customColumns.length > 0) {
    return false;
  }

  const hasMeaningfulAdjustment = adjustments.some((adjustment) => {
    const value = Number(adjustment?.value || 0);
    return Number.isFinite(value) && value !== 0;
  });
  if (hasMeaningfulAdjustment) {
    return false;
  }

  if (items.length !== 2) {
    return false;
  }

  const [first, second] = items;
  return (
    String(first?.description || "").trim() === "Brand strategy sprint" &&
    Number(first?.quantity || 0) === 1 &&
    Number(first?.rate || 0) === 1200 &&
    Number(first?.tax || 0) === 0 &&
    String(second?.description || "").trim() === "UI invoice template design" &&
    Number(second?.quantity || 0) === 2 &&
    Number(second?.rate || 0) === 450 &&
    Number(second?.tax || 0) === 5
  );
}

export function reconcileRemoteDrafts(remoteInvoices) {
  const store = readDraftStore();
  const remoteIds = new Set(
    (Array.isArray(remoteInvoices) ? remoteInvoices : [])
      .map((entry) => String(entry?.id || "").trim())
      .filter(Boolean)
  );

  let changed = false;
  Object.keys(store).forEach((draftId) => {
    const draft = store[draftId];
    const remoteId = String(draft?.remoteMeta?.id || "").trim();
    if (remoteId && !remoteIds.has(remoteId)) {
      delete store[draftId];
      changed = true;
    }
  });

  if (changed) {
    writeDraftStore(store);
  }
}

export function buildHostedInvoiceUrl(publicToken, origin = window.location.origin) {
  return `${origin}/invoice?token=${encodeURIComponent(publicToken)}`;
}

export function buildEditInvoiceUrl(record, origin = window.location.origin) {
  const url = new URL(`${origin}${getEditorPathForCurrentUser()}`);
  url.searchParams.set("draft", record.id);

  if (record.remoteMeta?.id) {
    url.searchParams.set("invoice", record.remoteMeta.id);
  }

  if (record.remoteMeta?.editToken) {
    url.searchParams.set("editToken", record.remoteMeta.editToken);
  }

  if (record.remoteMeta?.publicToken) {
    url.searchParams.set("publicToken", record.remoteMeta.publicToken);
  }

  return url.toString();
}

function getEditorPathForCurrentUser() {
  try {
    const raw = localStorage.getItem(GOOGLE_SESSION_KEY);
    if (!raw) return "/create-an-invoice-free";
    const session = JSON.parse(raw);
    const email = typeof session?.email === "string" ? session.email.trim() : "";
    const accessToken = typeof session?.accessToken === "string" ? session.accessToken.trim() : "";
    return email || accessToken ? "/dashboard" : "/create-an-invoice-free";
  } catch {
    return "/create-an-invoice-free";
  }
}

function readDraftStore() {
  try {
    const raw = localStorage.getItem(getDraftStoreKey());
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeDraftStore(store) {
  localStorage.setItem(getDraftStoreKey(), JSON.stringify(store));
}

function getDraftStoreKey() {
  return `${DRAFT_STORE_KEY}.${getStorageScope()}`;
}

function getActiveDraftKey() {
  return `${ACTIVE_DRAFT_KEY}.${getStorageScope()}`;
}

function getInvoiceSequenceKey() {
  return `${INVOICE_SEQUENCE_KEY}.${getStorageScope()}`;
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

function readInvoiceSequenceValue() {
  const key = getInvoiceSequenceKey();

  try {
    const raw = localStorage.getItem(key);
    const parsed = Number.parseInt(String(raw || ""), 10);
    if (Number.isFinite(parsed) && parsed > 0) {
      return parsed;
    }
  } catch {
    // Ignore broken sequence values and rebuild from local drafts.
  }

  const derived = deriveNextInvoiceSequenceFromDrafts();
  localStorage.setItem(key, String(derived));
  return derived;
}

function deriveNextInvoiceSequenceFromDrafts() {
  const drafts = Object.values(readDraftStore());
  const maxValue = drafts.reduce((max, draft) => {
    const invoiceNumber = String(draft?.state?.meta?.invoiceNumber || "");
    const match = invoiceNumber.match(/^INV-(\d+)$/i);
    if (!match) {
      return max;
    }

    const value = Number.parseInt(match[1], 10);
    return Number.isFinite(value) ? Math.max(max, value) : max;
  }, 0);

  return maxValue + 1;
}

function formatInvoiceNumber(value) {
  return `INV-${String(value).padStart(3, "0")}`;
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function roundMoney(value) {
  return Math.round((Number(value || 0) + Number.EPSILON) * 100) / 100;
}
