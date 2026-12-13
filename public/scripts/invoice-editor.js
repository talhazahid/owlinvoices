import {
  allocateNextInvoiceNumber,
  buildHostedInvoiceUrl,
  createDraft,
  findDraftByRemoteId,
  getActiveDraftId,
  getDraft,
  listDrafts,
  peekNextInvoiceNumber,
  saveDraft,
  setActiveDraftId
} from "./invoice-storage.js?v=20260804b";
import { listPaymentDetails } from "./user-payment-details.js?v=20260530m";
import {
  buildInvoicePdfTableColumns,
  drawInvoicePdfColumnText
} from "./invoice-pdf-layout.js?v=20260731a";
import {
  calculateLineAmount as calculateInvoiceLineAmount,
  calculateTaxAmount as calculateInvoiceTaxAmount,
  isStandaloneAmountMode
} from "./invoice-calculations.js?v=20260803a";
import {
  normalizeRemoteInvoiceState,
  prepareInvoiceForApi
} from "./invoice-persistence.js?v=20260804a";

const API_BASE = window.__INVOS_API_BASE__ || "/api/v1";
const ASSET_VERSION = window.__INVOS_ASSET_VERSION__ || "1";

const workspace = document.querySelector("[data-invoice-workspace]");

if (workspace) {
  const initialState = readInitialState(workspace);
  const draftRecord = resolveDraft(initialState);
  const state = draftRecord.state;
  let draftId = draftRecord.id;
  let remoteMeta = draftRecord.remoteMeta;
  let hasPersistedDraft = draftRecord.persisted !== false;
  let invoiceNumberReserved = hasPersistedDraft;
  let invoiceNumberPreview =
    draftRecord.invoiceNumberPreview === true ? String(state?.meta?.invoiceNumber || "") : "";
  let draftCreatedAt = draftRecord.createdAt || new Date().toISOString();

  const canvas = workspace.querySelector(".invoice-editor-canvas");
  const templateSelector = workspace.querySelector(".invoice-template-selector-grid");
  const sidebar = workspace.querySelector("[data-sidebar]");
  const sidebarToggle = workspace.querySelector("[data-sidebar-toggle]");
  const logoInput = workspace.querySelector("[data-logo-input]");
  const logoImage = workspace.querySelector("[data-logo-image]");
  const logoBox = workspace.querySelector(".invoice-logo-upload");
  const removeLogoButton = workspace.querySelector("[data-remove-logo]");
  const accentBadge = workspace.querySelector("[data-accent-badge]");
  const subtotalNode = workspace.querySelector("[data-total-subtotal]");
  const grandNode = workspace.querySelector("[data-total-grand]");
  const lineItemsBody = workspace.querySelector("[data-line-items-body]");
  const lineItemsHeadRow = workspace.querySelector("[data-line-items-head-row]");
  const downloadButtons = workspace.querySelectorAll("[data-download-pdf]");
  const printButton = workspace.querySelector("[data-window-print]");
  const chargeRows = workspace.querySelectorAll("[data-charge-row]");
  const chargeValueInputs = workspace.querySelectorAll("[data-charge-value]");
  const chargeModeInputs = workspace.querySelectorAll("[data-charge-mode]");
  const chargeRemoveButtons = workspace.querySelectorAll("[data-charge-remove]");
  const addTaxButton = workspace.querySelector("[data-add-tax]");
  const taxShortcut = workspace.querySelector("[data-tax-shortcut]");
  const addDiscountButton = workspace.querySelector("[data-add-discount]");
  const discountShortcut = workspace.querySelector("[data-discount-shortcut]");
  const addShippingButton = workspace.querySelector("[data-add-shipping]");
  const shippingShortcut = workspace.querySelector("[data-shipping-shortcut]");
  const addVatButton = workspace.querySelector("[data-add-vat]");
  const vatShortcut = workspace.querySelector("[data-vat-shortcut]");
  const addColumnButton = workspace.querySelector("[data-add-column]");
  const currencySelect = workspace.querySelector("[data-currency-select]");
  const syncNote = workspace.querySelector("[data-sync-note]");
  const syncBadge = workspace.querySelector("[data-sync-badge]");
  const syncCopy = workspace.querySelector("[data-sync-copy]");
  const invoiceTitleBlock = workspace.querySelector("[data-invoice-title-block]");
  const shareLinkInput = workspace.querySelector("[data-share-link]");
  const copyShareButton = workspace.querySelector("[data-copy-share-link]");
  const openShareLink = workspace.querySelector("[data-open-share-link]");
  const openPaymentDetailsButton = workspace.querySelector("[data-open-payment-details]");
  const paymentDetailsModal = workspace.querySelector("[data-payment-details-modal]");
  const paymentDetailsList = workspace.querySelector("[data-payment-details-list]");
  const closePaymentDetailsButton = workspace.querySelector("[data-close-payment-details]");
  const paymentMethodsNode = workspace.querySelector("[data-payment-methods]");
  let transientLogoUrl = "";
  let currencySearchBuffer = "";
  let currencySearchTimer = null;
  const CHARGE_DEFAULTS = {
    tax: { key: "tax", label: "Tax", mode: "percent", value: 0, enabled: false, sign: 1 },
    discount: { key: "discount", label: "Discount", mode: "percent", value: 0, enabled: true, sign: -1 },
    shipping: { key: "shipping", label: "Shipping", mode: "amount", value: 0, enabled: false, sign: 1 },
    vat: { key: "vat", label: "VAT", mode: "percent", value: 0, enabled: false, sign: 1 }
  };
  const FALLBACK_COUNTRY_CURRENCY = [
    { country: "United States", code: "USD", symbol: "$", countryCode: "US" },
    { country: "Pakistan", code: "PKR", symbol: "Rs", countryCode: "PK" },
    { country: "United Kingdom", code: "GBP", symbol: "£", countryCode: "GB" },
    { country: "United Arab Emirates", code: "AED", symbol: "د.إ", countryCode: "AE" },
    { country: "India", code: "INR", symbol: "₹", countryCode: "IN" },
    { country: "Canada", code: "CAD", symbol: "$", countryCode: "CA" },
    { country: "Australia", code: "AUD", symbol: "$", countryCode: "AU" },
    { country: "Saudi Arabia", code: "SAR", symbol: "ر.س", countryCode: "SA" },
    { country: "Germany", code: "EUR", symbol: "€", countryCode: "DE" }
  ];

  const GOOGLE_SESSION_KEY = "invos.google.session";
  const MAX_CUSTOM_COLUMNS = 2;
  const requiresSignedInSession = window.location.pathname === "/dashboard";
  const sessionModal = createSessionExpiredModal();
  const saveToast = createSaveToast();
  let authPromptOpen = false;
  let authSessionExpired = false;

  start();

  async function start() {
    normalizeState();
    replaceRouteState();
    setSyncStatus("offline", "Checking API availability.");
    const apiAvailable = await pingApi();

    if (apiAvailable && remoteMeta?.id) {
      setSyncStatus("saving", "Restoring server invoice.");
      await hydrateFromRemote();
    } else if (apiAvailable) {
      setSyncStatus(
        "offline",
        shouldPersistCurrentDraft()
          ? "Draft is saved."
          : "Auto-save starts after you fill Bill To."
      );
    } else {
      setSyncStatus("offline", "Local mode is active. Your draft is safe in this browser.");
    }

    hydrate();
    document.documentElement.classList.remove("invoice-remote-loading");
    bindEditableText();
    bindEditableInputs();
    bindTemplateOptions();
    bindLineItemActions();
    bindColumnActions();
    bindChargeActions();
    bindThemeOptions();
    bindCurrencySelect();
    bindActions();
    bindOptionalSectionActions();
    bindPaymentDetailsActions();
    bindSidebarToggle();
    bindLogoUpload();
    persistDraft();
    updateShareLink();
    await hydrateCurrencyOptions();

    if (apiAvailable && canSyncCurrentDraft()) {
      setSyncStatus("saving", "Saving invoice.");
      const synced = await saveRemoteInvoice();
      if (!synced && authSessionExpired) {
        return;
      }
      setSyncStatus(
        synced ? "live" : "offline",
        synced
          ? "Connected. Changes are saved."
          : "Cloud save failed. Local copy is still available in this browser."
      );
    }

    if (apiAvailable && remoteMeta?.id) {
      setSyncStatus("live", "Connected to the server. Changes can be saved to PostgreSQL.");
    }
  }

  function hydrate() {
    if (!canvas || !subtotalNode || !grandNode || !lineItemsBody) {
      return;
    }

    canvas.dataset.template = state.template;
    canvas.dataset.theme = state.theme;
    if (accentBadge) {
      accentBadge.textContent = state.meta.invoiceNumber;
    }
    syncDerivedTitle();

    renderCustomColumnHeaders();
    updateMoneyColumnHeadings();
    syncAddColumnButtonState();

    // Update column visibility in headers
    workspace.querySelectorAll("th[data-col]").forEach((th) => {
      const col = th.dataset.col;
      th.classList.toggle("is-hidden", state.hiddenColumns.includes(col));
    });

    workspace.querySelectorAll("[data-bind]").forEach((element) => {
      const path = element.getAttribute("data-bind");
      if (!path) return;
      const value = getByPath(state, path);
      if (typeof value === "string") {
        renderEditableText(element, value);
      }
    });

    updateOptionalSections();
    renderPaymentMethods();

    workspace.querySelectorAll("[data-bind-input]").forEach((input) => {
      const path = input.getAttribute("data-bind-input");
      if (!path) return;
      const value = getByPath(state, path);
      if (typeof value === "string") {
        input.value = value;
      }
    });

    syncMirrorText();

    workspace.querySelectorAll("[data-template-option]").forEach((button) => {
      button.classList.toggle("is-active", button.dataset.templateOption === state.template);
    });

    workspace.querySelectorAll("[data-theme-option]").forEach((button) => {
      button.classList.toggle("is-active", button.dataset.themeOption === state.theme);
    });

    applyLogoPreview(state.logo || "");

    renderColumnSettings();
    renderLineItems();
    updateTotals();
  }

  function bindEditableText() {
    workspace.querySelectorAll("[data-bind]").forEach((element) => {
      element.addEventListener("blur", () => {
        const path = element.getAttribute("data-bind");
        if (!path) return;
        let nextValue = readEditableText(element);
        if (path === "meta.invoiceNumber") {
          nextValue = nextValue.replace(/^#+\s*/, "");
        }
        renderEditableText(element, nextValue);
        setByPath(state, path, nextValue);
        updateOptionalSections();
        syncMirrorText();
        syncDerivedTitle();
        if (path === "meta.invoiceNumber" && accentBadge) {
          accentBadge.textContent = state.meta.invoiceNumber;
        }
        persistDraft();
        updateShareLink();
        queueRemoteSave();
      });
    });
  }

  function bindEditableInputs() {
    workspace.querySelectorAll("[data-bind-input]").forEach((input) => {
      input.addEventListener("input", () => {
        const path = input.getAttribute("data-bind-input");
        if (!path) return;
        setByPath(state, path, input.value);
        syncMirrorText();
        syncDerivedTitle();
        persistDraft();
        updateShareLink();
        queueRemoteSave();
      });
    });
  }

  function syncMirrorText() {
    workspace.querySelectorAll("[data-mirror]").forEach((node) => {
      const path = node.getAttribute("data-mirror");
      if (!path) return;
      const value = getByPath(state, path);
      node.textContent = typeof value === "string" ? value : "";
    });

    workspace.querySelectorAll("[data-mirror-date]").forEach((node) => {
      const path = node.getAttribute("data-mirror-date");
      if (!path) return;
      const value = getByPath(state, path);
      node.textContent = formatDateValue(typeof value === "string" ? value : "");
    });
  }

  function bindTemplateOptions() {
    if (!templateSelector) {
      return;
    }

    templateSelector.addEventListener("click", (event) => {
      const button = event.target.closest("[data-template-option]");
      if (!(button instanceof HTMLElement)) {
        return;
      }

      event.preventDefault();
      setTemplate(button.dataset.templateOption || "standard");
    });
  }

  function setTemplate(templateId) {
    const nextTemplate = getAvailableTemplateOptions().has(templateId) ? templateId : "standard";
    state.template = nextTemplate;
    hydrate();
    persistDraft();
    queueRemoteSave();
  }

  function getAvailableTemplateOptions() {
    return new Set(
      Array.from(workspace.querySelectorAll("[data-template-option]"))
        .map((button) => button.dataset.templateOption)
        .filter(Boolean)
    );
  }

  function bindThemeOptions() {
    workspace.querySelectorAll("[data-theme-option]").forEach((button) => {
      button.addEventListener("click", () => {
        state.theme = button.dataset.themeOption || "black";
        hydrate();
        persistDraft();
        queueRemoteSave();
      });
    });
  }

  function bindLineItemActions() {
    const addButton = workspace.querySelector("[data-add-line-item]");
    if (addButton) {
      addButton.addEventListener("click", () => {
        const customValues = {};
        state.customColumns.forEach((column) => {
          customValues[column.id] = "";
        });
        state.items.push({
          description: "New service",
          quantity: 1,
          rate: 0,
          tax: 0,
          amount: 0,
          customValues
        });
        renderLineItems();
        updateTotals();
        persistDraft();
        queueRemoteSave();
      });
    }
    if (addColumnButton) {
      addColumnButton.addEventListener("click", () => {
        if (state.customColumns.length >= MAX_CUSTOM_COLUMNS) {
          syncAddColumnButtonState();
          return;
        }
        const newColumn = {
          id: createCustomColumnId(),
          heading: "Heading"
        };
        state.customColumns.push(newColumn);
        state.items.forEach((item) => {
          ensureLineItemCustomValues(item);
          if (typeof item.customValues[newColumn.id] !== "string") {
            item.customValues[newColumn.id] = "";
          }
        });
        hydrate();
        persistDraft();
        queueRemoteSave();
      });
    }
  }

  function bindColumnActions() {
    if (!lineItemsHeadRow) return;

    lineItemsHeadRow.addEventListener("click", (event) => {
      const button = event.target.closest("button");
      if (!(button instanceof HTMLElement)) {
        return;
      }
      event.stopPropagation();

      const col = button.dataset.removeCol;
      if (col) {
        if (!state.hiddenColumns.includes(col)) {
          state.hiddenColumns.push(col);
          syncStandaloneAmountMode(true);
          hydrate();
          renderLineItems();
          renderColumnSettings();
          persistDraft();
          queueRemoteSave();
        }
        return;
      }

      const customId = button.dataset.removeCustomCol;
      if (!customId) {
        return;
      }

      state.customColumns = state.customColumns.filter((column) => column.id !== customId);
      state.hiddenColumns = state.hiddenColumns.filter((key) => key !== `custom:${customId}`);
      state.items.forEach((item) => {
        if (item?.customValues && typeof item.customValues === "object") {
          delete item.customValues[customId];
        }
      });

      hydrate();
      persistDraft();
      queueRemoteSave();
    });

    lineItemsHeadRow.addEventListener(
      "blur",
      (event) => {
        const heading = event.target.closest("[data-custom-heading]");
        if (!(heading instanceof HTMLElement)) {
          return;
        }
        const customId = heading.dataset.customHeading;
        if (!customId) return;
        const column = state.customColumns.find((item) => item.id === customId);
        if (!column) return;
        const nextHeading = (heading.textContent || "").trim() || "Heading";
        heading.textContent = nextHeading;
        column.heading = nextHeading;
        renderColumnSettings();
        persistDraft();
        queueRemoteSave();
      },
      true
    );
  }

  function renderColumnSettings() {
    const container = workspace.querySelector("[data-column-settings]");
    if (!container) return;

    const allCols = [
      { key: "description", label: "Description" },
      { key: "quantity", label: "Quantity" },
      { key: "rate", label: "Rate" },
      { key: "tax", label: "Tax" }
    ]
      .concat(
        state.customColumns.map((column) => ({
        key: `custom:${column.id}`,
        label: column.heading || "Heading"
      }))
      )
      .concat([{ key: "amount", label: "Amount" }]);

    container.innerHTML = allCols
      .map((col) => {
        const isHidden = state.hiddenColumns.includes(col.key);
        return `
        <label class="invoice-column-toggle">
          <input type="checkbox" data-column-toggle="${col.key}" ${!isHidden ? "checked" : ""} />
          <span>${col.label}</span>
        </label>
      `;
      })
      .join("");

    container.querySelectorAll("[data-column-toggle]").forEach((input) => {
      input.addEventListener("change", () => {
        const col = input.dataset.columnToggle;
        if (input.checked) {
          state.hiddenColumns = state.hiddenColumns.filter((c) => c !== col);
        } else {
          if (!state.hiddenColumns.includes(col)) {
            state.hiddenColumns.push(col);
          }
        }
        syncStandaloneAmountMode(input.checked === false);
        hydrate();
        renderLineItems();
        persistDraft();
        queueRemoteSave();
      });
    });
    }

  function renderLineItems() {

    if (!lineItemsBody) return;

    const isHidden = (key) => state.hiddenColumns.includes(key);
    const canShowRowRemove = state.items.length > 1;

    lineItemsBody.innerHTML = state.items
      .map((item, index) => {
        const amount = calculateLineAmount(item, state);
        const showRowRemove = canShowRowRemove && index > 0;
        ensureLineItemCustomValues(item);
        const customCells = state.customColumns
          .map((column) => {
            const colKey = `custom:${column.id}`;
            const rawValue = item.customValues[column.id];
            const cellValue = typeof rawValue === "string" ? rawValue : "";
            return `
            <td class="invoice-custom-column-cell ${isHidden(colKey) ? "is-hidden" : ""}">
              <div class="invoice-cell-text" contenteditable="true" spellcheck="false" data-line-custom-text="${index}" data-custom-col-id="${column.id}">${escapeHtml(cellValue)}</div>
            </td>
          `;
          })
          .join("");
        return `
          <tr data-line-item-row="${index}">
            <td class="invoice-lineitem-description-cell ${isHidden("description") ? "is-hidden" : ""}">
              ${
                showRowRemove
                  ? `<button class="invoice-lineitem-remove" type="button" title="Remove line item" aria-label="Remove line item" data-remove-line-item="${index}">
                <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                  <path d="M18.3 7.7a1 1 0 0 0-1.4 0L12 12.6 7.1 7.7a1 1 0 0 0-1.4 1.4l4.9 4.9-4.9 4.9a1 1 0 1 0 1.4 1.4l4.9-4.9 4.9 4.9a1 1 0 1 0 1.4-1.4l-4.9-4.9 4.9-4.9a1 1 0 0 0 0-1.4Z"></path>
                </svg>
              </button>`
                  : ""
              }
              <div class="invoice-cell-text" contenteditable="true" spellcheck="false" data-line-text="${index}">${escapeHtml(item.description)}</div>
            </td>
            <td class="invoice-lineitem-qty-cell ${isHidden("quantity") ? "is-hidden" : ""}">
              <input class="invoice-cell-input" type="number" min="0" step="1" value="${item.quantity}" data-line-number="${index}" data-line-key="quantity" />
              <span class="invoice-cell-export-value" aria-hidden="true" data-line-export="quantity">${escapeHtml(String(Number(item.quantity || 0)))}</span>
            </td>
            <td class="invoice-lineitem-rate-cell ${isHidden("rate") ? "is-hidden" : ""}">
              <input class="invoice-cell-input" type="number" min="0" step="0.01" value="${item.rate}" data-line-number="${index}" data-line-key="rate" />
              <span class="invoice-cell-export-value" aria-hidden="true" data-line-export="rate">${escapeHtml(formatPlainNumber(Number(item.rate || 0)))}</span>
            </td>
            <td class="invoice-lineitem-tax-cell ${isHidden("tax") ? "is-hidden" : ""}">
              <span class="invoice-percent-input">
                <input class="invoice-cell-input" type="number" min="0" max="100" step="0.01" value="${escapeHtml(String(item.tax ?? 0))}" data-line-number="${index}" data-line-key="tax" />
                <span class="invoice-percent-suffix" aria-hidden="true">%</span>
              </span>
              <span class="invoice-field-error" data-line-error="tax" hidden>Tax must be between 0 and 100%</span>
              <span class="invoice-cell-export-value" aria-hidden="true" data-line-export="tax">${escapeHtml(`${formatPlainNumber(getValidTaxPercent(item.tax))}%`)}</span>
            </td>
            ${customCells}
            <td class="invoice-lineitem-amount-cell ${isHidden("amount") ? "is-hidden" : ""}">
              ${
                isStandaloneAmountMode(state)
                  ? `<input class="invoice-cell-input invoice-standalone-amount-input" type="number" min="0" step="0.01" value="${Number(item.amount || 0)}" data-line-number="${index}" data-line-key="amount" aria-label="Amount" />`
                  : `<span class="invoice-lineitem-amount">${formatPlainNumber(amount)}</span>`
              }
              <span class="invoice-cell-export-value" aria-hidden="true" data-line-export="amount">${escapeHtml(formatPlainNumber(amount))}</span>
            </td>
          </tr>
        `;
      })
      .join("");

    lineItemsBody.querySelectorAll("[data-line-text]").forEach((node) => {
      node.addEventListener("blur", () => {
        const index = Number(node.dataset.lineText);
        state.items[index].description = (node.textContent || "").trim();
        persistDraft();
        queueRemoteSave();
      });
    });

    lineItemsBody.querySelectorAll("[data-line-number]").forEach((input) => {
      input.addEventListener("input", () => {
        const index = Number(input.dataset.lineNumber);
        const key = input.dataset.lineKey;
        if (!key) return;
        state.items[index][key] = key === "tax" ? input.value : Number(input.value || 0);
        updateTotals();
        updateLineExportValue(index, key);
        updateLineAmount(index);
        updateLineValidation(index);
        updateInvoiceValidationState();
        persistDraft();
        queueRemoteSave();
      });
      input.addEventListener("blur", () => {
        const index = Number(input.dataset.lineNumber);
        const key = input.dataset.lineKey;
        if (key !== "tax") return;
        if (String(input.value || "").trim() !== "") return;
        input.value = "0";
        state.items[index][key] = 0;
        updateTotals();
        updateLineExportValue(index, key);
        updateLineValidation(index);
        updateInvoiceValidationState();
        persistDraft();
        queueRemoteSave();
      });
    });

    lineItemsBody.querySelectorAll("[data-line-custom-text]").forEach((node) => {
      node.addEventListener("blur", () => {
        const index = Number(node.dataset.lineCustomText);
        const customId = String(node.dataset.customColId || "");
        if (!customId || !state.items[index]) return;
        ensureLineItemCustomValues(state.items[index]);
        const nextValue = (node.textContent || "").trim();
        node.textContent = nextValue;
        state.items[index].customValues[customId] = nextValue;
        persistDraft();
        queueRemoteSave();
      });
    });

    lineItemsBody.querySelectorAll("[data-remove-line-item]").forEach((button) => {
      button.addEventListener("click", () => {
        const index = Number(button.dataset.removeLineItem);
        state.items.splice(index, 1);
        renderLineItems();
        updateTotals();
        persistDraft();
        queueRemoteSave();
      });
    });
  }

  function updateLineAmount(index) {
    const row = lineItemsBody?.querySelector(`[data-line-item-row="${index}"]`);
    if (!row) return;
    const amount = calculateLineAmount(state.items[index], state);
    const amountInput = row.querySelector('[data-line-key="amount"]');
    const amountNode = row.querySelector(".invoice-lineitem-amount");
    const exportNode = row.querySelector('[data-line-export="amount"]');
    if (amountInput && document.activeElement !== amountInput) {
      amountInput.value = String(Number(state.items[index]?.amount || 0));
    }
    if (amountNode) {
      amountNode.textContent = formatPlainNumber(amount);
    }
    if (exportNode) {
      exportNode.textContent = formatPlainNumber(amount);
    }
  }

  function syncStandaloneAmountMode(force = false) {
    if (!isStandaloneAmountMode(state)) {
      return;
    }
    state.items.forEach((item) => {
      if (force || !Number.isFinite(Number(item.amount))) {
        item.amount = calculateLineAmount(item);
      }
    });
  }

  function updateLineExportValue(index, key) {
    const row = lineItemsBody?.querySelector(`[data-line-item-row="${index}"]`);
    const exportNode = row?.querySelector(`[data-line-export="${key}"]`);
    const item = state.items[index];
    if (!exportNode || !item) return;

    if (key === "rate") {
      exportNode.textContent = formatPlainNumber(Number(item.rate || 0));
      return;
    }

    if (key === "tax") {
      exportNode.textContent = `${formatPlainNumber(getValidTaxPercent(item.tax))}%`;
      return;
    }

    exportNode.textContent = String(Number(item[key] || 0));
  }

  function updateTotals() {
    const totals = computeTotals(state);

    state.subtotal = totals.subtotal;
    state.taxTotal = totals.taxTotal;
    state.grandTotal = totals.grandTotal;

    subtotalNode.textContent = formatMoney(totals.subtotal);
    grandNode.textContent = formatMoney(totals.grandTotal);
    renderChargeRows();
    updateInvoiceValidationState();
  }

  function updateLineValidation(index) {
    const row = lineItemsBody?.querySelector(`[data-line-item-row="${index}"]`);
    if (!row) return true;
    const item = state.items[index];
    const isValid = isValidTaxPercent(item?.tax);
    const taxInput = row.querySelector('[data-line-key="tax"]');
    const taxError = row.querySelector('[data-line-error="tax"]');
    if (taxInput) {
      taxInput.classList.toggle("is-invalid", !isValid);
      taxInput.setAttribute("aria-invalid", isValid ? "false" : "true");
    }
    if (taxError) {
      taxError.hidden = isValid;
    }
    return isValid;
  }

  function updateInvoiceValidationState() {
    const validation = validateInvoiceState(state);
    state.validationErrors = validation.errors;
    if (Array.isArray(state.items)) {
      state.items.forEach((_, index) => updateLineValidation(index));
    }
    downloadButtons.forEach((button) => {
      button.disabled = !validation.valid;
      button.title = validation.valid ? "" : "Fix invoice errors before downloading PDF.";
    });
    workspace.querySelectorAll("[data-invoice-validation-message]").forEach((node) => {
      node.hidden = validation.valid;
    });
    return validation.valid;
  }

  function normalizeState() {
    if (!Array.isArray(state.items)) {
      state.items = [];
    }

    if (!Array.isArray(state.adjustments)) {
      state.adjustments = [];
    }

    if (!state.currency || typeof state.currency !== "object") {
      state.currency = {
        countryCode: "US",
        country: "United States",
        code: "USD",
        symbol: "$"
      };
    }

    if (["studio-blue", "rounded-green"].includes(state.template)) {
      state.template = "standard";
    }

    if (!getAvailableTemplateOptions().has(state.template)) {
      state.template = "standard";
    }

    if (!Array.isArray(state.hiddenColumns)) {
      state.hiddenColumns = [];
    }
    syncStandaloneAmountMode();

    if (!Array.isArray(state.paymentMethods)) {
      state.paymentMethods = [];
    }
    if (!Array.isArray(state.hiddenSections)) {
      state.hiddenSections = [];
    }
    state.hiddenSections = state.hiddenSections.filter((key) => ["notes", "terms"].includes(key));
    if (String(state.terms || "").trim() === "Payment terms: Net 14.") {
      state.terms = "Payment due within 14 days.";
    }
    state.paymentMethods = state.paymentMethods
      .map((item) => normalizePaymentMethodEntry(item))
      .filter(Boolean);

    normalizeCustomColumns();
    normalizeChargeAdjustments();
  }

  function normalizePaymentMethodEntry(item) {
    const type = String(item?.type || "").trim();
    const value = String(item?.value || "").trim();
    if (!type || !value) {
      return null;
    }
    return { type, value };
  }

  function bindPaymentDetailsActions() {
    if (openPaymentDetailsButton) {
      openPaymentDetailsButton.addEventListener("click", () => {
        openPaymentDetailsModal();
      });
    }

    if (closePaymentDetailsButton) {
      closePaymentDetailsButton.addEventListener("click", () => {
        closePaymentDetailsModal();
      });
    }

    if (paymentDetailsModal) {
      paymentDetailsModal.addEventListener("click", (event) => {
        if (event.target === paymentDetailsModal) {
          closePaymentDetailsModal();
        }
      });
    }
  }

  function openPaymentDetailsModal() {
    if (!paymentDetailsModal || !paymentDetailsList) {
      return;
    }

    const savedDetails = listPaymentDetails();
    paymentDetailsList.innerHTML = savedDetails.length
      ? savedDetails
          .map((detail) => {
            const exists = state.paymentMethods.some(
              (entry) => entry.type === detail.type && entry.value === detail.value
            );
            return `
              <div class="invoice-payment-detail-row">
                <div>
                  <strong>${escapeHtml(detail.type)}</strong>
                  <p>${escapeHtml(detail.value)}</p>
                </div>
                <button class="ui-button ui-button-secondary" type="button" data-add-payment-method="${escapeHtml(detail.type)}|${escapeHtml(detail.value)}" ${exists ? "disabled" : ""}>
                  ${exists ? "Added" : "Add"}
                </button>
              </div>
            `;
          })
          .join("")
      : '<p class="invoice-payment-detail-empty">No payment details saved in Settings.</p>';

    paymentDetailsList.querySelectorAll("[data-add-payment-method]").forEach((button) => {
      button.addEventListener("click", () => {
        const [type = "", value = ""] = String(button.dataset.addPaymentMethod || "").split("|");
        const detail = normalizePaymentMethodEntry({ type, value });
        if (!detail) return;
        const alreadyAdded = state.paymentMethods.some(
          (entry) => entry.type === detail.type && entry.value === detail.value
        );
        if (alreadyAdded) return;
        state.paymentMethods.push(detail);
        renderPaymentMethods();
        persistDraft();
        queueRemoteSave();
        openPaymentDetailsModal();
      });
    });

    paymentDetailsModal.hidden = false;
  }

  function closePaymentDetailsModal() {
    if (paymentDetailsModal) {
      paymentDetailsModal.hidden = true;
    }
  }

  function renderPaymentMethods() {
    if (!paymentMethodsNode) return;
    const methods = Array.isArray(state.paymentMethods) ? state.paymentMethods : [];
    const termsHidden = state.hiddenSections?.includes("terms");

    if (!methods.length || termsHidden) {
      paymentMethodsNode.hidden = true;
      paymentMethodsNode.innerHTML = "";
      return;
    }

    paymentMethodsNode.hidden = false;
    paymentMethodsNode.innerHTML = `
      <span>Payment Methods</span>
      <ul>
        ${methods
          .map(
            (item, index) =>
              `<li>
                <span class="invoice-payment-method-label">${escapeHtml(item.type)}:</span>
                ${renderPaymentMethodValue(item.value)}
                <button type="button" class="invoice-payment-method-remove" data-remove-payment-method="${index}" aria-label="Remove payment method">&times;</button>
              </li>`
          )
          .join("")}
      </ul>
    `;

    paymentMethodsNode.querySelectorAll("[data-remove-payment-method]").forEach((button) => {
      button.addEventListener("click", () => {
        const index = Number(button.dataset.removePaymentMethod);
        if (!Number.isFinite(index) || index < 0) return;
        state.paymentMethods.splice(index, 1);
        renderPaymentMethods();
        persistDraft();
        queueRemoteSave();
      });
    });
  }

  function renderPaymentMethodValue(value) {
    const text = String(value || "").trim();
    if (!text) {
      return '<span class="invoice-payment-method-value"></span>';
    }
    if (isLikelyUrl(text)) {
      const href = normalizeUrl(text);
      return `<a class="invoice-payment-method-value invoice-payment-method-link" href="${escapeHtml(href)}" target="_blank" rel="noreferrer noopener">${escapeHtml(text)}</a>`;
    }
    return `<span class="invoice-payment-method-value">${escapeHtml(text)}</span>`;
  }

  function normalizeCustomColumns() {
    const existing = Array.isArray(state.customColumns) ? state.customColumns : [];
    state.customColumns = existing
      .map((column) => ({
        id: String(column?.id || "").trim(),
        heading: String(column?.heading || "Heading").trim() || "Heading"
      }))
      .filter((column) => column.id.length > 0)
      .slice(0, MAX_CUSTOM_COLUMNS);

    state.items.forEach((item) => {
      ensureLineItemCustomValues(item);
      state.customColumns.forEach((column) => {
        if (typeof item.customValues[column.id] !== "string") {
          item.customValues[column.id] = "";
        }
      });
    });
  }

  function ensureLineItemCustomValues(item) {
    if (!item || typeof item !== "object") return;
    if (!item.customValues || typeof item.customValues !== "object" || Array.isArray(item.customValues)) {
      item.customValues = {};
    }
  }

  function createCustomColumnId() {
    return `col_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  }

  function syncAddColumnButtonState() {
    if (!(addColumnButton instanceof HTMLButtonElement)) {
      return;
    }
    const atLimit = state.customColumns.length >= MAX_CUSTOM_COLUMNS;
    addColumnButton.disabled = atLimit;
    addColumnButton.hidden = atLimit;
    addColumnButton.title = atLimit ? `Maximum ${MAX_CUSTOM_COLUMNS} columns allowed` : "";
    }

  function updateMoneyColumnHeadings() {
    workspace.querySelectorAll("[data-money-heading]").forEach((heading) => {
      const base = heading.dataset.moneyHeadingBase || heading.textContent || "";
      heading.dataset.moneyHeadingBase = base.replace(/\s*\([A-Z]{3}\)\s*$/, "").trim() || base;
      heading.textContent = getMoneyColumnHeading(heading.dataset.moneyHeadingBase, state);
    });
  }

  function renderCustomColumnHeaders() {
    if (!lineItemsHeadRow) return;

    lineItemsHeadRow.querySelectorAll("[data-custom-col]").forEach((node) => node.remove());
    const amountHeader = lineItemsHeadRow.querySelector('th[data-col="amount"]');

    state.customColumns.forEach((column) => {
      const key = `custom:${column.id}`;
      const th = document.createElement("th");
      th.className = "invoice-th-editable invoice-th-custom";
      th.dataset.col = key;
      th.dataset.customCol = column.id;
      if (state.hiddenColumns.includes(key)) {
        th.classList.add("is-hidden");
      }
      th.innerHTML = `
        <span contenteditable="true" spellcheck="false" data-custom-heading="${escapeHtml(column.id)}">${escapeHtml(column.heading || "Heading")}</span>
        <button class="invoice-col-remove" type="button" data-remove-custom-col="${escapeHtml(column.id)}" aria-label="Remove column">&times;</button>
      `;

      if (amountHeader) {
        lineItemsHeadRow.insertBefore(th, amountHeader);
      } else {
        lineItemsHeadRow.appendChild(th);
      }
    });
  }

  function normalizeChargeAdjustments() {
    const normalized = [];
    const existing = Array.isArray(state.adjustments) ? state.adjustments : [];

    Object.keys(CHARGE_DEFAULTS).forEach((key) => {
      const defaultCharge = CHARGE_DEFAULTS[key];
      const legacy = existing.find((item) => {
        const label = String(item?.label || "").trim().toLowerCase();
        return item?.key === key || label === key || label === defaultCharge.label.toLowerCase();
      });

      if (legacy) {
        normalized.push({
          key,
          label: String(legacy.label || defaultCharge.label),
          mode: legacy.mode === "amount" ? "amount" : "percent",
          value: Number.isFinite(Number(legacy.value)) ? Number(legacy.value) : 0,
          enabled: typeof legacy.enabled === "boolean" ? legacy.enabled : defaultCharge.enabled,
          sign: defaultCharge.sign
        });
      } else {
        normalized.push({ ...defaultCharge });
      }
    });

    const legacyOthers = existing.filter((item) => {
      const key = String(item?.key || "").toLowerCase();
      return !Object.prototype.hasOwnProperty.call(CHARGE_DEFAULTS, key);
    });

    state.adjustments = [...normalized, ...legacyOthers];
  }

  function getOrCreateCharge(key) {
    const defaultCharge = CHARGE_DEFAULTS[key];
    if (!defaultCharge) {
      return null;
    }
    let charge = state.adjustments.find((item) => item?.key === key);
    if (!charge) {
      charge = { ...defaultCharge };
      state.adjustments.push(charge);
    }
    if (typeof charge.sign !== "number") {
      charge.sign = defaultCharge.sign;
    }
    return charge;
  }

  function bindChargeActions() {
    chargeValueInputs.forEach((input) => {
      input.addEventListener("input", () => {
        const key = input.dataset.chargeValue;
        if (!key) return;
        if (key === "tax" || key === "vat") return;
        const adjustment = getOrCreateCharge(key);
        const rawValue = input.value;
        const value = Number(rawValue || 0);
        adjustment.value = Number.isFinite(value) && value > 0 ? value : 0;
        adjustment.enabled = true;
        updateTotals();
        if (rawValue === "" && document.activeElement === input) {
          input.value = "";
        }
        persistDraft();
        queueRemoteSave();
      });
    });

    if (addDiscountButton) {
      addDiscountButton.addEventListener("click", () => {
        const adjustment = getOrCreateCharge("discount");
        adjustment.enabled = true;
        if (!(Number(adjustment.value || 0) > 0)) {
          adjustment.value = 0;
        }
        renderChargeRows();
        persistDraft();
        queueRemoteSave();
      });
    }

    if (addShippingButton) {
      addShippingButton.addEventListener("click", () => {
        const adjustment = getOrCreateCharge("shipping");
        adjustment.enabled = true;
        if (!(Number(adjustment.value || 0) > 0)) {
          adjustment.value = 0;
        }
        renderChargeRows();
        persistDraft();
        queueRemoteSave();
      });
    }

    chargeModeInputs.forEach((input) => {
      input.addEventListener("change", () => {
        const key = input.dataset.chargeMode;
        if (!key) return;
        if (key === "tax" || key === "vat") return;
        const adjustment = getOrCreateCharge(key);
        adjustment.mode = input.value === "percent" ? "percent" : "amount";
        updateTotals();
        persistDraft();
        queueRemoteSave();
      });
    });

    chargeRemoveButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const key = button.dataset.chargeRemove;
        if (!key) return;
        if (key === "tax" || key === "vat") return;
        const adjustment = getOrCreateCharge(key);
        adjustment.value = 0;
        adjustment.enabled = false;
        renderChargeRows();
        updateTotals();
        persistDraft();
        queueRemoteSave();
      });
    });
  }

  function renderChargeRows() {
    chargeRows.forEach((row) => {
      const key = row.dataset.chargeRow;
      if (!key) return;
      const adjustment = getOrCreateCharge(key);
      const valueInput = row.querySelector(`[data-charge-value="${key}"]`);
      const modeInput = row.querySelector(`[data-charge-mode="${key}"]`);
      const exportValue = row.querySelector(`[data-charge-export-value="${key}"]`);
      if (valueInput) {
        valueInput.value = Number(adjustment.value || 0) > 0 ? String(Number(adjustment.value || 0)) : "0";
      }
      if (modeInput) {
        modeInput.value = adjustment.mode === "percent" ? "percent" : "amount";
      }
      if (exportValue) {
        if (key === "tax") {
          exportValue.textContent = formatMoney(state.taxTotal || 0);
        } else {
          exportValue.textContent = formatMoney(Math.abs(calculateAdjustmentAmount(adjustment, state.subtotal || 0)));
        }
      }

      if (key === "shipping") {
        row.hidden = adjustment.enabled === false;
      }

      if (key === "discount") {
        row.hidden = adjustment.enabled === false;
      }

      if (key === "tax") {
        // Keep the totals summary aligned with the visible line-item columns.
        // When Tax is removed from the table, do not show a standalone Tax row
        // underneath it either.
        row.hidden = state.hiddenColumns.includes("tax");
      }

      if (key === "vat") {
        row.hidden = true;
      }
    });

    if (taxShortcut) {
      taxShortcut.hidden = true;
    }

    if (discountShortcut) {
      const discount = getOrCreateCharge("discount");
      discountShortcut.hidden = discount.enabled !== false;
    }

    if (shippingShortcut) {
      const shipping = getOrCreateCharge("shipping");
      shippingShortcut.hidden = shipping.enabled !== false;
    }

    if (vatShortcut) {
      vatShortcut.hidden = true;
    }

    updateCurrencyModeLabels();
  }

  function bindCurrencySelect() {
    if (!currencySelect) return;
    currencySelect.addEventListener("change", () => {
      const selected = parseCurrencySelectValue(currencySelect.value);
      if (!selected) return;
      state.currency = {
        countryCode: selected.countryCode,
        country: selected.country,
        code: selected.code,
        symbol: selected.symbol
      };
      updateMoneyColumnHeadings();
      renderLineItems();
      updateTotals();
      persistDraft();
      queueRemoteSave();
    });

    // Native select typeahead only searches the beginning of the visible
    // option label. Keep country-first labels while also allowing quick
    // searches by code (for example PKR, GBP, or EUR).
    currencySelect.addEventListener("keydown", (event) => {
      if (event.key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey) {
        return;
      }

      const typedCharacter = event.key.toLocaleLowerCase();
      const combinedQuery = `${currencySearchBuffer}${typedCharacter}`;
      const options = Array.from(currencySelect.options);
      const match = findCurrencyOption(options, combinedQuery) || findCurrencyOption(options, typedCharacter);
      if (!match) {
        currencySearchBuffer = "";
        return;
      }

      event.preventDefault();
      currencySearchBuffer = combinedQuery;
      currencySelect.value = match.value;
      currencySelect.dispatchEvent(new Event("change", { bubbles: true }));
      window.clearTimeout(currencySearchTimer);
      currencySearchTimer = window.setTimeout(() => {
        currencySearchBuffer = "";
      }, 800);
    });
  }

  async function hydrateCurrencyOptions() {
    if (!currencySelect) return;
    const options = await loadCountryCurrencyOptions();

    currencySelect.innerHTML = options
      .map((option) => {
        const value = buildCurrencySelectValue(option);
        const label = `${option.country} - ${option.code} (${option.symbol})`;
        return `<option value="${escapeHtml(value)}">${escapeHtml(label)}</option>`;
      })
      .join("");

    const currentValue = buildCurrencySelectValue({
      countryCode: state.currency?.countryCode || "US",
      country: state.currency?.country || "United States",
      code: state.currency?.code || "USD",
      symbol: state.currency?.symbol || "$"
    });

    const exactMatch = Array.from(currencySelect.options).find((option) => option.value === currentValue);
    if (exactMatch) {
      currencySelect.value = currentValue;
    } else {
      const sameCode = Array.from(currencySelect.options).find((option) =>
        option.value.includes(`|${state.currency?.code || "USD"}|`)
      );
      if (sameCode) {
        currencySelect.value = sameCode.value;
        const parsed = parseCurrencySelectValue(sameCode.value);
        if (parsed) {
          state.currency = parsed;
        }
      }
    }

    renderChargeRows();
    renderLineItems();
    updateTotals();
  }

  function updateCurrencyModeLabels() {
    chargeModeInputs.forEach((select) => {
      const key = select.dataset.chargeMode;
      if (!key) return;
      const amountOption = Array.from(select.options).find((option) => option.value === "amount");
      if (amountOption) {
        const symbol = state.currency?.symbol || "$";
        amountOption.textContent = symbol;
      }
    });
  }

  async function loadCountryCurrencyOptions() {
    try {
      const response = await fetch(`/data/country-currencies.json?v=${encodeURIComponent(ASSET_VERSION)}`);
      if (!response.ok) {
        throw new Error("local currency dataset unavailable");
      }
      const payload = await response.json();
      const options = Array.isArray(payload)
        ? payload
            .filter((option) => option && option.country && option.code)
            .sort((a, b) => String(a.country).localeCompare(String(b.country)))
        : [];

      return options.length ? options : FALLBACK_COUNTRY_CURRENCY;
    } catch {
      return FALLBACK_COUNTRY_CURRENCY;
    }
  }

  function bindActions() {
    workspace.querySelectorAll("[data-save-invoice]").forEach((button) => {
      button.addEventListener("click", async () => {
        button.disabled = true;
        const originalText = button.textContent;
        button.textContent = "Saving...";
        state.savedManually = true;
        const localSaved = persistDraft();
        let synced = false;

        if (localSaved && canSyncCurrentDraft()) {
          setSyncStatus("saving", "Saving invoice.");
          synced = await saveRemoteInvoice();
        }

        setSyncStatus(
          synced ? "live" : "offline",
          localSaved || synced ? "Invoice saved." : "Invoice could not be saved. Please refresh and try again."
        );
        showSaveToast(
          localSaved || synced ? "Invoice saved." : "Invoice could not be saved."
        );
        button.textContent = synced ? "Saved" : "Save Invoice";
        window.setTimeout(() => {
          button.textContent = originalText;
          button.disabled = false;
        }, 1200);
      });
    });

    downloadButtons.forEach((button) => {
      button.addEventListener("click", async () => {
        if (!updateInvoiceValidationState()) {
          setSyncStatus("offline", "Fix invoice errors before downloading PDF.");
          return;
        }
        button.disabled = true;
        const originalText = button.textContent;
        button.textContent = "Preparing...";
        await downloadInvoicePdf();
        button.textContent = originalText;
        updateInvoiceValidationState();
      });
    });

    if (printButton) {
      printButton.addEventListener("click", async () => {
        if (!updateInvoiceValidationState()) {
          setSyncStatus("offline", "Fix invoice errors before downloading PDF.");
          return;
        }
        printButton.disabled = true;
        const originalText = printButton.textContent;
        printButton.textContent = "Preparing...";
        await printInvoicePdf();
        printButton.textContent = originalText;
        printButton.disabled = false;
      });
    }

    if (copyShareButton) {
      copyShareButton.addEventListener("click", async () => {
        const link = shareLinkInput?.value || "";
        if (!link.startsWith("http") || !navigator.clipboard) {
          return;
        }

        await navigator.clipboard.writeText(link);
        copyShareButton.textContent = "Copied";
        window.setTimeout(() => {
          copyShareButton.textContent = "Copy link";
        }, 1500);
      });
    }

    const resetButton = workspace.querySelector("[data-reset-invoice]");
    if (resetButton) {
      resetButton.addEventListener("click", () => {
        const initial = readInitialState(workspace);
        const fresh = JSON.parse(JSON.stringify(initial));
        const today = toIsoDate(new Date());
        const dueDate = toIsoDate(addDays(new Date(), 14));
        fresh.meta.invoiceNumber = allocateNextInvoiceNumber();
        fresh.meta.invoiceDate = today;
        fresh.meta.dueDate = dueDate;
        fresh.template = state.template;
        fresh.theme = state.theme;
        fresh.currency = state.currency;
        fresh.hiddenColumns = [];
        fresh.customColumns = [];

        Object.keys(fresh).forEach((key) => {
          state[key] = JSON.parse(JSON.stringify(fresh[key]));
        });
        state.logo = "";

        applyLogoPreview("");
        transientLogoUrl = "";
        hydrate();
        persistDraft();
        updateShareLink();
      });
    }
  }

  async function downloadInvoicePdf() {
    if (!updateInvoiceValidationState()) {
      setSyncStatus("offline", "Fix invoice errors before downloading PDF.");
      return;
    }
    if (isSignedInSession() && shouldPersistCurrentDraft()) {
      setSyncStatus("saving", "Saving invoice before download.");
      const synced = await saveRemoteInvoice();
      setSyncStatus(
        synced ? "live" : "offline",
        synced
          ? "Connected. Changes are saved."
          : "Cloud save failed. Local copy is still available in this browser."
      );
    }

    let pdf = await createStructuredPdfFromState();
    if (!pdf) {
      pdf = await createInvoicePdf();
    }
    if (!pdf) {
      window.alert("PDF generation failed. Please refresh and try again.");
      return;
    }

    const pdfBlob = pdf.output("blob");
    pdf.save("invoice.pdf");
    await recordInvoiceDownloadEvent("editor");
    if (isSignedInSession() && remoteMeta?.id) {
      await uploadSignedInvoicePdf(pdfBlob);
    }
  }

  async function printInvoicePdf() {
    if (!updateInvoiceValidationState()) {
      setSyncStatus("offline", "Fix invoice errors before downloading PDF.");
      return;
    }
    if (isSignedInSession() && shouldPersistCurrentDraft()) {
      setSyncStatus("saving", "Saving invoice before print.");
      const synced = await saveRemoteInvoice();
      setSyncStatus(
        synced ? "live" : "offline",
        synced
          ? "Connected. Changes are saved."
          : "Cloud save failed. Local copy is still available in this browser."
      );
    }

    let pdf = await createStructuredPdfFromState();
    if (!pdf) {
      pdf = await createInvoicePdf();
    }
    if (!pdf) {
      window.alert("Print generation failed. Please refresh and try again.");
      return;
    }

    const blob = pdf.output("blob");
    await printPdfBlob(blob);
  }

  async function createInvoicePdf() {
    if (!validateInvoiceState(state).valid) {
      return null;
    }
    if (!canvas) {
      return null;
    }

    try {
      canvas.classList.add("is-exporting");
      await ensurePdfLibraries();

      const snapshot = await window.html2canvas(canvas, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff"
      });

      const { jsPDF } = window.jspdf;
      const pdf = new jsPDF("p", "mm", "a4");

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 8;
      const printableWidth = pageWidth - margin * 2;
      const imageHeight = (snapshot.height * printableWidth) / snapshot.width;
      const pagePrintableHeight = pageHeight - margin * 2;
      const imageData = snapshot.toDataURL("image/png");

      let heightLeft = imageHeight;
      let offsetY = margin;

      pdf.addImage(imageData, "PNG", margin, offsetY, printableWidth, imageHeight, "", "FAST");
      heightLeft -= pagePrintableHeight;

      while (heightLeft > 0) {
        offsetY = margin - (imageHeight - heightLeft);
        pdf.addPage();
        pdf.addImage(imageData, "PNG", margin, offsetY, printableWidth, imageHeight, "", "FAST");
        heightLeft -= pagePrintableHeight;
      }

      return pdf;
    } catch (error) {
      console.error("PDF generation failed:", error);
      return null;
    } finally {
      canvas.classList.remove("is-exporting");
    }
  }

  async function createStructuredPdfFromState() {
    if (!validateInvoiceState(state).valid) {
      return null;
    }
    try {
      await ensurePdfLibraries();
      if (!window.jspdf?.jsPDF) {
        return null;
      }

      const { jsPDF } = window.jspdf;
      const pdf = new jsPDF("p", "mm", "a4");

      const pageWidth = pdf.internal.pageSize.getWidth();
      const left = 14;
      const right = pageWidth - 14;
      let y = 16;
      const accent = getPdfAccentColor(state?.theme);
      const ink = [15, 23, 42];
      const logoDimensions = await getPdfLogoDimensions(state?.logo);

      if (logoDimensions) {
        const logoX = right - logoDimensions.width;
        pdf.addImage(
          logoDimensions.src,
          logoDimensions.format,
          logoX,
          12,
          logoDimensions.width,
          logoDimensions.height,
          "",
          "FAST"
        );
      }

      pdf.setFontSize(22);
      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(accent[0], accent[1], accent[2]);
      pdf.text(state.title || "Invoice", left, y);

      y += 5;
      pdf.setFontSize(10);
      pdf.setFont("helvetica", "normal");
      pdf.setTextColor(ink[0], ink[1], ink[2]);
      pdf.text(`Invoice No: ${state?.meta?.invoiceNumber || "INV-001"}`, left, y);

      y += 15;
      const fromX = left;
      const billToX = 82;
      const invoiceDateX = 156;
      const dueDateX = right;
      const detailsTopY = y;
      const detailsValueY = detailsTopY + 6;

      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(accent[0], accent[1], accent[2]);
      pdf.text("Invoice Date", invoiceDateX, detailsTopY, { align: "right" });
      pdf.text("Due Date", dueDateX, detailsTopY, { align: "right" });

      const fromLines = [
        state?.company?.name,
        state?.company?.owner,
        state?.company?.address,
        state?.company?.country
      ].filter(Boolean);
      const toLines = [state?.client?.company, state?.client?.address, state?.client?.country].filter(Boolean);
      const invoiceDateLines = [formatDateValue(state?.meta?.invoiceDate)];
      const dueDateLines = [formatDateValue(state?.meta?.dueDate)];

      pdf.setTextColor(ink[0], ink[1], ink[2]);
      if (fromLines.length > 0) {
        pdf.setFont("helvetica", "bold");
        pdf.text(String(fromLines[0]), fromX, detailsTopY);
        if (fromLines.length > 1) {
          pdf.setFont("helvetica", "normal");
          drawWrappedLines(pdf, fromLines.slice(1), fromX, detailsValueY, 42, 5);
        }
      }

      if (toLines.length > 0) {
        pdf.setFont("helvetica", "bold");
        pdf.text(String(toLines[0]), billToX, detailsTopY);
        if (toLines.length > 1) {
          pdf.setFont("helvetica", "normal");
          drawWrappedLines(pdf, toLines.slice(1), billToX, detailsValueY, 34, 5);
        }
      }

      pdf.setFont("helvetica", "normal");
      drawWrappedLines(pdf, invoiceDateLines, invoiceDateX, detailsValueY, 24, 5, { align: "right" });
      drawWrappedLines(pdf, dueDateLines, dueDateX, detailsValueY, 24, 5, { align: "right" });

      const rowHeights = [
        fromLines.length ? 6 + getWrappedBlockHeight(pdf, fromLines.slice(1), 42, 5) : 0,
        toLines.length ? 6 + getWrappedBlockHeight(pdf, toLines.slice(1), 34, 5) : 0,
        6 + getWrappedBlockHeight(pdf, invoiceDateLines, 24, 5),
        6 + getWrappedBlockHeight(pdf, dueDateLines, 24, 5)
      ];
      y = detailsTopY + Math.max(...rowHeights, 6) + 7;
      pdf.setDrawColor(220, 225, 235);
      pdf.line(left, y, right, y);

      const tableColumns = buildInvoicePdfTableColumns(left, right, {
        hiddenColumns: state?.hiddenColumns,
        customColumns: state?.customColumns,
        rateLabel: getMoneyColumnHeading("Rate", state),
        amountLabel: getMoneyColumnHeading("Amount", state)
      });

      y += 7;
      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(accent[0], accent[1], accent[2]);
      tableColumns.forEach((column) => {
        drawInvoicePdfColumnText(pdf, column.label, column, y);
      });

      y += 4;
      pdf.setTextColor(ink[0], ink[1], ink[2]);
      pdf.line(left, y, right, y);
      y += 6;
      pdf.setFont("helvetica", "normal");

      const items = Array.isArray(state?.items) ? state.items : [];
      items.forEach((item) => {
        if (y > 270) {
          pdf.addPage();
          y = 20;
        }

        const quantity = Number(item.quantity || 0);
        const rate = Number(item.rate || 0);
        const tax = Number(item.tax || 0);
        const amount = calculateLineAmount(item, state);
        const customValues = item?.customValues && typeof item.customValues === "object" ? item.customValues : {};

        tableColumns.forEach((column) => {
          let cellValue = "-";
          if (column.key === "description") {
            cellValue = String(item.description || "-");
          } else if (column.key === "quantity") {
            cellValue = String(quantity);
          } else if (column.key === "rate") {
            cellValue = formatPlainNumber(rate);
          } else if (column.key === "tax") {
            cellValue = `${tax}%`;
          } else if (column.key === "amount") {
            cellValue = formatPlainNumber(amount);
          } else if (column.key.startsWith("custom:")) {
            const customId = column.key.slice("custom:".length);
            cellValue = String(customValues[customId] || "");
          }
          drawInvoicePdfColumnText(pdf, cellValue, column, y);
        });

        y += 7;
      });

      if (y > 228) {
        pdf.addPage();
        y = 20;
      }

      const currencyCode = state?.currency?.code || "USD";
      const totals = computeTotals(state);
      const adjustmentRows = buildPdfAdjustmentRows(state, totals);

      const sectionTop = y + 10;
      let notesY = sectionTop;
      if (!isOptionalSectionHidden(state, "notes")) {
        notesY = drawPdfTextBlock(pdf, "Notes", state?.notes, left, notesY, 92, state?.theme);
      }
      if (!isOptionalSectionHidden(state, "terms")) {
        notesY = drawPdfTextBlock(pdf, "Terms", state?.terms, left, notesY, 92, state?.theme);
      }

      const paymentMethods = Array.isArray(state?.paymentMethods) ? state.paymentMethods : [];
      if (!isOptionalSectionHidden(state, "terms") && paymentMethods.length) {
        notesY = drawPdfPaymentMethodsBlock(pdf, paymentMethods, left, notesY, 92, state?.theme);
      }

      const totalsBlockWidth = Math.min(64, Math.max(58, right - left));
      const totalsLeft = right - totalsBlockWidth;
      let totalsY = sectionTop;
      drawPdfMoneyRow(pdf, "Subtotal", totals.subtotal, totalsLeft, right, totalsY, currencyCode);
      totalsY += 7;

      adjustmentRows.forEach((row) => {
        drawPdfMoneyRow(pdf, row.label, row.amount, totalsLeft, right, totalsY, currencyCode);
        totalsY += 7;
      });

      totalsY += 1;
      pdf.setDrawColor(220, 225, 235);
      pdf.line(totalsLeft, totalsY, right, totalsY);
      totalsY += 8;

      pdf.setFontSize(12);
      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(accent[0], accent[1], accent[2]);
      pdf.text("Total", totalsLeft, totalsY);
      pdf.text(formatCurrency(totals.grandTotal, currencyCode), right, totalsY, { align: "right" });
      pdf.setFontSize(10);
      pdf.setTextColor(ink[0], ink[1], ink[2]);

      return pdf;
    } catch (error) {
      console.error("Structured PDF fallback failed:", error);
      return null;
    }
  }

  async function printPdfBlob(blob) {
    return new Promise((resolve) => {
      const url = URL.createObjectURL(blob);
      const iframe = document.createElement("iframe");
      iframe.style.position = "fixed";
      iframe.style.right = "0";
      iframe.style.bottom = "0";
      iframe.style.width = "0";
      iframe.style.height = "0";
      iframe.style.border = "0";
      iframe.setAttribute("aria-hidden", "true");

      const cleanup = () => {
        window.setTimeout(() => {
          try {
            iframe.remove();
          } catch {
            // noop
          }
          URL.revokeObjectURL(url);
          resolve();
        }, 1200);
      };

      let didPrint = false;
      const triggerPrint = () => {
        if (didPrint) {
          return;
        }
        didPrint = true;
        try {
          const frameWindow = iframe.contentWindow;
          if (!frameWindow) {
            cleanup();
            return;
          }
          frameWindow.focus();
          frameWindow.print();
          frameWindow.onafterprint = cleanup;
          window.setTimeout(cleanup, 4000);
        } catch {
          cleanup();
        }
      };

      iframe.onload = () => {
        // Wait a bit so the embedded PDF viewer can finish rendering.
        window.setTimeout(triggerPrint, 900);
      };

      iframe.onerror = cleanup;
      document.body.appendChild(iframe);
      iframe.src = url;

      // Fallback for browsers where iframe onload is inconsistent for blob PDFs.
      window.setTimeout(triggerPrint, 1800);
    });
  }

  function bindSidebarToggle() {
    if (!sidebarToggle || !sidebar) return;

    sidebarToggle.addEventListener("click", () => {
      const isCollapsed = sidebar.dataset.collapsed === "true";
      sidebar.dataset.collapsed = isCollapsed ? "false" : "true";
    });
  }

  function bindLogoUpload() {
    if (!logoInput || !logoImage || !logoBox) return;

    logoInput.addEventListener("change", async (event) => {
      const file = event.target.files?.[0];
      if (!file) return;
      const objectUrl = URL.createObjectURL(file);
      transientLogoUrl = objectUrl;
      applyLogoPreview(objectUrl);

      const dataUrl = await optimizeLogoImage(file);
      state.logo = dataUrl;
      applyLogoPreview(dataUrl);
      persistDraft();
      queueRemoteSave();
    });

    if (removeLogoButton) {
      removeLogoButton.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        state.logo = "";
        applyLogoPreview("");
        logoInput.value = "";
        persistDraft();
        queueRemoteSave();
      });
    }
  }

  function applyLogoPreview(source) {
    if (!logoImage || !logoBox) return;

    if (transientLogoUrl && source !== transientLogoUrl) {
      URL.revokeObjectURL(transientLogoUrl);
      transientLogoUrl = "";
    }

    if (!source) {
      logoImage.removeAttribute("src");
      logoImage.style.display = "";
      logoBox.classList.remove("has-logo");
      return;
    }

    logoImage.onload = () => {
      logoBox.classList.add("has-logo");
      logoImage.style.display = "block";
    };
    logoImage.onerror = () => {
      logoImage.removeAttribute("src");
      logoImage.style.display = "";
      logoBox.classList.remove("has-logo");
      state.logo = "";
    };

    logoImage.src = source;
    logoBox.classList.add("has-logo");
    logoImage.style.display = "block";
  }

  function persistDraft() {
    if (!hasPersistedDraft && !shouldPersistCurrentDraft()) {
      setSyncStatus("offline", "Auto-save starts after you fill Bill To.");
      replaceRouteState();
      return false;
    }

    try {
      if (!hasPersistedDraft) {
        reserveInvoiceNumberForFirstSave();
        const createdDraft = createDraft(state, {
          id: draftId,
          remoteMeta
        });
        draftId = createdDraft.id;
        draftCreatedAt = createdDraft.createdAt;
        hasPersistedDraft = true;
      } else {
        const savedDraft = saveDraft({
          id: draftId,
          state,
          remoteMeta,
          createdAt: draftCreatedAt
        });
        draftCreatedAt = savedDraft.createdAt;
      }

      setActiveDraftId(draftId);
    } catch {
      setSyncStatus("offline", "Draft could not be saved, but editing continues in this tab.");
      return false;
    }

    replaceRouteState();
    return true;
  }

  function reserveInvoiceNumberForFirstSave() {
    if (invoiceNumberReserved || remoteMeta?.id) {
      return;
    }

    if (!state.meta || typeof state.meta !== "object") {
      state.meta = {};
    }

    const currentInvoiceNumber = String(state.meta.invoiceNumber || "").trim();
    if (!currentInvoiceNumber || currentInvoiceNumber === invoiceNumberPreview) {
      state.meta.invoiceNumber = allocateNextInvoiceNumber();
      invoiceNumberPreview = "";
      if (accentBadge) {
        accentBadge.textContent = state.meta.invoiceNumber;
      }
      syncMirrorText();
      syncDerivedTitle();
    }

    invoiceNumberReserved = true;
  }

  function updateOptionalSections() {
    workspace.querySelectorAll("[data-optional-section]").forEach((section) => {
      const sectionKey = section.dataset.optionalSection || "";
      const copy = section.querySelector("[data-bind]");
      const hiddenByUser = state.hiddenSections.includes(sectionKey);
      const toggle = section.querySelector("[data-toggle-optional-section]");
      if (toggle) {
        toggle.textContent = hiddenByUser ? `+ Add ${sectionKey === "terms" ? "Terms" : "Notes"}` : "Remove";
        toggle.setAttribute("aria-pressed", hiddenByUser ? "true" : "false");
      }
      if (copy) {
        copy.hidden = hiddenByUser;
      }
      if (sectionKey === "terms") {
        section.querySelector("[data-payment-methods]")?.toggleAttribute("hidden", hiddenByUser || !state.paymentMethods.length);
        section.querySelector("[data-open-payment-details]")?.toggleAttribute("hidden", hiddenByUser);
      }
      const text = copy ? readEditableText(copy) : "";
      section.classList.toggle("is-removed", hiddenByUser);
      section.classList.toggle("is-empty", text.length === 0);
    });
  }

  function bindOptionalSectionActions() {
    workspace.querySelectorAll("[data-toggle-optional-section]").forEach((button) => {
      button.addEventListener("click", () => {
        const sectionKey = button.dataset.toggleOptionalSection || "";
        if (!["notes", "terms"].includes(sectionKey)) return;
        const hidden = new Set(state.hiddenSections);
        if (hidden.has(sectionKey)) {
          hidden.delete(sectionKey);
        } else {
          hidden.add(sectionKey);
        }
        state.hiddenSections = Array.from(hidden);
        updateOptionalSections();
        renderPaymentMethods();
        persistDraft();
        queueRemoteSave();
      });
    });
  }

  async function hydrateFromRemote() {
    if (!remoteMeta?.id) {
      return;
    }

    try {
      let response;
      if (isSignedInSession() && !remoteMeta?.editToken) {
        response = await fetch(`${API_BASE}/user/invoices/${remoteMeta.id}`, {
          headers: {
            ...authHeaders()
          }
        });
      } else if (remoteMeta?.editToken) {
        response = await fetch(
          `${API_BASE}/guest/invoices/${remoteMeta.id}?editToken=${encodeURIComponent(remoteMeta.editToken || "")}`
        );
      } else {
        return;
      }

      if (response.status === 401) {
        await promptReLogin("Your session expired. Sign in again to open this invoice.");
        return;
      }

      if (!response.ok) {
        return;
      }

      const payload = await response.json();
      Object.assign(state, normalizeRemoteInvoiceState(payload.invoice, state));
      remoteMeta = {
        id: payload.id,
        publicToken: payload.publicToken,
        editToken: payload.editToken || null
      };
      persistDraft();
    } catch {
      // Keep local fallback when the API is unavailable.
    }
  }

  async function saveRemoteInvoice() {
    try {
      if (authSessionExpired) {
        return false;
      }

      const signedIn = isSignedInSession();
      if (!signedIn && requiresSignedInSession && !remoteMeta?.editToken) {
        return false;
      }

      const shouldCreateSignedInCopy = signedIn && remoteMeta?.editToken;
      if (remoteMeta?.id && !shouldCreateSignedInCopy) {
        if (!signedIn && !remoteMeta?.editToken) {
          return false;
        }

        const response = await fetch(signedIn ? `${API_BASE}/user/invoices/${remoteMeta.id}` : `${API_BASE}/guest/invoices/${remoteMeta.id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            ...authHeaders()
          },
          body: JSON.stringify(
            signedIn
              ? {
                  invoice: prepareInvoiceForApi(state)
                }
              : {
                  editToken: remoteMeta.editToken,
                  invoice: prepareInvoiceForApi(state)
                }
          )
        });

        if (response.status === 401) {
          await promptReLogin();
          return false;
        }

        if (!response.ok) {
          return false;
        }

        persistDraft();
        updateShareLink();
        return true;
      }

      const response = await fetch(isSignedInSession() ? `${API_BASE}/user/invoices` : `${API_BASE}/guest/invoices`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...authHeaders()
        },
        body: JSON.stringify({
          invoice: prepareInvoiceForApi(state)
        })
      });

      if (response.status === 401) {
        await promptReLogin();
        return false;
      }

      if (!response.ok) {
        return false;
      }

      const payload = await response.json();
      remoteMeta = {
        id: payload.id,
        publicToken: payload.publicToken,
        editToken: payload.editToken || null
      };
      persistDraft();
      updateShareLink();
      return true;
    } catch {
      return false;
    }
  }

  let remoteSaveTimer = null;

  function queueRemoteSave() {
    if (!canSyncCurrentDraft()) {
      return;
    }

    window.clearTimeout(remoteSaveTimer);
    remoteSaveTimer = window.setTimeout(async () => {
      if (!persistDraft()) {
        return;
      }
      setSyncStatus("saving", "Auto-saving invoice changes to the server.");
      const synced = await saveRemoteInvoice();
      if (!synced && authSessionExpired) {
        return;
      }
      setSyncStatus(
        synced ? "live" : "offline",
        synced
          ? "Changes saved to PostgreSQL."
          : "Auto-save failed. Local copy is still available in this browser."
      );
    }, 900);
  }

  async function pingApi() {
    try {
      const response = await fetch(`${API_BASE}/health`);
      return response.ok;
    } catch {
      return false;
    }
  }

  function setSyncStatus(stateName, message) {
    if (syncBadge) {
      syncBadge.dataset.state = stateName;
      syncBadge.textContent =
        stateName === "live" ? "Connected" : stateName === "saving" ? "Syncing" : "Local only";
    }

    if (syncCopy) {
      syncCopy.textContent = message;
    }

    if (syncNote) {
      syncNote.textContent = message;
    }
  }

  function createSaveToast() {
    const toast = document.createElement("div");
    toast.className = "invoice-save-toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    toast.hidden = true;
    document.body.appendChild(toast);
    return toast;
  }

  function showSaveToast(message) {
    if (!saveToast) {
      return;
    }

    saveToast.textContent = message;
    saveToast.hidden = false;
    saveToast.classList.add("is-visible");
    window.clearTimeout(showSaveToast.timer);
    showSaveToast.timer = window.setTimeout(() => {
      saveToast.classList.remove("is-visible");
      window.setTimeout(() => {
        saveToast.hidden = true;
      }, 180);
    }, 2200);
  }

  function updateShareLink() {
    if (!shareLinkInput || !openShareLink) {
      return;
    }

    if (!remoteMeta?.publicToken) {
      shareLinkInput.value = "Save to server to generate a hosted invoice link";
      openShareLink.setAttribute("href", "/invoice");
      openShareLink.setAttribute("aria-disabled", "true");
      return;
    }

    const shareUrl = buildHostedInvoiceUrl(remoteMeta.publicToken);
    shareLinkInput.value = shareUrl;
    openShareLink.setAttribute("href", shareUrl);
    openShareLink.removeAttribute("aria-disabled");
  }

  function replaceRouteState() {
    const url = new URL(window.location.href);
    if (hasPersistedDraft || remoteMeta?.id) {
      url.searchParams.set("draft", draftId);
      url.searchParams.delete("new");
    } else {
      url.searchParams.delete("draft");
      url.searchParams.set("new", "1");
    }

    if (remoteMeta?.id) {
      url.searchParams.set("invoice", remoteMeta.id);
    } else {
      url.searchParams.delete("invoice");
    }

    if (remoteMeta?.editToken) {
      url.searchParams.set("editToken", remoteMeta.editToken);
    } else {
      url.searchParams.delete("editToken");
    }

    if (remoteMeta?.publicToken) {
      url.searchParams.set("publicToken", remoteMeta.publicToken);
    } else {
      url.searchParams.delete("publicToken");
    }

    window.history.replaceState({}, "", url);
  }

  function syncDerivedTitle() {
    const title = deriveInvoiceTitle(state);
    state.title = title;
    if (invoiceTitleBlock) {
      invoiceTitleBlock.textContent = title;
    }
  }

  function shouldPersistCurrentDraft() {
    if (remoteMeta?.id) {
      return true;
    }

    if (state.savedManually === true) {
      return true;
    }

    return hasMeaningfulBillTo(state);
  }

  function canSyncCurrentDraft() {
    return isSignedInSession() && shouldPersistCurrentDraft();
  }

  function hasMeaningfulBillTo(currentState) {
    const clientCompany = String(currentState?.client?.company || "").trim();
    if (!clientCompany) {
      return false;
    }

    return clientCompany.toLowerCase() !== "customer name";
  }

  function formatMoney(value) {
    return formatCurrency(value, state?.currency || "USD");
  }

  function formatPlainNumber(value) {
    return formatNumberNoDecimals(value);
  }

  function getSessionUser() {
    try {
      const raw = localStorage.getItem(GOOGLE_SESSION_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  function isSignedInSession() {
    const session = getSessionUser();
    return Boolean(session?.accessToken);
  }

  function authHeaders() {
    const session = getSessionUser();
    if (!session?.accessToken) return {};
    const headers = {
      "x-user-token": session.accessToken
    };
    if (session?.email) {
      headers["x-user-email"] = session.email;
    }
    return headers;
  }

  async function uploadSignedInvoicePdf(blob) {
    try {
      const base64 = await blobToBase64(blob);
      const response = await fetch(`${API_BASE}/user/invoices/${remoteMeta.id}/pdf`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...authHeaders()
        },
        body: JSON.stringify({
          pdfBase64: base64
        })
      });
      if (response.status === 401) {
        await promptReLogin("Your session expired. Sign in again to upload PDFs to your account.");
      }
    } catch {
      // Keep local download flow even when cloud upload fails.
    }
  }

  async function recordInvoiceDownloadEvent(source = "editor") {
    try {
      await fetch(`${API_BASE}/invoice-downloads`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...authHeaders()
        },
        body: JSON.stringify({
          invoiceId: remoteMeta?.id || null,
          source
        })
      });
    } catch {
      // Download analytics should never block the PDF flow.
    }
  }

  async function promptReLogin(message = "Your session expired. Sign in again to keep invoices in sync.") {
    if (authPromptOpen) {
      return false;
    }

    authPromptOpen = true;
    try {
      let refreshed = await window.__INVOS_AUTH__?.refreshSession?.({ interactive: false });
      if (refreshed?.accessToken) {
        authSessionExpired = false;
        setSyncStatus("live", "Cloud session refreshed. Auto-save is active.");
        return true;
      }

      refreshed = await sessionModal(message, () => window.__INVOS_AUTH__?.refreshSession?.({ interactive: true }));
      if (refreshed?.accessToken) {
        authSessionExpired = false;
        setSyncStatus("live", "Cloud session refreshed. Auto-save is active.");
        return true;
      }

      authSessionExpired = true;
      setSyncStatus("offline", "You are signed out. Local draft remains available until you sign in again.");
      return false;
    } finally {
      authPromptOpen = false;
    }
  }

  async function blobToBase64(blob) {
    const arrayBuffer = await blob.arrayBuffer();
    let binary = "";
    const bytes = new Uint8Array(arrayBuffer);
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      const chunk = bytes.subarray(i, i + chunkSize);
      binary += String.fromCharCode.apply(null, chunk);
    }
    return btoa(binary);
  }

  function buildCurrencySelectValue(option) {
    const countryCode = String(option?.countryCode || "US").toUpperCase();
    const country = String(option?.country || "United States");
    const code = String(option?.code || "USD").toUpperCase();
    const symbol = String(option?.symbol || "$");
    return `${countryCode}|${code}|${symbol}|${country}`;
  }

  function parseCurrencySelectValue(value) {
    const [countryCode, code, symbol, ...countryRest] = String(value || "").split("|");
    if (!countryCode || !code) {
      return null;
    }
    return {
      countryCode: countryCode.toUpperCase(),
      code: code.toUpperCase(),
      symbol: symbol || code.toUpperCase(),
      country: countryRest.join("|") || countryCode.toUpperCase()
    };
  }

}

