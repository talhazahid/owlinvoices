function isStandaloneAmountMode(state) {
  const hiddenColumns = Array.isArray(state?.hiddenColumns) ? state.hiddenColumns : [];
  return ["quantity", "rate", "tax"].every((key) => hiddenColumns.includes(key));
}

function calculateLineAmount(item, state = null) {
  if (isStandaloneAmountMode(state)) {
    return Number(item?.amount || 0);
  }
  return Number(item?.quantity || 0) * Number(item?.rate || 0);
}

function calculateTaxAmount(item, state = null) {
  if (isStandaloneAmountMode(state)) {
    return 0;
  }
  const tax = Number(item?.tax || 0);
  const validTax = Number.isFinite(tax) && tax >= 0 && tax <= 100 ? tax : 0;
  return calculateLineAmount(item, state) * (validTax / 100);
}

export { calculateLineAmount, calculateTaxAmount, isStandaloneAmountMode };
