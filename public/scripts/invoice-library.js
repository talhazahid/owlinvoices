import {
  allocateNextInvoiceNumber,
  buildDraftSummary,
  deleteDraft,
  getDraft,
  isSeedDraftRecord,
  listDrafts,
  reconcileRemoteDrafts,
  saveDraft
} from "./invoice-storage.js?v=20260804b";
import {
  buildInvoicePdfTableColumns,
  drawInvoicePdfColumnText
} from "./invoice-pdf-layout.js?v=20260731a";
import { calculateLineAmount, calculateTaxAmount } from "./invoice-calculations.js?v=20260803a";
import {
  normalizeRemoteInvoiceState,
  prepareInvoiceForApi
} from "./invoice-persistence.js?v=20260804a";

const API_BASE = window.__INVOS_API_BASE__ || "/api/v1";
const GOOGLE_SESSION_KEY = "invos.google.session";
const AUTH_READY_TIMEOUT_MS = 5000;
const API_REQUEST_TIMEOUT_MS = 15000;
const root = document.querySelector("[data-invoice-library]");

if (root) {
  const mode = root.dataset.libraryMode === "customers" ? "customers" : "invoices";
  const tableShell = root.querySelector(".invoice-library-table-shell");
  const rowsNode = root.querySelector("[data-library-rows]");
  const emptyNode = root.querySelector("[data-invoice-library-empty]");
  const bulkButton = root.querySelector("[data-bulk-download]");
  const bulkDeleteButton = root.querySelector("[data-bulk-delete]");
  const searchInput = root.querySelector("[data-library-search]");
  const sortSelect = root.querySelector("[data-library-sort]");
  const dateRangeSelect = root.querySelector("[data-library-date-range]");
  const customDateShell = root.querySelector("[data-library-date-custom]");
  const customDateStartInput = root.querySelector("[data-library-date-start]");
  const customDateEndInput = root.querySelector("[data-library-date-end]");
  const selectAll = root.querySelector("[data-select-all]");
  const modal = createInvoiceModal();

  const selectedIds = new Set();
  let searchQuery = "";
  let sortOrder = "date-desc";
  let dateRange = "all";
  let customDateStart = "";
  let customDateEnd = "";
  let rowCache = [];
  let remoteInvoicesLoaded = false;
  let authPromptOpen = false;
  let tableBusy = false;
  const syncStatus = document.createElement("p");
  syncStatus.setAttribute("role", "status");
  syncStatus.hidden = true;
  root.prepend(syncStatus);
  let remoteLoadFailed = false;

  function showSyncFailure() {
    remoteLoadFailed = true;
    syncStatus.hidden = false;
    syncStatus.textContent = "We couldn’t load your saved invoices. Your account data has not been removed. ";
    const retry = document.createElement("button");
    retry.type = "button";
    retry.className = "ui-button ui-button-secondary";
    retry.textContent = "Retry";
    retry.addEventListener("click", async () => {
      retry.disabled = true;
      await syncRemoteInvoices();
      render();
    });
    syncStatus.append(retry);
  }

  async function handleExpiredSession() {
    if (authPromptOpen) {
      return;
    }

    authPromptOpen = true;
    try {
      window.__INVOS_AUTH__?.clearSession?.();
      remoteInvoicesLoaded = true;
      render();
      await modal.sessionExpired("Your Google session has ended. Please sign in again to sync invoices.");
      const returnTo = `${window.location.pathname}${window.location.search}`;
      window.location.assign(`/?signin=1&returnTo=${encodeURIComponent(returnTo)}`);
    } finally {
      authPromptOpen = false;
    }
  }

  cleanupLegacyDummyData();
  render();
  void syncRemoteInvoices().then(() => {
    render();
  });

  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      searchQuery = e.target.value.toLowerCase().trim();
      render();
    });
  }

  if (sortSelect) {
    sortSelect.addEventListener("change", () => {
      sortOrder = String(sortSelect.value || "date-desc");
      render();
    });
  }

  if (dateRangeSelect) {
    dateRangeSelect.addEventListener("change", () => {
      dateRange = String(dateRangeSelect.value || "all");
      if (customDateShell) {
        customDateShell.hidden = dateRange !== "custom";
      }
      render();
    });
  }

  if (customDateStartInput) {
    customDateStartInput.addEventListener("input", () => {
      customDateStart = String(customDateStartInput.value || "");
      render();
    });
  }

  if (customDateEndInput) {
    customDateEndInput.addEventListener("input", () => {
      customDateEnd = String(customDateEndInput.value || "");
      render();
    });
  }

  if (bulkButton) {
    bulkButton.addEventListener("click", async () => {
      const selectedRows = rowCache.filter((row) => selectedIds.has(row.summary.id));
      if (selectedRows.length === 0) {
        await modal.alert("Please select Invoice to download.");
        return;
      }

      bulkButton.disabled = true;
      const originalMarkup = bulkButton.innerHTML;
      bulkButton.innerHTML = '<i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i> Preparing';

      try {
        await downloadRows(selectedRows);
      } finally {
        bulkButton.innerHTML = originalMarkup;
        updateBulkButtonState();
      }
    });
  }

  if (selectAll) {
    selectAll.addEventListener("change", () => {
      const visibleRows = getVisibleRows();
      if (selectAll.checked) {
        visibleRows.forEach((row) => selectedIds.add(row.summary.id));
      } else {
        visibleRows.forEach((row) => selectedIds.delete(row.summary.id));
      }

      syncSelectionState();
      updateBulkButtonState();
    });
  }

  function render() {
    const signedIn = isSignedInSession();
    rowCache = buildVisibleRowCache(signedIn);

    if (!rowsNode || !emptyNode || !tableShell) {
      return;
    }

    if (tableBusy || (signedIn && !remoteInvoicesLoaded && rowCache.length === 0)) {
      tableShell.hidden = false;
      emptyNode.hidden = true;
      rowsNode.innerHTML = buildSkeletonRows();
      if (selectAll) {
        selectAll.checked = false;
        selectAll.indeterminate = false;
      }
      updateBulkButtonState();
      return;
    }

    const visibleRows = getVisibleRows();

    if (visibleRows.length === 0) {
      const hasAnyData = rowCache.length > 0;
      tableShell.hidden = !hasAnyData || searchQuery !== "";
      emptyNode.hidden = hasAnyData && searchQuery === "";
      if (remoteLoadFailed && !hasAnyData) emptyNode.hidden = true;
      
      rowsNode.innerHTML = searchQuery !== "" ? `<tr><td colspan="8" style="text-align:center; padding: 40px; color: #64748b;">No results found for "${escapeHtml(searchQuery)}"</td></tr>` : "";
      
      if (selectAll) {
        selectAll.checked = false;
        selectAll.indeterminate = false;
      }
      updateBulkButtonState();
      return;
    }

    tableShell.hidden = false;
    emptyNode.hidden = true;

    rowsNode.innerHTML = visibleRows
      .map((row) => {
        const editUrl = buildDashboardEditUrl(row.draft);
        const selected = selectedIds.has(row.summary.id);

        return `
          <tr data-row-id="${escapeHtml(row.summary.id)}" data-edit-url="${escapeAttribute(editUrl)}">
            <td class="col-select">
              <input type="checkbox" data-row-select="${escapeHtml(row.summary.id)}" ${selected ? "checked" : ""} aria-label="Select invoice" />
            </td>
            <td>
              ${
                mode === "customers"
                  ? `<span class="invoice-row-customer-link">${escapeHtml(row.customer)}</span>`
                  : `<span class="invoice-row-title-link">${escapeHtml(row.summary.title)}</span>`
              }
            </td>
            <td>
              ${
                mode === "customers"
                  ? `<strong>${escapeHtml(row.summary.title)}</strong>`
                  : `<span class="invoice-row-customer-link">${escapeHtml(row.customer)}</span>`
              }
            </td>
            <td>${escapeHtml(row.summary.invoiceNumber)}</td>
            <td>${escapeHtml(formatDate(row.summary.dueDate))}</td>
            <td>${escapeHtml(formatCurrency(row.summary.grandTotal, row.summary.currencyCode))}</td>
            <td>${escapeHtml(formatDate(row.summary.createdAt))}</td>
            <td>
              <div class="invoice-actions-row">
                <a class="invoice-action-button" href="${escapeAttribute(editUrl)}">
                  <i class="fa-regular fa-pen-to-square" aria-hidden="true"></i>
                  Edit
                </a>
                <button class="invoice-action-button" type="button" data-download-id="${escapeHtml(row.summary.id)}">
                  <i class="fa-solid fa-download" aria-hidden="true"></i>
                  Download
                </button>
                <button class="invoice-action-button" type="button" data-duplicate-id="${escapeHtml(row.summary.id)}">
                  <i class="fa-regular fa-copy" aria-hidden="true"></i>
                  Duplicate
                </button>
                <button class="invoice-action-button is-danger" type="button" data-delete-id="${escapeHtml(row.summary.id)}">
                  <i class="fa-regular fa-trash-can" aria-hidden="true"></i>
                  Delete
                </button>
              </div>
            </td>
          </tr>
        `;
      })
      .join("");

    bindRowEvents();
    syncSelectionState();
    updateBulkButtonState();
  }

  function buildVisibleRowCache(signedIn) {
    let rows = listDrafts()
      .filter((draft) => {
        const id = String(draft?.id || "");
        if (id.startsWith("dummy-")) return false;
        if (isSeedDraftRecord(draft)) return false;
        return true;
      })
      .map((draft) => {
        const summary = buildDraftSummary(draft);
        return {
          draft,
          summary,
          customer: String(summary.clientCompany || "Unknown Customer").trim() || "Unknown Customer"
        };
      });

    if (!signedIn) {
      return collapseDuplicateRows(rows);
    }

    return collapseDuplicateRows(rows);
  }

  function bindRowEvents() {
    rowsNode?.querySelectorAll("[data-row-id]").forEach((rowNode) => {
      rowNode.addEventListener("click", (event) => {
        const interactive = event.target instanceof Element ? event.target.closest("button, a, input, label") : null;
        if (interactive) {
          return;
        }

        const editUrl = rowNode.getAttribute("data-edit-url");
        if (editUrl) {
          window.location.href = editUrl;
        }
      });
    });

    rowsNode?.querySelectorAll("[data-row-select]").forEach((node) => {
      node.addEventListener("change", () => {
        const id = node.getAttribute("data-row-select");
        if (!id) {
          return;
        }

        if (node.checked) {
          selectedIds.add(id);
        } else {
          selectedIds.delete(id);
        }

        syncSelectionState();
        updateBulkButtonState();
      });
    });

    rowsNode?.querySelectorAll("[data-delete-id]").forEach((button) => {
      button.addEventListener("click", async () => {
        button.blur();
        const id = button.getAttribute("data-delete-id");
        if (!id) {
          return;
        }

        const confirmed = await modal.confirm("Would you like to delete this invoice?");
        if (!confirmed) {
          return;
        }

        const row = rowCache.find((item) => item.summary.id === id);
        if (!row) {
          return;
        }

        const deleteTargets = expandRowsForDelete([row]);
        let failedCount = 0;
        const failureReasons = new Set();
        for (const target of deleteTargets) {
          const removed = await deleteInvoice(target);
          if (!removed.ok) {
            failedCount += 1;
            if (removed.reason) {
              failureReasons.add(removed.reason);
            }
            continue;
          }

          selectedIds.delete(target.summary.id);
          deleteDraft(target.summary.id);
        }

        render();
        if (failedCount > 0) {
          await modal.alert(formatDeleteFailureMessage(failedCount, deleteTargets.length, failureReasons));
        }
      });
    });

    rowsNode?.querySelectorAll("[data-download-id]").forEach((button) => {
      button.addEventListener("click", async () => {
        button.blur();
        const id = button.getAttribute("data-download-id");
        if (!id) {
          return;
        }

        const row = rowCache.find((item) => item.summary.id === id);
        if (!row) {
          return;
        }

        button.disabled = true;
        const original = button.innerHTML;
        button.innerHTML = '<i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i> Download';

        try {
          await downloadRows([row]);
        } finally {
          button.innerHTML = original;
          button.disabled = false;
        }
      });
    });

    rowsNode?.querySelectorAll("[data-duplicate-id]").forEach((button) => {
      button.addEventListener("click", async (event) => {
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();
        button.blur();
        const id = button.getAttribute("data-duplicate-id");
        if (!id) return;
        const row = rowCache.find((item) => item.summary.id === id);
        if (!row) return;
        button.disabled = true;
        const original = button.innerHTML;
        button.innerHTML = '<i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i> Duplicate';
        try {
          tableBusy = true;
          render();
          const duplicate = duplicateDraft(row.draft);
          const syncedDuplicate = await syncDuplicatedDraftToCloud(duplicate, {
            onExpiredSession: handleExpiredSession
          });
          tableBusy = false;

          if (isSignedInSession() && !syncedDuplicate?.remoteMeta?.id) {
            render();
            return;
          }

          render();
        } finally {
          tableBusy = false;
          render();
          button.innerHTML = original;
          button.disabled = false;
        }
      });
    });
  }

  function getVisibleRows() {
    let rows = rowCache;

    if (searchQuery) {
      rows = rows.filter((row) => {
        const customerMatch = row.customer.toLowerCase().includes(searchQuery);
        const titleMatch = row.summary.title.toLowerCase().includes(searchQuery);
        const numberMatch = row.summary.invoiceNumber.toLowerCase().includes(searchQuery);
        return customerMatch || titleMatch || numberMatch;
      });
    }

    rows = rows.filter((row) => matchesDateRange(row.summary.createdAt));

    return [...rows].sort(compareVisibleRows);
  }

  if (bulkDeleteButton) {
    bulkDeleteButton.addEventListener("click", async () => {
      const selectedRows = rowCache.filter((row) => selectedIds.has(row.summary.id));
      if (selectedRows.length === 0) {
        await modal.alert("Please select Invoice to delete.");
        return;
      }

      const confirmed = await modal.confirm("Would you like to delete all selected invoices?");
      if (!confirmed) {
        return;
      }

      bulkDeleteButton.disabled = true;
      const originalMarkup = bulkDeleteButton.innerHTML;
      bulkDeleteButton.innerHTML = '<i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i> Deleting';

      try {
        const deleteTargets = expandRowsForDelete(selectedRows);
        let failedCount = 0;
        const failureReasons = new Set();
        for (const row of deleteTargets) {
          const removed = await deleteInvoice(row);
          if (!removed.ok) {
            failedCount += 1;
            if (removed.reason) {
              failureReasons.add(removed.reason);
            }
            continue;
          }

          selectedIds.delete(row.summary.id);
          deleteDraft(row.summary.id);
        }

        render();
        if (failedCount > 0) {
          await modal.alert(formatDeleteFailureMessage(failedCount, deleteTargets.length, failureReasons));
        }
      } finally {
        bulkDeleteButton.innerHTML = originalMarkup;
        updateBulkButtonState();
      }
    });
  }

  function cleanupLegacyDummyData() {
    try {
      const sessionRaw = localStorage.getItem(GOOGLE_SESSION_KEY);
      const session = sessionRaw ? JSON.parse(sessionRaw) : null;
      const email = String(session?.email || "").trim().toLowerCase();
      if (!email) return;

      const scope = `u:${encodeURIComponent(email)}`;
      const key = `invos.invoice.drafts.v2.${scope}`;
      const raw = localStorage.getItem(key);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      let changed = false;

      Object.keys(parsed || {}).forEach((id) => {
        if (id.startsWith("dummy-") || isSeedDraftRecord(parsed[id])) {
          delete parsed[id];
          changed = true;
        }
      });

      if (changed) {
        localStorage.setItem(key, JSON.stringify(parsed));
      }
    } catch {
      // no-op
    }
  }

  async function syncRemoteInvoices() {
    remoteLoadFailed = false;
    syncStatus.hidden = true;
    await waitForAuthReady();

    if (!isSignedInSession()) {
      return;
    }

    try {
      let response = await fetchWithTimeout(`${API_BASE}/user/invoices`, {
        headers: {
          ...authHeaders()
        }
      });
      if (response.status === 401 && (await tryRefreshSession())) {
        response = await fetchWithTimeout(`${API_BASE}/user/invoices`, {
          headers: {
            ...authHeaders()
          }
        });
      }
      if (response.status === 401) {
        remoteInvoicesLoaded = true;
        render();
        await handleExpiredSession();
        return;
      }
      if (!response.ok) {
        remoteInvoicesLoaded = true;
        showSyncFailure();
        return;
      }

      const payload = await response.json();
      if (!Array.isArray(payload?.invoices)) throw new Error("Invalid invoice response");
      const invoices = Array.isArray(payload?.invoices) ? payload.invoices : [];
      reconcileRemoteDrafts(invoices);
      mergeRemoteInvoices(invoices);
      await syncPendingLocalDrafts(invoices);
      remoteInvoicesLoaded = true;
    } catch {
      // Keep local fallback when the API is unavailable.
      remoteInvoicesLoaded = true;
      showSyncFailure();
    }
  }

  async function syncPendingLocalDrafts(remoteInvoices = []) {
    const drafts = listDrafts().filter((draft) => shouldSyncDraftToUserAccount(draft));
    for (const draft of drafts) {
      try {
        const remoteMatch = findMatchingRemoteInvoice(draft, remoteInvoices);
        if (remoteMatch) {
          saveDraft({
            ...draft,
            remoteMeta: {
              id: remoteMatch.id,
              publicToken: remoteMatch.publicToken || "",
              editToken: null
            }
          });
          continue;
        }

        const response = await fetchWithTimeout(`${API_BASE}/user/invoices`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...authHeaders()
          },
          body: JSON.stringify({
            invoice: prepareInvoiceForApi(draft.state)
          })
        });

        if (response.status === 401) {
          await handleExpiredSession();
          return;
        }

        if (!response.ok) {
          continue;
        }

        const payload = await response.json();
        saveDraft({
          ...draft,
          remoteMeta: {
            id: payload.id,
            publicToken: payload.publicToken || "",
            editToken: null
          }
        });
      } catch {
        // Keep local fallback when remote sync is unavailable.
      }
    }
  }

  function shouldSyncDraftToUserAccount(draft) {
    if (!draft?.state) {
      return false;
    }
    if (isSeedDraftRecord(draft)) {
      return false;
    }

    const remoteId = String(draft?.remoteMeta?.id || "").trim();
    const guestEditToken = String(draft?.remoteMeta?.editToken || "").trim();
    return !remoteId || Boolean(guestEditToken);
  }

  function mergeRemoteInvoices(invoices) {
    const existingByRemoteId = new Map(
      listDrafts()
        .filter((draft) => draft?.remoteMeta?.id)
        .map((draft) => [draft.remoteMeta.id, draft])
    );

    invoices.forEach((entry) => {
      const remoteId = String(entry?.id || "").trim();
      if (!remoteId || !entry?.invoice) {
        return;
      }

      const existing = existingByRemoteId.get(remoteId) || null;
      const remoteUpdatedAt = toTimestamp(entry.updatedAt);
      const localUpdatedAt = toTimestamp(existing?.updatedAt);
      const useRemoteState = !existing || remoteUpdatedAt >= localUpdatedAt;

      const nextRecord = {
        id: existing?.id || crypto.randomUUID(),
        state: clone(useRemoteState
          ? normalizeRemoteInvoiceState(entry.invoice, existing?.state || {})
          : existing.state),
        remoteMeta: {
          id: remoteId,
          publicToken: String(entry.publicToken || existing?.remoteMeta?.publicToken || ""),
          editToken: null
        },
        createdAt: existing?.createdAt || entry.createdAt || new Date().toISOString(),
        updatedAt: useRemoteState ? entry.updatedAt || new Date().toISOString() : existing?.updatedAt
      };

      saveDraft(nextRecord);
    });
  }

  async function deleteInvoice(row) {
    const remoteId = String(row?.draft?.remoteMeta?.id || "").trim();
    if (!remoteId || !isSignedInSession()) {
      return { ok: true };
    }

    try {
      let response = await fetch(`${API_BASE}/user/invoices/${encodeURIComponent(remoteId)}`, {
        method: "DELETE",
        headers: {
          ...authHeaders()
        }
      });
      if (response.status === 401 && (await tryRefreshSession())) {
        response = await fetch(`${API_BASE}/user/invoices/${encodeURIComponent(remoteId)}`, {
          method: "DELETE",
          headers: {
            ...authHeaders()
          }
        });
      }
      if (response.status === 401) {
        await handleExpiredSession();
        return {
          ok: false,
          reason: "Your sign-in session expired. Please sign in again, then retry deleting the synced invoice."
        };
      }
      if (response.ok || response.status === 404) {
        return { ok: true };
      }
      const errorText = await readResponseError(response);
      return {
        ok: false,
        reason: errorText
          ? `Cloud delete failed (${response.status}): ${errorText}`
          : `Cloud delete failed (${response.status}). Please retry shortly.`
      };
    } catch {
      return {
        ok: false,
        reason: "Network error while deleting the synced invoice. Please check the connection and retry."
      };
    }
  }

  function formatDeleteFailureMessage(failedCount, selectedCount, failureReasons) {
    const prefix =
      failedCount === selectedCount
        ? "Selected invoices could not be deleted."
        : `${failedCount} selected invoice${failedCount === 1 ? "" : "s"} could not be deleted.`;
    const reasons = [...failureReasons].filter(Boolean);
    if (reasons.length === 0) {
      return `${prefix} Please retry shortly.`;
    }
    return `${prefix} ${reasons.slice(0, 2).join(" ")}`;
  }

  function expandRowsForDelete(rows) {
    const seen = new Set();
    const expanded = [];

    rows.forEach((row) => {
      const candidates = Array.isArray(row?.duplicateRows) && row.duplicateRows.length > 0 ? row.duplicateRows : [row];
      candidates.forEach((candidate) => {
        const id = String(candidate?.summary?.id || "").trim();
        if (!id || seen.has(id)) {
          return;
        }
        seen.add(id);
        expanded.push(candidate);
      });
    });

    return expanded;
  }

  function updateBulkButtonState() {
    if (!bulkButton) {
      return;
    }

    const selectedCount = rowCache.filter((row) => selectedIds.has(row.summary.id)).length;
    bulkButton.disabled = false;
    bulkButton.innerHTML =
      selectedCount > 0
        ? `<i class="fa-regular fa-file-pdf" aria-hidden="true"></i> Download PDF (${selectedCount})`
        : '<i class="fa-regular fa-file-pdf" aria-hidden="true"></i> Download PDF';

    if (bulkDeleteButton) {
      const shouldShowDeleteAll = selectedCount > 0;
      bulkDeleteButton.hidden = !shouldShowDeleteAll;
      bulkDeleteButton.disabled = false;
      bulkDeleteButton.innerHTML =
        selectedCount > 0
          ? `<i class="fa-regular fa-trash-can" aria-hidden="true"></i> Delete Selected (${selectedCount})`
          : '<i class="fa-regular fa-trash-can" aria-hidden="true"></i> Delete Selected';
    }
  }

  function syncSelectionState() {
    const visibleRows = getVisibleRows();
    const visibleIds = new Set(visibleRows.map((row) => row.summary.id));

    rowsNode?.querySelectorAll("[data-row-select]").forEach((checkbox) => {
      const id = checkbox.getAttribute("data-row-select") || "";
      checkbox.checked = selectedIds.has(id);
    });

    if (!selectAll) {
      return;
    }

    if (visibleRows.length === 0) {
      selectAll.checked = false;
      selectAll.indeterminate = false;
      return;
    }

    const selectedVisible = [...visibleIds].filter((id) => selectedIds.has(id)).length;
    selectAll.checked = selectedVisible === visibleRows.length;
    selectAll.indeterminate = selectedVisible > 0 && selectedVisible < visibleRows.length;
  }
}