async function ensurePdfLibraries() {
  if (!window.html2canvas) {
    await loadScriptOnce("/vendor/html2canvas.min.js");
  }

  if (!window.jspdf?.jsPDF) {
    await loadScriptOnce("/vendor/jspdf.umd.min.js");
  }
}

function loadScriptOnce(source) {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${source}"]`);
    if (existing) {
      if (existing.dataset.loaded === "true") {
        resolve();
      } else {
        existing.addEventListener("load", () => resolve(), { once: true });
        existing.addEventListener("error", () => reject(new Error(`Failed to load ${source}`)), {
          once: true
        });
      }
      return;
    }

    const script = document.createElement("script");
    script.src = source;
    script.async = true;
    script.addEventListener(
      "load",
      () => {
        script.dataset.loaded = "true";
        resolve();
      },
      { once: true }
    );
    script.addEventListener("error", () => reject(new Error(`Failed to load ${source}`)), {
      once: true
    });
    document.head.appendChild(script);
  });
}

function createSessionExpiredModal() {
  return (message = "Your session expired. Sign in again to continue.", onSignIn = null) =>
    new Promise((resolve) => {
      const overlay = document.createElement("div");
      overlay.className = "invoice-modal-backdrop";
      overlay.innerHTML = `
        <div class="invoice-modal-card" role="dialog" aria-modal="true" aria-live="polite">
          <h3>Session Expired</h3>
          <p>${escapeHtml(message)}</p>
          <div class="invoice-modal-actions">
            <button class="ui-button ui-button-ghost" type="button" data-session-later>Later</button>
            <button class="ui-button ui-button-primary" type="button" data-session-login>Sign In</button>
          </div>
        </div>
      `;

      const cleanup = (result) => {
        document.body.classList.remove("invoice-modal-open");
        overlay.remove();
        resolve(result);
      };

      overlay.addEventListener("click", (event) => {
        if (event.target === overlay) {
          cleanup(false);
        }
      });

      overlay.querySelector("[data-session-later]")?.addEventListener("click", () => cleanup(false));
      overlay.querySelector("[data-session-login]")?.addEventListener("click", async (event) => {
        const button = event.currentTarget;
        if (!(button instanceof HTMLButtonElement)) {
          cleanup(false);
          return;
        }

        if (typeof onSignIn !== "function") {
          cleanup(true);
          return;
        }

        button.disabled = true;
        button.textContent = "Signing in...";
        try {
          const result = await onSignIn();
          cleanup(result || false);
        } catch {
          button.disabled = false;
          button.textContent = "Sign In";
        }
      });

      document.body.appendChild(overlay);
      document.body.classList.add("invoice-modal-open");
    });
}

