import { clampNumber } from "./format.ts";

export type IrrInput = {
  cashFlows: number[];
  discountRate?: number;
  currency?: string;
};

export type EngineRow = {
  label: string;
  value: string;
  highlight?: boolean;
};

export type EngineResult = {
  mainResult: {
    value: string;
    title: string;
    helper: string;
  };
  resultRows: EngineRow[];
  warnings: string[];
  errors: string[];
};

const moneyFormat = (value: number, currency = "USD"): string => {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    const sign = value < 0 ? "-" : "";
    return `${sign}$${Math.abs(value).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }
};

const decimal = (value: number, maxDigits = 2): string =>
  value.toLocaleString("en-US", { maximumFractionDigits: maxDigits });

const countSignChanges = (cashFlows: number[]): number => {
  let changes = 0;
  for (let i = 1; i < cashFlows.length; i++) {
    if (
      (cashFlows[i] > 0 && cashFlows[i - 1] < 0) ||
      (cashFlows[i] < 0 && cashFlows[i - 1] > 0)
    ) {
      changes++;
    }
  }
  return changes;
};

const calculateNpv = (cashFlows: number[], rate: number): number =>
  cashFlows.reduce((sum, cf, i) => sum + cf / Math.pow(1 + rate, i), 0);

const estimateIrrNewton = (
  cashFlows: number[]
): { rate: number | null } => {
  let rate = 0.1;
  for (let i = 0; i < 200; i++) {
    const npv = calculateNpv(cashFlows, rate);
    if (Math.abs(npv) < 1e-8) return { rate };
    let dNpv = 0;
    for (let j = 0; j < cashFlows.length; j++) {
      dNpv -= (j * cashFlows[j]) / Math.pow(1 + rate, j + 1);
    }
    if (Math.abs(dNpv) < 1e-12) break;
    const newRate = rate - npv / dNpv;
    if (isNaN(newRate) || !isFinite(newRate)) break;
    rate = newRate;
  }
  return { rate: null };
};

const estimateIrrBisection = (cashFlows: number[]): number | null => {
  let low = -0.99;
  let high = 5;
  let lowValue = calculateNpv(cashFlows, low);
  let highValue = calculateNpv(cashFlows, high);
  let expansions = 0;

  while (lowValue * highValue > 0 && expansions < 20) {
    high *= 2;
    highValue = calculateNpv(cashFlows, high);
    expansions++;
  }

  if (lowValue * highValue > 0) return null;

  for (let i = 0; i < 120; i++) {
    const mid = (low + high) / 2;
    const midValue = calculateNpv(cashFlows, mid);
    if (Math.abs(midValue) < 1e-8) return mid;
    if (lowValue * midValue <= 0) {
      high = mid;
      highValue = midValue;
    } else {
      low = mid;
      lowValue = midValue;
    }
  }
  return (low + high) / 2;
};

export const calculateIrr = (input: IrrInput): EngineResult => {
  const warnings: string[] = [];
  const errors: string[] = [];
  const currency = typeof input.currency === "string" && input.currency.trim()
    ? input.currency.trim().toUpperCase() : "USD";

  const rawCashFlows = (input.cashFlows || []).map((v) =>
    clampNumber(v)
  );

  if (rawCashFlows.length < 2) {
    return {
      mainResult: {
        value: "\u2014",
        title: "Internal Rate of Return",
        helper: "Enter at least an initial investment and one future cash flow.",
      },
      resultRows: [],
      warnings: [],
      errors: ["Enter at least an initial investment and one future cash flow."],
    };
  }

  const hasNegative = rawCashFlows.some((v) => v < 0);
  const hasPositive = rawCashFlows.some((v) => v > 0);

  if (!hasNegative || !hasPositive) {
    return {
      mainResult: {
        value: "\u2014",
        title: "Internal Rate of Return",
        helper: "Cash flows must include at least one negative and one positive value.",
      },
      resultRows: [],
      warnings: [],
      errors: ["Cash flows must include at least one negative and one positive value."],
    };
  }

  const signChanges = countSignChanges(rawCashFlows);
  if (signChanges > 1) {
    warnings.push(
      "This cash flow pattern may have multiple IRR values. Review the result carefully."
    );
  }

  const newtonResult = estimateIrrNewton(rawCashFlows);
  let irr = newtonResult.rate;

  if (irr === null) {
    irr = estimateIrrBisection(rawCashFlows);
  }

  const discountRate = Math.max(clampNumber(input.discountRate ?? 0), 0) / 100;
  const npv = calculateNpv(rawCashFlows, discountRate);

  const initial = Math.abs(rawCashFlows[0] || 0);
  const futureValue = rawCashFlows.slice(1).reduce((sum, v) => sum + v, 0);
  const netCashFlow = rawCashFlows.reduce((sum, v) => sum + v, 0);
  const periods = rawCashFlows.length - 1;

  if (irr === null) {
    return {
      mainResult: {
        value: "\u2014",
        title: "Internal Rate of Return",
        helper: "IRR could not be calculated for the given cash flows.",
      },
      resultRows: [
        { label: "Initial investment", value: moneyFormat(-rawCashFlows[0], currency) },
        { label: "Total future cash flow", value: moneyFormat(futureValue, currency) },
        { label: "Net cash flow", value: moneyFormat(netCashFlow, currency) },
        { label: "Cash flow periods", value: `${periods} years` },
      ],
      warnings: [...warnings, "IRR did not converge. Try different cash flow values."],
      errors: ["IRR could not converge with the given cash flows."],
    };
  }

  const irrPercent = irr * 100;

  return {
    mainResult: {
      value: `${decimal(irrPercent)}%`,
      title: "Internal Rate of Return",
      helper: "Calculated from the cash flow schedule.",
    },
    resultRows: [
      { label: "Internal Rate of Return", value: `${decimal(irrPercent)}%`, highlight: true },
      { label: "Net present value at discount rate", value: moneyFormat(npv, currency) },
      { label: "Initial investment", value: moneyFormat(-rawCashFlows[0], currency) },
      { label: "Total future cash flow", value: moneyFormat(futureValue, currency) },
      { label: "Net cash flow", value: moneyFormat(netCashFlow, currency) },
      { label: "Cash flow periods", value: `${periods} years` },
    ],
    warnings,
    errors: [],
  };
};
