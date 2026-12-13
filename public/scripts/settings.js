import { listPaymentDetails, savePaymentDetails } from "./user-payment-details.js";

const saveButton = document.querySelector("[data-save-payment-details]");
const statusNode = document.querySelector("[data-payment-save-state]");
const fields = Array.from(document.querySelectorAll("[data-payment-field]"));

hydrate();

if (saveButton) {
  saveButton.addEventListener("click", () => {
    const details = fields
      .map((field) => ({
        type: field.dataset.paymentField || "",
        value: (field.value || "").trim()
      }))
      .filter((item) => item.value.length > 0);

    savePaymentDetails(details);
    if (statusNode) {
      statusNode.textContent = "Saved.";
    }
  });
}

function hydrate() {
  const existing = listPaymentDetails();
  const byType = new Map(existing.map((item) => [item.type, item.value]));
  fields.forEach((field) => {
    const type = field.dataset.paymentField || "";
    field.value = byType.get(type) || "";
  });
}