function resolveDraft(initialState) {
  const url = new URL(window.location.href);
  const requestedDraftId = url.searchParams.get("draft");
  const requestedInvoiceId = url.searchParams.get("invoice");
  const requestedEditToken = url.searchParams.get("editToken");
  const publicToken = url.searchParams.get("publicToken");
  const forceNew = url.searchParams.get("new") === "1" || url.hash === "#new";

  if (forceNew) {
    return createFreshDraft(initialState, { persist: false });
  }

  if (requestedDraftId) {
    const draft = getDraft(requestedDraftId);
    if (draft) {
      setActiveDraftId(draft.id);
      return draft;
    }
  }

  if (requestedInvoiceId && (requestedEditToken || hasSignedInSession())) {
    const existing = findDraftByRemoteId(requestedInvoiceId);
    if (existing) {
      existing.remoteMeta = {
        id: requestedInvoiceId,
        editToken: requestedEditToken || null,
        publicToken: publicToken || existing.remoteMeta?.publicToken || ""
      };
      return saveDraft(existing);
    }

    return createFreshDraft(initialState, {
      persist: false,
      remoteMeta: {
        id: requestedInvoiceId,
        editToken: requestedEditToken || null,
        publicToken: publicToken || ""
      }
    });
  }

  const activeDraftId = getActiveDraftId();
  if (activeDraftId) {
    const activeDraft = getDraft(activeDraftId);
    if (activeDraft) {
      return activeDraft;
    }
  }

  const drafts = listDrafts();
  if (drafts.length > 0) {
    setActiveDraftId(drafts[0].id);
    return drafts[0];
  }

  return createFreshDraft(initialState, { persist: false });
}

