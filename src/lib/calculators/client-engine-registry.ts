import { calculateIrr, type EngineResult, type IrrInput } from "./irr.ts";

export type CalculatorEngineFunction = (input: Record<string, unknown>) => EngineResult;

const engines: Record<string, CalculatorEngineFunction> = {
  irr: (input: Record<string, unknown>): EngineResult => {
    const irrInput: IrrInput = {
      cashFlows: (input.cashFlows as number[]) || [],
      discountRate: input.discountRate as number | undefined,
      currency: input.currency as string | undefined,
    };
    return calculateIrr(irrInput);
  },
};

export const getEngine = (slug: string): CalculatorEngineFunction | null => {
  return engines[slug] || null;
};

export const hasEngine = (slug: string): boolean => slug in engines;
