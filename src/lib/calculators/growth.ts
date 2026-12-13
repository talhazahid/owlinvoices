import { clampNumber } from "./format.ts";

export type GrowthInput = {
  principal: number;
  contribution: number;
  contributionFrequency: number;
  years: number;
  annualReturnRate: number;
  inflationRate?: number;
  compoundPeriods?: number;
  taxRateOnGrowth?: number;
};

export type GrowthResult = {
  futureBalance: number;
  inflationAdjustedValue: number;
  startingPrincipal: number;
  addedContributions: number;
  totalContributedCapital: number;
  investmentGrowth: number;
  estimatedInflationEffect: number;
};

export const contributionForPeriod = (
  periodIndex: number,
  periodsPerYear: number,
  contributionFrequency: number,
  contributionAmount: number
) => {
  const safePeriods = Math.max(Math.round(clampNumber(periodsPerYear)), 1);
  const safeFrequency = Math.max(Math.round(clampNumber(contributionFrequency)), 1);
  const safeContribution = clampNumber(contributionAmount);

  if (safeFrequency >= safePeriods) return safeContribution * (safeFrequency / safePeriods);

  const current = Math.floor((periodIndex * safeFrequency) / safePeriods);
  const previous = Math.floor(((periodIndex - 1) * safeFrequency) / safePeriods);
  return Math.max(current - previous, 0) * safeContribution;
};

export const calculateGrowth = (input: GrowthInput): GrowthResult => {
  const principal = Math.max(clampNumber(input.principal), 0);
  const contribution = Math.max(clampNumber(input.contribution), 0);
  const contributionFrequency = Math.max(Math.round(clampNumber(input.contributionFrequency, 1)), 1);
  const years = Math.max(clampNumber(input.years), 0);
  const compoundPeriods = Math.max(Math.round(clampNumber(input.compoundPeriods ?? contributionFrequency, contributionFrequency)), 1);
  const periods = Math.max(Math.round(years * compoundPeriods), 0);
  const taxDrag = Math.max(Math.min(clampNumber(input.taxRateOnGrowth) / 100, 1), 0);
  const periodRate = (clampNumber(input.annualReturnRate) / 100 / compoundPeriods) * (1 - taxDrag);
  const inflationRate = Math.max(clampNumber(input.inflationRate) / 100, 0);

  let balance = principal;
  let addedContributions = 0;

  for (let i = 0; i < periods; i += 1) {
    const contributionThisPeriod = contributionForPeriod(i + 1, compoundPeriods, contributionFrequency, contribution);
    balance = balance * (1 + periodRate) + contributionThisPeriod;
    addedContributions += contributionThisPeriod;
  }

  const inflationAdjustedValue = balance / Math.pow(1 + inflationRate, years || 0);
  const investmentGrowth = balance - principal - addedContributions;

  return {
    futureBalance: balance,
    inflationAdjustedValue,
    startingPrincipal: principal,
    addedContributions,
    totalContributedCapital: principal + addedContributions,
    investmentGrowth,
    estimatedInflationEffect: Math.max(balance - inflationAdjustedValue, 0)
  };
};