function createFreshDraft(initialState, options = {}) {
  const freshState = JSON.parse(JSON.stringify(initialState));
  const today = toIsoDate(new Date());
  const dueDate = toIsoDate(addDays(new Date(), 14));
  const createdAt = new Date().toISOString();
  const draftId = options.id || crypto.randomUUID();
  const isRemotePlaceholder = Boolean(options.remoteMeta?.id);
  const reserveInvoiceNumber = options.reserveInvoiceNumber === true && !isRemotePlaceholder;

  freshState.meta.invoiceNumber = reserveInvoiceNumber ? allocateNextInvoiceNumber() : peekNextInvoiceNumber();
  freshState.meta.invoiceDate = today;
  freshState.meta.dueDate = dueDate;

  if (isRemotePlaceholder) {
    freshState.items = [];
    freshState.notes = "";
    freshState.terms = "";
  } else {
    // New blank invoices keep example rows until the first real save.
    freshState.items = [
      { description: "Brand strategy sprint", quantity: 1, rate: 1200, tax: 0 },
      { description: "UI invoice template design", quantity: 2, rate: 450, tax: 5 }
    ];
  }

  if (options.persist === false) {
    return {
      id: draftId,
      state: freshState,
      remoteMeta: options.remoteMeta ? JSON.parse(JSON.stringify(options.remoteMeta)) : null,
      createdAt,
      updatedAt: createdAt,
      persisted: false,
      invoiceNumberPreview: !reserveInvoiceNumber && !isRemotePlaceholder
    };
  }

  return createDraft(freshState, {
    ...options,
    id: draftId
  });
}