function isSignedInSession() {
  const session = getSessionUser();
  return Boolean(session?.accessToken);
}

function authHeaders() {
  const session = getSessionUser();
  if (!session?.accessToken) {
    return {};
  }

  const headers = {
    "x-user-token": session.accessToken
  };

  if (session?.email) {
    headers["x-user-email"] = session.email;
  }

  return headers;
}

function getSessionUser() {
  try {
    const raw = localStorage.getItem(GOOGLE_SESSION_KEY);
    if (!raw) {
      return null;
    }

    const session = JSON.parse(raw);
    return {
      accessToken: typeof session?.accessToken === "string" ? session.accessToken.trim() : "",
      email: typeof session?.email === "string" ? session.email.trim() : ""
    };
  } catch {
    return null;
  }
}

async function tryRefreshSession() {
  try {
    const refreshSession = window.__INVOS_AUTH__?.refreshSession;
    if (typeof refreshSession !== "function") {
      return false;
    }

    return Boolean(await refreshSession({ interactive: false }));
  } catch {
    return false;
  }
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function buildInvoiceSignature(summary) {
  return [
    String(summary?.title || "").trim().toLowerCase(),
    String(summary?.clientCompany || "").trim().toLowerCase(),
    String(summary?.invoiceNumber || "").trim().toLowerCase(),
    String(summary?.dueDate || "").trim(),
    String(Number(summary?.grandTotal || 0).toFixed(2)),
    String(summary?.currencyCode || "").trim().toUpperCase()
  ].join("|");
}

function collapseDuplicateRows(rows) {
  const groupsBySignature = new Map();

  rows.forEach((row) => {
    const signature = buildInvoiceSignature(row.summary);
    const group = groupsBySignature.get(signature) || [];
    group.push(row);
    groupsBySignature.set(signature, group);
  });

  const collapsedRows = [];
  groupsBySignature.forEach((group) => {
    const sortedGroup = [...group].sort(compareRowPriority);
    const [best] = sortedGroup;
    if (best) {
      collapsedRows.push({
        ...best,
        duplicateRows: sortedGroup
      });
    }
  });

  return collapsedRows.sort(
    (left, right) => toTimestamp(right?.summary?.updatedAt) - toTimestamp(left?.summary?.updatedAt)
  );
}

function compareRowPriority(left, right) {
  const leftRemoteId = String(left?.draft?.remoteMeta?.id || "").trim();
  const rightRemoteId = String(right?.draft?.remoteMeta?.id || "").trim();

  if (leftRemoteId && !rightRemoteId) {
    return -1;
  }

  if (!leftRemoteId && rightRemoteId) {
    return 1;
  }

  const updatedDiff = toTimestamp(right?.summary?.updatedAt) - toTimestamp(left?.summary?.updatedAt);
  if (updatedDiff !== 0) {
    return updatedDiff;
  }

  return String(left?.summary?.id || "").localeCompare(String(right?.summary?.id || ""));
}

function compareVisibleRows(left, right) {
  switch (sortOrderValue()) {
    case "date-asc":
      return toTimestamp(left?.summary?.createdAt) - toTimestamp(right?.summary?.createdAt);
    case "invoice-number-asc":
      return extractInvoiceNumberValue(left?.summary?.invoiceNumber) - extractInvoiceNumberValue(right?.summary?.invoiceNumber);
    case "invoice-number-desc":
      return extractInvoiceNumberValue(right?.summary?.invoiceNumber) - extractInvoiceNumberValue(left?.summary?.invoiceNumber);
    case "customer-asc":
      return String(left?.customer || "").localeCompare(String(right?.customer || ""), undefined, { sensitivity: "base" });
    case "customer-desc":
      return String(right?.customer || "").localeCompare(String(left?.customer || ""), undefined, { sensitivity: "base" });
    case "amount-asc":
      return Number(left?.summary?.grandTotal || 0) - Number(right?.summary?.grandTotal || 0);
    case "amount-desc":
      return Number(right?.summary?.grandTotal || 0) - Number(left?.summary?.grandTotal || 0);
    case "date-desc":
    default:
      return toTimestamp(right?.summary?.createdAt) - toTimestamp(left?.summary?.createdAt);
  }
}

function sortOrderValue() {
  return root?.querySelector("[data-library-sort]")?.value || "date-desc";
}

function extractInvoiceNumberValue(invoiceNumber) {
  const match = String(invoiceNumber || "").match(/(\d+)/);
  if (!match) {
    return Number.MAX_SAFE_INTEGER;
  }

  const value = Number.parseInt(match[1], 10);
  return Number.isFinite(value) ? value : Number.MAX_SAFE_INTEGER;
}

function matchesDateRange(value) {
  if (dateRangeValue() === "all") {
    return true;
  }

  const date = parseDateAtStartOfDay(value);
  if (!date) {
    return false;
  }

  const bounds = getDateRangeBounds(dateRangeValue());
  if (!bounds) {
    return true;
  }

  return date >= bounds.start && date <= bounds.end;
}

function dateRangeValue() {
  return root?.querySelector("[data-library-date-range]")?.value || "all";
}

function getDateRangeBounds(range) {
  const now = new Date();
  const today = startOfDay(now);
  const endToday = endOfDay(now);

  switch (range) {
    case "today":
      return { start: today, end: endToday };
    case "yesterday": {
      const yesterday = addDays(today, -1);
      return { start: startOfDay(yesterday), end: endOfDay(yesterday) };
    }
    case "last-7":
      return { start: startOfDay(addDays(today, -6)), end: endToday };
    case "last-30":
      return { start: startOfDay(addDays(today, -29)), end: endToday };
    case "this-week": {
      const start = startOfWeek(today);
      return { start, end: endToday };
    }
    case "last-week": {
      const currentWeekStart = startOfWeek(today);
      const start = addDays(currentWeekStart, -7);
      const end = endOfDay(addDays(currentWeekStart, -1));
      return { start, end };
    }
    case "this-month": {
      const start = new Date(today.getFullYear(), today.getMonth(), 1);
      return { start, end: endToday };
    }
    case "last-month": {
      const start = new Date(today.getFullYear(), today.getMonth() - 1, 1);
      const end = endOfDay(new Date(today.getFullYear(), today.getMonth(), 0));
      return { start, end };
    }
    case "this-year": {
      const start = new Date(today.getFullYear(), 0, 1);
      return { start, end: endToday };
    }
    case "custom":
      return getCustomDateBounds();
    default:
      return null;
  }
}

function getCustomDateBounds() {
  const startInput = root?.querySelector("[data-library-date-start]");
  const endInput = root?.querySelector("[data-library-date-end]");
  const start = startInput?.value ? parseDateAtStartOfDay(startInput.value) : null;
  const end = endInput?.value ? parseDateAtEndOfDay(endInput.value) : null;

  if (!start && !end) {
    return null;
  }

  return {
    start: start || new Date(-8640000000000000),
    end: end || new Date(8640000000000000)
  };
}

function findMatchingRemoteInvoice(draft, remoteInvoices) {
  const signature = buildInvoiceSignature(buildDraftSummary(draft));

  return (Array.isArray(remoteInvoices) ? remoteInvoices : []).find((entry) => {
    const remoteSummary = buildRemoteInvoiceSummary(entry);
    return remoteSummary && buildInvoiceSignature(remoteSummary) === signature;
  }) || null;
}

function buildRemoteInvoiceSummary(entry) {
  if (!entry?.invoice) {
    return null;
  }

  const items = Array.isArray(entry.invoice.items) ? entry.invoice.items : [];
  const subtotal = items.reduce((sum, item) => sum + calculateLineAmount(item, entry.invoice), 0);
  const taxTotal = items.reduce((sum, item) => sum + calculateTaxAmount(item, entry.invoice), 0);

  return {
    title: entry.invoice?.title || "",
    clientCompany: entry.invoice?.client?.company || "Unknown Customer",
    invoiceNumber: entry.invoice?.meta?.invoiceNumber || "",
    dueDate: entry.invoice?.meta?.dueDate || "",
    grandTotal: roundMoney(subtotal + taxTotal),
    currencyCode: entry.invoice?.currency?.code || entry.invoice?.currencyCode || "USD"
  };
}

function toTimestamp(value) {
  const time = new Date(value || 0).getTime();
  return Number.isFinite(time) ? time : 0;
}

function parseDateAtStartOfDay(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return startOfDay(date);
}

function parseDateAtEndOfDay(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return endOfDay(date);
}

function startOfDay(value) {
  return new Date(value.getFullYear(), value.getMonth(), value.getDate(), 0, 0, 0, 0);
}

function endOfDay(value) {
  return new Date(value.getFullYear(), value.getMonth(), value.getDate(), 23, 59, 59, 999);
}

function addDays(value, days) {
  return new Date(value.getFullYear(), value.getMonth(), value.getDate() + days, value.getHours(), value.getMinutes(), value.getSeconds(), value.getMilliseconds());
}

function startOfWeek(value) {
  const day = value.getDay();
  return startOfDay(addDays(value, -day));
}

function roundMoney(value) {
  return Math.round((Number(value || 0) + Number.EPSILON) * 100) / 100;
}

function duplicateDraft(record) {
  const now = new Date();
  const today = toIsoDate(now);
  const dueDate = toIsoDate(addDays(now, 14));
  const state = JSON.parse(JSON.stringify(record?.state || {}));
  state.meta = {
    ...(state.meta || {}),
    invoiceNumber: allocateNextInvoiceNumber(),
    invoiceDate: today,
    dueDate
  };

  return saveDraft({
    id: crypto.randomUUID(),
    state,
    remoteMeta: { pendingSync: true },
    createdAt: now.toISOString(),
    updatedAt: now.toISOString()
  });
}

async function syncDuplicatedDraftToCloud(record, options = {}) {
  if (!isSignedInSession()) {
    return record;
  }

  try {
    let response = await fetch(`${API_BASE}/user/invoices`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...authHeaders()
      },
      body: JSON.stringify({
        invoice: prepareInvoiceForApi(record.state)
      })
    });

    if (response.status === 401 && (await tryRefreshSession())) {
      response = await fetch(`${API_BASE}/user/invoices`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...authHeaders()
        },
        body: JSON.stringify({
          invoice: prepareInvoiceForApi(record.state)
        })
      });
    }

    if (response.status === 401) {
      if (typeof options.onExpiredSession === "function") {
        await options.onExpiredSession();
      }
      return withSyncError(record, "Invoice duplicated. Sign in again to sync it to your history.");
    }

    if (!response.ok) {
      const errorText = await readResponseError(response);
      return withSyncError(
        record,
        `Invoice duplicated. Sync is pending (${response.status}). ${errorText || "Please retry shortly."}`
      );
    }

    const payload = await response.json();
    if (!payload?.id) {
      return withSyncError(record, "Invoice duplicated. Sync is pending because the server response did not include an invoice id.");
    }
    return saveDraft({
      ...record,
      remoteMeta: {
        id: payload.id,
        publicToken: payload.publicToken || "",
        editToken: null
      }
    });
  } catch (error) {
    return withSyncError(record, `Invoice duplicated. Sync is pending. ${error?.message || "Please retry shortly."}`);
  }
}

