import { getEngine, hasEngine } from "../lib/calculators/client-engine-registry.ts";
import type { EngineResult } from "../lib/calculators/irr.ts";

const CURRENCY_SYMBOLS: Record<string, string> = {
  USD: "$",
  PKR: "₨",
  EUR: "\u20AC",
  GBP: "\u00A3",
  CAD: "CA$",
  AUD: "A$",
  INR: "\u20B9",
  AED: "\u062F.\u0625",
};

const toNumber = (value: unknown): number => {
  const n = Number(value);
  return isNaN(n) ? 0 : n;
};

const getCurrencyCode = (root: HTMLElement): string => {
  const el = root.querySelector<HTMLSelectElement>('select[data-field="currency"]');
  return el ? el.value.trim().toUpperCase() : "USD";
};

const getCurrencySymbol = (code: string): string =>
  CURRENCY_SYMBOLS[code] || code;

const updateCurrencyPrefixes = (root: HTMLElement): void => {
  const currency = getCurrencyCode(root);
  const symbol = getCurrencySymbol(currency);
  const inputWraps = root.querySelectorAll<HTMLElement>(
    '.generic-input-wrap[data-field-type="number"][data-prefix]'
  );
  inputWraps.forEach((wrap) => {
    const fieldId = wrap.parentElement?.getAttribute("data-field-label");
    if (!fieldId) return;
    const field = root.querySelector<HTMLInputElement>(`[data-field="${fieldId}"]`);
    if (!field) return;
    const isPercentField = wrap.dataset.suffix === "%";
    if (!isPercentField) {
      wrap.dataset.prefix = symbol;
    }
  });
};

const gatherInputs = (root: HTMLElement, engineSlug: string): Record<string, unknown> => {
  const inputs: Record<string, unknown> = {};
  inputs.currency = getCurrencyCode(root);

  if (engineSlug === "irr") {
    const cashFlows: number[] = [];
    const initialField = root.querySelector<HTMLInputElement>('[data-field="initialCashFlow"]');
    if (initialField) {
      cashFlows.push(toNumber(initialField.value));
    }
    for (let i = 0; i < 40; i++) {
      const field = root.querySelector<HTMLInputElement>(`[data-field="cashFlow${i}"]`);
      if (!field) break;
      const val = field.value;
      if (val === "" || val === undefined || val === null) continue;
      cashFlows.push(toNumber(val));
    }
    inputs.cashFlows = cashFlows;

    const discountField = root.querySelector<HTMLInputElement>('[data-field="discountRate"]');
    if (discountField) {
      inputs.discountRate = toNumber(discountField.value);
    }
  }

  return inputs;
};

const renderResult = (root: HTMLElement, result: EngineResult) => {
  const resultValue = root.querySelector<HTMLElement>("[data-result]");
  const resultLabel = root.querySelector<HTMLElement>("[data-result-label]");
  const resultNote = root.querySelector<HTMLElement>("[data-result-note]");
  const resultTable = root.querySelector<HTMLElement>("[data-result-table]");
  const warningEl = root.querySelector<HTMLElement>("[data-result-warning]");

  if (resultValue) resultValue.textContent = result.mainResult.value;
  if (resultLabel) resultLabel.textContent = result.mainResult.title;
  if (resultNote) resultNote.textContent = result.mainResult.helper;

  if (resultTable) {
    resultTable.hidden = result.resultRows.length === 0;
    const existingRows = resultTable.querySelectorAll(".generic-result-row");
    existingRows.forEach((row) => row.remove());

    result.resultRows.forEach((row) => {
      const rowEl = document.createElement("div");
      rowEl.className = "generic-result-row";
      if (row.highlight) rowEl.classList.add("is-highlight");
      const labelSpan = document.createElement("span");
      labelSpan.className = "generic-result-row-label";
      labelSpan.textContent = row.label;
      const valueStrong = document.createElement("strong");
      valueStrong.className = "generic-result-row-value";
      valueStrong.textContent = row.value;
      rowEl.appendChild(labelSpan);
      rowEl.appendChild(valueStrong);
      resultTable.appendChild(rowEl);
    });
  }

  if (warningEl) {
    if (result.warnings.length > 0 || result.errors.length > 0) {
      warningEl.hidden = false;
      const messages = [...result.warnings, ...result.errors];
      warningEl.textContent = messages.join(". ");
    } else {
      warningEl.hidden = true;
    }
  }
};

const onInputChange = (engineSlug: string, root: HTMLElement) => {
  const inputs = gatherInputs(root, engineSlug);
  const engine = getEngine(engineSlug);
  if (!engine) return;
  const result = engine(inputs);
  renderResult(root, result);
};

const onCurrencyChange = (engineSlug: string, root: HTMLElement) => {
  updateCurrencyPrefixes(root);
  onInputChange(engineSlug, root);
};

const setupEngineCalculator = () => {
  const root = document.querySelector<HTMLElement>("[data-generic-calculator]");
  if (!root) return;

  const rawEngine = root.dataset.engine;
  if (!rawEngine) return;
  let engineSlug = "";
  try {
    const parsed = JSON.parse(rawEngine);
    engineSlug = parsed.slug || "";
  } catch {
    return;
  }
  if (!engineSlug || !hasEngine(engineSlug)) return;

  updateCurrencyPrefixes(root);

  const currencySelect = root.querySelector<HTMLSelectElement>('select[data-field="currency"]');
  if (currencySelect) {
    currencySelect.addEventListener("change", () => onCurrencyChange(engineSlug, root));
  }

  const fieldSelector = "input[data-field], select[data-field]";
  const fields = root.querySelectorAll<HTMLElement>(fieldSelector);

  const handler = () => onInputChange(engineSlug, root);

  fields.forEach((field) => {
    if (field === currencySelect) return;
    field.addEventListener("input", handler);
    field.addEventListener("change", handler);
  });

  handler();
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", setupEngineCalculator);
} else {
  setupEngineCalculator();
}