function hasSignedInSession() {
  try {
    const raw = localStorage.getItem("invos.google.session");
    if (!raw) {
      return false;
    }

    const session = JSON.parse(raw);
    return Boolean(typeof session?.accessToken === "string" && session.accessToken.trim());
  } catch {
    return false;
  }
}

function readInitialState(node) {
  try {
    return JSON.parse(node.dataset.initialState || "{}");
  } catch {
    return {};
  }
}

function getByPath(object, path) {
  return path.split(".").reduce((value, key) => value?.[key], object);
}

function setByPath(object, path, nextValue) {
  const keys = path.split(".");
  const lastKey = keys.pop();
  const target = keys.reduce((value, key) => value[key], object);
  if (lastKey) {
    target[lastKey] = nextValue;
  }
}

function calculateLineAmount(item, state = null) {
  return calculateInvoiceLineAmount(item, state);
}

function calculateTaxAmount(item, state = null) {
  return calculateInvoiceTaxAmount(item, state);
}

function parseFiniteNumber(value) {
  const text = String(value ?? "").trim();
  if (!text) {
    return 0;
  }

  function findCurrencyOption(options, query) {
    const normalizedQuery = String(query || "").trim().toLocaleLowerCase();
    if (!normalizedQuery) return null;

    return options.find((option) => {
      const currency = parseCurrencySelectValue(option.value);
      if (!currency) return false;
      return [currency.country, currency.code, currency.countryCode, currency.symbol]
        .some((value) => String(value || "").toLocaleLowerCase().includes(normalizedQuery));
    }) || null;
  }
  const number = Number(text);
  return Number.isFinite(number) ? number : NaN;
}