async function readResponseError(response) {
  try {
    const payload = await response.clone().json();
    return String(payload?.error || payload?.message || "").trim();
  } catch {
    try {
      return String(await response.text()).trim().slice(0, 180);
    } catch {
      return "";
    }
  }
}

function withSyncError(record, message) {
  return {
    ...record,
    syncError: message
  };
}

function toIsoDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function buildDashboardEditUrl(record, origin = window.location.origin) {
  const url = new URL(`${origin}/dashboard`);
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

function createInvoiceModal() {
  const overlay = document.createElement("div");
  overlay.className = "invoice-modal-overlay";
  overlay.hidden = true;
  overlay.innerHTML = `
    <div class="invoice-modal" role="dialog" aria-modal="true" aria-live="polite">
      <p class="invoice-modal-text"></p>
      <div class="invoice-modal-actions"></div>
    </div>
  `;

  document.body.appendChild(overlay);

  const textNode = overlay.querySelector(".invoice-modal-text");
  const actionsNode = overlay.querySelector(".invoice-modal-actions");

  let resolveOpen = null;
  let dismissible = true;

  function close(result) {
    overlay.hidden = true;
    document.body.classList.remove("invoice-modal-open");
    const resolver = resolveOpen;
    resolveOpen = null;
    if (typeof resolver === "function") {
      resolver(result);
    }
  }

  overlay.addEventListener("click", (event) => {
    if (dismissible && event.target === overlay) {
      close(false);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (dismissible && event.key === "Escape" && !overlay.hidden) {
      close(false);
    }
  });

  function open(contentBuilder, options = {}) {
    if (resolveOpen) {
      close(false);
    }

    dismissible = options.dismissible !== false;
    overlay.hidden = false;
    document.body.classList.add("invoice-modal-open");
    actionsNode.innerHTML = "";
    contentBuilder();

    return new Promise((resolve) => {
      resolveOpen = resolve;
    });
  }

  return {
    alert(message) {
      return open(() => {
        if (textNode) {
          textNode.textContent = message;
        }

        const okay = document.createElement("button");
        okay.type = "button";
        okay.className = "invoice-modal-button";
        okay.textContent = "Okay";
        okay.addEventListener("click", () => close(true));
        actionsNode.appendChild(okay);
      });
    },
    confirm(message) {
      return open(() => {
        if (textNode) {
          textNode.textContent = message;
        }

        const no = document.createElement("button");
        no.type = "button";
        no.className = "invoice-modal-button";
        no.textContent = "No";
        no.addEventListener("click", () => close(false));

        const yes = document.createElement("button");
        yes.type = "button";
        yes.className = "invoice-modal-button is-danger";
        yes.textContent = "Yes";
        yes.addEventListener("click", () => close(true));

        actionsNode.append(no, yes);
      });
    },
    sessionExpired(message = "Your session expired. Sign in again to keep invoices in sync.") {
      return open(() => {
        if (textNode) {
          textNode.textContent = message;
        }

        const login = document.createElement("button");
        login.type = "button";
        login.className = "invoice-modal-button is-danger";
        login.textContent = "Okay";
        login.addEventListener("click", () => close(true));

        actionsNode.append(login);
      }, { dismissible: false });
    }
  };
}

async function downloadRows(rows) {
  if (!Array.isArray(rows) || rows.length === 0) {
    return;
  }

  await ensurePdfLibrary();

  if (rows.length === 1) {
    const blob = await createInvoicePdfBlob(rows[0]);
    if (isSignedInSession()) {
      await uploadSignedInvoicePdf(rows[0], blob);
    }
    await recordInvoiceDownloadEvent(rows[0], "library");
    triggerDownload(blob, buildInvoiceFilename(rows[0]));
    return;
  }

  await ensureZipLibrary();
  const zip = new window.JSZip();

  for (const row of rows) {
    const blob = await createInvoicePdfBlob(row);
    if (isSignedInSession()) {
      await uploadSignedInvoicePdf(row, blob);
    }
    await recordInvoiceDownloadEvent(row, "library-bulk");
    zip.file(buildInvoiceFilename(row), blob);
  }

  const zipBlob = await zip.generateAsync({ type: "blob" });
  triggerDownload(zipBlob, `invoices-${new Date().toISOString().slice(0, 10)}.zip`);
}

async function uploadSignedInvoicePdf(row, blob) {
  const remoteId = String(row?.draft?.remoteMeta?.id || "").trim();
  if (!remoteId) {
    return;
  }

  try {
    const base64 = await blobToBase64(blob);
    await fetch(`${API_BASE}/user/invoices/${encodeURIComponent(remoteId)}/pdf`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...authHeaders()
      },
      body: JSON.stringify({
        pdfBase64: base64
      })
    });
  } catch {
    // Keep local download flow even when cloud upload fails.
  }
}

