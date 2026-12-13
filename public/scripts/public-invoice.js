const root = document.querySelector("[data-public-invoice-root]");

if (root) {
  const statusNode = root.querySelector("[data-public-status]");
  const emptyNode = root.querySelector("[data-public-empty]");
  const documentNode = root.querySelector("[data-public-document]");
  const token = readPublicToken();

  if (!token) {
    setStatus("No invoice token provided.");
  } else {
    loadInvoice(token);
  }

  async function loadInvoice(publicToken) {
    setStatus("Loading invoice...");

    try {
      const response = await fetch(`/api/v1/public/invoices/${encodeURIComponent(publicToken)}`);
      if (!response.ok) {
        setStatus("Invoice not found.");
        return;
      }

      const payload = await response.json();
      renderInvoice(payload);
      setStatus("Hosted invoice");
    } catch {
      setStatus("Unable to load invoice.");
    }
  }

  function renderInvoice(payload) {
    const invoice = payload.invoice || {};
    const company = invoice.company || {};
    const client = invoice.client || {};
    const items = Array.isArray(invoice.items) ? invoice.items : [];

    setText("[data-public-invoice-number]", invoice.meta?.invoiceNumber || "INV-001");
    setText("[data-public-title]", invoice.title || "INVOICE");
    setText("[data-public-company-name]", company.name || "");
    setText("[data-public-company-owner]", company.owner || "");
    setText("[data-public-company-address]", company.address || "");
    setText("[data-public-company-country]", company.country || "");
    setText("[data-public-client-name]", client.company || "");
    setText("[data-public-client-address]", client.address || "");
    setText("[data-public-client-country]", client.country || "");
    setText("[data-public-invoice-date]", formatDate(invoice.meta?.invoiceDate));
    setText("[data-public-due-date]", formatDate(invoice.meta?.dueDate));
    setText("[data-public-notes]", invoice.notes || "");
    setText("[data-public-subtotal]", formatCurrency(invoice.subtotal || 0, invoice.currencyCode));
    setText("[data-public-tax]", formatCurrency(invoice.taxTotal || 0, invoice.currencyCode));
    setText("[data-public-grand]", formatCurrency(invoice.grandTotal || 0, invoice.currencyCode));

    const tableBody = root.querySelector("[data-public-items]");
    if (tableBody) {
      tableBody.innerHTML = items
        .map(
          (item) => `
            <tr>
              <td>${escapeHtml(item.description || "")}</td>
              <td>${escapeHtml(String(item.quantity ?? ""))}</td>
              <td>${escapeHtml(formatCurrency(item.rate || 0, invoice.currencyCode))}</td>
              <td>${escapeHtml(String(item.tax ?? 0))}%</td>
              <td>${escapeHtml(formatCurrency(item.amount || 0, invoice.currencyCode))}</td>
            </tr>
          `
        )
        .join("");
    }

    const logo = root.querySelector("[data-public-logo]");
    const fallback = root.querySelector("[data-public-logo-fallback]");
    if (invoice.logo && logo) {
      logo.src = invoice.logo;
      logo.hidden = false;
      if (fallback) fallback.hidden = true;
    }

    if (emptyNode) {
      emptyNode.hidden = true;
    }

    if (documentNode) {
      documentNode.hidden = false;
    }
  }

  function setStatus(message) {
    if (statusNode) {
      statusNode.textContent = message;
    }
  }

  function setText(selector, value) {
    const node = root.querySelector(selector);
    if (node) {
      node.textContent = value;
    }
  }
}

function readPublicToken() {
  const url = new URL(window.location.href);
  const fromQuery = url.searchParams.get("token");
  if (fromQuery) {
    return fromQuery;
  }

  const parts = window.location.pathname.split("/").filter(Boolean);
  if (parts[0] === "invoice" && parts[1]) {
    return parts[1];
  }

  return "";
}

function formatCurrency(value, currencyCode = "USD") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currencyCode || "USD"
  }).format(Number(value || 0));
}

function formatDate(value) {
  if (!value) {
    return "Not set";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric"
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