function isValidTaxPercent(value) {
  const text = String(value ?? "").trim();
  if (!text) {
    return true;
  }
  const number = Number(text);
  return Number.isFinite(number) && number >= 0 && number <= 100;
}

function getValidTaxPercent(value) {
  if (!isValidTaxPercent(value)) {
    return 0;
  }
  return parseFiniteNumber(value);
}

function validateInvoiceState(state) {
  const errors = [];
  if (Array.isArray(state?.items)) {
    state.items.forEach((item, index) => {
      if (!isValidTaxPercent(item?.tax)) {
        errors.push({
          path: `items.${index}.tax`,
          message: "Tax must be between 0 and 100%"
        });
      }
    });
  }
  return {
    valid: errors.length === 0,
    errors
  };
}

function calculateAdjustmentAmount(adjustment, subtotal) {
  const rawValue = Number(adjustment?.value || 0);
  if (!Number.isFinite(rawValue) || rawValue <= 0 || adjustment?.enabled === false) {
    return 0;
  }

  const baseAmount = adjustment?.mode === "percent" ? Number(subtotal || 0) * (rawValue / 100) : rawValue;
  const sign = Number(adjustment?.sign);
  return baseAmount * (Number.isFinite(sign) ? sign : 1);
}

function getAdjustmentByKey(state, key) {
  if (!Array.isArray(state?.adjustments)) {
    return null;
  }
  return state.adjustments.find((adjustment) => adjustment?.key === key) || null;
}

