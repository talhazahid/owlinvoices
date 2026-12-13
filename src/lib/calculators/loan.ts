import { clampNumber } from "./format.ts";

export type LoanInput = {
  principal: number;
  annualRate: number;
  years: number;
  monthlyFees?: number;
  extraMonthlyPayment?: number;
};

export type LoanScheduleRow = {
  month: number;
  regularPayment: number;
  extraPayment: number;
  fees: number;
  interest: number;
  principal: number;
  endingBalance: number;
};

export type LoanResult = {
  principal: number;
  monthlyPrincipalAndInterest: number;
  monthlyFees: number;
  extraMonthlyPayment: number;
  totalMonthlyPayment: number;
  estimatedPayoffMonths: number;
  totalInterest: number;
  loanPaid: number;
  feesPaid: number;
  totalPaid: number;
  schedule: LoanScheduleRow[];
};

export const monthlyPayment = (principal: number, monthlyRate: number, months: number) => {
  const safePrincipal = Math.max(clampNumber(principal), 0);
  const safeMonths = Math.max(Math.round(clampNumber(months)), 0);
  if (!safePrincipal || !safeMonths) return 0;
  if (!monthlyRate) return safePrincipal / safeMonths;
  return safePrincipal * (monthlyRate / (1 - Math.pow(1 + monthlyRate, -safeMonths)));
};

export const calculateLoan = (input: LoanInput): LoanResult => {
  const principal = Math.max(clampNumber(input.principal), 0);
  const months = Math.max(Math.round(clampNumber(input.years) * 12), 0);
  const monthlyRate = clampNumber(input.annualRate) / 100 / 12;
  const regularPayment = monthlyPayment(principal, monthlyRate, months);
  const monthlyFees = Math.max(clampNumber(input.monthlyFees), 0);
  const requestedExtra = Math.max(clampNumber(input.extraMonthlyPayment), 0);
  const schedule: LoanScheduleRow[] = [];

  let balance = principal;
  let totalInterest = 0;
  let loanPaid = 0;
  let feesPaid = 0;

  for (let month = 1; balance > 0.005 && month <= Math.max(months, 1); month += 1) {
    const interest = balance * monthlyRate;
    const regularPrincipal = Math.min(Math.max(regularPayment - interest, 0), balance);
    let remaining = Math.max(balance - regularPrincipal, 0);
    const extraPayment = Math.min(requestedExtra, remaining);
    remaining = Math.max(remaining - extraPayment, 0);
    const principalPaid = regularPrincipal + extraPayment;

    totalInterest += interest;
    loanPaid += interest + principalPaid;
    feesPaid += monthlyFees;
    balance = remaining;

    schedule.push({
      month,
      regularPayment: interest + regularPrincipal,
      extraPayment,
      fees: monthlyFees,
      interest,
      principal: principalPaid,
      endingBalance: balance
    });
  }

  return {
    principal,
    monthlyPrincipalAndInterest: regularPayment,
    monthlyFees,
    extraMonthlyPayment: requestedExtra,
    totalMonthlyPayment: regularPayment + monthlyFees + requestedExtra,
    estimatedPayoffMonths: schedule.length,
    totalInterest,
    loanPaid,
    feesPaid,
    totalPaid: loanPaid + feesPaid,
    schedule
  };
};
