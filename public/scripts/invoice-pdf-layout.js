function buildInvoicePdfTableColumns(left, right, options = {}) {
  const hidden = Array.isArray(options.hiddenColumns) ? options.hiddenColumns : [];
  const customColumns = Array.isArray(options.customColumns) ? options.customColumns : [];
  const columns = [
    { key: "description", label: "Description", align: "left", width: null },
    { key: "quantity", label: "Qty", align: "center", width: 14 },
    { key: "rate", label: options.rateLabel || "Rate", align: "right", width: 26 },
    { key: "tax", label: "Tax %", align: "center", width: 24 }
  ];

  customColumns.forEach((column) => {
    columns.push({
      key: `custom:${column.id}`,
      label: column.heading || "Heading",
      align: "left",
      width: 24
    });
  });

  columns.push({ key: "amount", label: options.amountLabel || "Amount", align: "right", width: 30 });

  const visibleColumns = columns.filter((column) => !hidden.includes(column.key));
  const totalWidth = right - left;
  const fixedWidth = visibleColumns.reduce((sum, column) => sum + (column.width || 0), 0);
  const flexibleColumns = visibleColumns.filter((column) => column.width == null);
  const remainingWidth = Math.max(totalWidth - fixedWidth, 44);
  const flexibleWidth = flexibleColumns.length ? remainingWidth / flexibleColumns.length : 0;

  let cursor = left;
  return visibleColumns.map((column) => {
    const width = column.width == null ? flexibleWidth : column.width;
    const result = { ...column, x: cursor, width };
    cursor += width;
    return result;
  });
}

function drawInvoicePdfColumnText(pdf, value, column, y) {
  const text = String(value ?? "");
  const padding = 1.5;
  const edgePadding = column.key === "rate" ? 4 : padding;
  const centerOffset = column.key === "tax" ? 2 : 0;
  const isMoneyColumn = column.key === "rate" || column.key === "amount";

  if (column.align === "right") {
    pdf.text(
      text,
      column.x + column.width - edgePadding,
      y,
      isMoneyColumn
        ? { align: "right" }
        : { align: "right", maxWidth: Math.max(8, column.width - edgePadding * 2) }
    );
    return;
  }

  if (column.align === "center") {
    pdf.text(text, column.x + column.width / 2 + centerOffset, y, {
      align: "center",
      maxWidth: Math.max(8, column.width - padding * 2)
    });
    return;
  }

  pdf.text(text || "-", column.x + padding, y, {
    maxWidth: Math.max(8, column.width - padding * 2)
  });
}

export { buildInvoicePdfTableColumns, drawInvoicePdfColumnText };