function computeTotals(state) {
  const subtotal = Array.isArray(state?.items)
    ? state.items.reduce((sum, item) => sum + calculateLineAmount(item, state), 0)
    : 0;

  const lineTaxTotal = Array.isArray(state?.items)
    ? state.items.reduce((sum, item) => sum + calculateTaxAmount(item, state), 0)
    : 0;

  const adjustments = Array.isArray(state?.adjustments) ? state.adjustments : [];
  const discountAmount = adjustments
    .filter((adjustment) => adjustment?.key === "discount")
    .reduce((sum, adjustment) => sum + Math.abs(calculateAdjustmentAmount(adjustment, subtotal)), 0);
  const shippingAmount = adjustments
    .filter((adjustment) => adjustment?.key === "shipping")
    .reduce((sum, adjustment) => sum + Math.abs(calculateAdjustmentAmount(adjustment, subtotal)), 0);

  const taxTotal = lineTaxTotal;
  const grandTotal = subtotal + taxTotal + shippingAmount - discountAmount;

  return {
    subtotal,
    taxTotal,
    discountAmount,
    shippingAmount,
    grandTotal
  };
}

function formatNumberNoDecimals(value) {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(Math.round(Number(value || 0)));
}

function getCurrencyCodeForDisplay(stateOrCurrency) {
  const currency =
    stateOrCurrency?.currency && typeof stateOrCurrency.currency === "object"
      ? stateOrCurrency.currency
      : stateOrCurrency;
  return getSafeCurrencyCode(currency?.code || currency || "USD");
}

