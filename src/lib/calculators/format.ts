export const roundToCents = (value: number) => Math.round((Number(value) + Number.EPSILON) * 100) / 100;

export const clampNumber = (value: number, fallback = 0) => {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : fallback;
};

export const money = (value: number, currency = "$") =>
  `${currency}${roundToCents(clampNumber(value)).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;

export const decimal = (value: number, maximumFractionDigits = 2) =>
  clampNumber(value).toLocaleString("en-US", {
    maximumFractionDigits
  });