async function waitForAuthReady() {
  const ready = window.__INVOS_AUTH__?.ready;
  if (typeof ready !== "function") {
    return;
  }

  try {
    await Promise.race([
      Promise.resolve(ready()),
      new Promise((resolve) => window.setTimeout(resolve, AUTH_READY_TIMEOUT_MS))
    ]);
  } catch {
    // The API request below will perform a token retry if the session is stale.
  }
}

async function fetchWithTimeout(input, options = {}, timeoutMs = API_REQUEST_TIMEOUT_MS) {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(input, { ...options, signal: controller.signal });
  } finally {
    window.clearTimeout(timeoutId);
  }
}

async function recordInvoiceDownloadEvent(row, source = "library") {
  const remoteId = String(row?.draft?.remoteMeta?.id || "").trim();

  try {
    await fetch(`${API_BASE}/invoice-downloads`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...authHeaders()
      },
      body: JSON.stringify({
        invoiceId: remoteId || null,
        source
      })
    });
  } catch {
    // Download analytics should never block the PDF flow.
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

async function createInvoicePdfBlob(row) {
  const record = getDraft(row.summary.id) || row.draft;
  const invoice = record.state || {};
  const items = Array.isArray(invoice.items) ? invoice.items : [];

  const { jsPDF } = window.jspdf;
  const pdf = new jsPDF("p", "mm", "a4");

  const pageWidth = pdf.internal.pageSize.getWidth();
  const left = 14;
  const right = pageWidth - 14;
  let y = 16;
  const accent = getPdfAccentColor(invoice?.theme);
  const ink = [15, 23, 42];
  const logoDimensions = await getPdfLogoDimensions(invoice?.logo);

  if (logoDimensions) {
    pdf.addImage(
      logoDimensions.src,
      logoDimensions.format,
      right - logoDimensions.width,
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
  pdf.text(row.summary.title || "Invoice", left, y);

  y += 5;
  pdf.setFontSize(10);
  pdf.setFont("helvetica", "normal");
  pdf.setTextColor(ink[0], ink[1], ink[2]);
  pdf.text(`Invoice No: ${row.summary.invoiceNumber}`, left, y);

  y += 15;
  const metaRowY = y;
  const fromX = left;
  const billToX = 82;
  const invoiceDateX = 156;
  const dueDateX = right;

  pdf.setFont("helvetica", "bold");
  pdf.setTextColor(accent[0], accent[1], accent[2]);
  pdf.text("From", fromX, metaRowY);
  pdf.text("Bill To", billToX, metaRowY);
  pdf.text("Invoice Date", invoiceDateX, metaRowY, { align: "right" });
  pdf.text("Due Date", dueDateX, metaRowY, { align: "right" });

  y += 6;
  pdf.setFont("helvetica", "normal");
  pdf.setTextColor(ink[0], ink[1], ink[2]);

  const fromLines = [
    invoice?.company?.name,
    invoice?.company?.owner,
    invoice?.company?.address,
    invoice?.company?.country
  ].filter(Boolean);
  const toLines = [invoice?.client?.company, invoice?.client?.address, invoice?.client?.country].filter(Boolean);
  const invoiceDateLines = [formatDate(invoice?.meta?.invoiceDate || "")];
  const dueDateLines = [formatDate(row.summary.dueDate || invoice?.meta?.dueDate || "")];

  drawWrappedLines(pdf, fromLines, fromX, y, 42, 5);
  drawWrappedLines(pdf, toLines, billToX, y, 34, 5);
  drawWrappedLines(pdf, invoiceDateLines, invoiceDateX, y, 24, 5, { align: "right" });
  drawWrappedLines(pdf, dueDateLines, dueDateX, y, 24, 5, { align: "right" });

  y += Math.max(
    getWrappedBlockHeight(pdf, fromLines, 42, 5),
    getWrappedBlockHeight(pdf, toLines, 34, 5),
    getWrappedBlockHeight(pdf, invoiceDateLines, 24, 5),
    getWrappedBlockHeight(pdf, dueDateLines, 24, 5),
    5
  ) + 7;
  pdf.setDrawColor(220, 225, 235);
  pdf.line(left, y, right, y);

  y += 7;
  pdf.setFont("helvetica", "bold");
  pdf.setTextColor(accent[0], accent[1], accent[2]);
  const tableColumns = buildInvoicePdfTableColumns(left, right, {
    hiddenColumns: invoice?.hiddenColumns,
    customColumns: invoice?.customColumns
  });
  tableColumns.forEach((column) => drawInvoicePdfColumnText(pdf, column.label, column, y));

  y += 4;
  pdf.setTextColor(ink[0], ink[1], ink[2]);
  pdf.line(left, y, right, y);

  y += 6;
  pdf.setFont("helvetica", "normal");

  items.forEach((item) => {
    if (y > 270) {
      pdf.addPage();
      y = 20;
    }

    const quantity = Number(item.quantity || 0);
    const rate = Number(item.rate || 0);
    const tax = Number(item.tax || 0);
    const amount = calculateLineAmount(item, invoice);

    tableColumns.forEach((column) => {
      let cellValue = "-";
      if (column.key === "description") cellValue = String(item.description || "-");
      if (column.key === "quantity") cellValue = String(quantity);
      if (column.key === "rate") cellValue = formatCurrency(rate, row.summary.currencyCode);
      if (column.key === "tax") cellValue = `${tax}%`;
      if (column.key === "amount") cellValue = formatCurrency(amount, row.summary.currencyCode);
      if (column.key.startsWith("custom:")) {
        const customId = column.key.slice("custom:".length);
        cellValue = String(item?.customValues?.[customId] || "");
      }
      drawInvoicePdfColumnText(pdf, cellValue, column, y);
    });

    y += 7;
  });

  if (y > 228) {
    pdf.addPage();
    y = 20;
  }

  const currencyCode = row.summary.currencyCode || invoice?.currency?.code || "USD";
  const totals = computeInvoiceTotalsDetailed(invoice);

  const sectionTop = y + 4;
  let notesY = sectionTop;
  if (!isOptionalSectionHidden(invoice, "notes")) {
    notesY = drawPdfTextBlock(pdf, "Notes", invoice?.notes, left, notesY, 92);
  }
  if (!isOptionalSectionHidden(invoice, "terms")) {
    drawPdfTextBlock(pdf, "Terms", invoice?.terms, left, notesY, 92);
  }

  let totalsY = sectionTop;
  drawPdfMoneyRow(pdf, "Subtotal", totals.subtotal, 145, right, totalsY, currencyCode);
  totalsY += 7;

  totals.adjustmentRows.forEach((adjustment) => {
    drawPdfMoneyRow(pdf, adjustment.label, adjustment.amount, 145, right, totalsY, currencyCode);
    totalsY += 7;
  });

  totalsY += 1;
  pdf.setDrawColor(220, 225, 235);
  pdf.line(145, totalsY, right, totalsY);
  totalsY += 8;

  pdf.setFontSize(12);
  pdf.setFont("helvetica", "bold");
  pdf.text("Total", 145, totalsY);
  pdf.text(formatCurrency(totals.grandTotal, currencyCode), right, totalsY, { align: "right" });
  pdf.setFontSize(10);

  return pdf.output("blob");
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

function getPdfAccentColor(theme) {
  const colors = {
    blue: [37, 99, 235],
    purple: [79, 70, 229],
    orange: [234, 88, 12],
    emerald: [5, 150, 105],
    red: [220, 38, 38],
    gray: [75, 85, 99]
  };
  return colors[String(theme || "").toLowerCase()] || [15, 23, 42];
}

function drawPdfMoneyRow(pdf, label, amount, labelX, valueX, y, currencyCode) {
  pdf.setFont("helvetica", "normal");
  pdf.text(String(label || ""), labelX, y);
  pdf.text(formatCurrency(amount, currencyCode), valueX, y, { align: "right" });
}

function drawPdfTextBlock(pdf, label, value, x, startY, maxWidth) {
  const text = String(value || "").trim();
  if (!text) {
    return startY;
  }

  let y = startY;
  pdf.setFont("helvetica", "bold");
  pdf.text(label, x, y);
  y += 6;
  pdf.setFont("helvetica", "normal");

  const lines = pdf.splitTextToSize(text, maxWidth);
  lines.forEach((line) => {
    pdf.text(line, x, y);
    y += 5;
  });

  return y + 3;
}

function computeInvoiceTotalsDetailed(invoice) {
  const subtotal = Array.isArray(invoice?.items)
    ? invoice.items.reduce((sum, item) => sum + calculateLineAmount(item, invoice), 0)
    : 0;

  const lineTaxTotal = Array.isArray(invoice?.items)
    ? invoice.items.reduce((sum, item) => sum + calculateTaxAmount(item, invoice), 0)
    : 0;

  const adjustmentRows = buildPdfAdjustmentRows(invoice, subtotal);
  const adjustmentsTotal = adjustmentRows.reduce((sum, row) => sum + Number(row.amount || 0), 0);

  return {
    subtotal,
    adjustmentRows,
    grandTotal: subtotal + lineTaxTotal + adjustmentsTotal
  };
}

function buildPdfAdjustmentRows(invoice, subtotal) {
  const order = ["tax", "discount", "vat", "shipping"];
  const defaultLabels = {
    tax: "Tax",
    discount: "Discount",
    vat: "VAT",
    shipping: "Shipping"
  };

  if (!Array.isArray(invoice?.adjustments)) {
    return [];
  }

  const hiddenColumns = Array.isArray(invoice?.hiddenColumns) ? invoice.hiddenColumns : [];

  return invoice.adjustments
    .filter((adjustment) => {
      if (!adjustment || adjustment.enabled === false) {
        return false;
      }
      const key = String(adjustment.key || "").toLowerCase();
      return !(key === "tax" && hiddenColumns.includes("tax"));
    })
    .sort((a, b) => {
      const aKey = String(a.key || "").toLowerCase();
      const bKey = String(b.key || "").toLowerCase();
      const aIndex = order.indexOf(aKey);
      const bIndex = order.indexOf(bKey);
      const safeA = aIndex === -1 ? order.length : aIndex;
      const safeB = bIndex === -1 ? order.length : bIndex;
      return safeA - safeB;
    })
    .map((adjustment) => {
      const key = String(adjustment.key || "").toLowerCase();
      const rawValue = Number(adjustment.value || 0);
      const safeValue = Number.isFinite(rawValue) && rawValue > 0 ? rawValue : 0;
      const baseAmount = adjustment.mode === "percent" ? subtotal * (safeValue / 100) : safeValue;
      const sign = Number(adjustment.sign);
      const signedAmount = baseAmount * (Number.isFinite(sign) ? sign : 1);
      const isKnown = order.includes(key);

      if (!isKnown && safeValue <= 0) {
        return null;
      }

      const rawLabel = String(adjustment.label || defaultLabels[key] || key || "Adjustment").trim();
      const label = rawLabel || "Adjustment";
      return {
        label,
        amount: signedAmount
      };
    })
    .filter(Boolean);
}

async function ensurePdfLibrary() {
  if (window.jspdf?.jsPDF) {
    return;
  }

  await loadScriptOnce("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js");
}

async function ensureZipLibrary() {
  if (window.JSZip) {
    return;
  }

  await loadScriptOnce("https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js");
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

function buildInvoiceFilename(row) {
  const invoiceNumber = sanitizeFilename(row.summary.invoiceNumber || "invoice");
  const customer = sanitizeFilename(row.customer || row.summary.clientCompany || "customer");
  return `${invoiceNumber}-${customer}.pdf`;
}

function sanitizeFilename(value) {
  return String(value || "file")
    .trim()
    .replace(/[\\/:*?"<>|]+/g, "-")
    .replace(/\s+/g, "-")
    .toLowerCase();
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();

  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 2000);
}

function formatCurrency(value, currencyCode = "USD") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currencyCode || "USD"
  }).format(Number(value || 0));
}

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(date);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function escapeAttribute(value) {
  return escapeHtml(value);
}

function isOptionalSectionHidden(invoice, sectionKey) {
  return Array.isArray(invoice?.hiddenSections) && invoice.hiddenSections.includes(sectionKey);
}

function buildSkeletonRows(count = 5) {
  return Array.from({ length: count }, () => `
    <tr class="invoice-library-row-skeleton" aria-hidden="true">
      <td class="col-select"><span class="invoice-library-skeleton-bar is-short"></span></td>
      <td><span class="invoice-library-skeleton-bar"></span></td>
      <td><span class="invoice-library-skeleton-bar"></span></td>
      <td><span class="invoice-library-skeleton-bar is-medium"></span></td>
      <td><span class="invoice-library-skeleton-bar is-medium"></span></td>
      <td><span class="invoice-library-skeleton-bar is-medium"></span></td>
      <td><span class="invoice-library-skeleton-bar is-medium"></span></td>
      <td>
        <div class="invoice-library-skeleton-actions">
          <span class="invoice-library-skeleton-pill"></span>
          <span class="invoice-library-skeleton-pill"></span>
          <span class="invoice-library-skeleton-pill"></span>
        </div>
      </td>
    </tr>
  `).join("");
}