function getMoneyColumnHeading(baseLabel, stateOrCurrency) {
  const base = String(baseLabel || "").replace(/\s*\([A-Z]{3}\)\s*$/, "").trim() || "Amount";
  return `${base} (${getCurrencyCodeForDisplay(stateOrCurrency)})`;
}

function formatCurrency(value, currency = "USD") {
  const currencyInfo =
    currency && typeof currency === "object"
      ? currency
      : { code: String(currency || "USD") };
  const safeCurrency = getSafeCurrencyCode(currencyInfo.code);
  const amount = formatNumberNoDecimals(value);
  const prefix = getCurrencyPrefix({ ...currencyInfo, code: safeCurrency });
  return `${prefix}${prefix.length === 1 ? "" : " "}${amount}`;
}

function getSafeCurrencyCode(currencyCode = "USD") {
  const code = String(currencyCode || "USD").toUpperCase();
  try {
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: code
    }).format(0);
    return code;
  } catch {
    return "USD";
  }
}

function getCurrencyPrefix(currencyInfo) {
  const code = getSafeCurrencyCode(currencyInfo?.code || "USD");
  const dollarCodes = new Map([
    ["USD", "$"],
    ["CAD", "CA$"],
    ["AUD", "A$"],
    ["NZD", "NZ$"],
    ["SGD", "S$"],
    ["HKD", "HK$"]
  ]);
  if (dollarCodes.has(code)) {
    return dollarCodes.get(code);
  }
  return code;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function renderEditableText(element, value) {
  const text = String(value || "");
  element.innerHTML = escapeHtml(text).replace(/\n/g, "<br>");
}

function readEditableText(element) {
  return String(element.innerText || element.textContent || "")
    .replace(/\u00a0/g, " ")
    .replace(/\r/g, "")
    .split("\n")
    .map((line) => line.trim())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function isOptionalSectionHidden(currentState, sectionKey) {
  return Array.isArray(currentState?.hiddenSections) && currentState.hiddenSections.includes(sectionKey);
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

async function optimizeLogoImage(file) {
  const type = String(file?.type || "").toLowerCase();
  if (!type.startsWith("image/")) {
    return fileToDataUrl(file);
  }

  // Compress only JPG/PNG; all other image types keep original behavior.
  if (!(type === "image/jpeg" || type === "image/jpg" || type === "image/png")) {
    return fileToDataUrl(file);
  }

  try {
    const originalDataUrl = await fileToDataUrl(file);
    const image = await loadImageFromDataUrl(originalDataUrl);
    const maxDimension = 1600;
    const longestSide = Math.max(image.naturalWidth || image.width || 1, image.naturalHeight || image.height || 1);
    const scale = Math.min(1, maxDimension / longestSide);
    const width = Math.max(1, Math.round((image.naturalWidth || image.width || 1) * scale));
    const height = Math.max(1, Math.round((image.naturalHeight || image.height || 1) * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return originalDataUrl;
    }

    ctx.drawImage(image, 0, 0, width, height);

    let outputType = "image/png";
    let quality = undefined;

    if (type === "image/jpeg" || type === "image/jpg") {
      outputType = "image/jpeg";
      quality = 0.82;
    }

    let blob = await canvasToBlob(canvas, outputType, quality);
    if (!blob) {
      return originalDataUrl;
    }

    // Additional jpeg pass for very large uploads.
    if (outputType === "image/jpeg" && blob.size > 1_200_000) {
      blob = (await canvasToBlob(canvas, outputType, 0.7)) || blob;
    }

    // Keep original if optimization didn't help and no resize happened.
    const resized = scale < 0.999;
    if (!resized && blob.size >= file.size) {
      return originalDataUrl;
    }

    return blobToDataUrl(blob);
  } catch (error) {
    console.warn("Logo optimization failed, falling back to original upload.", error);
    return fileToDataUrl(file);
  }
}

function loadImageFromDataUrl(dataUrl) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Unable to decode image for optimization."));
    image.src = dataUrl;
  });
}

function canvasToBlob(canvas, type, quality) {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob || null), type, quality);
  });
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

function addDays(date, days) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function toIsoDate(date) {
  return new Date(date).toISOString().slice(0, 10);
}

function deriveInvoiceTitle(state) {
  return "Invoice";
}

function drawWrappedLines(pdf, lines, x, startY, maxWidth, lineHeight, options = {}) {
  let y = startY;
  lines.forEach((line) => {
    const chunks = pdf.splitTextToSize(String(line), maxWidth);
    chunks.forEach((chunk) => {
      if (options.align === "right") {
        pdf.text(chunk, x, y, { align: "right" });
      } else {
        pdf.text(chunk, x, y);
      }
      y += lineHeight;
    });
  });
}

function getWrappedBlockHeight(pdf, lines, maxWidth, lineHeight) {
  return lines.reduce((total, line) => {
    const chunks = pdf.splitTextToSize(String(line), maxWidth);
    return total + Math.max(chunks.length, 1) * lineHeight;
  }, 0);
}

async function getPdfLogoDimensions(source) {
  const text = String(source || "").trim();
  if (!text) {
    return null;
  }

  try {
    const image = await loadImageForPdf(text);
    const maxWidth = 48;
    const maxHeight = 18;
    const widthRatio = maxWidth / image.naturalWidth;
    const heightRatio = maxHeight / image.naturalHeight;
    const scale = Math.min(widthRatio, heightRatio, 1);

    return {
      src: text,
      format: getPdfImageFormat(text),
      width: image.naturalWidth * scale,
      height: image.naturalHeight * scale
    };
  } catch {
    return null;
  }
}

function loadImageForPdf(source) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Unable to load logo for PDF."));
    image.src = source;
  });
}

function getPdfImageFormat(source) {
  const text = String(source || "").toLowerCase();
  if (text.startsWith("data:image/jpeg") || text.startsWith("data:image/jpg") || /\.jpe?g(?:$|\?)/.test(text)) {
    return "JPEG";
  }
  return "PNG";
}

function drawPdfMoneyRow(pdf, label, amount, labelX, valueX, y, currencyCode) {
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(10);
  pdf.text(String(label || ""), labelX, y);
  pdf.text(formatCurrency(amount, currencyCode), valueX, y, { align: "right" });
}

function drawPdfTextBlock(pdf, label, value, x, startY, maxWidth, theme) {
  const text = String(value || "").trim();
  if (!text) {
    return startY;
  }

  let y = startY;
  const accent = getPdfAccentColor(theme);
  pdf.setFont("helvetica", "bold");
  pdf.setTextColor(accent[0], accent[1], accent[2]);
  pdf.text(label, x, y);
  y += 6;
  pdf.setFont("helvetica", "normal");
  pdf.setTextColor(15, 23, 42);

  const paragraphs = text.split("\n");
  paragraphs.forEach((paragraph) => {
    const lines = pdf.splitTextToSize(paragraph, maxWidth);
    lines.forEach((line) => {
      pdf.text(line, x, y);
      y += 5;
    });
  });

  return y + 3;
}

function drawPdfPaymentMethodsBlock(pdf, methods, x, startY, maxWidth, theme) {
  const rows = Array.isArray(methods)
    ? methods
        .map((item) => ({
          type: String(item?.type || "").trim(),
          value: String(item?.value || "").trim()
        }))
        .filter((item) => item.type && item.value)
    : [];

  if (!rows.length) {
    return startY;
  }

  const accent = getPdfAccentColor(theme);
  let y = startY;
  pdf.setFont("helvetica", "bold");
  pdf.setTextColor(accent[0], accent[1], accent[2]);
  pdf.text("Payment Methods", x, y);
  y += 6;

  rows.forEach((row) => {
    const label = `${row.type}: `;
    pdf.setFont("helvetica", "bold");
    pdf.setTextColor(15, 23, 42);
    pdf.text(label, x, y);

    const labelWidth = pdf.getTextWidth(label);
    const valueX = x + labelWidth;
    const href = normalizeUrl(row.value);

    if (isLikelyUrl(row.value)) {
      pdf.setFont("helvetica", "normal");
      pdf.setTextColor(15, 23, 42);
      const valueLines = pdf.splitTextToSize(row.value, Math.max(20, maxWidth - labelWidth));
      valueLines.forEach((line, idx) => {
        const currentY = y + idx * 5;
        const lineX = idx === 0 ? valueX : x;
        pdf.text(line, lineX, currentY);
        const lineWidth = pdf.getTextWidth(line);
        pdf.link(lineX, currentY - 3.8, lineWidth, 5.2, { url: href });
      });
      y += valueLines.length * 5;
    } else {
      pdf.setFont("helvetica", "normal");
      pdf.setTextColor(15, 23, 42);
      const valueLines = pdf.splitTextToSize(row.value, Math.max(20, maxWidth - labelWidth));
      valueLines.forEach((line, idx) => {
        const currentY = y + idx * 5;
        const lineX = idx === 0 ? valueX : x;
        pdf.text(line, lineX, currentY);
      });
      y += valueLines.length * 5;
    }
  });

  pdf.setTextColor(15, 23, 42);
  return y + 3;
}

function isLikelyUrl(value) {
  const text = String(value || "").trim();
  if (!text || /\s/.test(text) || text.includes("@")) {
    return false;
  }

  return /^(https?:\/\/|www\.)/i.test(text) || /^[a-z0-9-]+(?:\.[a-z0-9-]+)+(?:\/[^\s]*)?$/i.test(text);
}

function normalizeUrl(value) {
  const text = String(value || "").trim();
  if (/^https?:\/\//i.test(text)) {
    return text;
  }
  if (/^www\./i.test(text)) {
    return `https://${text}`;
  }
  if (/^[a-z0-9-]+(?:\.[a-z0-9-]+)+(?:\/[^\s]*)?$/i.test(text)) {
    return `https://${text}`;
  }
  return text;
}

function getPdfAccentColor(theme) {
  const key = String(theme || "").trim().toLowerCase();
  if (key === "gray") return [107, 114, 128];
  if (key === "purple") return [79, 70, 229];
  return [15, 23, 42];
}

function buildPdfAdjustmentRows(state, totalsOrSubtotal) {
  const totals =
    totalsOrSubtotal && typeof totalsOrSubtotal === "object"
      ? totalsOrSubtotal
      : computeTotals({ ...state, subtotal: Number(totalsOrSubtotal || 0) });
  const discount = getAdjustmentByKey(state, "discount");
  const discountValue = Number(discount?.value || 0);
  const discountLabel =
    discount?.mode === "percent" && Number.isFinite(discountValue) && discountValue > 0
      ? `Discount (${formatNumberNoDecimals(discountValue)}%)`
      : "Discount";
  const shipping = getAdjustmentByKey(state, "shipping");
  const shippingValue = Number(shipping?.value || 0);
  const shippingLabel =
    shipping?.mode === "percent" && Number.isFinite(shippingValue) && shippingValue > 0
      ? `Shipping (${formatNumberNoDecimals(shippingValue)}%)`
      : "Shipping";
  const rows = [];
  if (!state?.hiddenColumns?.includes("tax")) {
    rows.push({ label: "Tax", amount: Number(totals.taxTotal || 0) });
  }
  if (discount?.enabled !== false) {
    rows.push({ label: discountLabel, amount: Math.abs(Number(totals.discountAmount || 0)) });
  }

  if (shipping?.enabled === true || Number(totals.shippingAmount || 0) > 0) {
    rows.push({ label: shippingLabel, amount: Math.abs(Number(totals.shippingAmount || 0)) });
  }

  return rows;
}

function formatDateValue(value) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return String(value);
  }
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}

export {
  buildPdfAdjustmentRows,
  calculateAdjustmentAmount,
  calculateLineAmount,
  calculateTaxAmount,
  computeTotals,
  getValidTaxPercent,
  isValidTaxPercent,
  validateInvoiceState
};
