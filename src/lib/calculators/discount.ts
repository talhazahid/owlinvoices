import { clampNumber } from "./format.ts";

export type DiscountInput = {
  amount: number;
  taxRate: number;
  discount: number;
  discountType: "percent" | "fixed";
  applyTaxAfterDiscount: boolean;
};

export type DiscountResult = {
  amount: number;
  subtotal: number;
  tax: number;
  total: number;
  discount: number;
};

export const calculateDiscount = (input: DiscountInput): DiscountResult => {
  const amount = Math.max(clampNumber(input.amount), 0);
  const taxRate = Math.max(clampNumber(input.taxRate), 0) / 100;
  const rawDiscount = Math.max(clampNumber(input.discount), 0);
  const discount =
    input.discountType === "percent"
      ? Math.min(amount * (rawDiscount / 100), amount)
      : Math.min(rawDiscount, amount);
  const subtotal = Math.max(amount - discount, 0);
  const taxableBase = input.applyTaxAfterDiscount ? subtotal : amount;
  const tax = taxableBase * taxRate;

  return {
    amount,
    subtotal,
    tax,
    total: subtotal + tax,
    discount
  };
};
