import { clampNumber, roundToCents } from "./format.ts";

export const percentOf = (value: number, percent: number) => roundToCents((clampNumber(value) * clampNumber(percent)) / 100);

export const calculateSalesTaxValue = (amount: number, taxRate: number) => {
  const subtotal = Math.max(clampNumber(amount), 0);
  const tax = percentOf(subtotal, Math.max(clampNumber(taxRate), 0));
  return {
    subtotal,
    tax,
    total: roundToCents(subtotal + tax)
  };
};

export const calculateStockValue = ({
  shares,
  buyingPrice,
  sellingPrice,
  buyingCommissionRate = 0,
  buyingCommissionAmount = 0,
  sellingCommissionRate = 0,
  sellingCommissionAmount = 0
}: {
  shares: number;
  buyingPrice: number;
  sellingPrice: number;
  buyingCommissionRate?: number;
  buyingCommissionAmount?: number;
  sellingCommissionRate?: number;
  sellingCommissionAmount?: number;
}) => {
  const safeShares = Math.max(clampNumber(shares), 0);
  const buyGross = safeShares * Math.max(clampNumber(buyingPrice), 0);
  const sellGross = safeShares * Math.max(clampNumber(sellingPrice), 0);
  const buyCommission = buyGross * Math.max(clampNumber(buyingCommissionRate), 0) / 100 + Math.max(clampNumber(buyingCommissionAmount), 0);
  const sellRate = Math.max(clampNumber(sellingCommissionRate), 0) / 100;
  const sellCommission = sellGross * sellRate + Math.max(clampNumber(sellingCommissionAmount), 0);
  const netBuyingPrice = buyGross + buyCommission;
  const netSellingPrice = Math.max(sellGross - sellCommission, 0);
  const profit = netSellingPrice - netBuyingPrice;
  const roi = netBuyingPrice ? (profit / netBuyingPrice) * 100 : 0;
  const breakEvenSellingPrice = safeShares && sellRate < 1
    ? (netBuyingPrice + Math.max(clampNumber(sellingCommissionAmount), 0)) / (safeShares * (1 - sellRate))
    : 0;
  return {
    netBuyingPrice: roundToCents(netBuyingPrice),
    netSellingPrice: roundToCents(netSellingPrice),
    profit: roundToCents(profit),
    roi: roundToCents(roi),
    breakEvenSellingPrice: roundToCents(breakEvenSellingPrice)
  };
};

export const calculateSalaryValue = (hourlyRate: number, hoursPerWeek: number, weeksPerYear = 52) => {
  const annual = Math.max(clampNumber(hourlyRate), 0) * Math.max(clampNumber(hoursPerWeek), 0) * Math.max(clampNumber(weeksPerYear), 0);
  return {
    annual: roundToCents(annual),
    monthly: roundToCents(annual / 12),
    weekly: roundToCents(annual / 52)
  };
};

export const calculateBmi = (heightCm: number, weightKg: number) => {
  const meters = Math.max(clampNumber(heightCm), 0) / 100;
  if (!meters) return 0;
  return roundToCents(Math.max(clampNumber(weightKg), 0) / (meters * meters));
};

export const calculateBmiPrime = (bmi: number, upperHealthyBmi = 24.9) => {
  const safeUpper = Math.max(clampNumber(upperHealthyBmi), 0.0001);
  return roundToCents(Math.max(clampNumber(bmi), 0) / safeUpper);
};

export const calculateHealthyWeightRange = (heightCm: number, lowerBmi = 18.5, upperBmi = 24.9) => {
  const meters = Math.max(clampNumber(heightCm), 0) / 100;
  if (!meters) return { low: 0, high: 0 };
  return {
    low: roundToCents(Math.max(clampNumber(lowerBmi), 0) * meters * meters),
    high: roundToCents(Math.max(clampNumber(upperBmi), 0) * meters * meters)
  };
};

export const calculateTargetWeightFromBmi = (heightCm: number, targetBmi: number) => {
  const meters = Math.max(clampNumber(heightCm), 0) / 100;
  if (!meters) return 0;
  return roundToCents(Math.max(clampNumber(targetBmi), 0) * meters * meters);
};

export const classifyAdultBmi = (bmi: number) => {
  const value = Math.max(clampNumber(bmi), 0);
  if (value < 18.5) return "Underweight";
  if (value < 25) return "Healthy weight";
  if (value < 30) return "Overweight";
  if (value < 35) return "Obesity class I";
  if (value < 40) return "Obesity class II";
  return "Obesity class III";
};

export const classifyGeriatricBmi = (bmi: number) => {
  const value = Math.max(clampNumber(bmi), 0);
  if (value < 23) return "Underweight";
  if (value < 30) return "Healthy weight";
  return "Overweight / obese";
};

type BmiReferencePoint = { age: number; low: number; high: number; obese: number };

const pediatricReferenceBands: Record<"male" | "female", BmiReferencePoint[]> = {
  male: [
    { age: 2, low: 14.4, high: 18.0, obese: 19.2 },
    { age: 5, low: 13.8, high: 17.4, obese: 18.8 },
    { age: 8, low: 14.05, high: 18.4, obese: 20.6 },
    { age: 10, low: 14.6, high: 19.6, obese: 22.0 },
    { age: 13, low: 15.5, high: 21.8, obese: 25.0 },
    { age: 16, low: 17.3, high: 24.2, obese: 28.0 },
    { age: 20, low: 18.5, high: 24.9, obese: 30.0 }
  ],
  female: [
    { age: 2, low: 14.0, high: 18.0, obese: 19.3 },
    { age: 5, low: 13.6, high: 17.3, obese: 18.8 },
    { age: 8, low: 14.0, high: 18.8, obese: 21.2 },
    { age: 10, low: 14.6, high: 20.0, obese: 23.0 },
    { age: 13, low: 16.1, high: 23.0, obese: 26.4 },
    { age: 16, low: 17.5, high: 24.5, obese: 28.3 },
    { age: 20, low: 18.5, high: 24.9, obese: 30.0 }
  ]
};

const interpolateBmiReferencePoint = (age: number, sex: "male" | "female" = "male") => {
  const points = pediatricReferenceBands[sex] || pediatricReferenceBands.male;
  const safeAge = clampNumber(age, points[0].age);
  if (safeAge <= points[0].age) return points[0];
  const last = points[points.length - 1];
  if (safeAge >= last.age) return last;
  for (let index = 1; index < points.length; index += 1) {
    const previous = points[index - 1];
    const next = points[index];
    if (safeAge <= next.age) {
      const span = next.age - previous.age || 1;
      const t = (safeAge - previous.age) / span;
      return {
        age: safeAge,
        low: previous.low + (next.low - previous.low) * t,
        high: previous.high + (next.high - previous.high) * t,
        obese: previous.obese + (next.obese - previous.obese) * t
      };
    }
  }
  return last;
};

export const calculatePediatricBmiAssessment = (heightCm: number, weightKg: number, age: number, sex: "male" | "female" = "male") => {
  const bmi = calculateBmi(heightCm, weightKg);
  const reference = interpolateBmiReferencePoint(age, sex);
  let category = "Healthy weight";
  if (bmi < reference.low) category = "Underweight";
  else if (bmi >= reference.obese) category = "Obesity screening range";
  else if (bmi > reference.high) category = "Overweight screening range";
  return {
    bmi,
    bmiPrime: calculateBmiPrime(bmi),
    category,
    reference
  };
};

export const calculateBodySurfaceArea = (heightCm: number, weightKg: number) =>
  roundToCents(Math.sqrt((Math.max(clampNumber(heightCm), 0) * Math.max(clampNumber(weightKg), 0)) / 3600));

export const calculateIdealWeight = (heightCm: number, gender: "male" | "female" = "male") => {
  const inchesOverFiveFeet = Math.max(clampNumber(heightCm) / 2.54 - 60, 0);
  const base = gender === "female" ? 45.5 : 50;
  return roundToCents(base + 2.3 * inchesOverFiveFeet);
};

export const calculateOverweightProfile = (heightCm: number, weightKg: number) => {
  const bmi = calculateBmi(heightCm, weightKg);
  const healthyRange = calculateHealthyWeightRange(heightCm);
  const currentWeight = Math.max(clampNumber(weightKg), 0);
  return {
    bmi,
    category: classifyAdultBmi(bmi),
    healthyRange,
    targetHealthyWeight: healthyRange.high,
    excessWeight: roundToCents(Math.max(currentWeight - healthyRange.high, 0))
  };
};

export const classifyUnderweightScreening = (bmi: number) => {
  const value = Math.max(clampNumber(bmi), 0);
  if (value < 16) return "Severe underweight screening";
  if (value < 17) return "Moderate underweight screening";
  if (value < 18.5) return "Underweight screening";
  return "Not underweight";
};

export const calculateUnderweightProfile = (heightCm: number, weightKg: number) => {
  const bmi = calculateBmi(heightCm, weightKg);
  const healthyRange = calculateHealthyWeightRange(heightCm);
  const currentWeight = Math.max(clampNumber(weightKg), 0);
  return {
    bmi,
    screening: classifyUnderweightScreening(bmi),
    minimumHealthyWeight: healthyRange.low,
    weightToReachBmi185: roundToCents(Math.max(healthyRange.low - currentWeight, 0))
  };
};

export const calculateBodyTypeProfile = (
  heightCm: number,
  weightKg: number,
  waistCm: number,
  wristCm: number,
  sex: "male" | "female" = "male"
) => {
  const bmi = calculateBmi(heightCm, weightKg);
  const safeHeight = Math.max(clampNumber(heightCm), 1);
  const safeWaist = Math.max(clampNumber(waistCm), 0);
  const safeWrist = Math.max(clampNumber(wristCm), 0.1);
  const waistToHeightRatio = roundToCents(safeWaist / safeHeight);
  const frameIndex = safeHeight / safeWrist;
  const smallCutoff = sex === "female" ? 11 : 10.4;
  const mediumCutoff = sex === "female" ? 10.1 : 9.6;
  let frameSize = "Large frame";
  if (frameIndex > smallCutoff) frameSize = "Small frame";
  else if (frameIndex >= mediumCutoff) frameSize = "Medium frame";

  let bodyType = "Endomorph";
  if (bmi < 21 && waistToHeightRatio < 0.46) bodyType = "Ectomorph";
  else if (bmi <= 27 && waistToHeightRatio < 0.54 && frameSize !== "Small frame") bodyType = "Mesomorph";

  return {
    bmi,
    waistToHeightRatio,
    frameSize,
    bodyType
  };
};

export const calculateWeightWatcherPoints = (
  calories: number,
  fatGrams: number,
  fiberGrams: number,
  servings = 1
) => {
  const safeCalories = Math.max(clampNumber(calories), 0);
  const safeFat = Math.max(clampNumber(fatGrams), 0);
  const safeFiber = Math.max(Math.min(clampNumber(fiberGrams), 4), 0);
  const safeServings = Math.max(clampNumber(servings), 1);
  const totalPoints = Math.max(safeCalories / 50 + safeFat / 12 - safeFiber / 5, 0);
  return {
    totalPoints: roundToCents(totalPoints),
    pointsPerServing: roundToCents(totalPoints / safeServings),
    fiberUsedInFormula: roundToCents(safeFiber)
  };
};

export const feetAndInchesToMeters = (feet: number, inches: number) =>
  (clampNumber(feet) * 12 + clampNumber(inches)) * 0.0254;

export const decimalFeetToMeters = (value: number) => clampNumber(value) * 0.3048;

export const cmToMeters = (value: number) => clampNumber(value) * 0.01;

export const metersToCm = (value: number) => clampNumber(value) * 100;

export const calculatePeakFlow = (heightCm: number, ageYears: number, sex: "male" | "female" = "male") => {
  const heightInMeters = cmToMeters(heightCm);
  const age = clampNumber(ageYears);
  const predicted = sex === "female"
    ? ((heightInMeters * 3.72) + 2.24 - (age * 0.03)) * 60
    : ((heightInMeters * 5.48) + 1.58 - (age * 0.041)) * 60;
  return {
    predictedPeakFlow: roundToCents(predicted)
  };
};

export const calculateQsofa = (respiratoryRate: number, systolicBloodPressure: number, alteredMentation: number | boolean) => {
  const rr = Math.max(clampNumber(respiratoryRate), 0);
  const sbp = Math.max(clampNumber(systolicBloodPressure), 0);
  const mentation = typeof alteredMentation === "boolean" ? alteredMentation : Math.round(clampNumber(alteredMentation)) > 0;
  const score = (rr >= 22 ? 1 : 0) + (sbp <= 100 ? 1 : 0) + (mentation ? 1 : 0);
  const interpretation = score >= 2 ? "High risk" : score === 1 ? "Intermediate risk" : "Lower risk";
  return {
    score,
    interpretation
  };
};

export const calculatePediatricGfr = (heightCm: number, creatinineMgDl: number, k = 0.413) => {
  const height = Math.max(clampNumber(heightCm), 0);
  const creatinine = Math.max(clampNumber(creatinineMgDl), 0.0001);
  return roundToCents((Math.max(clampNumber(k), 0) * height) / creatinine);
};

export const calculateProteinCreatinineRatio = (proteinMgDl: number, creatinineMgDl: number) => {
  const protein = Math.max(clampNumber(proteinMgDl), 0);
  const creatinine = Math.max(clampNumber(creatinineMgDl), 0.0001);
  const ratio = protein / creatinine;
  return {
    ratio,
    ratioMgPerG: roundToCents(ratio * 1000)
  };
};

export const calculatePediatricDosage = (
  weightKg: number,
  doseMgPerKg: number,
  dosesPerDay: number,
  maxSingleDoseMg: number,
  maxDailyDoseMg: number
) => {
  const weight = Math.max(clampNumber(weightKg), 0);
  const dose = Math.max(clampNumber(doseMgPerKg), 0);
  const doses = Math.max(clampNumber(dosesPerDay), 0);
  const maxSingle = Math.max(clampNumber(maxSingleDoseMg), 0);
  const maxDaily = Math.max(clampNumber(maxDailyDoseMg), 0);
  const perDoseUncapped = weight * dose;
  const perDose = maxSingle > 0 ? Math.min(perDoseUncapped, maxSingle) : perDoseUncapped;
  const dailyUncapped = perDose * doses;
  const daily = maxDaily > 0 ? Math.min(dailyUncapped, maxDaily) : dailyUncapped;
  return {
    dosePerKg: roundToCents(dose),
    perDose: roundToCents(perDose),
    dailyDose: roundToCents(daily),
    weightKg: roundToCents(weight),
    dosesPerDay: roundToCents(doses)
  };
};

export const calculateLightsCriteria = (
  pleuralProteinGdL: number,
  serumProteinGdL: number,
  pleuralLdh: number,
  serumLdh: number,
  serumLdhUpperLimit: number
) => {
  const proteinRatio = Math.max(clampNumber(serumProteinGdL), 0.0001) ? Math.max(clampNumber(pleuralProteinGdL), 0) / Math.max(clampNumber(serumProteinGdL), 0.0001) : 0;
  const ldhRatio = Math.max(clampNumber(serumLdh), 0.0001) ? Math.max(clampNumber(pleuralLdh), 0) / Math.max(clampNumber(serumLdh), 0.0001) : 0;
  const meetsProtein = proteinRatio > 0.5;
  const meetsLdhRatio = ldhRatio > 0.6;
  const meetsPleuralLdh = Math.max(clampNumber(pleuralLdh), 0) > 0.67 * Math.max(clampNumber(serumLdhUpperLimit), 0);
  const criteriaMet = [meetsProtein, meetsLdhRatio, meetsPleuralLdh].filter(Boolean).length;
  const interpretation = criteriaMet >= 1 ? "Exudate" : "Transudate";
  return {
    proteinRatio: roundToCents(proteinRatio),
    ldhRatio: roundToCents(ldhRatio),
    criteriaMet,
    interpretation
  };
};

const adultActivityFactors = {
  male: { sedentary: 1, low: 1.11, active: 1.25, very: 1.48 },
  female: { sedentary: 1, low: 1.12, active: 1.27, very: 1.45 }
} as const;

export const calculateEstimatedEnergyRequirement = (
  ageYears: number,
  heightCm: number,
  weightKg: number,
  sex: "male" | "female" = "male",
  activityLevel: "sedentary" | "low" | "active" | "very" = "low"
) => {
  const age = Math.max(clampNumber(ageYears), 0);
  const heightMeters = Math.max(clampNumber(heightCm), 0) / 100;
  const weight = Math.max(clampNumber(weightKg), 0);
  const activityFactor = adultActivityFactors[sex][activityLevel] ?? adultActivityFactors.male.low;
  const eer =
    sex === "female"
      ? 354 - 6.91 * age + activityFactor * (9.36 * weight + 726 * heightMeters)
      : 662 - 9.53 * age + activityFactor * (15.91 * weight + 539.6 * heightMeters);
  return {
    activityFactor,
    eer: roundToCents(eer)
  };
};

export const calculateIifymTargets = ({
  heightCm,
  weightKg,
  ageYears,
  sex,
  activityFactor,
  goal,
  proteinPerKg,
  fatPercent
}: {
  heightCm: number;
  weightKg: number;
  ageYears: number;
  sex: "male" | "female";
  activityFactor: number;
  goal: "cut" | "maintain" | "gain";
  proteinPerKg: number;
  fatPercent: number;
}) => {
  const maintenance = calculateDailyEnergyTarget(
    calculateMifflinStJeorBmr(heightCm, weightKg, ageYears, sex),
    activityFactor
  );
  const adjustment = goal === "cut" ? -400 : goal === "gain" ? 300 : 0;
  const targetCalories = roundToCents(Math.max(maintenance + adjustment, 1200));
  const proteinGrams = roundToCents(Math.max(clampNumber(weightKg), 0) * Math.max(clampNumber(proteinPerKg), 0));
  const fatGrams = roundToCents(targetCalories * Math.max(clampNumber(fatPercent), 0) / 100 / 9);
  const carbohydrateGrams = roundToCents(Math.max((targetCalories - proteinGrams * 4 - fatGrams * 9) / 4, 0));
  return {
    maintenance,
    targetCalories,
    proteinGrams,
    fatGrams,
    carbohydrateGrams
  };
};

export const calculateKetoTargets = ({
  heightCm,
  weightKg,
  ageYears,
  sex,
  activityFactor,
  goal,
  proteinPerKg,
  netCarbs
}: {
  heightCm: number;
  weightKg: number;
  ageYears: number;
  sex: "male" | "female";
  activityFactor: number;
  goal: "cut" | "maintain" | "gain";
  proteinPerKg: number;
  netCarbs: number;
}) => {
  const maintenance = calculateDailyEnergyTarget(
    calculateMifflinStJeorBmr(heightCm, weightKg, ageYears, sex),
    activityFactor
  );
  const adjustment = goal === "cut" ? -500 : goal === "gain" ? 250 : 0;
  const targetCalories = roundToCents(Math.max(maintenance + adjustment, 1200));
  const proteinGrams = roundToCents(Math.max(clampNumber(weightKg), 0) * Math.max(clampNumber(proteinPerKg), 0));
  const carbohydrateGrams = roundToCents(Math.max(clampNumber(netCarbs), 0));
  const fatGrams = roundToCents(Math.max((targetCalories - proteinGrams * 4 - carbohydrateGrams * 4) / 9, 0));
  return {
    maintenance,
    targetCalories,
    proteinGrams,
    netCarbsGrams: carbohydrateGrams,
    fatGrams
  };
};

export const calculateGastricSleeveProjection = (
  heightCm: number,
  currentWeightKg: number,
  excessWeightLossPercent: number
) => {
  const healthyRange = calculateHealthyWeightRange(heightCm);
  const currentWeight = Math.max(clampNumber(currentWeightKg), 0);
  const excessWeight = Math.max(currentWeight - healthyRange.high, 0);
  const projectedLoss = roundToCents(excessWeight * Math.max(clampNumber(excessWeightLossPercent), 0) / 100);
  return {
    healthyRange,
    excessWeight: roundToCents(excessWeight),
    projectedLoss,
    projectedWeight: roundToCents(Math.max(currentWeight - projectedLoss, 0))
  };
};

const saltProfiles = {
  table: { sodiumFraction: 0.3934, gramsPerTeaspoon: 6 },
  sea: { sodiumFraction: 0.3934, gramsPerTeaspoon: 5 },
  kosher: { sodiumFraction: 0.3934, gramsPerTeaspoon: 5 },
  baking: { sodiumFraction: 0.2737, gramsPerTeaspoon: 4.8 }
} as const;

export const calculateSodiumInSalt = (
  amount: number,
  unit: "g" | "tsp" = "g",
  saltType: keyof typeof saltProfiles = "table"
) => {
  const profile = saltProfiles[saltType] ?? saltProfiles.table;
  const grams = unit === "tsp"
    ? Math.max(clampNumber(amount), 0) * profile.gramsPerTeaspoon
    : Math.max(clampNumber(amount), 0);
  const sodiumMilligrams = grams * 1000 * profile.sodiumFraction;
  return {
    grams: roundToCents(grams),
    sodiumMilligrams: roundToCents(sodiumMilligrams)
  };
};

const vitaminAToRaeFactor = {
  rae: 1,
  retinol: 1,
  beta_food: 1 / 12,
  beta_supp: 1 / 2,
  iu_retinol: 0.3
} as const;

const vitaminAFromRaeFactor = {
  rae: 1,
  retinol: 1,
  beta_food: 12,
  beta_supp: 2,
  iu_retinol: 1 / 0.3
} as const;

export const convertVitaminA = (
  value: number,
  fromUnit: keyof typeof vitaminAToRaeFactor = "iu_retinol",
  toUnit: keyof typeof vitaminAFromRaeFactor = "rae"
) => {
  const rae = Math.max(clampNumber(value), 0) * vitaminAToRaeFactor[fromUnit];
  return {
    raeMicrograms: roundToCents(rae),
    convertedValue: roundToCents(rae * vitaminAFromRaeFactor[toUnit])
  };
};

type DriState = "default" | "pregnant" | "lactating";
type DriSex = "male" | "female";
type DriNutrient =
  | "vitamin_a"
  | "vitamin_b6"
  | "vitamin_b12"
  | "vitamin_c"
  | "vitamin_d"
  | "vitamin_e"
  | "vitamin_k"
  | "biotin"
  | "calcium"
  | "choline"
  | "chromium"
  | "iodine"
  | "manganese"
  | "molybdenum"
  | "potassium"
  | "pantothenic_acid"
  | "phosphorus"
  | "iron"
  | "magnesium"
  | "niacin"
  | "riboflavin"
  | "thiamin"
  | "zinc"
  | "folate"
  | "selenium"
  | "copper";

type DriEntry = {
  label: string;
  unit: string;
  male?: number;
  female?: number;
  default?: number;
  pregnant?: number;
  lactating?: number;
  upperLimit?: number;
};

export const normalizeDriState = (sex: DriSex, state: DriState): DriState => (
  sex === "male" && state !== "default" ? "default" : state
);

export const getAvailableDriStates = (sex: DriSex): DriState[] => (
  sex === "male" ? ["default"] : ["default", "pregnant", "lactating"]
);

export const formatDriReferenceValue = (value: number | null | undefined, unit: string) => (
  value == null ? "Not established" : `${roundToCents(value).toFixed(2)} ${unit}`
);

const driTables: { minAge: number; maxAge: number; values: Record<DriNutrient, DriEntry> }[] = [
  {
    minAge: 14,
    maxAge: 18,
    values: {
      vitamin_a: { label: "Vitamin A", unit: "mcg RAE/day", male: 900, female: 700, pregnant: 750, lactating: 1200, upperLimit: 2800 },
      vitamin_b6: { label: "Vitamin B6", unit: "mg/day", male: 1.3, female: 1.2, pregnant: 1.9, lactating: 2, upperLimit: 80 },
      vitamin_b12: { label: "Vitamin B12", unit: "mcg/day", default: 2.4 },
      vitamin_c: { label: "Vitamin C", unit: "mg/day", male: 75, female: 65, pregnant: 80, lactating: 115, upperLimit: 1800 },
      vitamin_d: { label: "Vitamin D", unit: "mcg/day", default: 15, upperLimit: 100 },
      vitamin_e: { label: "Vitamin E", unit: "mg/day", default: 15, lactating: 19, upperLimit: 800 },
      vitamin_k: { label: "Vitamin K", unit: "mcg/day", male: 75, female: 75, pregnant: 75, lactating: 75 },
      biotin: { label: "Biotin", unit: "mcg/day", default: 25, lactating: 35 },
      calcium: { label: "Calcium", unit: "mg/day", default: 1300, upperLimit: 3000 },
      choline: { label: "Choline", unit: "mg/day", male: 550, female: 400, pregnant: 450, lactating: 550, upperLimit: 3000 },
      chromium: { label: "Chromium", unit: "mcg/day", male: 35, female: 24, pregnant: 29, lactating: 44 },
      iodine: { label: "Iodine", unit: "mcg/day", default: 150, pregnant: 220, lactating: 290, upperLimit: 900 },
      manganese: { label: "Manganese", unit: "mg/day", male: 2.2, female: 1.6, pregnant: 2, lactating: 2.6, upperLimit: 9 },
      molybdenum: { label: "Molybdenum", unit: "mcg/day", default: 43, pregnant: 50, lactating: 50, upperLimit: 1700 },
      potassium: { label: "Potassium", unit: "mg/day", male: 3000, female: 2300, pregnant: 2600, lactating: 2500 },
      pantothenic_acid: { label: "Pantothenic acid", unit: "mg/day", default: 5, lactating: 7 },
      phosphorus: { label: "Phosphorus", unit: "mg/day", default: 1250, upperLimit: 4000 },
      iron: { label: "Iron", unit: "mg/day", male: 11, female: 15, pregnant: 27, lactating: 10, upperLimit: 45 },
      magnesium: { label: "Magnesium", unit: "mg/day", male: 410, female: 360, pregnant: 400, lactating: 360, upperLimit: 350 },
      niacin: { label: "Niacin", unit: "mg/day", male: 16, female: 14, pregnant: 18, lactating: 17, upperLimit: 30 },
      riboflavin: { label: "Riboflavin", unit: "mg/day", male: 1.3, female: 1, pregnant: 1.4, lactating: 1.6 },
      thiamin: { label: "Thiamin", unit: "mg/day", male: 1.2, female: 1, pregnant: 1.4, lactating: 1.4 },
      zinc: { label: "Zinc", unit: "mg/day", male: 11, female: 9, pregnant: 12, lactating: 13, upperLimit: 34 },
      folate: { label: "Folate", unit: "mcg DFE/day", default: 400, pregnant: 600, lactating: 500, upperLimit: 800 },
      selenium: { label: "Selenium", unit: "mcg/day", default: 55, pregnant: 60, lactating: 70, upperLimit: 400 },
      copper: { label: "Copper", unit: "mcg/day", default: 890, pregnant: 1000, lactating: 1300, upperLimit: 8000 }
    }
  },
  {
    minAge: 19,
    maxAge: 50,
    values: {
      vitamin_a: { label: "Vitamin A", unit: "mcg RAE/day", male: 900, female: 700, pregnant: 770, lactating: 1300, upperLimit: 3000 },
      vitamin_b6: { label: "Vitamin B6", unit: "mg/day", default: 1.3, pregnant: 1.9, lactating: 2, upperLimit: 100 },
      vitamin_b12: { label: "Vitamin B12", unit: "mcg/day", default: 2.4, pregnant: 2.6, lactating: 2.8 },
      vitamin_c: { label: "Vitamin C", unit: "mg/day", male: 90, female: 75, pregnant: 85, lactating: 120, upperLimit: 2000 },
      vitamin_d: { label: "Vitamin D", unit: "mcg/day", default: 15, upperLimit: 100 },
      vitamin_e: { label: "Vitamin E", unit: "mg/day", default: 15, lactating: 19, upperLimit: 1000 },
      vitamin_k: { label: "Vitamin K", unit: "mcg/day", male: 120, female: 90, pregnant: 90, lactating: 90 },
      biotin: { label: "Biotin", unit: "mcg/day", default: 30, lactating: 35 },
      calcium: { label: "Calcium", unit: "mg/day", default: 1000, upperLimit: 2500 },
      choline: { label: "Choline", unit: "mg/day", male: 550, female: 425, pregnant: 450, lactating: 550, upperLimit: 3500 },
      chromium: { label: "Chromium", unit: "mcg/day", male: 35, female: 25, pregnant: 30, lactating: 45 },
      iodine: { label: "Iodine", unit: "mcg/day", default: 150, pregnant: 220, lactating: 290, upperLimit: 1100 },
      manganese: { label: "Manganese", unit: "mg/day", male: 2.3, female: 1.8, pregnant: 2, lactating: 2.6, upperLimit: 11 },
      molybdenum: { label: "Molybdenum", unit: "mcg/day", default: 45, pregnant: 50, lactating: 50, upperLimit: 2000 },
      potassium: { label: "Potassium", unit: "mg/day", male: 3400, female: 2600, pregnant: 2900, lactating: 2800 },
      pantothenic_acid: { label: "Pantothenic acid", unit: "mg/day", default: 5, lactating: 7 },
      phosphorus: { label: "Phosphorus", unit: "mg/day", default: 700, upperLimit: 4000 },
      iron: { label: "Iron", unit: "mg/day", male: 8, female: 18, pregnant: 27, lactating: 9, upperLimit: 45 },
      magnesium: { label: "Magnesium", unit: "mg/day", male: 400, female: 310, pregnant: 350, lactating: 310, upperLimit: 350 },
      niacin: { label: "Niacin", unit: "mg/day", male: 16, female: 14, pregnant: 18, lactating: 17, upperLimit: 35 },
      riboflavin: { label: "Riboflavin", unit: "mg/day", male: 1.3, female: 1.1, pregnant: 1.4, lactating: 1.6 },
      thiamin: { label: "Thiamin", unit: "mg/day", male: 1.2, female: 1.1, pregnant: 1.4, lactating: 1.4 },
      zinc: { label: "Zinc", unit: "mg/day", male: 11, female: 8, pregnant: 11, lactating: 12, upperLimit: 40 },
      folate: { label: "Folate", unit: "mcg DFE/day", default: 400, pregnant: 600, lactating: 500, upperLimit: 1000 },
      selenium: { label: "Selenium", unit: "mcg/day", default: 55, pregnant: 60, lactating: 70, upperLimit: 400 },
      copper: { label: "Copper", unit: "mcg/day", default: 900, pregnant: 1000, lactating: 1300, upperLimit: 10000 }
    }
  },
  {
    minAge: 51,
    maxAge: 70,
    values: {
      vitamin_a: { label: "Vitamin A", unit: "mcg RAE/day", male: 900, female: 700, upperLimit: 3000 },
      vitamin_b6: { label: "Vitamin B6", unit: "mg/day", male: 1.7, female: 1.5, upperLimit: 100 },
      vitamin_b12: { label: "Vitamin B12", unit: "mcg/day", default: 2.4 },
      vitamin_c: { label: "Vitamin C", unit: "mg/day", male: 90, female: 75, upperLimit: 2000 },
      vitamin_d: { label: "Vitamin D", unit: "mcg/day", default: 15, upperLimit: 100 },
      vitamin_e: { label: "Vitamin E", unit: "mg/day", default: 15, upperLimit: 1000 },
      vitamin_k: { label: "Vitamin K", unit: "mcg/day", male: 120, female: 90 },
      biotin: { label: "Biotin", unit: "mcg/day", default: 30 },
      calcium: { label: "Calcium", unit: "mg/day", male: 1000, female: 1200, upperLimit: 2000 },
      choline: { label: "Choline", unit: "mg/day", male: 550, female: 425, upperLimit: 3500 },
      chromium: { label: "Chromium", unit: "mcg/day", male: 30, female: 20 },
      iodine: { label: "Iodine", unit: "mcg/day", default: 150, upperLimit: 1100 },
      manganese: { label: "Manganese", unit: "mg/day", male: 2.3, female: 1.8, upperLimit: 11 },
      molybdenum: { label: "Molybdenum", unit: "mcg/day", default: 45, upperLimit: 2000 },
      potassium: { label: "Potassium", unit: "mg/day", male: 3400, female: 2600 },
      pantothenic_acid: { label: "Pantothenic acid", unit: "mg/day", default: 5 },
      phosphorus: { label: "Phosphorus", unit: "mg/day", default: 700, upperLimit: 3000 },
      iron: { label: "Iron", unit: "mg/day", default: 8, upperLimit: 45 },
      magnesium: { label: "Magnesium", unit: "mg/day", male: 420, female: 320, upperLimit: 350 },
      niacin: { label: "Niacin", unit: "mg/day", male: 16, female: 14, upperLimit: 35 },
      riboflavin: { label: "Riboflavin", unit: "mg/day", male: 1.3, female: 1.1 },
      thiamin: { label: "Thiamin", unit: "mg/day", male: 1.2, female: 1.1 },
      zinc: { label: "Zinc", unit: "mg/day", male: 11, female: 8, upperLimit: 40 },
      folate: { label: "Folate", unit: "mcg DFE/day", default: 400, upperLimit: 1000 },
      selenium: { label: "Selenium", unit: "mcg/day", default: 55, upperLimit: 400 },
      copper: { label: "Copper", unit: "mcg/day", default: 900, upperLimit: 10000 }
    }
  },
  {
    minAge: 71,
    maxAge: 120,
    values: {
      vitamin_a: { label: "Vitamin A", unit: "mcg RAE/day", male: 900, female: 700, upperLimit: 3000 },
      vitamin_b6: { label: "Vitamin B6", unit: "mg/day", male: 1.7, female: 1.5, upperLimit: 100 },
      vitamin_b12: { label: "Vitamin B12", unit: "mcg/day", default: 2.4 },
      vitamin_c: { label: "Vitamin C", unit: "mg/day", male: 90, female: 75, upperLimit: 2000 },
      vitamin_d: { label: "Vitamin D", unit: "mcg/day", default: 20, upperLimit: 100 },
      vitamin_e: { label: "Vitamin E", unit: "mg/day", default: 15, upperLimit: 1000 },
      vitamin_k: { label: "Vitamin K", unit: "mcg/day", male: 120, female: 90 },
      biotin: { label: "Biotin", unit: "mcg/day", default: 30 },
      calcium: { label: "Calcium", unit: "mg/day", default: 1200, upperLimit: 2000 },
      choline: { label: "Choline", unit: "mg/day", male: 550, female: 425, upperLimit: 3500 },
      chromium: { label: "Chromium", unit: "mcg/day", male: 30, female: 20 },
      iodine: { label: "Iodine", unit: "mcg/day", default: 150, upperLimit: 1100 },
      manganese: { label: "Manganese", unit: "mg/day", male: 2.3, female: 1.8, upperLimit: 11 },
      molybdenum: { label: "Molybdenum", unit: "mcg/day", default: 45, upperLimit: 2000 },
      potassium: { label: "Potassium", unit: "mg/day", male: 3400, female: 2600 },
      pantothenic_acid: { label: "Pantothenic acid", unit: "mg/day", default: 5 },
      phosphorus: { label: "Phosphorus", unit: "mg/day", default: 700, upperLimit: 3000 },
      iron: { label: "Iron", unit: "mg/day", default: 8, upperLimit: 45 },
      magnesium: { label: "Magnesium", unit: "mg/day", male: 420, female: 320, upperLimit: 350 },
      niacin: { label: "Niacin", unit: "mg/day", male: 16, female: 14, upperLimit: 35 },
      riboflavin: { label: "Riboflavin", unit: "mg/day", male: 1.3, female: 1.1 },
      thiamin: { label: "Thiamin", unit: "mg/day", male: 1.2, female: 1.1 },
      zinc: { label: "Zinc", unit: "mg/day", male: 11, female: 8, upperLimit: 40 },
      folate: { label: "Folate", unit: "mcg DFE/day", default: 400, upperLimit: 1000 },
      selenium: { label: "Selenium", unit: "mcg/day", default: 55, upperLimit: 400 },
      copper: { label: "Copper", unit: "mcg/day", default: 900, upperLimit: 10000 }
    }
  }
];

export const getDriRecommendation = (
  nutrient: DriNutrient,
  ageYears: number,
  sex: DriSex = "male",
  state: DriState = "default"
) => {
  const age = Math.max(clampNumber(ageYears), 0);
  const band = driTables.find((entry) => age >= entry.minAge && age <= entry.maxAge) || driTables[driTables.length - 1];
  const profile = band.values[nutrient];
  const safeState = normalizeDriState(sex, state);
  const stateValue =
    safeState === "pregnant" ? profile.pregnant :
    safeState === "lactating" ? profile.lactating :
    undefined;
  const recommended =
    stateValue ??
    (sex === "female" ? profile.female : profile.male) ??
    profile.default ??
    0;
  return {
    label: profile.label,
    unit: profile.unit,
    recommended: roundToCents(recommended),
    upperLimit: profile.upperLimit == null ? null : roundToCents(profile.upperLimit),
    ageBand: `${band.minAge}-${band.maxAge}`
  };
};

export const convertVitaminD = (value: number, fromUnit: "mcg" | "iu" = "iu", toUnit: "mcg" | "iu" = "mcg") => {
  const safeValue = Math.max(clampNumber(value), 0);
  const micrograms = fromUnit === "iu" ? safeValue * 0.025 : safeValue;
  const converted = toUnit === "iu" ? micrograms * 40 : micrograms;
  return {
    micrograms: roundToCents(micrograms),
    converted: roundToCents(converted)
  };
};

export const convertMcgToIu = (
  value: number,
  vitamin: "vitamin-a" | "vitamin-d" = "vitamin-a",
  fromUnit: "mcg" | "iu" = "mcg",
  toUnit: "mcg" | "iu" = "iu"
) => {
  const safeValue = Math.max(clampNumber(value), 0);
  const mcgPerIu = vitamin === "vitamin-a" ? 0.3 : 0.025;
  const micrograms = fromUnit === "iu" ? safeValue * mcgPerIu : safeValue;
  const converted = toUnit === "iu" ? micrograms / mcgPerIu : micrograms;
  return {
    micrograms: roundToCents(micrograms),
    converted: roundToCents(converted)
  };
};

export const calculatePsaDensity = (psaNgMl: number, prostateVolumeMl: number) => {
  const psa = Math.max(clampNumber(psaNgMl), 0);
  const volume = Math.max(clampNumber(prostateVolumeMl), 0.01);
  const density = psa / volume;
  return {
    psa: roundToCents(psa),
    prostateVolume: roundToCents(volume),
    psaDensity: roundToCents(density)
  };
};

export const calculatePsaDoublingTime = (earlierPsaNgMl: number, laterPsaNgMl: number, intervalMonths: number) => {
  const earlier = Math.max(clampNumber(earlierPsaNgMl), 0.01);
  const later = Math.max(clampNumber(laterPsaNgMl), 0.01);
  const interval = Math.max(clampNumber(intervalMonths), 0.01);
  const ratio = later / earlier;
  const doublingTimeMonths = ratio > 1 ? Math.log(2) * interval / Math.log(ratio) : Number.POSITIVE_INFINITY;
  return {
    earlierPsa: roundToCents(earlier),
    laterPsa: roundToCents(later),
    intervalMonths: roundToCents(interval),
    doublingTimeMonths: isFinite(doublingTimeMonths) ? roundToCents(doublingTimeMonths) : Number.POSITIVE_INFINITY
  };
};

export const calculateTidalVolume = (sex: string, heightCm: number, mlPerKg: number) => {
  const height = Math.max(clampNumber(heightCm), 0);
  const target = Math.max(clampNumber(mlPerKg), 0);
  const inches = height / 2.54;
  const predictedBodyWeight = sex === "female"
    ? 45.5 + 2.3 * (inches - 60)
    : 50 + 2.3 * (inches - 60);
  const tidalVolumeMl = Math.max(predictedBodyWeight, 0) * target;
  return {
    predictedBodyWeight: roundToCents(Math.max(predictedBodyWeight, 0)),
    targetMlPerKg: roundToCents(target),
    tidalVolumeMl: roundToCents(tidalVolumeMl)
  };
};

export const calculateBacEstimate = ({
  weightKg,
  drinks,
  drinkSizeMl,
  alcoholByVolume,
  hoursSinceFirstDrink,
  sex = "male"
}: {
  weightKg: number;
  drinks: number;
  drinkSizeMl: number;
  alcoholByVolume: number;
  hoursSinceFirstDrink: number;
  sex?: "male" | "female";
}) => {
  const weightLb = Math.max(clampNumber(weightKg), 1) * 2.20462;
  const alcoholMl =
    Math.max(clampNumber(drinks), 0) *
    Math.max(clampNumber(drinkSizeMl), 0) *
    Math.max(clampNumber(alcoholByVolume), 0) / 100;
  const alcoholOunces = alcoholMl / 29.5735;
  const distribution = sex === "female" ? 0.66 : 0.73;
  const rawBac = (alcoholOunces * 5.14) / (weightLb * distribution);
  const metabolized = Math.max(clampNumber(hoursSinceFirstDrink), 0) * 0.015;
  return {
    bac: roundToCents(Math.max(rawBac - metabolized, 0)),
    alcoholConsumedMl: roundToCents(alcoholMl),
    elapsedMetabolism: roundToCents(metabolized)
  };
};

export const calculateGfrEstimate = (
  ageYears: number,
  serumCreatinineMgDl: number,
  sex: "male" | "female" = "male"
) => {
  const age = Math.max(clampNumber(ageYears), 1);
  const creatinine = Math.max(clampNumber(serumCreatinineMgDl), 0.01);
  const isFemale = sex === "female";
  const k = isFemale ? 0.7 : 0.9;
  const a = isFemale ? -0.241 : -0.302;
  const ratio = creatinine / k;
  return roundToCents(
    142 *
    Math.min(ratio, 1) ** a *
    Math.max(ratio, 1) ** -1.2 *
    0.9938 ** age *
    (isFemale ? 1.012 : 1)
  );
};

export const calculateGir = (weightKg: number, concentrations: Array<{ concentrationGdl: number; rateMlHr: number }>) => {
  const weight = Math.max(clampNumber(weightKg), 0);
  const contributions = concentrations.map((entry) => {
    const concentration = Math.max(clampNumber(entry.concentrationGdl), 0);
    const rate = Math.max(clampNumber(entry.rateMlHr), 0);
    const gir = weight ? (rate * concentration * 1000) / (weight * 60 * 100) : 0;
    return {
      concentrationGdl: roundToCents(concentration),
      rateMlHr: roundToCents(rate),
      gir: roundToCents(gir)
    };
  });
  const total = contributions.reduce((sum, entry) => sum + entry.gir, 0);
  return {
    totalGir: roundToCents(total),
    contributions
  };
};

export const calculateVitalCapacity = (sex: "male" | "female", ageYears: number, heightCm: number) => {
  const age = Math.max(clampNumber(ageYears), 0);
  const height = Math.max(clampNumber(heightCm), 0);
  const liters = sex === "female"
    ? height * (21.78 - 0.101 * age)
    : height * (27.63 - 0.112 * age);
  return {
    vitalCapacityMl: roundToCents(liters),
    vitalCapacityL: roundToCents(liters / 1000)
  };
};

const babyMilkIntakeTable = [
  { maxMonths: 0.13, intake: 60 },
  { maxMonths: 3, intake: 150 },
  { maxMonths: 6, intake: 120 },
  { maxMonths: 9, intake: 100 },
  { maxMonths: 12, intake: 90 }
];

export const calculateBabyMilkIntake = (ageMonths: number, weightKg: number, feedingsPerDay: number) => {
  const age = Math.max(clampNumber(ageMonths), 0);
  const weight = Math.max(clampNumber(weightKg), 0);
  const feedings = Math.max(clampNumber(feedingsPerDay), 1);
  const recommendation = babyMilkIntakeTable.find((entry) => age <= entry.maxMonths) || babyMilkIntakeTable[babyMilkIntakeTable.length - 1];
  const daily = weight * recommendation.intake;
  return {
    ageBandMlPerKg: recommendation.intake,
    dailyMilkMl: roundToCents(daily),
    perFeedingMl: roundToCents(daily / feedings),
    feedingsPerDay: roundToCents(feedings)
  };
};

export const calculateBabyFormula = (ageMonths: number, weightKg: number, feedingsPerDay: number) =>
  calculateBabyMilkIntake(ageMonths, weightKg, feedingsPerDay);

export const calculateExclusivePumping = (
  babyAgeMonths: number,
  babyWeightKg: number,
  pumpedPerDayMl: number,
  existingStashMl: number,
  bufferPercent: number,
  babyAgeWhenStashOverMonths: number
) => {
  const intake = calculateBabyMilkIntake(babyAgeMonths, babyWeightKg, 8);
  const bufferMultiplier = 1 + Math.max(clampNumber(bufferPercent), 0) / 100;
  const targetDailyNeed = intake.dailyMilkMl * bufferMultiplier;
  const pumped = Math.max(clampNumber(pumpedPerDayMl), 0);
  const stash = Math.max(clampNumber(existingStashMl), 0);
  const deficitPerDay = Math.max(targetDailyNeed - pumped, 0);
  const daysUntilStashRunsOut = deficitPerDay ? roundToCents(stash / deficitPerDay) : 0;
  const ageGapMonths = Math.max(clampNumber(babyAgeWhenStashOverMonths) - Math.max(clampNumber(babyAgeMonths), 0), 0);
  const ageGapDays = roundToCents(ageGapMonths * 30.4375);
  const totalNeededUntilThen = targetDailyNeed * ageGapDays;
  const extraMilkNeeded = Math.max(totalNeededUntilThen - (stash + pumped * ageGapDays), 0);
  return {
    dailyNeedMl: roundToCents(targetDailyNeed),
    deficitPerDayMl: roundToCents(deficitPerDay),
    daysUntilStashRunsOut,
    ageGapDays,
    extraMilkNeededMl: roundToCents(extraMilkNeeded)
  };
};

export const calculatePearlIndex = (pregnancies: number, women: number, months: number) => {
  const pregnancyCount = Math.max(clampNumber(pregnancies), 0);
  const exposedWomen = Math.max(clampNumber(women), 0.01);
  const exposureMonths = Math.max(clampNumber(months), 0.01);
  const pearlIndex = (pregnancyCount * 1200) / (exposedWomen * exposureMonths);
  return {
    pearlIndex: roundToCents(pearlIndex),
    womanYears: roundToCents((exposedWomen * exposureMonths) / 12),
    pregnancies: roundToCents(pregnancyCount)
  };
};

export const calculateMaintenanceFluids = (weightKg: number) => {
  const weight = Math.max(clampNumber(weightKg), 0);
  const firstTen = Math.min(weight, 10) * 100;
  const secondTen = Math.min(Math.max(weight - 10, 0), 10) * 50;
  const remaining = Math.max(weight - 20, 0) * 20;
  const daily = firstTen + secondTen + remaining;
  return {
    dailyMaintenanceMl: roundToCents(daily),
    hourlyMaintenanceMl: roundToCents(daily / 24),
    weightKg: roundToCents(weight)
  };
};

export const calculateMetabolicSyndrome = (input: {
  sex: "male" | "female";
  waistCm: number;
  triglycerides: number;
  hdl: number;
  systolic: number;
  diastolic: number;
  glucose: number;
  triglycerideMeds?: boolean;
  bloodPressureMeds?: boolean;
  glucoseMeds?: boolean;
}) => {
  const sex = input.sex === "female" ? "female" : "male";
  const waistLimit = sex === "female" ? 88 : 101;
  const hdlLimit = sex === "female" ? 50 : 40;
  const criteria = {
    waist: Math.max(clampNumber(input.waistCm), 0) > waistLimit,
    triglycerides: Math.max(clampNumber(input.triglycerides), 0) >= 150 || Boolean(input.triglycerideMeds),
    hdl: Math.max(clampNumber(input.hdl), 0) < hdlLimit,
    bloodPressure: (Math.max(clampNumber(input.systolic), 0) >= 130 && Math.max(clampNumber(input.diastolic), 0) >= 85) || Boolean(input.bloodPressureMeds),
    glucose: Math.max(clampNumber(input.glucose), 0) >= 100 || Boolean(input.glucoseMeds)
  };
  const score = Object.values(criteria).filter(Boolean).length;
  return {
    score,
    hasMetabolicSyndrome: score >= 3,
    criteria
  };
};

export const calculateAbsi = (heightCm: number, weightKg: number, waistCm: number) => {
  const meters = Math.max(clampNumber(heightCm), 0) / 100;
  const waistMeters = Math.max(clampNumber(waistCm), 0) / 100;
  if (!meters || !waistMeters) return { absi: 0, bmi: 0, waistToHeightRatio: 0 };
  const bmi = Math.max(clampNumber(weightKg), 0) / (meters * meters);
  const denominator = Math.pow(Math.max(bmi, 0.0001), 2 / 3) * Math.sqrt(meters);
  const absi = denominator ? waistMeters / denominator : 0;
  return {
    absi: roundToCents(absi * 1000) / 1000,
    bmi: roundToCents(bmi),
    waistToHeightRatio: roundToCents(waistMeters / meters)
  };
};

export const calculateAdjustedBodyWeight = (heightCm: number, actualWeightKg: number, sex: "male" | "female" = "male") => {
  const inchesOverFiveFeet = Math.max(clampNumber(heightCm) / 2.54 - 60, 0);
  const ideal = sex === "female" ? 49 + 1.7 * inchesOverFiveFeet : 52 + 1.9 * inchesOverFiveFeet;
  const actual = Math.max(clampNumber(actualWeightKg), 0);
  const excess = Math.max(actual - ideal, 0);
  return {
    idealBodyWeight: roundToCents(ideal),
    excessWeight: roundToCents(excess),
    adjustedBodyWeight: roundToCents(ideal + excess * 0.4)
  };
};

export const calculateBai = (heightCm: number, hipCm: number) => {
  const heightMeters = Math.max(clampNumber(heightCm), 0) / 100;
  if (!heightMeters) return 0;
  return roundToCents(Math.max(clampNumber(hipCm), 0) / (heightMeters ** 1.5) - 18);
};

export const calculateBri = (heightCm: number, waistCm: number) => {
  const heightMeters = Math.max(clampNumber(heightCm), 0) / 100;
  const waistMeters = Math.max(clampNumber(waistCm), 0) / 100;
  if (!heightMeters || !waistMeters) return { bri: 0, waistToHeightRatio: 0 };
  const numerator = (waistMeters / (2 * Math.PI)) ** 2;
  const denominator = (0.5 * heightMeters) ** 2;
  const ratio = denominator ? Math.min(Math.max(numerator / denominator, 0), 0.999999) : 0;
  const bri = 364.2 - 365.5 * Math.sqrt(1 - ratio);
  return {
    bri: roundToCents(bri),
    waistToHeightRatio: roundToCents(waistMeters / heightMeters)
  };
};

export const calculateFfmi = (heightCm: number, weightKg: number, bodyFatPercent: number) => {
  const heightMeters = Math.max(clampNumber(heightCm), 0) / 100;
  const weight = Math.max(clampNumber(weightKg), 0);
  const bodyFat = Math.min(Math.max(clampNumber(bodyFatPercent), 0), 75);
  const fatFreeMass = weight * (1 - bodyFat / 100);
  const ffmi = heightMeters ? fatFreeMass / (heightMeters * heightMeters) : 0;
  return {
    fatFreeMass: roundToCents(fatFreeMass),
    bodyFatMass: roundToCents(weight - fatFreeMass),
    ffmi: roundToCents(ffmi),
    normalizedFfmi: roundToCents(ffmi + 6.1 * (1.8 - heightMeters))
  };
};

export const calculatePonderalIndex = (heightCm: number, weightKg: number, group: "adult" | "child" = "adult") => {
  const heightMeters = Math.max(clampNumber(heightCm), 0) / 100;
  const height = Math.max(clampNumber(heightCm), 0);
  if (!heightMeters || !height) return { ponderalIndex: 0, bmi: 0 };
  const weight = Math.max(clampNumber(weightKg), 0);
  return {
    ponderalIndex: roundToCents(group === "child" ? (weight * 100000) / (height ** 3) : weight / (heightMeters ** 3)),
    bmi: roundToCents(weight / (heightMeters ** 2))
  };
};

export const calculateRfm = (heightCm: number, waistCm: number, sex: "male" | "female" = "male") => {
  const height = Math.max(clampNumber(heightCm), 0);
  const waist = Math.max(clampNumber(waistCm), 0);
  if (!height || !waist) return { rfm: 0, waistToHeightRatio: 0 };
  const base = sex === "female" ? 76 : 64;
  return {
    rfm: roundToCents(base - 20 * (height / waist)),
    waistToHeightRatio: roundToCents(waist / height)
  };
};

export const calculateWaistToHipRatio = (waistCm: number, hipCm: number) => {
  const hip = Math.max(clampNumber(hipCm), 0);
  return hip ? roundToCents(Math.max(clampNumber(waistCm), 0) / hip) : 0;
};

export const calculateWaistToHeightRatio = (waistCm: number, heightCm: number) => {
  const height = Math.max(clampNumber(heightCm), 0);
  return height ? roundToCents(Math.max(clampNumber(waistCm), 0) / height) : 0;
};

export const calculateWeightLossPercentage = (startWeightKg: number, currentWeightKg: number) => {
  const start = Math.max(clampNumber(startWeightKg), 0);
  const current = Math.max(clampNumber(currentWeightKg), 0);
  const change = start - current;
  return {
    weightChangeKg: roundToCents(change),
    weightLossPercentage: start ? roundToCents((change / start) * 100) : 0
  };
};

export const calculateWeightGain = (startWeightKg: number, currentWeightKg: number) => {
  const start = Math.max(clampNumber(startWeightKg), 0);
  const current = Math.max(clampNumber(currentWeightKg), 0);
  const change = current - start;
  return {
    weightGainKg: roundToCents(change),
    weightGainPercentage: start ? roundToCents((change / start) * 100) : 0
  };
};

export const calculateCholesterolUnits = (value: number, fromUnit: "mg/dL" | "mmol/L", toUnit: "mg/dL" | "mmol/L") => {
  const input = Math.max(clampNumber(value), 0);
  const factor = 38.67;
  const normalized = fromUnit === "mg/dL" ? input : input * factor;
  const converted = toUnit === "mg/dL" ? normalized : normalized / factor;
  return {
    convertedValue: roundToCents(converted),
    conversionFactor: fromUnit === toUnit ? 1 : fromUnit === "mg/dL" ? 1 / factor : factor
  };
};

export const calculateDukeTreadmillScore = (exerciseMinutes: number, stDeviationMm: number, anginaIndex: number) => {
  const duration = Math.max(clampNumber(exerciseMinutes), 0);
  const stDeviation = Math.max(clampNumber(stDeviationMm), 0);
  const angina = Math.min(Math.max(Math.round(clampNumber(anginaIndex)), 0), 2);
  const score = duration - 5 * stDeviation - 4 * angina;
  return {
    score: roundToCents(score),
    riskGroup: score >= 5 ? "Low risk" : score >= -10 ? "Moderate risk" : "High risk"
  };
};

export const calculateRcri = (
  highRiskSurgery: boolean,
  ischemicHeartDisease: boolean,
  congestiveHeartFailure: boolean,
  cerebrovascularDisease: boolean,
  insulinTherapy: boolean,
  creatinineOverTwo: boolean
) => {
  const score = [highRiskSurgery, ischemicHeartDisease, congestiveHeartFailure, cerebrovascularDisease, insulinTherapy, creatinineOverTwo].filter(Boolean).length;
  const riskClass = score <= 0 ? "Class I" : score === 1 ? "Class II" : score === 2 ? "Class III" : "Class IV";
  const riskPercent = score <= 0 ? 0.4 : score === 1 ? 0.9 : score === 2 ? 6.6 : 11;
  return {
    score,
    riskClass,
    riskPercent: roundToCents(riskPercent)
  };
};

export const calculatePulmonaryVascularResistance = (meanPAPMmHg: number, wedgePressureMmHg: number, cardiacOutputLMin: number) => {
  const meanPAP = Math.max(clampNumber(meanPAPMmHg), 0);
  const wedge = Math.max(clampNumber(wedgePressureMmHg), 0);
  const cardiacOutput = Math.max(clampNumber(cardiacOutputLMin), 0);
  const pvr = cardiacOutput ? ((meanPAP - wedge) * 80) / cardiacOutput : 0;
  const interpretation = pvr < 240 ? "Normal" : pvr < 480 ? "Mildly elevated" : "Elevated";
  return {
    pvr: roundToCents(pvr),
    woodUnits: roundToCents(pvr / 80),
    interpretation
  };
};

export const calculateMitralValveArea = (pressureHalfTimeMs: number) => {
  const pht = Math.max(clampNumber(pressureHalfTimeMs), 0);
  const area = pht ? 220 / pht : 0;
  const severity = area > 1.5 ? "Mild" : area >= 1.0 ? "Moderate" : "Severe";
  return {
    pressureHalfTimeMs: pht,
    mitralValveAreaCm2: roundToCents(area),
    severity
  };
};

export const calculateBodyFrameSize = (heightCm: number, wristCm: number, sex: "male" | "female" = "female") => {
  const height = Math.max(clampNumber(heightCm), 0);
  const wrist = Math.max(clampNumber(wristCm), 0);
  const index = wrist ? height / wrist : 0;
  const smallCutoff = sex === "female" ? 11 : 10.4;
  const mediumCutoff = sex === "female" ? 10.1 : 9.6;
  let frameSize = "Large frame";
  if (index > smallCutoff) frameSize = "Small frame";
  else if (index >= mediumCutoff) frameSize = "Medium frame";
  return {
    index: roundToCents(index),
    frameSize
  };
};

export const calculateDrawLength = (wingspanValue: number, unit: "in" | "cm" = "in") => {
  const wingspanInches = Math.max(clampNumber(wingspanValue), 0) / (unit === "cm" ? 2.54 : 1);
  const drawLengthInches = wingspanInches / 2.5;
  const arrowLengthInches = drawLengthInches + 1.5;
  return {
    drawLengthInches: roundToCents(drawLengthInches),
    drawLengthCm: roundToCents(drawLengthInches * 2.54),
    arrowLengthMinInches: roundToCents(drawLengthInches + 1),
    arrowLengthComfortableInches: roundToCents(drawLengthInches + 2),
    arrowLengthMinCm: roundToCents((drawLengthInches + 1) * 2.54),
    arrowLengthComfortableCm: roundToCents((drawLengthInches + 2) * 2.54),
    arrowLengthRecommendedInches: roundToCents(arrowLengthInches),
    arrowLengthRecommendedCm: roundToCents(arrowLengthInches * 2.54)
  };
};

export const calculateNavyBodyFat = (
  sex: "male" | "female",
  ageYears: number,
  heightCm: number,
  neckCm: number,
  waistCm: number,
  hipCm = 0
) => {
  const age = Math.max(clampNumber(ageYears), 0);
  const height = Math.max(clampNumber(heightCm), 0.1);
  const neck = Math.max(clampNumber(neckCm), 0.1);
  const waist = Math.max(clampNumber(waistCm), 0.1);
  const hip = Math.max(clampNumber(hipCm), 0.1);
  const raw = sex === "female"
    ? 495 / (1.29579 - 0.35004 * Math.log10(Math.max(waist + hip - neck, 0.1)) + 0.22100 * Math.log10(height)) - 450
    : 495 / (1.0324 - 0.19077 * Math.log10(Math.max(waist - neck, 0.1)) + 0.15456 * Math.log10(height)) - 450;
  const limit = age <= 21
    ? (sex === "female" ? 33 : 22)
    : age <= 29
      ? (sex === "female" ? 34 : 23)
      : age <= 39
        ? (sex === "female" ? 35 : 24)
        : (sex === "female" ? 36 : 26);
  return {
    bodyFatPercent: roundToCents(Math.max(raw, 0)),
    limitPercent: limit,
    passesStandard: raw <= limit,
    ageBand: age <= 21 ? "18-21" : age <= 29 ? "22-29" : age <= 39 ? "30-39" : "40+"
  };
};

const bedriddenForearmChart = {
  male: {
    under65: [146, 148, 149, 151, 153, 155, 157, 158, 160, 162, 164, 166, 167, 169, 171, 173, 175, 176, 178, 180, 182, 184, 185, 187, 189, 191, 193, 194],
    over65: [145, 146, 148, 149, 151, 152, 154, 156, 157, 159, 160, 162, 163, 165, 167, 168, 170, 171, 173, 175, 176, 178, 179, 181, 182, 184, 186, 187]
  },
  female: {
    under65: [147, 148, 150, 151, 152, 154, 155, 156, 158, 159, 161, 162, 163, 165, 166, 168, 169, 170, 172, 173, 175, 176, 177, 179, 180, 181, 183, 184],
    over65: [140, 142, 144, 145, 147, 148, 150, 152, 153, 155, 156, 158, 160, 161, 163, 165, 166, 168, 170, 171, 173, 175, 176, 178, 179, 181, 183, 184]
  }
} as const;

const bedriddenForearmLengths = Array.from({ length: 28 }, (_, index) => 18.5 + index * 0.5);

export const calculateBedriddenPatientHeight = (
  study: "semi-span" | "recumbent" | "forearm",
  semiSpanCm: number,
  recumbentHeightCm: number,
  ulnaLengthCm: number,
  sex: "male" | "female" = "male",
  ageYears = 0
) => {
  const age = Math.max(clampNumber(ageYears), 0);
  if (study === "recumbent") {
    const height = Math.max(clampNumber(recumbentHeightCm), 0);
    return {
      method: "Recumbent height",
      estimatedHeightCm: roundToCents(height)
    };
  }
  if (study === "forearm") {
    const target = Math.max(clampNumber(ulnaLengthCm), 0);
    const index = bedriddenForearmLengths.reduce((best, value, currentIndex) => (
      Math.abs(value - target) < Math.abs(bedriddenForearmLengths[best] - target) ? currentIndex : best
    ), 0);
    const useOlderChart = age >= 65;
    const height = bedriddenForearmChart[sex][useOlderChart ? "over65" : "under65"][index];
    return {
      method: `Forearm length (${sex}, ${useOlderChart ? "65+" : "<65"})`,
      estimatedHeightCm: roundToCents(height),
      ulnaLengthCm: roundToCents(bedriddenForearmLengths[index])
    };
  }
  const semiSpan = Math.max(clampNumber(semiSpanCm), 0);
  return {
    method: "WHO semi-span",
    estimatedHeightCm: roundToCents(1.46 * semiSpan + 43)
  };
};

const skinfoldDensityCoefficients: Record<"male" | "female", { maxAge: number; intercept: number; slope: number }[]> = {
  male: [
    { maxAge: 19, intercept: 1.162, slope: 0.063 },
    { maxAge: 29, intercept: 1.1631, slope: 0.0632 },
    { maxAge: 39, intercept: 1.1422, slope: 0.0544 },
    { maxAge: 49, intercept: 1.162, slope: 0.07 },
    { maxAge: Number.POSITIVE_INFINITY, intercept: 1.1715, slope: 0.0779 }
  ],
  female: [
    { maxAge: 19, intercept: 1.1549, slope: 0.0678 },
    { maxAge: 29, intercept: 1.1599, slope: 0.0717 },
    { maxAge: 39, intercept: 1.1423, slope: 0.0632 },
    { maxAge: 49, intercept: 1.1333, slope: 0.0612 },
    { maxAge: Number.POSITIVE_INFINITY, intercept: 1.1339, slope: 0.0645 }
  ]
};

export const calculateSkinfoldBodyFat = (
  age: number,
  sex: "male" | "female" = "male",
  bicepMm: number,
  tricepMm: number,
  subscapularMm: number,
  suprailiacMm: number
) => {
  const sum = Math.max(
    Math.max(clampNumber(bicepMm), 0) +
    Math.max(clampNumber(tricepMm), 0) +
    Math.max(clampNumber(subscapularMm), 0) +
    Math.max(clampNumber(suprailiacMm), 0),
    0.0001
  );
  const coeffs = (skinfoldDensityCoefficients[sex] || skinfoldDensityCoefficients.male)
    .find((entry) => Math.max(clampNumber(age), 0) <= entry.maxAge) || skinfoldDensityCoefficients.male[1];
  const density = coeffs.intercept - coeffs.slope * Math.log10(sum);
  return {
    sum: roundToCents(sum),
    density: Math.round(density * 10000) / 10000,
    bodyFatPercent: roundToCents(495 / density - 450)
  };
};

// Apparel-style body shape heuristics based on bust, waist, high-hip, and hip proportions.
export const calculateBodyShape = (bustCm: number, waistCm: number, highHipCm: number, hipsCm: number) => {
  const bust = Math.max(clampNumber(bustCm), 0);
  const waist = Math.max(clampNumber(waistCm), 0.0001);
  const highHip = Math.max(clampNumber(highHipCm), 0);
  const hips = Math.max(clampNumber(hipsCm), 0);
  const inch = 2.54;
  const bustWaist = bust - waist;
  const hipsWaist = hips - waist;
  const bustHips = bust - hips;
  const hipsBust = hips - bust;
  const highHipRatio = highHip / waist;
  let shape = "Rectangle";

  if (hipsBust <= 1 * inch && bustHips < 3.6 * inch && (bustWaist >= 9 * inch || hipsWaist >= 10 * inch)) {
    shape = "Hourglass";
  } else if (hipsBust > 1 * inch && hipsBust < 10 * inch && hipsWaist >= 9 * inch && highHipRatio < 1.193) {
    shape = "Bottom hourglass";
  } else if (bustHips > 1 * inch && bustHips < 10 * inch && bustWaist >= 9 * inch) {
    shape = "Top hourglass";
  } else if (hipsBust > 2 * inch && hipsWaist >= 7 * inch && highHipRatio >= 1.193) {
    shape = "Spoon";
  } else if (hipsBust >= 3.6 * inch && hipsWaist < 9 * inch) {
    shape = "Triangle";
  } else if (bustHips >= 3.6 * inch && bustWaist < 9 * inch) {
    shape = "Inverted triangle";
  }

  return {
    shape,
    waistToHipRatio: roundToCents(waist / Math.max(hips, 0.0001)),
    bustToHipDelta: roundToCents(bust - hips),
    waistDefinition: roundToCents(Math.max(bustWaist, hipsWaist))
  };
};

export const calculateFaceShape = (
  foreheadCm: number,
  cheeksCm: number,
  jawlineCm: number,
  faceLengthCm: number,
  sharpness: "soft" | "balanced" | "sharp" = "balanced",
  sex: "male" | "female" = "female"
) => {
  const forehead = Math.max(clampNumber(foreheadCm), 0.1);
  const cheeks = Math.max(clampNumber(cheeksCm), 0.1);
  const jawline = Math.max(clampNumber(jawlineCm), 0.1);
  const faceLength = Math.max(clampNumber(faceLengthCm), 0.1);
  const widths = [forehead, cheeks, jawline];
  const widest = Math.max(...widths);
  const narrowest = Math.min(...widths);
  const widthSpread = widest - narrowest;
  const lengthToWidth = faceLength / widest;
  const sharpBias = sharpness === "sharp" ? 1.08 : sharpness === "soft" ? 0.94 : 1;
  const jawVsForehead = jawline / forehead;
  const cheekDominance = cheeks / Math.max(Math.max(forehead, jawline), 0.1);
  const isFemale = sex === "female";
  let shape = "Oval";

  if (lengthToWidth <= 1.08 && widthSpread <= 1.5) {
    shape = "Round";
  } else if (jawline > forehead + 1.8 && jawline > cheeks + 1.2) {
    shape = "Triangle";
  } else if (cheeks >= forehead + 1.2 && cheeks >= jawline + 1.2 && sharpBias >= 1) {
    shape = "Diamond";
  } else if (forehead >= cheeks && cheeks > jawline + 0.5) {
    shape = "Heart";
  } else if (lengthToWidth >= 1.22 && Math.abs(jawVsForehead - 1) <= 0.12) {
    shape = "Oblong";
  } else if (Math.abs(faceLength - widest) <= 1.5 && jawVsForehead >= 0.95 && cheekDominance <= 1.08) {
    shape = sharpness === "soft" ? "Round" : "Square";
  } else if (lengthToWidth >= 1.15 && cheekDominance > 1.02) {
    shape = isFemale ? "Diamond" : "Oval";
  } else if (lengthToWidth <= 1.18 && widthSpread <= 2.4 && sharpBias < 1) {
    shape = "Oval";
  }

  if (sharpness === "sharp" && shape === "Oval" && jawVsForehead >= 0.95) {
    shape = "Square";
  }
  if (sharpness === "soft" && shape === "Square" && lengthToWidth > 1.05) {
    shape = "Oval";
  }

  return {
    shape,
    widestMeasurement: roundToCents(widest),
    lengthToWidth: roundToCents(lengthToWidth),
    cheekDominance: roundToCents(cheekDominance),
    sharpness
  };
};

export const calculateMifflinStJeorBmr = (
  heightCm: number,
  weightKg: number,
  ageYears: number,
  sex: "male" | "female" = "male"
) => roundToCents(
  10 * Math.max(clampNumber(weightKg), 0) +
  6.25 * Math.max(clampNumber(heightCm), 0) -
  5 * Math.max(clampNumber(ageYears), 0) +
  (sex === "female" ? -161 : 5)
);

export const calculateHarrisBenedictBmr = (
  heightCm: number,
  weightKg: number,
  ageYears: number,
  sex: "male" | "female" = "male"
) => roundToCents(
  sex === "female"
    ? 447.593 + 9.247 * Math.max(clampNumber(weightKg), 0) + 3.098 * Math.max(clampNumber(heightCm), 0) - 4.33 * Math.max(clampNumber(ageYears), 0)
    : 88.362 + 13.397 * Math.max(clampNumber(weightKg), 0) + 4.799 * Math.max(clampNumber(heightCm), 0) - 5.677 * Math.max(clampNumber(ageYears), 0)
);

export const calculateBee = (
  heightCm: number,
  weightKg: number,
  ageYears: number,
  sex: "male" | "female" = "male"
) => roundToCents(
  sex === "female"
    ? 655.1 + 9.563 * Math.max(clampNumber(weightKg), 0) + 1.85 * Math.max(clampNumber(heightCm), 0) - 4.676 * Math.max(clampNumber(ageYears), 0)
    : 66.47 + 13.75 * Math.max(clampNumber(weightKg), 0) + 5.003 * Math.max(clampNumber(heightCm), 0) - 6.755 * Math.max(clampNumber(ageYears), 0)
);

export const calculatePregnancyTest = (
  hcgLevel: number,
  testType: "urine" | "blood" | "early" = "urine",
  sensitivity = 25,
  daysSinceOvulation = 14
) => {
  const safeHcg = Math.max(clampNumber(hcgLevel), 0);
  const typeThreshold = testType === "blood" ? 5 : testType === "early" ? 10 : 25;
  const threshold = Math.max(clampNumber(sensitivity), typeThreshold);
  const positive = safeHcg >= threshold;
  const confidence = positive ? Math.min(100, 50 + Math.max(daysSinceOvulation, 0) * 3) : Math.max(0, 100 - Math.max(daysSinceOvulation, 0) * 5);
  return {
    positive,
    threshold: roundToCents(threshold),
    confidence: roundToCents(confidence)
  };
};

export const calculateBims = (
  repeatedWords: number,
  year: number,
  month: number,
  dayOfWeek: number,
  recallSock: number,
  recallBlue: number,
  recallBed: number
) => {
  const firstAttempt = Math.min(Math.max(Math.round(clampNumber(repeatedWords)), 0), 3);
  const yearScore = Math.min(Math.max(Math.round(clampNumber(year)), 0), 3);
  const monthScore = Math.min(Math.max(Math.round(clampNumber(month)), 0), 3);
  const dayScore = Math.min(Math.max(Math.round(clampNumber(dayOfWeek)), 0), 1);
  const sockScore = Math.min(Math.max(Math.round(clampNumber(recallSock)), 0), 2);
  const blueScore = Math.min(Math.max(Math.round(clampNumber(recallBlue)), 0), 2);
  const bedScore = Math.min(Math.max(Math.round(clampNumber(recallBed)), 0), 2);
  const total = firstAttempt + yearScore + monthScore + dayScore + sockScore + blueScore + bedScore;
  return {
    total,
    interpretation: total >= 13 ? "Normal cognition" : total >= 8 ? "Moderate impairment" : "Severe impairment"
  };
};

export const calculateAlvaradoScore = (
  migration: boolean,
  anorexia: boolean,
  nausea: boolean,
  tenderness: boolean,
  rebound: boolean,
  fever: boolean,
  leukocytosis: boolean,
  leftShift: boolean
) => {
  const total =
    (migration ? 1 : 0) +
    (anorexia ? 1 : 0) +
    (nausea ? 1 : 0) +
    (tenderness ? 2 : 0) +
    (rebound ? 1 : 0) +
    (fever ? 1 : 0) +
    (leukocytosis ? 2 : 0) +
    (leftShift ? 1 : 0);
  return {
    total,
    interpretation: total >= 7 ? "High probability" : total >= 5 ? "Possible appendicitis" : "Low probability"
  };
};

export const calculateAldreteScore = (
  activity: number,
  respiration: number,
  circulation: number,
  consciousness: number,
  oxygenation: number
) => {
  const total = [activity, respiration, circulation, consciousness, oxygenation].reduce((sum, value) => sum + Math.min(Math.max(Math.round(clampNumber(value)), 0), 2), 0);
  return {
    total,
    interpretation: total >= 9 ? "Ready for discharge" : total >= 7 ? "Observe in recovery" : "Not ready for discharge"
  };
};

export const calculateBarthelIndex = (
  feeding: number,
  bathing: number,
  grooming: number,
  dressing: number,
  bowels: number,
  bladder: number,
  toiletUse: number,
  transfers: number,
  mobility: number,
  stairs: number
) => {
  const total = [feeding, bathing, grooming, dressing, bowels, bladder, toiletUse, transfers, mobility, stairs]
    .reduce((sum, value) => sum + Math.min(Math.max(Math.round(clampNumber(value)), 0), 10), 0);
  return {
    total,
    interpretation: total >= 95 ? "Independent" : total >= 60 ? "Moderate dependency" : "Severe dependency"
  };
};

export const calculateBasdai = (
  fatigue: number,
  spinalPain: number,
  jointPain: number,
  enthesitis: number,
  stiffnessSeverity: number,
  stiffnessDuration: number
) => {
  const q1 = Math.max(clampNumber(fatigue), 0);
  const q2 = Math.max(clampNumber(spinalPain), 0);
  const q3 = Math.max(clampNumber(jointPain), 0);
  const q4 = Math.max(clampNumber(enthesitis), 0);
  const q5 = Math.max(clampNumber(stiffnessSeverity), 0);
  const q6 = Math.max(clampNumber(stiffnessDuration), 0);
  const total = roundToCents((q1 + q2 + q3 + q4 + (q5 + q6) / 2) / 5);
  return {
    total,
    interpretation: total < 4 ? "Low disease activity" : total < 7 ? "Moderate disease activity" : "High disease activity"
  };
};

export const calculateBeightonScore = (
  littleFingerLeft: boolean,
  littleFingerRight: boolean,
  thumbLeft: boolean,
  thumbRight: boolean,
  elbowLeft: boolean,
  elbowRight: boolean,
  kneeLeft: boolean,
  kneeRight: boolean,
  palmsFloor: boolean
) => {
  const total =
    (littleFingerLeft ? 1 : 0) +
    (littleFingerRight ? 1 : 0) +
    (thumbLeft ? 1 : 0) +
    (thumbRight ? 1 : 0) +
    (elbowLeft ? 1 : 0) +
    (elbowRight ? 1 : 0) +
    (kneeLeft ? 1 : 0) +
    (kneeRight ? 1 : 0) +
    (palmsFloor ? 1 : 0);
  return {
    total,
    interpretation: total >= 5 ? "Generalized hypermobility" : "No generalized hypermobility"
  };
};

export const calculateBishopScore = (
  dilation: number,
  effacement: number,
  station: number,
  consistency: number,
  position: number
) => {
  const score = (value: number, max: number) => Math.min(Math.max(Math.round(clampNumber(value)), 0), max);
  const total = score(dilation, 3) + score(effacement, 3) + score(station, 3) + score(consistency, 2) + score(position, 2);
  return {
    total,
    interpretation: total >= 8 ? "Favorable cervix" : total >= 5 ? "Intermediate" : "Unfavorable cervix"
  };
};

export const calculateBladderVolume = (lengthCm: number, widthCm: number, heightCm: number) =>
  roundToCents(Math.max(clampNumber(lengthCm), 0) * Math.max(clampNumber(widthCm), 0) * Math.max(clampNumber(heightCm), 0) * 0.52);

export const calculateEstimatedBloodLoss = (estimatedBloodVolumeMl: number, preOpHct: number, postOpHct: number) => {
  const bloodVolume = Math.max(clampNumber(estimatedBloodVolumeMl), 0);
  const start = Math.max(clampNumber(preOpHct), 0.0001);
  const end = Math.max(Math.min(clampNumber(postOpHct), start), 0);
  const loss = bloodVolume * ((start - end) / ((start + end) / 2 || start));
  return {
    loss: roundToCents(Math.max(loss, 0)),
    lossPercent: roundToCents(start ? ((start - end) / start) * 100 : 0)
  };
};

export const calculateLeanBodyMassFromBodyFat = (weightKg: number, bodyFatPercent: number) =>
  roundToCents(Math.max(clampNumber(weightKg), 0) * (1 - Math.min(Math.max(clampNumber(bodyFatPercent), 0), 75) / 100));

export const calculateKatchMcardleBmr = (weightKg: number, bodyFatPercent: number) => {
  const lbm = calculateLeanBodyMassFromBodyFat(weightKg, bodyFatPercent);
  return {
    leanBodyMass: lbm,
    bmr: roundToCents(370 + 21.6 * lbm)
  };
};

export const calculateCunninghamRmr = (weightKg: number, bodyFatPercent: number) => {
  const lbm = calculateLeanBodyMassFromBodyFat(weightKg, bodyFatPercent);
  return {
    leanBodyMass: lbm,
    rmr: roundToCents(500 + 22 * lbm)
  };
};

export const calculateDailyEnergyTarget = (baseCalories: number, activityFactor: number, extraCalories = 0) =>
  roundToCents(Math.max(clampNumber(baseCalories), 0) * Math.max(clampNumber(activityFactor, 1), 0) + Math.max(clampNumber(extraCalories), 0));

export const calculateCalorieDeficitPlan = ({
  heightCm,
  currentWeightKg,
  targetWeightKg,
  ageYears,
  sex,
  activityFactor,
  weeklyLossKg
}: {
  heightCm: number;
  currentWeightKg: number;
  targetWeightKg: number;
  ageYears: number;
  sex: "male" | "female";
  activityFactor: number;
  weeklyLossKg: number;
}) => {
  const maintenance = calculateDailyEnergyTarget(
    calculateMifflinStJeorBmr(heightCm, currentWeightKg, ageYears, sex),
    activityFactor
  );
  const safeWeeklyLoss = Math.max(clampNumber(weeklyLossKg), 0);
  const dailyDeficit = roundToCents((safeWeeklyLoss * 7700) / 7);
  const targetCalories = roundToCents(Math.max(maintenance - dailyDeficit, 1200));
  const weightToLose = Math.max(clampNumber(currentWeightKg) - Math.max(clampNumber(targetWeightKg), 0), 0);
  const estimatedWeeks = safeWeeklyLoss > 0 ? roundToCents(weightToLose / safeWeeklyLoss) : 0;
  return {
    maintenance,
    dailyDeficit,
    targetCalories,
    weightToLose: roundToCents(weightToLose),
    estimatedWeeks
  };
};

export const calculateAddedSugarLimit = (dailyCalories: number, limitPercent = 10) => {
  const calories = Math.max(clampNumber(dailyCalories), 0);
  const sugarCalories = calories * Math.max(clampNumber(limitPercent), 0) / 100;
  return {
    sugarCalories: roundToCents(sugarCalories),
    sugarGrams: roundToCents(sugarCalories / 4)
  };
};

export const calculateFiberTarget = (ageYears: number, sex: "male" | "female" = "male", dailyCalories = 0) => {
  const age = Math.max(clampNumber(ageYears), 0);
  const calories = Math.max(clampNumber(dailyCalories), 0);
  let grams = sex === "female" ? 25 : 38;
  if (age >= 51) grams = sex === "female" ? 21 : 30;
  if (calories > 0) grams = Math.max(grams, roundToCents(calories / 1000 * 14));
  return roundToCents(grams);
};

export const calculateNetCarbs = (totalCarbs: number, fiber: number, sugarAlcohols = 0) => {
  const result = Math.max(
    Math.max(clampNumber(totalCarbs), 0) -
    Math.max(clampNumber(fiber), 0) -
    Math.max(clampNumber(sugarAlcohols), 0),
    0
  );
  return roundToCents(result);
};

export const calculateMealCalories = (dailyCalories: number, mealShares: number[]) => {
  const total = Math.max(clampNumber(dailyCalories), 0);
  const shares = mealShares.map((share) => Math.max(clampNumber(share), 0));
  const shareSum = shares.reduce((sum, share) => sum + share, 0) || 1;
  return shares.map((share) => roundToCents(total * (share / shareSum)));
};

export const calculateCarbRange = (
  sex: "male" | "female",
  heightCm: number,
  weightKg: number,
  ageYears: number,
  activityFactor: number,
  totalCalories = 0
) => {
  const calories = Math.max(clampNumber(totalCalories), 0) || calculateDailyEnergyTarget(
    calculateMifflinStJeorBmr(heightCm, weightKg, ageYears, sex),
    activityFactor
  );
  const minCalories = calories * 0.45;
  const maxCalories = calories * 0.65;
  const minimumGrams = Math.max(minCalories / 4, 130);
  return {
    calories,
    minGrams: roundToCents(minimumGrams),
    maxGrams: roundToCents(maxCalories / 4),
    minCalories: roundToCents(minCalories),
    maxCalories: roundToCents(maxCalories),
    simpleSugarLimitGrams: roundToCents((calories * 0.1) / 4)
  };
};

const dietRiskScoreTable = [
  [3, 2, 1, 0],
  [3, 2, 1, 0],
  [3, 2, 1, 0],
  [3, 3, 3, 0],
  [3, 2, 1, 0],
  [0, 0, 2, 3],
  [0, 0, 1, 3],
  [0, 3, 3, 3],
  [0, 3, 3, 3]
] as const;

export const calculateDietRiskScore = (answers: number[]) => {
  const normalized = answers.map((value) => Math.min(Math.max(Math.round(clampNumber(value)), 0), 3));
  const points = normalized.map((value, index) => dietRiskScoreTable[index][value]);
  const total = points.reduce((sum, value) => sum + value, 0);
  return {
    answers: normalized,
    points,
    total,
    maxScore: 25
  };
};

export const calculateSimpleCalorieIntake = (
  heightCm: number,
  weightKg: number,
  ageYears: number,
  sex: "male" | "female" = "male",
  activityFactor = 1.375
) => {
  const bmr = calculateMifflinStJeorBmr(heightCm, weightKg, ageYears, sex);
  return {
    bmr,
    maintenance: calculateDailyEnergyTarget(bmr, activityFactor)
  };
};

export const calculateMacroTargets = (
  dailyCalories: number,
  carbohydratePercent: number,
  proteinPercent: number,
  fatPercent: number
) => {
  const calories = Math.max(clampNumber(dailyCalories), 0);
  const carbsCalories = calories * Math.max(clampNumber(carbohydratePercent), 0) / 100;
  const proteinCalories = calories * Math.max(clampNumber(proteinPercent), 0) / 100;
  const fatCalories = calories * Math.max(clampNumber(fatPercent), 0) / 100;
  return {
    carbohydratesGrams: roundToCents(carbsCalories / 4),
    proteinGrams: roundToCents(proteinCalories / 4),
    fatGrams: roundToCents(fatCalories / 9),
    caloriesFromMacros: roundToCents(carbsCalories + proteinCalories + fatCalories)
  };
};

export const calculateProteinTarget = (weightKg: number, gramsPerKg: number) =>
  roundToCents(Math.max(clampNumber(weightKg), 0) * Math.max(clampNumber(gramsPerKg), 0));

export const calculateCarbohydrateTarget = (dailyCalories: number, carbohydratePercent: number) =>
  roundToCents(Math.max(clampNumber(dailyCalories), 0) * Math.max(clampNumber(carbohydratePercent), 0) / 100 / 4);

export const calculateFatTarget = (dailyCalories: number, fatPercent: number) =>
  roundToCents(Math.max(clampNumber(dailyCalories), 0) * Math.max(clampNumber(fatPercent), 0) / 100 / 9);

const glucoseToMgDl = (value: number, unit: "mg/dL" | "mmol/L" = "mg/dL") =>
  roundToCents(unit === "mmol/L" ? Math.max(clampNumber(value), 0) * 18 : Math.max(clampNumber(value), 0));

export const convertBloodSugar = (value: number, fromUnit: "mg/dL" | "mmol/L" = "mg/dL", toUnit: "mg/dL" | "mmol/L" = "mg/dL") => {
  const mgDl = glucoseToMgDl(value, fromUnit);
  const converted = toUnit === "mmol/L" ? roundToCents(mgDl / 18) : roundToCents(mgDl);
  return {
    mgDl,
    mmolL: roundToCents(mgDl / 18),
    converted
  };
};

export const calculateEstimatedAverageGlucose = (a1cPercent: number) => {
  const a1c = Math.max(clampNumber(a1cPercent), 0);
  const averageBloodSugarMgDl = roundToCents(Math.max(a1c * 28.7 - 46.7, 0));
  return {
    a1cPercent: a1c,
    averageBloodSugarMgDl,
    averageBloodSugarMmolL: roundToCents(averageBloodSugarMgDl / 18)
  };
};

const glycemicFoodIndex = (food: string | number) => {
  const normalized = String(food);
  const foodIndexMap: Record<string, number> = {
    "white bread": 75,
    "white rice": 72,
    "brown rice": 68,
    oatmeal: 55,
    apple: 36,
    banana: 51,
    carrot: 39
  };
  if (foodIndexMap[normalized.toLowerCase()] !== undefined) return foodIndexMap[normalized.toLowerCase()];
  const parsed = clampNumber(food);
  return Math.min(Math.max(parsed, 0), 100);
};

export const calculateGlycemicIndex = (food: string | number) => {
  const index = glycemicFoodIndex(food);
  const category = index < 55 ? "Low" : index < 70 ? "Medium" : "High";
  return {
    glycemicIndex: roundToCents(index),
    category
  };
};

export const calculateGlycemicLoad = (food: string | number, availableCarbs: number) => {
  const gi = glycemicFoodIndex(food);
  const carbs = Math.max(clampNumber(availableCarbs), 0);
  const glycemicLoad = roundToCents((gi * carbs) / 100);
  return {
    glycemicIndex: roundToCents(gi),
    glycemicLoad,
    availableCarbs: carbs
  };
};

export const calculateSleepDebt = (sleepHours: number[], desiredSleepPerDay: number) => {
  const nightly = sleepHours.map((value) => Math.max(clampNumber(value), 0));
  const totalSlept = roundToCents(nightly.reduce((sum, value) => sum + value, 0));
  const desiredPerDay = Math.max(clampNumber(desiredSleepPerDay), 0);
  const recommendedWeeklySleep = roundToCents(desiredPerDay * 7);
  const debt = roundToCents(recommendedWeeklySleep - totalSlept);
  const averageSleep = roundToCents(totalSlept / 7);
  const risk = averageSleep < 5 ? "+23%" : averageSleep < 6 ? "+14%" : averageSleep < 7 ? "+5%" : averageSleep < 8 ? "+4%" : averageSleep < 9 ? "+11%" : averageSleep < 10 ? "+19%" : "+28%";
  return {
    nightly,
    totalSlept,
    recommendedWeeklySleep,
    debt,
    averageSleep,
    risk
  };
};

export const calculateAcr = (urineAlbuminMgL: number, urineCreatinineMmolL: number) => {
  const albumin = Math.max(clampNumber(urineAlbuminMgL), 0);
  const creatinine = Math.max(clampNumber(urineCreatinineMmolL), 0.0001);
  const ratioMgPerMmol = roundToCents(albumin / creatinine);
  const ratioMgPerG = roundToCents(ratioMgPerMmol * 8.84);
  const category = ratioMgPerMmol < 3 ? "Normal to mildly increased" : ratioMgPerMmol < 30 ? "Moderately increased" : "Severely increased";
  return {
    urineAlbuminMgL: roundToCents(albumin),
    urineCreatinineMmolL: roundToCents(creatinine),
    ratioMgPerMmol,
    ratioMgPerG,
    category
  };
};

export const calculateAdjustedAge = (
  birthDate: string,
  assessmentDate: string,
  gestationalAgeWeeks: number
) => {
  const birth = parseDateOnly(birthDate);
  const assessment = parseDateOnly(assessmentDate);
  const gestationWeeks = Math.max(clampNumber(gestationalAgeWeeks), 0);
  const chronologicalDays = Math.max(Math.round((assessment.getTime() - birth.getTime()) / 86400000), 0);
  const prematurityDays = Math.max(Math.round((40 - gestationWeeks) * 7), 0);
  const correctedDays = Math.max(chronologicalDays - prematurityDays, 0);
  const chronologicalAge = formatGestationalAge(chronologicalDays);
  const correctedAge = formatGestationalAge(correctedDays);
  return {
    chronologicalDays,
    prematurityDays,
    correctedDays,
    chronologicalAge,
    correctedAge
  };
};

export const calculateSixMinuteWalkTest = (
  sex: "male" | "female",
  ageYears: number,
  heightCm: number,
  weightKg: number,
  actualDistanceMeters: number
) => {
  const age = Math.max(clampNumber(ageYears), 0);
  const height = Math.max(clampNumber(heightCm), 0);
  const weight = Math.max(clampNumber(weightKg), 0);
  const actualDistance = Math.max(clampNumber(actualDistanceMeters), 0);
  const predictedDistance = sex === "male"
    ? (7.57 * height) - (5.02 * age) - (1.76 * weight) - 309
    : (2.11 * height) - (2.29 * weight) - (5.78 * age) + 667;
  const predictedSafe = Math.max(predictedDistance, 0);
  const percentPredicted = predictedSafe > 0 ? (actualDistance / predictedSafe) * 100 : 0;
  const differenceFromPredicted = actualDistance - predictedSafe;
  const interpretation = percentPredicted >= 100 ? "At or above predicted" : percentPredicted >= 80 ? "Near predicted" : percentPredicted >= 60 ? "Below predicted" : "Well below predicted";
  return {
    sex,
    ageYears: age,
    heightCm: height,
    weightKg: weight,
    actualDistanceMeters: actualDistance,
    predictedDistanceMeters: roundToCents(predictedSafe),
    percentPredicted: roundToCents(percentPredicted),
    differenceFromPredicted: roundToCents(differenceFromPredicted),
    interpretation
  };
};

export const calculateEpworthSleepinessScore = (scores: number[]) => {
  const answers = scores.map((value) => Math.min(Math.max(Math.round(clampNumber(value)), 0), 3));
  const total = answers.reduce((sum, value) => sum + value, 0);
  const interpretation = total < 8 ? "Lower normal daytime sleepiness" : total < 11 ? "Mild excessive daytime sleepiness" : total < 16 ? "Moderate excessive daytime sleepiness" : "Severe excessive daytime sleepiness";
  return { answers, total, interpretation };
};

export const calculatePediatricEpworthSleepinessScore = (scores: number[]) => {
  const answers = scores.map((value) => Math.min(Math.max(Math.round(clampNumber(value)), 0), 3));
  const total = answers.reduce((sum, value) => sum + value, 0);
  const interpretation = total < 8 ? "Lower normal daytime sleepiness" : total < 11 ? "Mild excessive daytime sleepiness" : total < 16 ? "Moderate excessive daytime sleepiness" : "Severe excessive daytime sleepiness";
  return { answers, total, interpretation };
};

export const calculateStopBang = ({
  snoring,
  tired,
  observedApnea,
  pressure,
  bmi,
  age,
  neckCircumference,
  sex
}: {
  snoring: boolean;
  tired: boolean;
  observedApnea: boolean;
  pressure: boolean;
  bmi: number;
  age: number;
  neckCircumference: number;
  sex: "male" | "female";
}) => {
  const bmiValue = Math.max(clampNumber(bmi), 0);
  const ageValue = Math.max(clampNumber(age), 0);
  const neck = Math.max(clampNumber(neckCircumference), 0);
  const points = [
    snoring,
    tired,
    observedApnea,
    pressure,
    bmiValue > 35,
    ageValue > 50,
    neck > 40,
    sex === "male"
  ].reduce((sum, flag) => sum + (flag ? 1 : 0), 0);
  const risk = points < 3 ? "Low risk" : points < 5 ? "Intermediate risk" : "High risk";
  return {
    score: points,
    bmi: roundToCents(bmiValue),
    risk
  };
};

const cholesterolDivisor = (unit: "mg/dL" | "mmol/L" = "mg/dL") => unit === "mmol/L" ? 2.2 : 5;

export const calculateA1cEstimate = (
  a1cPercent: number,
  averageBloodSugarValue = 0,
  direction: "a1c-to-sugar" | "sugar-to-a1c" = "a1c-to-sugar",
  bloodSugarUnit: "mg/dL" | "mmol/L" = "mg/dL"
) => {
  const averageBloodSugarMgDlInput = glucoseToMgDl(averageBloodSugarValue, bloodSugarUnit);
  const resolvedA1c = direction === "sugar-to-a1c"
    ? roundToCents((averageBloodSugarMgDlInput + 46.7) / 28.7)
    : roundToCents(Math.max(clampNumber(a1cPercent), 0));
  const averageBloodSugarMgDl = roundToCents(Math.max(resolvedA1c * 28.7 - 46.7, 0));
  return {
    a1cPercent: resolvedA1c,
    averageBloodSugarMgDl,
    averageBloodSugarMmolL: roundToCents(averageBloodSugarMgDl / 18)
  };
};

export const calculateQuicki = (
  fastingInsulin: number,
  fastingGlucose: number,
  glucoseUnit: "mg/dL" | "mmol/L" = "mg/dL"
) => {
  const insulin = Math.max(clampNumber(fastingInsulin), 0);
  const glucoseMgDl = glucoseToMgDl(fastingGlucose, glucoseUnit);
  const denominator = insulin > 0 && glucoseMgDl > 0 ? Math.log10(insulin) + Math.log10(glucoseMgDl) : 0;
  return {
    glucoseMgDl,
    quicki: denominator > 0 ? roundToCents(1 / denominator) : 0
  };
};

export const calculateHomaIr = (
  fastingInsulin: number,
  fastingGlucose: number,
  glucoseUnit: "mg/dL" | "mmol/L" = "mg/dL"
) => {
  const insulin = Math.max(clampNumber(fastingInsulin), 0);
  const glucose = Math.max(clampNumber(fastingGlucose), 0);
  const homaIr = glucoseUnit === "mmol/L"
    ? roundToCents((insulin * glucose) / 22.5)
    : roundToCents((insulin * glucose) / 405);
  return {
    homaIr,
    ...calculateQuicki(insulin, glucose, glucoseUnit)
  };
};

export const calculateLdlCholesterol = (
  totalCholesterol: number,
  hdlCholesterol: number,
  triglycerides: number,
  unit: "mg/dL" | "mmol/L" = "mg/dL"
) => {
  const total = Math.max(clampNumber(totalCholesterol), 0);
  const hdl = Math.max(clampNumber(hdlCholesterol), 0);
  const tg = Math.max(clampNumber(triglycerides), 0);
  const divisor = cholesterolDivisor(unit);
  const ldl = roundToCents(Math.max(total - hdl - tg / divisor, 0));
  return {
    ldl,
    nonHdl: roundToCents(Math.max(total - hdl, 0))
  };
};

export const calculateVldlCholesterol = (
  triglycerides: number,
  unit: "mg/dL" | "mmol/L" = "mg/dL"
) => roundToCents(Math.max(clampNumber(triglycerides), 0) / cholesterolDivisor(unit));

export const calculateCholesterolRatios = ({
  totalCholesterol,
  hdlCholesterol,
  ldlCholesterol,
  triglycerides,
  unit = "mg/dL"
}: {
  totalCholesterol: number;
  hdlCholesterol: number;
  ldlCholesterol: number;
  triglycerides: number;
  unit?: "mg/dL" | "mmol/L";
}) => {
  const divisor = cholesterolDivisor(unit);
  const hdl = Math.max(clampNumber(hdlCholesterol), 0);
  const triglycerideValue = Math.max(clampNumber(triglycerides), 0);
  let total = Math.max(clampNumber(totalCholesterol), 0);
  let ldl = Math.max(clampNumber(ldlCholesterol), 0);

  if (!ldl && total > 0 && hdl > 0) {
    ldl = Math.max(total - hdl - triglycerideValue / divisor, 0);
  }
  if (!total && ldl > 0 && hdl > 0) {
    total = ldl + hdl + triglycerideValue / divisor;
  }

  return {
    totalCholesterol: roundToCents(total),
    ldlCholesterol: roundToCents(ldl),
    nonHdl: roundToCents(Math.max(total - hdl, 0)),
    totalToHdl: hdl ? roundToCents(total / hdl) : 0,
    ldlToHdl: hdl ? roundToCents(ldl / hdl) : 0,
    triglyceridesToHdl: hdl ? roundToCents(triglycerideValue / hdl) : 0
  };
};

export const calculateMeanArterialPressure = (systolicMmHg: number, diastolicMmHg: number) => {
  const systolic = Math.max(clampNumber(systolicMmHg), 0);
  const diastolic = Math.max(clampNumber(diastolicMmHg), 0);
  return roundToCents((systolic + 2 * diastolic) / 3);
};

export const calculatePulsePressure = (systolicMmHg: number, diastolicMmHg: number) => {
  return roundToCents(Math.max(clampNumber(systolicMmHg) - clampNumber(diastolicMmHg), 0));
};

export const calculateCorrectedCalcium = (serumCalciumMgDl: number, albuminGdl: number) => {
  const calcium = Math.max(clampNumber(serumCalciumMgDl), 0);
  const albumin = Math.max(clampNumber(albuminGdl), 0);
  return {
    correctedCalcium: roundToCents(calcium + 0.8 * (4 - albumin)),
    albuminAdjustment: roundToCents(0.8 * (4 - albumin))
  };
};

export const calculateAnionGap = (sodiumMeqL: number, chlorideMeqL: number, bicarbonateMeqL: number) => {
  const sodium = Math.max(clampNumber(sodiumMeqL), 0);
  const chloride = Math.max(clampNumber(chlorideMeqL), 0);
  const bicarbonate = Math.max(clampNumber(bicarbonateMeqL), 0);
  return roundToCents(sodium - chloride - bicarbonate);
};

export const calculateBunCreatinineRatio = (bunMgDl: number, creatinineMgDl: number) => {
  const bun = Math.max(clampNumber(bunMgDl), 0);
  const creatinine = Math.max(clampNumber(creatinineMgDl), 0.01);
  return roundToCents(bun / creatinine);
};

export const calculateSerumOsmolality = (sodiumMeqL: number, glucoseMgDl: number, bunMgDl: number) => {
  const sodium = Math.max(clampNumber(sodiumMeqL), 0);
  const glucose = Math.max(clampNumber(glucoseMgDl), 0);
  const bun = Math.max(clampNumber(bunMgDl), 0);
  return roundToCents(2 * sodium + glucose / 18 + bun / 2.8);
};

export const calculateAbi = (highestArmMmHg: number, rightAnkleMmHg: number, leftAnkleMmHg: number) => {
  const arm = Math.max(clampNumber(highestArmMmHg), 0.01);
  const rightAbi = roundToCents(Math.max(clampNumber(rightAnkleMmHg), 0) / arm);
  const leftAbi = roundToCents(Math.max(clampNumber(leftAnkleMmHg), 0) / arm);
  return {
    rightAbi,
    leftAbi,
    lowerAbi: roundToCents(Math.min(rightAbi, leftAbi))
  };
};

export const calculatePackYears = (cigarettesPerDay: number, yearsSmoked: number, packSize = 20) => {
  const cigarettes = Math.max(clampNumber(cigarettesPerDay), 0);
  const years = Math.max(clampNumber(yearsSmoked), 0);
  const cigarettesInPack = Math.max(clampNumber(packSize), 1);
  const packsPerDay = cigarettes / cigarettesInPack;
  const packYears = packsPerDay * years;
  const lifetimePacks = packsPerDay * 365.24 * years;
  return {
    packsPerDay: roundToCents(packsPerDay),
    packYears: roundToCents(packYears),
    lifetimePacks: roundToCents(lifetimePacks),
    lifetimeCigarettes: Math.round(cigarettes * 365.24 * years)
  };
};

export const calculateCreatinineClearance = (
  sex: "male" | "female",
  ageYears: number,
  weightKg: number,
  serumCreatinineMgDl: number
) => {
  const age = Math.max(clampNumber(ageYears), 0);
  const weight = Math.max(clampNumber(weightKg), 0);
  const creatinine = Math.max(clampNumber(serumCreatinineMgDl), 0.01);
  const base = ((140 - age) * weight) / (72 * creatinine);
  const creatinineClearance = sex === "female" ? base * 0.85 : base;
  return roundToCents(Math.max(creatinineClearance, 0));
};

export const calculateUrr = (preBunMgDl: number, postBunMgDl: number) => {
  const pre = Math.max(clampNumber(preBunMgDl), 0.01);
  const post = Math.max(clampNumber(postBunMgDl), 0);
  const reduction = Math.max(pre - post, 0);
  return {
    reduction: roundToCents(reduction),
    urrPercent: roundToCents((reduction / pre) * 100)
  };
};

export const calculateTransferrinSaturation = (serumIronUgDl: number, tibcUgDl: number) => {
  const iron = Math.max(clampNumber(serumIronUgDl), 0);
  const tibc = Math.max(clampNumber(tibcUgDl), 0.01);
  return roundToCents((iron / tibc) * 100);
};

export const calculateAnc = (wbcThousandsPerUl: number, segsPercent: number, bandsPercent: number) => {
  const wbc = Math.max(clampNumber(wbcThousandsPerUl), 0);
  const segs = Math.max(clampNumber(segsPercent), 0);
  const bands = Math.max(clampNumber(bandsPercent), 0);
  return roundToCents(wbc * 1000 * ((segs + bands) / 100));
};

export const calculateAncWithoutBands = (wbcThousandsPerUl: number, neutrophilsPercent: number) => {
  const wbc = Math.max(clampNumber(wbcThousandsPerUl), 0);
  const neutrophils = Math.max(clampNumber(neutrophilsPercent), 0);
  return roundToCents(wbc * 1000 * (neutrophils / 100));
};

export const calculateAbsoluteLymphocyteCount = (wbcThousandsPerUl: number, lymphocytesPercent: number) => {
  const wbc = Math.max(clampNumber(wbcThousandsPerUl), 0);
  const lymphocytes = Math.max(clampNumber(lymphocytesPercent), 0);
  return roundToCents(wbc * 1000 * (lymphocytes / 100));
};

export const calculateAbsoluteEosinophilCount = (wbcThousandsPerUl: number, eosinophilsPercent: number) => {
  const wbc = Math.max(clampNumber(wbcThousandsPerUl), 0);
  const eosinophils = Math.max(clampNumber(eosinophilsPercent), 0);
  return roundToCents(wbc * 1000 * (eosinophils / 100));
};

export const calculateNlr = (ancCellsPerUl: number, alcCellsPerUl: number) => {
  const anc = Math.max(clampNumber(ancCellsPerUl), 0);
  const alc = Math.max(clampNumber(alcCellsPerUl), 0.01);
  return roundToCents(anc / alc);
};

export const calculateRbcIndices = (hemoglobinGdl: number, hematocritPercent: number, rbcMillionPerUl: number) => {
  const hemoglobin = Math.max(clampNumber(hemoglobinGdl), 0);
  const hematocrit = Math.max(clampNumber(hematocritPercent), 0.01);
  const rbc = Math.max(clampNumber(rbcMillionPerUl), 0.01);
  return {
    mch: roundToCents((hemoglobin / rbc) * 10),
    mchc: roundToCents((hemoglobin / hematocrit) * 100),
    mcv: roundToCents((hematocrit / rbc) * 10)
  };
};

export const calculateDasi = (responses: Array<number | boolean>) => {
  const weights = [2.75, 1.75, 2.75, 5.5, 8, 2.7, 3.5, 8, 4.5, 5.25, 6, 7.5];
  const dasiScore = weights.reduce((sum, weight, index) => sum + (responses[index] ? weight : 0), 0);
  const vo2Peak = 0.43 * dasiScore + 9.6;
  return {
    dasiScore: roundToCents(dasiScore),
    vo2Peak: roundToCents(vo2Peak),
    mets: roundToCents(vo2Peak / 3.5)
  };
};

export const calculateCiwa = (scores: number[]) => {
  const items = scores.slice(0, 10).map((value, index) => {
    const safe = Math.max(clampNumber(value), 0);
    return index === 9 ? Math.min(safe, 4) : Math.min(safe, 7);
  });
  const ciwaScore = items.reduce((sum, value) => sum + value, 0);
  return {
    ciwaScore: roundToCents(ciwaScore),
    severity: ciwaScore < 10 ? "Mild" : ciwaScore <= 20 ? "Moderate" : "Severe"
  };
};

export const calculateDudit = (scores: number[]) => {
  const q1to9 = scores.slice(0, 9).map((value) => Math.max(Math.min(clampNumber(value), 4), 0));
  const q10to11 = scores.slice(9, 11).map((value) => [0, 2, 4].includes(Math.max(clampNumber(value), 0)) ? Math.max(clampNumber(value), 0) : 0);
  const duditScore = [...q1to9, ...q10to11].reduce((sum, value) => sum + value, 0);
  return {
    duditScore: roundToCents(duditScore),
    severity: duditScore >= 25 ? "Possible dependence" : duditScore >= 6 ? "Harmful use risk" : "No drug-related problems"
  };
};

export const calculateEasi = (
  underEight: boolean,
  regions: Array<{ area: number; redness: number; thickness: number; scratching: number; lichenification: number }>
) => {
  const factors = underEight
    ? [0.2, 0.3, 0.2, 0.3]
    : [0.1, 0.3, 0.2, 0.4];
  const regionScores = regions.map((region, index) => {
    const area = Math.max(Math.min(clampNumber(region.area), 6), 0);
    const severity = Math.max(clampNumber(region.redness), 0) + Math.max(clampNumber(region.thickness), 0) + Math.max(clampNumber(region.scratching), 0) + Math.max(clampNumber(region.lichenification), 0);
    return area * severity * factors[index];
  });
  const score = regionScores.reduce((sum, value) => sum + value, 0);
  return {
    score: roundToCents(score),
    severity: score === 0 ? "Clear" : score <= 7 ? "Mild" : score <= 21 ? "Moderate" : "Severe"
  };
};

export const calculateShockIndexProfile = (
  heartRateBpm: number,
  systolicMmHg: number,
  diastolicMmHg: number,
  ageYears: number
) => {
  const heartRate = Math.max(clampNumber(heartRateBpm), 0);
  const systolic = Math.max(clampNumber(systolicMmHg), 0.01);
  const diastolic = Math.max(clampNumber(diastolicMmHg), 0);
  const age = Math.max(clampNumber(ageYears), 0);
  const map = (systolic + 2 * diastolic) / 3;
  const shockIndex = heartRate / systolic;
  return {
    shockIndex: roundToCents(shockIndex),
    modifiedShockIndex: roundToCents(heartRate / Math.max(map, 0.01)),
    ageShockIndex: roundToCents(age * shockIndex),
    meanArterialPressure: roundToCents(map)
  };
};

export const calculateQtcProfile = (qtIntervalMs: number, heartRateBpm: number) => {
  const qt = Math.max(clampNumber(qtIntervalMs), 0);
  const heartRate = Math.max(clampNumber(heartRateBpm), 0.01);
  const rrSeconds = 60 / heartRate;
  return {
    rrIntervalMs: roundToCents(rrSeconds * 1000),
    bazettMs: roundToCents(qt / Math.sqrt(rrSeconds)),
    fridericiaMs: roundToCents(qt / Math.cbrt(rrSeconds)),
    framinghamMs: roundToCents(qt + 154 * (1 - rrSeconds))
  };
};

export const calculateAorticValveArea = (
  lvoDiameterCm: number,
  lvoVtiCm: number,
  aorticVtiCm: number
) => {
  const diameter = Math.max(clampNumber(lvoDiameterCm), 0);
  const lvoVti = Math.max(clampNumber(lvoVtiCm), 0);
  const aorticVti = Math.max(clampNumber(aorticVtiCm), 0.01);
  const lvoArea = Math.PI * Math.pow(diameter / 2, 2);
  const strokeVolume = lvoArea * lvoVti;
  const valveArea = strokeVolume / aorticVti;
  return {
    valveArea: roundToCents(Math.max(valveArea, 0)),
    lvoArea: roundToCents(lvoArea),
    strokeVolume: roundToCents(strokeVolume)
  };
};

export const calculateEcgBoxesSeconds = (boxes: number, boxSize: "small" | "large") => {
  const count = Math.max(clampNumber(boxes), 0);
  const secondsPerBox = boxSize === "large" ? 0.2 : 0.04;
  const seconds = count * secondsPerBox;
  return {
    seconds: roundToCents(seconds),
    heartRate: seconds > 0 ? roundToCents(60 / seconds) : 0
  };
};

export const calculateEcgHeartRate = (rrIntervalSeconds: number) => {
  const rr = Math.max(clampNumber(rrIntervalSeconds), 0.01);
  return {
    heartRate: roundToCents(60 / rr),
    rrIntervalMs: roundToCents(rr * 1000)
  };
};

export const calculateEroa = (pisaRadiusCm: number, aliasingVelocityCmPerS: number, peakVelocityCmPerS: number) => {
  const radius = Math.max(clampNumber(pisaRadiusCm), 0);
  const aliasing = Math.max(clampNumber(aliasingVelocityCmPerS), 0);
  const peak = Math.max(clampNumber(peakVelocityCmPerS), 0.01);
  const pisaArea = 2 * Math.PI * Math.pow(radius, 2);
  const eroa = (pisaArea * aliasing) / peak;
  return {
    eroa: roundToCents(Math.max(eroa, 0)),
    pisaArea: roundToCents(pisaArea)
  };
};

export const calculatePisa = (
  vmaxCmPerS: number,
  radiusCm: number,
  aliasingVelocityCmPerS: number,
  alphaAngleDegrees: number,
  vtiCm: number
) => {
  const vmax = Math.max(clampNumber(vmaxCmPerS), 0.01);
  const radius = Math.max(clampNumber(radiusCm), 0);
  const aliasing = Math.max(clampNumber(aliasingVelocityCmPerS), 0);
  const alpha = Math.max(Math.min(clampNumber(alphaAngleDegrees), 180), 0);
  const vti = Math.max(clampNumber(vtiCm), 0);
  const pisaArea = 2 * Math.PI * Math.pow(radius, 2);
  const volumeFlowRate = pisaArea * aliasing;
  const effectiveRegurgitantOrifice = volumeFlowRate / vmax;
  const regurgitantVolume = effectiveRegurgitantOrifice * vti;
  const mitralValveArea = (pisaArea * aliasing * (alpha / 180)) / vmax;
  const regurgitationSeverity = effectiveRegurgitantOrifice * 100 < 20
    ? "Mild"
    : effectiveRegurgitantOrifice * 100 < 30
      ? "Mild-moderate"
      : effectiveRegurgitantOrifice * 100 < 40
        ? "Moderate-severe"
        : "Severe";
  const stenosisSeverity = mitralValveArea > 1.5 ? "Mild" : mitralValveArea >= 1.0 ? "Moderate" : "Severe";
  return {
    pisaArea: roundToCents(pisaArea),
    volumeFlowRate: roundToCents(volumeFlowRate),
    effectiveRegurgitantOrifice: roundToCents(effectiveRegurgitantOrifice),
    regurgitantVolume: roundToCents(regurgitantVolume),
    mitralValveArea: roundToCents(mitralValveArea),
    regurgitationSeverity,
    stenosisSeverity
  };
};

export const calculateIchVolume = (lengthCm: number, widthCm: number, thicknessCm: number) => {
  const length = Math.max(clampNumber(lengthCm), 0);
  const width = Math.max(clampNumber(widthCm), 0);
  const thickness = Math.max(clampNumber(thicknessCm), 0);
  return {
    ichVolume: roundToCents((length * width * thickness) / 2),
    rawProduct: roundToCents(length * width * thickness)
  };
};

export const calculateLvMassIndex = (
  septalThicknessCm: number,
  posteriorWallThicknessCm: number,
  lviddCm: number,
  bsaM2: number
) => {
  const septal = Math.max(clampNumber(septalThicknessCm), 0);
  const posterior = Math.max(clampNumber(posteriorWallThicknessCm), 0);
  const lvidd = Math.max(clampNumber(lviddCm), 0);
  const bsa = Math.max(clampNumber(bsaM2), 0.01);
  const mass = 0.8 * 1.04 * (Math.pow(septal + posterior + lvidd, 3) - Math.pow(lvidd, 3)) + 0.6;
  return {
    lvMass: roundToCents(Math.max(mass, 0)),
    lvMassIndex: roundToCents(Math.max(mass, 0) / bsa)
  };
};

export const calculateAbsoluteReticulocyteCount = (
  hematocritPercent: number,
  normalHematocritPercent: number,
  reticulocytesPercent: number
) => {
  const hct = Math.max(clampNumber(hematocritPercent), 0);
  const normalHct = Math.max(clampNumber(normalHematocritPercent), 0.01);
  const reticulocytes = Math.max(clampNumber(reticulocytesPercent), 0);
  return roundToCents((reticulocytes * hct) / normalHct);
};

export const getReticulocyteMaturationFactor = (hematocritPercent: number) => {
  const hct = clampNumber(hematocritPercent);
  if (hct <= 15) return 2.5;
  if (hct <= 25) return 2;
  if (hct <= 35) return 1.5;
  return 1;
};

export const calculateCorrectedReticulocyteCount = (
  hematocritPercent: number,
  reticulocytesPercent: number,
  normalHematocritPercent = 45
) => {
  const hct = Math.max(clampNumber(hematocritPercent), 0);
  const reticulocytes = Math.max(clampNumber(reticulocytesPercent), 0);
  const normalHct = Math.max(clampNumber(normalHematocritPercent), 0.01);
  const maturation = getReticulocyteMaturationFactor(hct);
  return {
    correctedReticulocyteCount: roundToCents((hct / normalHct) * (reticulocytes / maturation)),
    maturationFactor: maturation
  };
};

export const calculateHematocritHemoglobinRatio = (hematocritPercent: number, hemoglobinGdl: number) => {
  const hematocrit = Math.max(clampNumber(hematocritPercent), 0);
  const hemoglobin = Math.max(clampNumber(hemoglobinGdl), 0.01);
  return {
    ratio: roundToCents(hematocrit / hemoglobin),
    estimatedHemoglobinFromHct: roundToCents(hematocrit / 3),
    estimatedHematocritFromHgb: roundToCents(hemoglobin * 3)
  };
};

export const calculatePlasmaVolume = (weightKg: number, hematocritPercent: number, sex: string) => {
  const weight = Math.max(clampNumber(weightKg), 0);
  const hematocritFraction = Math.max(clampNumber(hematocritPercent), 0) / 100;
  const factor = sex === "female" ? 65 : 70;
  const totalBloodVolumeMl = weight * factor;
  const plasmaVolumeMl = totalBloodVolumeMl * (1 - hematocritFraction);
  return {
    plasmaVolumeMl: roundToCents(plasmaVolumeMl),
    plasmaVolumeL: roundToCents(plasmaVolumeMl / 1000),
    totalBloodVolumeMl: roundToCents(totalBloodVolumeMl)
  };
};

export const calculateApgarScore = (
  appearance: number,
  pulse: number,
  grimace: number,
  activity: number,
  respiration: number
) => {
  const scores = [appearance, pulse, grimace, activity, respiration].map((value) => Math.min(Math.max(Math.round(clampNumber(value)), 0), 2));
  const total = scores.reduce((sum, value) => sum + value, 0);
  return {
    scores,
    total,
    interpretation: total >= 7 ? "Normal" : total >= 4 ? "Moderately low" : "Critical"
  };
};

export const calculateCageScore = (answers: boolean[]) => {
  const normalized = answers.map((value) => Boolean(value));
  const total = normalized.filter(Boolean).length;
  return {
    answers: normalized,
    total,
    interpretation: total >= 2 ? "Positive screen" : "Negative screen"
  };
};

export const calculateChildPughScore = (
  bilirubinMgDl: number,
  albuminGdl: number,
  inr: number,
  ascites: number,
  encephalopathy: number
) => {
  const bilirubin = Math.max(clampNumber(bilirubinMgDl), 0);
  const albumin = Math.max(clampNumber(albuminGdl), 0);
  const inrValue = Math.max(clampNumber(inr), 0);
  const ascitesScore = Math.min(Math.max(Math.round(clampNumber(ascites)), 0), 2);
  const encephalopathyScore = Math.min(Math.max(Math.round(clampNumber(encephalopathy)), 0), 2);
  const bilirubinScore = bilirubin < 2 ? 1 : bilirubin <= 3 ? 2 : 3;
  const albuminScore = albumin > 3.5 ? 1 : albumin >= 2.8 ? 2 : 3;
  const inrScore = inrValue < 1.7 ? 1 : inrValue <= 2.3 ? 2 : 3;
  const total = bilirubinScore + albuminScore + inrScore + ascitesScore + 1 + encephalopathyScore + 1;
  const grade = total <= 6 ? "A" : total <= 9 ? "B" : "C";
  return {
    scores: {
      bilirubin: bilirubinScore,
      albumin: albuminScore,
      inr: inrScore,
      ascites: ascitesScore + 1,
      encephalopathy: encephalopathyScore + 1
    },
    total,
    grade
  };
};

export const calculateGcsScore = (eye: number, verbal: number, motor: number) => {
  const eyeScore = Math.min(Math.max(Math.round(clampNumber(eye)), 1), 4);
  const verbalScore = Math.min(Math.max(Math.round(clampNumber(verbal)), 1), 5);
  const motorScore = Math.min(Math.max(Math.round(clampNumber(motor)), 1), 6);
  const total = eyeScore + verbalScore + motorScore;
  return {
    eyeScore,
    verbalScore,
    motorScore,
    total,
    interpretation: total >= 13 ? "Mild" : total >= 9 ? "Moderate" : "Severe"
  };
};

export const calculateMorseFallScale = (
  historyOfFalling: boolean,
  secondaryDiagnosis: boolean,
  ambulatoryAid: "none" | "crutches" | "furniture",
  ivTherapy: boolean,
  gait: "normal" | "weak" | "impaired",
  mentalStatus: "oriented" | "forgets"
) => {
  const history = historyOfFalling ? 25 : 0;
  const secondary = secondaryDiagnosis ? 15 : 0;
  const aid = ambulatoryAid === "crutches" ? 15 : ambulatoryAid === "furniture" ? 30 : 0;
  const iv = ivTherapy ? 20 : 0;
  const gaitScore = gait === "weak" ? 10 : gait === "impaired" ? 20 : 0;
  const mental = mentalStatus === "forgets" ? 15 : 0;
  const total = history + secondary + aid + iv + gaitScore + mental;
  return {
    total,
    riskLevel: total >= 45 ? "High risk" : total >= 25 ? "Moderate risk" : "Low risk"
  };
};

export const calculateBradenScale = (
  sensoryPerception: number,
  moisture: number,
  activity: number,
  mobility: number,
  nutrition: number,
  frictionShear: number
) => {
  const items = [sensoryPerception, moisture, activity, mobility, nutrition].map((value) => Math.min(Math.max(Math.round(clampNumber(value)), 1), 4));
  const frictionScore = Math.min(Math.max(Math.round(clampNumber(frictionShear)), 1), 3);
  const total = items.reduce((sum, value) => sum + value, 0) + frictionScore;
  const riskLevel = total >= 19 ? "No risk" : total >= 15 ? "Mild risk" : total >= 13 ? "Moderate risk" : total >= 10 ? "High risk" : "Very high risk";
  return {
    total,
    riskLevel
  };
};

export const calculateApri = (astUPerL: number, astUpperLimitUPerL: number, platelets10e9L: number) => {
  const ast = Math.max(clampNumber(astUPerL), 0);
  const upperLimit = Math.max(clampNumber(astUpperLimitUPerL), 0.01);
  const platelets = Math.max(clampNumber(platelets10e9L), 0.01);
  const apri = (ast / upperLimit / platelets) * 100;
  return {
    apri: roundToCents(apri),
    interpretation: apri < 0.5 ? "Low fibrosis risk" : apri <= 1.5 ? "Indeterminate fibrosis risk" : "High fibrosis risk"
  };
};

export const calculateFib4 = (ageYears: number, astUPerL: number, altUPerL: number, platelets10e9L: number) => {
  const age = Math.max(clampNumber(ageYears), 0);
  const ast = Math.max(clampNumber(astUPerL), 0);
  const alt = Math.max(clampNumber(altUPerL), 0.01);
  const platelets = Math.max(clampNumber(platelets10e9L), 0.01);
  const fib4 = (age * ast) / (platelets * Math.sqrt(alt));
  return {
    fib4: roundToCents(fib4),
    interpretation: fib4 < 1.3 ? "Low fibrosis risk" : fib4 <= 2.67 ? "Indeterminate fibrosis risk" : "High fibrosis risk"
  };
};

export const calculateCentorScore = (
  fever: boolean,
  tonsillarExudate: boolean,
  tenderAnteriorCervicalNodes: boolean,
  noCough: boolean,
  ageGroup: string
) => {
  const ageAdjustment = ageGroup === "<15" ? 1 : ageGroup === ">=45" ? -1 : 0;
  const total =
    (fever ? 1 : 0) +
    (tonsillarExudate ? 1 : 0) +
    (tenderAnteriorCervicalNodes ? 1 : 0) +
    (noCough ? 1 : 0) +
    ageAdjustment;
  return {
    total,
    strepRisk: total <= 0 ? "Very low" : total === 1 ? "Low" : total === 2 ? "Moderate" : total === 3 ? "High" : "Very high",
    ageAdjustment
  };
};

const scoreQuestionnaire = (answers: number[], maxValue: number) => answers.map((value) => Math.min(Math.max(Math.round(clampNumber(value)), 0), maxValue)).reduce((sum, value) => sum + value, 0);

export const calculateAuditC = (answers: number[], sex: string) => {
  const total = scoreQuestionnaire(answers, 4);
  const cutoff = sex === "female" ? 3 : 4;
  return {
    total,
    cutoff,
    positive: total >= cutoff,
    interpretation: total >= cutoff ? "Positive screen" : "Negative screen"
  };
};

export const calculateAuditTest = (answers: number[]) => {
  const total = scoreQuestionnaire(answers, 4);
  return {
    total,
    interpretation:
      total <= 7 ? "Low risk" : total <= 15 ? "Hazardous drinking" : total <= 19 ? "Harmful drinking" : "Possible dependence"
  };
};

export const calculateGad7 = (answers: number[]) => {
  const total = scoreQuestionnaire(answers, 3);
  return {
    total,
    severity: total <= 4 ? "Minimal" : total <= 9 ? "Mild" : total <= 14 ? "Moderate" : "Severe"
  };
};

export const calculatePhq9 = (answers: number[]) => {
  const total = scoreQuestionnaire(answers, 3);
  return {
    total,
    severity:
      total <= 4 ? "Minimal" : total <= 9 ? "Mild" : total <= 14 ? "Moderate" : total <= 19 ? "Moderately severe" : "Severe"
  };
};

export const calculateHasBled = (
  hypertension: boolean,
  kidneyDisease: boolean,
  liverDisease: boolean,
  strokeHistory: boolean,
  bleedingHistory: boolean,
  labileInr: boolean,
  age65Plus: boolean,
  drugs: boolean,
  alcohol: boolean
) => {
  const total =
    [hypertension, kidneyDisease, liverDisease, strokeHistory, bleedingHistory, labileInr, age65Plus, drugs, alcohol].filter(Boolean).length;
  return {
    total,
    interpretation: total <= 1 ? "Low risk" : total === 2 ? "Moderate risk" : "High risk"
  };
};

export const calculateHeartScore = (
  history: number,
  ecg: number,
  age: number,
  riskFactors: number,
  troponin: number
) => {
  const historyScore = Math.min(Math.max(Math.round(clampNumber(history)), 0), 2);
  const ecgScore = Math.min(Math.max(Math.round(clampNumber(ecg)), 0), 2);
  const ageScore = Math.min(Math.max(Math.round(clampNumber(age)), 0), 2);
  const riskScore = Math.min(Math.max(Math.round(clampNumber(riskFactors)), 0), 2);
  const troponinScore = Math.min(Math.max(Math.round(clampNumber(troponin)), 0), 2);
  const total = historyScore + ecgScore + ageScore + riskScore + troponinScore;
  return {
    total,
    interpretation: total <= 3 ? "Low risk" : total <= 6 ? "Moderate risk" : "High risk"
  };
};

export const calculateFourTScore = (
  thrombocytopenia: number,
  timing: number,
  thrombosis: number,
  otherCauses: number
) => {
  const total = scoreQuestionnaire([thrombocytopenia, timing, thrombosis, otherCauses], 2);
  return {
    total,
    probability: total <= 3 ? "Low probability" : total <= 5 ? "Intermediate probability" : "High probability"
  };
};

export const calculateWellsPeScore = (
  clinicalSignsOfDvt: boolean,
  peMostLikely: boolean,
  heartRateOver100: boolean,
  recentImmobilizationOrSurgery: boolean,
  previousDvtPe: boolean,
  hemoptysis: boolean,
  malignancy: boolean
) => {
  const total =
    (clinicalSignsOfDvt ? 3 : 0) +
    (peMostLikely ? 3 : 0) +
    (heartRateOver100 ? 1.5 : 0) +
    (recentImmobilizationOrSurgery ? 1.5 : 0) +
    (previousDvtPe ? 1.5 : 0) +
    (hemoptysis ? 1 : 0) +
    (malignancy ? 1 : 0);
  return {
    total: roundToCents(total),
    probability: total <= 1 ? "Low probability" : total <= 6 ? "Moderate probability" : "High probability"
  };
};

export const calculateSofaScore = (
  pao2Fio2: number,
  platelets: number,
  bilirubin: number,
  vasopressorSupport: number,
  gcs: number,
  creatinine: number
) => {
  const resp = (() => {
    const ratio = Math.max(clampNumber(pao2Fio2), 0);
    if (ratio < 100) return 4;
    if (ratio < 200) return 3;
    if (ratio < 300) return 2;
    if (ratio < 400) return 1;
    return 0;
  })();
  const coag = (() => {
    const value = Math.max(clampNumber(platelets), 0);
    if (value < 20) return 4;
    if (value < 50) return 3;
    if (value < 100) return 2;
    if (value < 150) return 1;
    return 0;
  })();
  const liver = (() => {
    const value = Math.max(clampNumber(bilirubin), 0);
    if (value >= 12) return 4;
    if (value >= 6) return 3;
    if (value >= 2) return 2;
    if (value >= 1.2) return 1;
    return 0;
  })();
  const cardio = Math.min(Math.max(Math.round(clampNumber(vasopressorSupport)), 0), 4);
  const cns = (() => {
    const value = Math.max(clampNumber(gcs), 0);
    if (value < 6) return 4;
    if (value <= 9) return 3;
    if (value <= 12) return 2;
    if (value <= 14) return 1;
    return 0;
  })();
  const renal = (() => {
    const value = Math.max(clampNumber(creatinine), 0);
    if (value >= 5) return 4;
    if (value >= 3.5) return 3;
    if (value >= 2) return 2;
    if (value >= 1.2) return 1;
    return 0;
  })();
  const total = resp + coag + liver + cardio + cns + renal;
  return {
    total,
    risk: total <= 6 ? "Low risk" : total <= 9 ? "Moderate risk" : total <= 12 ? "High risk" : "Very high risk"
  };
};

export const calculateMewsScore = (
  respiratoryRate: number,
  heartRate: number,
  systolicBloodPressure: number,
  temperature: number,
  consciousness: number
) => {
  const rr = Math.max(clampNumber(respiratoryRate), 0);
  const hr = Math.max(clampNumber(heartRate), 0);
  const sbp = Math.max(clampNumber(systolicBloodPressure), 0);
  const temp = Math.max(clampNumber(temperature), 0);
  const mentation = Math.min(Math.max(Math.round(clampNumber(consciousness)), 0), 3);
  const rrScore = rr <= 8 ? 2 : rr <= 14 ? 0 : rr <= 20 ? 1 : 2;
  const hrScore = hr <= 40 ? 2 : hr <= 50 ? 1 : hr <= 100 ? 0 : hr <= 110 ? 1 : hr <= 129 ? 2 : 3;
  const sbpScore = sbp <= 70 ? 3 : sbp <= 80 ? 2 : sbp <= 100 ? 1 : sbp <= 199 ? 0 : 2;
  const tempScore = temp < 35 ? 2 : temp <= 38.4 ? 0 : 2;
  const total = rrScore + hrScore + sbpScore + tempScore + mentation;
  return {
    total,
    risk: total <= 4 ? "Low risk" : total <= 8 ? "Moderate risk" : "High risk"
  };
};

export const calculatePaduaScore = (
  activeCancer: boolean,
  previousVte: boolean,
  reducedMobility: boolean,
  thrombophilia: boolean,
  traumaOrSurgery: boolean,
  age70Plus: boolean,
  heartOrRespFailure: boolean,
  acuteMiOrStroke: boolean,
  obesity: boolean,
  hormoneTherapy: boolean,
  acuteInfection: boolean
) => {
  const total =
    (activeCancer ? 3 : 0) +
    (previousVte ? 3 : 0) +
    (reducedMobility ? 3 : 0) +
    (thrombophilia ? 3 : 0) +
    (traumaOrSurgery ? 2 : 0) +
    (age70Plus ? 1 : 0) +
    (heartOrRespFailure ? 1 : 0) +
    (acuteMiOrStroke ? 1 : 0) +
    (obesity ? 1 : 0) +
    (hormoneTherapy ? 1 : 0) +
    (acuteInfection ? 1 : 0);
  return {
    total,
    risk: total >= 4 ? "High risk" : "Low risk"
  };
};

export const calculateFagerstromScore = (
  timeToFirstCigarette: number,
  difficultyRefraining: boolean,
  hardestCigaretteToGiveUp: boolean,
  cigarettesPerDay: number,
  smokeInMorning: boolean,
  smokeWhenIll: boolean
) => {
  const ttfc = Math.min(Math.max(Math.round(clampNumber(timeToFirstCigarette)), 0), 3);
  const cigs = Math.min(Math.max(Math.round(clampNumber(cigarettesPerDay)), 0), 3);
  const total =
    (3 - ttfc) +
    (difficultyRefraining ? 1 : 0) +
    (hardestCigaretteToGiveUp ? 1 : 0) +
    cigs +
    (smokeInMorning ? 1 : 0) +
    (smokeWhenIll ? 1 : 0);
  return {
    total,
    dependence:
      total <= 2 ? "Very low dependence" :
      total <= 4 ? "Low dependence" :
      total <= 5 ? "Moderate dependence" :
      total <= 7 ? "High dependence" :
      "Very high dependence"
  };
};

export const calculateEpdsScore = (
  q1: number,
  q2: number,
  q3: number,
  q4: number,
  q5: number,
  q6: number,
  q7: number,
  q8: number,
  q9: number,
  q10: number
) => {
  const total = scoreQuestionnaire([q1, q2, q3, q4, q5, q6, q7, q8, q9, q10], 3);
  return {
    total,
    interpretation: total <= 9 ? "Low risk" : total <= 12 ? "Borderline" : "Likely depression"
  };
};

export const calculateCha2ds2Vasc = (
  congestiveHeartFailure: boolean,
  hypertension: boolean,
  ageYears: number,
  diabetes: boolean,
  strokeHistory: boolean,
  vascularDisease: boolean,
  femaleSex: boolean
) => {
  const age = Math.max(clampNumber(ageYears), 0);
  const agePoints = age >= 75 ? 2 : age >= 65 ? 1 : 0;
  const total =
    (congestiveHeartFailure ? 1 : 0) +
    (hypertension ? 1 : 0) +
    agePoints +
    (diabetes ? 1 : 0) +
    (strokeHistory ? 2 : 0) +
    (vascularDisease ? 1 : 0) +
    (femaleSex ? 1 : 0);
  return {
    total,
    strokeRisk: total === 0 ? "Low risk" : total === 1 ? "Moderate risk" : "High risk",
    anticoagulation: total === 0 ? "Usually not required" : total === 1 ? "Consider anticoagulation" : "Anticoagulation recommended",
    agePoints
  };
};

export const calculateDaptScore = (
  ageYears: number,
  smoking: boolean,
  diabetes: boolean,
  miPresentation: boolean,
  priorPciOrMi: boolean,
  paclitaxelStent: boolean,
  stentDiameterUnder3: boolean,
  chfOrLvefUnder30: boolean,
  veinGraftStent: boolean
) => {
  const age = Math.max(clampNumber(ageYears), 0);
  const agePoints = age >= 75 ? -2 : age >= 65 ? -1 : 0;
  const total =
    agePoints +
    (smoking ? 1 : 0) +
    (diabetes ? 1 : 0) +
    (miPresentation ? 1 : 0) +
    (priorPciOrMi ? 1 : 0) +
    (paclitaxelStent ? 1 : 0) +
    (stentDiameterUnder3 ? 1 : 0) +
    (chfOrLvefUnder30 ? 2 : 0) +
    (veinGraftStent ? 2 : 0);
  return {
    total,
    recommendation: total >= 2 ? "Extended DAPT may be beneficial" : "Standard duration favored",
    agePoints
  };
};

export const calculateMipiScore = (ageYears: number, ecog: number, ldh: number, ldhUpper: number, wbc: number) => {
  const age = Math.max(clampNumber(ageYears), 0);
  const safeEcog = Math.max(clampNumber(ecog), 0);
  const safeLdh = Math.max(clampNumber(ldh), 0.01);
  const safeUpper = Math.max(clampNumber(ldhUpper), 0.01);
  const safeWbc = Math.max(clampNumber(wbc), 0.01);
  const score = 0.03535 * age + 0.6978 * safeEcog + 1.367 * Math.log10(safeLdh / safeUpper) + 0.9393 * Math.log10(safeWbc);
  return {
    mipi: roundToCents(score),
    riskGroup: score < 5.7 ? "Low" : score <= 6.2 ? "Moderate" : "High",
    medianOverallSurvival: score < 5.7 ? "Not achieved" : score <= 6.2 ? "51 months" : "29 months"
  };
};

export const calculateGoutDiagnosis = (
  maleSex: boolean,
  previousAttack: boolean,
  onsetWithinDay: boolean,
  jointRedness: boolean,
  firstMtp: boolean,
  hypertensionOrCvd: boolean,
  serumUricAcidMgDl: number
) => {
  const uricAcid = Math.max(clampNumber(serumUricAcidMgDl), 0);
  const total =
    (maleSex ? 2 : 0) +
    (previousAttack ? 2 : 0) +
    (onsetWithinDay ? 0.5 : 0) +
    (jointRedness ? 1 : 0) +
    (firstMtp ? 2.5 : 0) +
    (hypertensionOrCvd ? 1.5 : 0) +
    (uricAcid > 5.88 ? 3.5 : 0);
  return {
    total: roundToCents(total),
    probability: total < 4 ? "Low probability" : total < 8 ? "Intermediate probability" : "High probability"
  };
};

export const calculateMentzerIndex = (mcvFl: number, rbcMillionPerUl: number) => {
  const mcv = Math.max(clampNumber(mcvFl), 0);
  const rbc = Math.max(clampNumber(rbcMillionPerUl), 0.01);
  return {
    mentzerIndex: roundToCents(mcv / rbc),
    interpretation: mcv / rbc < 13 ? "Thalassemia trait more likely" : "Iron deficiency more likely"
  };
};

export const calculateInr = (patientPtSeconds: number, controlPtSeconds: number, isi = 1) => {
  const patientPt = Math.max(clampNumber(patientPtSeconds), 0);
  const controlPt = Math.max(clampNumber(controlPtSeconds), 0.01);
  const safeIsi = Math.max(clampNumber(isi), 0.01);
  const ptRatio = patientPt / controlPt;
  return {
    ptRatio: roundToCents(ptRatio),
    inr: roundToCents(Math.pow(ptRatio, safeIsi))
  };
};

export const calculateIronDeficit = (
  weightKg: number,
  actualHemoglobinGdl: number,
  targetHemoglobinGdl: number,
  depotIronMg = 500
) => {
  const weight = Math.max(clampNumber(weightKg), 0);
  const actual = Math.max(clampNumber(actualHemoglobinGdl), 0);
  const target = Math.max(clampNumber(targetHemoglobinGdl), 0);
  const depot = Math.max(clampNumber(depotIronMg), 0);
  const deficit = weight * (target - actual) * 2.4 + depot;
  return {
    ironDeficitMg: roundToCents(Math.max(deficit, 0)),
    depotIronMg: roundToCents(depot)
  };
};

export const calculateFreshFrozenPlasmaDose = (weightKg: number, doseMlPerKg: number, bagSizeMl = 250) => {
  const weight = Math.max(clampNumber(weightKg), 0);
  const dose = Math.max(clampNumber(doseMlPerKg), 0);
  const bagSize = Math.max(clampNumber(bagSizeMl), 1);
  const totalMl = weight * dose;
  return {
    totalMl: roundToCents(totalMl),
    estimatedUnits: roundToCents(totalMl / bagSize)
  };
};

export const calculateAllowableBloodLoss = (
  sex: "male" | "female",
  weightKg: number,
  startingHematocritPercent: number,
  targetHematocritPercent: number
) => {
  const weight = Math.max(clampNumber(weightKg), 0);
  const startingHct = Math.max(clampNumber(startingHematocritPercent), 0.01);
  const targetHct = Math.max(clampNumber(targetHematocritPercent), 0);
  const bloodVolume = weight * (sex === "female" ? 65 : 70);
  const abl = bloodVolume * ((startingHct - targetHct) / startingHct);
  return {
    bloodVolumeMl: roundToCents(bloodVolume),
    allowableBloodLossMl: roundToCents(Math.max(abl, 0))
  };
};

export const calculateAgeAdjustedDdimer = (ageYears: number, measuredDdimer: number, unit: "feu" | "ddu" = "feu") => {
  const age = Math.max(clampNumber(ageYears), 0);
  const measured = Math.max(clampNumber(measuredDdimer), 0);
  const cutoff = age < 50 ? 500 : age * (unit === "ddu" ? 5 : 10);
  return {
    cutoff: roundToCents(cutoff),
    measured: roundToCents(measured),
    positive: measured > cutoff
  };
};

export const calculateIncidenceRate = (newCases: number, populationAtRisk: number, periodDays: number, perScale = 100000) => {
  const cases = Math.max(clampNumber(newCases), 0);
  const population = Math.max(clampNumber(populationAtRisk), 0.01);
  const period = Math.max(clampNumber(periodDays), 0.01);
  const personYears = population * (period / 365.25);
  const rate = (cases / personYears) * Math.max(clampNumber(perScale), 1);
  return {
    incidenceRate: roundToCents(rate),
    personYears: roundToCents(personYears),
    perScale: Math.max(clampNumber(perScale), 1)
  };
};

export const calculateMortalityRate = (deaths: number, population: number, periodDays: number, perScale = 100000) => {
  const mortality = Math.max(clampNumber(deaths), 0);
  const pop = Math.max(clampNumber(population), 0.01);
  const period = Math.max(clampNumber(periodDays), 0.01);
  const personYears = pop * (period / 365.25);
  const rate = (mortality / personYears) * Math.max(clampNumber(perScale), 1);
  return {
    mortalityRate: roundToCents(rate),
    personYears: roundToCents(personYears),
    perScale: Math.max(clampNumber(perScale), 1)
  };
};

export const calculateNnt = (controlEventRatePercent: number, treatmentEventRatePercent: number) => {
  const control = Math.max(clampNumber(controlEventRatePercent), 0) / 100;
  const treatment = Math.max(clampNumber(treatmentEventRatePercent), 0) / 100;
  const arr = Math.max(control - treatment, 0);
  const nnt = arr > 0 ? Math.ceil(1 / arr) : Infinity;
  return {
    controlEventRate: roundToCents(control * 100),
    treatmentEventRate: roundToCents(treatment * 100),
    absoluteRiskReduction: roundToCents(arr * 100),
    nnt: Number.isFinite(nnt) ? nnt : Infinity
  };
};

export const calculateVaccineEfficacy = (
  vaccinatedCases: number,
  vaccinatedPeople: number,
  unvaccinatedCases: number,
  unvaccinatedPeople: number
) => {
  const vCases = Math.max(clampNumber(vaccinatedCases), 0);
  const vPeople = Math.max(clampNumber(vaccinatedPeople), 0.01);
  const uCases = Math.max(clampNumber(unvaccinatedCases), 0);
  const uPeople = Math.max(clampNumber(unvaccinatedPeople), 0.01);
  const vaccinatedAttackRate = vCases / vPeople;
  const unvaccinatedAttackRate = uCases / uPeople;
  const relativeRisk = unvaccinatedAttackRate > 0 ? vaccinatedAttackRate / unvaccinatedAttackRate : 0;
  return {
    vaccinatedAttackRate: roundToCents(vaccinatedAttackRate * 100),
    unvaccinatedAttackRate: roundToCents(unvaccinatedAttackRate * 100),
    relativeRisk: roundToCents(relativeRisk),
    vaccineEfficacy: roundToCents(Math.max(1 - relativeRisk, 0) * 100)
  };
};

export const calculateAlcoholUnits = (volumeMl: number, abvPercent: number) => {
  const volume = Math.max(clampNumber(volumeMl), 0);
  const abv = Math.max(clampNumber(abvPercent), 0);
  const units = (volume * abv) / 1000;
  return {
    alcoholUnits: roundToCents(units),
    pureAlcoholMl: roundToCents((volume * abv) / 100),
    ethanolGrams: roundToCents(((volume * abv) / 100) * 0.789)
  };
};

export const calculateStandardDrink = (volumeMl: number, abvPercent: number) => {
  const volume = Math.max(clampNumber(volumeMl), 0);
  const abv = Math.max(clampNumber(abvPercent), 0);
  const ethanolMl = (volume * abv) / 100;
  const ethanolGrams = ethanolMl * 0.789;
  const standardDrinks = ethanolGrams / 14;
  return {
    standardDrinks: roundToCents(standardDrinks),
    ethanolGrams: roundToCents(ethanolGrams),
    pureAlcoholMl: roundToCents(ethanolMl)
  };
};

const parseDateOnly = (value: string) => {
  const raw = String(value || "");
  const isoMatch = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoMatch) return new Date(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3]));
  const parsed = new Date(raw);
  return new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
};

const addDays = (date: Date, days: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

const bloodTypes = ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"] as const;
type BloodType = (typeof bloodTypes)[number];

const getBloopCompatDonorMap = (product: "blood" | "plasma") => {
  if (product === "plasma") {
    return {
      O: ["O", "A", "B", "AB"],
      A: ["A", "AB"],
      B: ["B", "AB"],
      AB: ["AB"]
    } as const;
  }
  return {
    "O-": bloodTypes,
    "O+": ["O+", "A+", "B+", "AB+"],
    "A-": ["A-", "A+", "AB-", "AB+"],
    "A+": ["A+", "AB+"],
    "B-": ["B-", "B+", "AB-", "AB+"],
    "B+": ["B+", "AB+"],
    "AB-": ["AB-", "AB+"],
    "AB+": ["AB+"]
  } as const;
};

const parseBloodType = (type: string) => {
  const normalized = String(type || "O-").toUpperCase();
  return bloodTypes.includes(normalized as BloodType) ? (normalized as BloodType) : "O-";
};

export const calculateAhi = (apneaEpisodes: number, hypopneaEpisodes: number, sleepHours: number) => {
  const apnea = Math.max(clampNumber(apneaEpisodes), 0);
  const hypopnea = Math.max(clampNumber(hypopneaEpisodes), 0);
  const hours = Math.max(clampNumber(sleepHours), 0.01);
  const ahi = (apnea + hypopnea) / hours;
  const severity = ahi < 5 ? "Normal" : ahi < 15 ? "Mild" : ahi < 30 ? "Moderate" : "Severe";
  return {
    ahi: roundToCents(ahi),
    totalEvents: roundToCents(apnea + hypopnea),
    severity
  };
};

export const calculateLutealPhase = (ovulationDate: string, periodDate: string) => {
  const ovulation = parseDateOnly(ovulationDate);
  const period = parseDateOnly(periodDate);
  const diff = Math.round((period.getTime() - ovulation.getTime()) / 86400000);
  const interpretation = diff <= 11 ? "Short phase" : diff > 17 ? "Long phase" : "Normal length";
  return {
    lutealPhaseDays: Math.max(diff, 0),
    interpretation,
    normalRange: "12-17 days"
  };
};

export const calculateBloodDonationDueDate = (lastDonationDate: string, sex: "male" | "female" = "male") => {
  const lastDonation = parseDateOnly(lastDonationDate);
  const days = sex === "female" ? 112 : 84;
  const nextDonation = addDays(lastDonation, days);
  return {
    nextDonationDate: nextDonation.toDateString(),
    periodWeeks: days / 7,
    periodDays: days
  };
};

const formatGestationalAge = (days: number) => {
  const totalDays = Math.max(Math.round(days), 0);
  const weeks = Math.floor(totalDays / 7);
  const remainingDays = totalDays % 7;
  return { totalDays, weeks, days: remainingDays };
};

export const calculateReverseDueDate = (dueDate: string, pregnancyLengthDays = 266) => {
  const due = parseDateOnly(dueDate);
  const length = Math.max(clampNumber(pregnancyLengthDays), 0);
  const conceptionDate = addDays(due, -length);
  return {
    conceptionDate: conceptionDate.toDateString(),
    pregnancyLengthDays: Math.round(length)
  };
};

export const calculateIvfDueDate = (transferDate: string, embryoAgeDays: number) => {
  const transfer = parseDateOnly(transferDate);
  const embryoAge = Math.max(clampNumber(embryoAgeDays), 0);
  const dueDate = addDays(transfer, 266 - embryoAge);
  return {
    dueDate: dueDate.toDateString(),
    embryoAgeDays: Math.round(embryoAge)
  };
};

export const calculateGestationalAge = (lmpDate: string, referenceDate: string) => {
  const lmp = parseDateOnly(lmpDate);
  const reference = parseDateOnly(referenceDate);
  const diffDays = Math.max(Math.round((reference.getTime() - lmp.getTime()) / 86400000), 0);
  return formatGestationalAge(diffDays);
};

export const calculateCrownRumpLength = (crlMm: number) => {
  const crl = Math.max(clampNumber(crlMm), 0);
  const days = 8.052 * Math.sqrt(crl) + 23.73;
  return formatGestationalAge(days);
};

export const calculateMeanSacDiameter = (msdMm: number) => {
  const msd = Math.max(clampNumber(msdMm), 0);
  return formatGestationalAge(msd + 30);
};

export const calculateFundalHeight = (fundalHeightCm: number) => {
  const height = Math.max(clampNumber(fundalHeightCm), 0);
  const weeks = Math.round(height);
  return {
    estimatedWeeks: weeks,
    rangeLow: Math.max(weeks - 2, 0),
    rangeHigh: weeks + 2
  };
};

export const calculateBloodDonorCompatibility = (
  bloodType: string,
  action: "donate" | "receive" = "donate",
  product: "blood" | "plasma" = "blood"
) => {
  const donorType = parseBloodType(bloodType);
  const donorMap = getBloopCompatDonorMap(product);
  const recipientList = product === "plasma"
    ? donorMap[(donorType.replace(/[+-]/g, "") as keyof typeof donorMap)] || []
    : donorMap[donorType as keyof typeof donorMap] || [];
  const lookup = new Map<string, string[]>();
  Object.entries(donorMap).forEach(([donor, recipients]) => {
    recipients.forEach((recipient) => {
      const list = lookup.get(recipient) || [];
      list.push(donor);
      lookup.set(recipient, list);
    });
  });
  const compatible = action === "donate"
    ? recipientList
    : product === "plasma"
      ? (lookup.get(donorType.replace(/[+-]/g, "")) || [])
      : (lookup.get(donorType) || []);
  const normalizedCompatible = [...new Set(compatible)].sort();
  const universalDonor = product === "plasma" ? "O" : "O-";
  const universalRecipient = product === "plasma" ? "AB" : "AB+";
  return {
    product,
    action,
    bloodType: donorType,
    compatibilityLabel: action === "donate" ? "Compatible recipients" : "Compatible donors",
    compatibility: normalizedCompatible,
    universalDonor,
    universalRecipient
  };
};

const aboGameteDistribution = (phenotype: string) => {
  switch (String(phenotype || "O").replace(/[+-]/g, "").toUpperCase()) {
    case "A": return { A: 0.75, O: 0.25 };
    case "B": return { B: 0.75, O: 0.25 };
    case "AB": return { A: 0.5, B: 0.5 };
    default: return { O: 1 };
  }
};

const rhGameteDistribution = (phenotype: string) => String(phenotype || "O-").includes("+")
  ? { D: 0.75, d: 0.25 }
  : { d: 1 };

export const calculateBloodTypeProbability = (motherBloodType: string, fatherBloodType: string) => {
  const motherAbo = aboGameteDistribution(motherBloodType);
  const fatherAbo = aboGameteDistribution(fatherBloodType);
  const abo = {
    A: (motherAbo.A || 0) * (fatherAbo.A || 0) + (motherAbo.A || 0) * (fatherAbo.O || 0) + (motherAbo.O || 0) * (fatherAbo.A || 0),
    B: (motherAbo.B || 0) * (fatherAbo.B || 0) + (motherAbo.B || 0) * (fatherAbo.O || 0) + (motherAbo.O || 0) * (fatherAbo.B || 0),
    AB: (motherAbo.A || 0) * (fatherAbo.B || 0) + (motherAbo.B || 0) * (fatherAbo.A || 0),
    O: (motherAbo.O || 0) * (fatherAbo.O || 0)
  };
  const motherRh = rhGameteDistribution(motherBloodType);
  const fatherRh = rhGameteDistribution(fatherBloodType);
  const rh = {
    positive: 1 - ((motherRh.d || 0) * (fatherRh.d || 0)),
    negative: (motherRh.d || 0) * (fatherRh.d || 0)
  };
  const combined = bloodTypes.reduce((acc, type) => {
    const aboKey = type.replace(/[+-]/g, "") as keyof typeof abo;
    const rhKey = type.includes("+") ? "positive" : "negative";
    acc[type] = roundToCents((abo[aboKey] || 0) * rh[rhKey as keyof typeof rh]);
    return acc;
  }, {} as Record<BloodType, number>);
  const mostLikely = Object.entries(combined).sort((a, b) => b[1] - a[1])[0];
  return {
    abo: Object.fromEntries(Object.entries(abo).map(([key, value]) => [key, roundToCents(value * 100)])),
    rh: {
      positive: roundToCents(rh.positive * 100),
      negative: roundToCents(rh.negative * 100)
    },
    combined,
    mostLikelyBloodType: mostLikely ? mostLikely[0] : "O-",
    mostLikelyChance: mostLikely ? roundToCents(mostLikely[1] * 100) : 0
  };
};

export const calculateParklandFormula = (weightKg: number, burnPercent: number) => {
  const weight = Math.max(clampNumber(weightKg), 0);
  const tbsa = Math.max(clampNumber(burnPercent), 0);
  const totalVolume = 4 * weight * tbsa;
  return {
    totalVolumeMl: roundToCents(totalVolume),
    firstEightHoursMl: roundToCents(totalVolume / 2),
    nextSixteenHoursMl: roundToCents(totalVolume / 2)
  };
};

export const calculateBloodPressureProfile = (systolicMmHg: number, diastolicMmHg: number) => {
  const systolic = Math.max(clampNumber(systolicMmHg), 0);
  const diastolic = Math.max(clampNumber(diastolicMmHg), 0);
  let category = "Normal";
  if (systolic >= 180 || diastolic >= 120) category = "Hypertensive crisis";
  else if (systolic >= 140 || diastolic >= 90) category = "Hypertension stage 2";
  else if (systolic >= 130 || diastolic >= 80) category = "Hypertension stage 1";
  else if (systolic >= 120 && diastolic < 80) category = "Elevated";
  return {
    category,
    pulsePressure: roundToCents(Math.max(systolic - diastolic, 0)),
    meanArterialPressure: roundToCents((systolic + 2 * diastolic) / 3)
  };
};

export const calculateBloodVolume = (
  sex: "male" | "female",
  heightCm: number,
  weightKg: number
) => {
  const heightMeters = Math.max(clampNumber(heightCm), 0) / 100;
  const weight = Math.max(clampNumber(weightKg), 0);
  const liters = sex === "female"
    ? 0.3561 * (heightMeters ** 3) + 0.03308 * weight + 0.1833
    : 0.3669 * (heightMeters ** 3) + 0.03219 * weight + 0.6041;
  return {
    bloodVolumeLiters: roundToCents(liters),
    bloodVolumeMl: Math.round(liters * 1000)
  };
};

export const calculateCardiacOutput = (heartRateBpm: number, strokeVolumeMl: number) => {
  const heartRate = Math.max(clampNumber(heartRateBpm), 0);
  const strokeVolume = Math.max(clampNumber(strokeVolumeMl), 0);
  return roundToCents((heartRate * strokeVolume) / 1000);
};

export const calculateCardiacIndex = (
  heartRateBpm: number,
  strokeVolumeMl: number,
  heightCm: number,
  weightKg: number
) => {
  const cardiacOutput = calculateCardiacOutput(heartRateBpm, strokeVolumeMl);
  const bodySurfaceArea = calculateBodySurfaceArea(heightCm, weightKg);
  return {
    cardiacOutput,
    bodySurfaceArea,
    cardiacIndex: bodySurfaceArea ? roundToCents(cardiacOutput / bodySurfaceArea) : 0
  };
};

export const calculateStrokeVolume = (endDiastolicVolumeMl: number, endSystolicVolumeMl: number) => {
  const endDiastolic = Math.max(clampNumber(endDiastolicVolumeMl), 0);
  const endSystolic = Math.max(clampNumber(endSystolicVolumeMl), 0);
  const strokeVolume = Math.max(endDiastolic - endSystolic, 0);
  return {
    strokeVolume: roundToCents(strokeVolume),
    ejectionFraction: endDiastolic ? roundToCents((strokeVolume / endDiastolic) * 100) : 0
  };
};

export const calculateRatePressureProduct = (heartRateBpm: number, systolicMmHg: number) => {
  const heartRate = Math.max(clampNumber(heartRateBpm), 0);
  const systolic = Math.max(clampNumber(systolicMmHg), 0);
  return Math.round(heartRate * systolic);
};

export const calculateMaintenanceFluidsChildren = (weightKg: number) => {
  const weight = Math.max(clampNumber(weightKg), 0);
  const firstTen = Math.min(weight, 10) * 100;
  const secondTen = Math.min(Math.max(weight - 10, 0), 10) * 50;
  const remaining = Math.max(weight - 20, 0) * 20;
  const dailyMaintenance = firstTen + secondTen + remaining;
  return {
    dailyMaintenanceMl: roundToCents(dailyMaintenance),
    hourlyMaintenanceMl: roundToCents(dailyMaintenance / 24)
  };
};

export const calculateUrineOutput = (urineVolumeMl: number, hours: number, weightKg: number) => {
  const volume = Math.max(clampNumber(urineVolumeMl), 0);
  const durationHours = Math.max(clampNumber(hours), 0.01);
  const weight = Math.max(clampNumber(weightKg), 0.01);
  return roundToCents(volume / durationHours / weight);
};

export const calculateIvFlowRate = (volumeMl: number, durationHours: number) => {
  const volume = Math.max(clampNumber(volumeMl), 0);
  const hours = Math.max(clampNumber(durationHours), 0.01);
  return roundToCents(volume / hours);
};

export const calculateDripRate = (volumeMl: number, durationHours: number, dropFactorGttPerMl: number) => {
  const volume = Math.max(clampNumber(volumeMl), 0);
  const hours = Math.max(clampNumber(durationHours), 0.01);
  const dropFactor = Math.max(clampNumber(dropFactorGttPerMl), 1);
  return roundToCents((volume * dropFactor) / (hours * 60));
};

export const calculatePlasmaOsmolality = (
  sodiumMeqL: number,
  bunMgDl: number,
  glucoseMgDl: number,
  alcoholMgDl = 0,
  measuredOsmolality = 0
) => {
  const sodium = Math.max(clampNumber(sodiumMeqL), 0);
  const bun = Math.max(clampNumber(bunMgDl), 0);
  const glucose = Math.max(clampNumber(glucoseMgDl), 0);
  const alcohol = Math.max(clampNumber(alcoholMgDl), 0);
  const measured = Math.max(clampNumber(measuredOsmolality), 0);
  const calculated = 2 * sodium + bun / 2.8 + glucose / 18 + alcohol / 3.7;
  return {
    calculatedOsmolality: roundToCents(calculated),
    osmoticGap: measured ? roundToCents(measured - calculated) : 0
  };
};

export const calculatePediatricBloodVolume = (
  ageGroup: "preterm-neonate" | "term-neonate" | "infant" | "child" | "adolescent",
  weightKg: number
) => {
  const weight = Math.max(clampNumber(weightKg), 0);
  const factor =
    ageGroup === "preterm-neonate" ? 95 :
    ageGroup === "term-neonate" ? 85 :
    ageGroup === "infant" ? 80 :
    ageGroup === "child" ? 75 : 70;
  const bloodVolumeMl = weight * factor;
  return {
    mlPerKg: factor,
    bloodVolumeMl: roundToCents(bloodVolumeMl),
    bloodVolumeLiters: roundToCents(bloodVolumeMl / 1000)
  };
};

export const calculateAlbuminGlobulinRatio = (albuminGdl: number, globulinGdl: number) => {
  const albumin = Math.max(clampNumber(albuminGdl), 0);
  const globulin = Math.max(clampNumber(globulinGdl), 0.01);
  return roundToCents(albumin / globulin);
};

export const calculateAstAltRatio = (astUPerL: number, altUPerL: number) => {
  const ast = Math.max(clampNumber(astUPerL), 0);
  const alt = Math.max(clampNumber(altUPerL), 0.01);
  return roundToCents(ast / alt);
};

export const calculateFractionalExcretionSodium = (
  urineSodiumMeqL: number,
  serumSodiumMeqL: number,
  urineCreatinineMgDl: number,
  serumCreatinineMgDl: number
) => {
  const urineSodium = Math.max(clampNumber(urineSodiumMeqL), 0);
  const serumSodium = Math.max(clampNumber(serumSodiumMeqL), 0.01);
  const urineCreatinine = Math.max(clampNumber(urineCreatinineMgDl), 0.01);
  const serumCreatinine = Math.max(clampNumber(serumCreatinineMgDl), 0.01);
  return roundToCents((urineSodium * serumCreatinine) / (serumSodium * urineCreatinine) * 100);
};

export const calculateFractionalExcretionUrea = (
  urineUreaMgDl: number,
  serumUreaMgDl: number,
  urineCreatinineMgDl: number,
  serumCreatinineMgDl: number
) => {
  const urineUrea = Math.max(clampNumber(urineUreaMgDl), 0);
  const serumUrea = Math.max(clampNumber(serumUreaMgDl), 0.01);
  const urineCreatinine = Math.max(clampNumber(urineCreatinineMgDl), 0.01);
  const serumCreatinine = Math.max(clampNumber(serumCreatinineMgDl), 0.01);
  return roundToCents((urineUrea * serumCreatinine) / (serumUrea * urineCreatinine) * 100);
};

export const calculateSaag = (serumAlbuminGdl: number, ascitesAlbuminGdl: number) => {
  const serumAlbumin = Math.max(clampNumber(serumAlbuminGdl), 0);
  const ascitesAlbumin = Math.max(clampNumber(ascitesAlbuminGdl), 0);
  return roundToCents(serumAlbumin - ascitesAlbumin);
};

export const calculateTtkg = (
  urinePotassiumMeqL: number,
  serumPotassiumMeqL: number,
  serumOsmolalityMosmKg: number,
  urineOsmolalityMosmKg: number
) => {
  const urinePotassium = Math.max(clampNumber(urinePotassiumMeqL), 0);
  const serumPotassium = Math.max(clampNumber(serumPotassiumMeqL), 0.01);
  const serumOsmolality = Math.max(clampNumber(serumOsmolalityMosmKg), 0.01);
  const urineOsmolality = Math.max(clampNumber(urineOsmolalityMosmKg), 0.01);
  return roundToCents((urinePotassium / serumPotassium) * (serumOsmolality / urineOsmolality));
};

export const calculateAaGradient = (
  fio2Fraction: number,
  pao2MmHg: number,
  paco2MmHg: number,
  respiratoryQuotient = 0.8,
  atmosphericPressureMmHg = 760
) => {
  const fio2 = Math.max(clampNumber(fio2Fraction), 0);
  const pao2 = Math.max(clampNumber(pao2MmHg), 0);
  const paco2 = Math.max(clampNumber(paco2MmHg), 0);
  const rq = Math.max(clampNumber(respiratoryQuotient), 0.01);
  const patm = Math.max(clampNumber(atmosphericPressureMmHg), 47);
  const alveolarOxygen = fio2 * (patm - 47) - paco2 / rq;
  return {
    alveolarOxygen: roundToCents(alveolarOxygen),
    aaGradient: roundToCents(alveolarOxygen - pao2)
  };
};

export const calculatePao2Fio2Ratio = (pao2MmHg: number, fio2Fraction: number) => {
  const pao2 = Math.max(clampNumber(pao2MmHg), 0);
  const fio2 = Math.max(clampNumber(fio2Fraction), 0.01);
  return roundToCents(pao2 / fio2);
};

export const calculateMeanAirwayPressure = (
  pipMmHg: number,
  peepMmHg: number,
  inspiratoryTimeSec: number,
  respiratoryRateBpm: number
) => {
  const pip = Math.max(clampNumber(pipMmHg), 0);
  const peep = Math.max(clampNumber(peepMmHg), 0);
  const inspiratoryTime = Math.max(clampNumber(inspiratoryTimeSec), 0);
  const respiratoryRate = Math.max(clampNumber(respiratoryRateBpm), 0.01);
  const cycleTime = 60 / respiratoryRate;
  return roundToCents(((pip - peep) * (inspiratoryTime / cycleTime)) + peep);
};

export const calculateOxygenationIndex = (
  fio2Fraction: number,
  meanAirwayPressureMmHg: number,
  pao2MmHg: number
) => {
  const fio2 = Math.max(clampNumber(fio2Fraction), 0);
  const meanAirwayPressure = Math.max(clampNumber(meanAirwayPressureMmHg), 0);
  const pao2 = Math.max(clampNumber(pao2MmHg), 0.01);
  return roundToCents((fio2 * 100 * meanAirwayPressure) / pao2);
};

export const calculateDeadSpace = (paco2MmHg: number, etco2MmHg: number) => {
  const paco2 = Math.max(clampNumber(paco2MmHg), 0.01);
  const etco2 = Math.max(clampNumber(etco2MmHg), 0);
  return roundToCents(((paco2 - etco2) / paco2) * 100);
};

export const calculateRsbi = (respiratoryRateBpm: number, tidalVolumeLiters: number) => {
  const respiratoryRate = Math.max(clampNumber(respiratoryRateBpm), 0);
  const tidalVolume = Math.max(clampNumber(tidalVolumeLiters), 0.01);
  return roundToCents(respiratoryRate / tidalVolume);
};

export const calculateBodeIndex = (
  bmiValue: number,
  fev1PercentPredicted: number,
  dyspneaScore: number,
  walkDistanceMeters: number
) => {
  const bmi = Math.max(clampNumber(bmiValue), 0);
  const fev1Percent = Math.max(clampNumber(fev1PercentPredicted), 0);
  const dyspnea = Math.min(Math.max(Math.round(clampNumber(dyspneaScore)), 0), 4);
  const walkDistance = Math.max(clampNumber(walkDistanceMeters), 0);
  const bmiPoints = bmi <= 21 ? 1 : 0;
  const obstructionPoints = fev1Percent >= 65 ? 0 : fev1Percent >= 50 ? 1 : fev1Percent >= 36 ? 2 : 3;
  const dyspneaPoints = dyspnea <= 1 ? 0 : dyspnea === 2 ? 1 : dyspnea === 3 ? 2 : 3;
  const exercisePoints = walkDistance >= 350 ? 0 : walkDistance >= 250 ? 1 : walkDistance >= 150 ? 2 : 3;
  const score = bmiPoints + obstructionPoints + dyspneaPoints + exercisePoints;
  const survival = score <= 2 ? 80 : score <= 4 ? 67 : score <= 6 ? 57 : 18;
  return {
    score,
    bmiPoints,
    obstructionPoints,
    dyspneaPoints,
    exercisePoints,
    survival
  };
};

export const calculateCurb65 = (
  confusion: boolean,
  bunMgDl: number,
  respiratoryRateBpm: number,
  systolicMmHg: number,
  diastolicMmHg: number,
  ageYears: number
) => {
  const score = (confusion ? 1 : 0)
    + (Math.max(clampNumber(bunMgDl), 0) > 19 ? 1 : 0)
    + (Math.max(clampNumber(respiratoryRateBpm), 0) >= 30 ? 1 : 0)
    + (Math.max(clampNumber(systolicMmHg), 0) < 90 || Math.max(clampNumber(diastolicMmHg), 0) <= 60 ? 1 : 0)
    + (Math.max(clampNumber(ageYears), 0) >= 65 ? 1 : 0);
  const mortality = score <= 0 ? 0.6 : score === 1 ? 2.7 : score === 2 ? 6.8 : score === 3 ? 14 : 27.8;
  const disposition = score <= 1 ? "Treat as outpatient" : score === 2 ? "Consider hospitalization" : "Hospitalization required";
  return {
    score,
    mortality,
    disposition
  };
};

export const calculateFev1FvcRatio = (fev1Liters: number, fvcLiters: number, ageYears = 0) => {
  const fev1 = Math.max(clampNumber(fev1Liters), 0);
  const fvc = Math.max(clampNumber(fvcLiters), 0.01);
  const ratio = roundToCents((fev1 / fvc) * 100);
  const threshold = Math.max(clampNumber(ageYears), 0) >= 65 ? 65 : 70;
  let interpretation = ratio >= threshold ? "Normal ratio" : "Possible mild obstruction";
  if (ratio < threshold && fev1 >= fvc * 0.8) interpretation = "Possible mild obstruction";
  else if (ratio < threshold && fev1 >= fvc * 0.5) interpretation = "Moderate obstruction";
  else if (ratio < threshold && fev1 >= fvc * 0.3) interpretation = "Severe obstruction";
  else if (ratio < threshold) interpretation = "Very severe obstruction";
  return {
    ratio,
    threshold,
    interpretation
  };
};

export const calculateEndotrachealTubeSize = (ageYears: number, cuffed: boolean) => {
  const age = Math.max(clampNumber(ageYears), 0);
  const uncuffedSize = roundToCents(age / 4 + 4);
  const cuffedSize = roundToCents(age / 4 + 3.5);
  const recommendedSize = cuffed ? cuffedSize : uncuffedSize;
  return {
    uncuffedSize,
    cuffedSize,
    recommendedSize,
    estimatedDepthCm: roundToCents(recommendedSize * 3)
  };
};

export const calculateLungCapacity = (irvLiters: number, tidalVolumeLiters: number, ervLiters: number, rvLiters: number) => {
  const irv = Math.max(clampNumber(irvLiters), 0);
  const tv = Math.max(clampNumber(tidalVolumeLiters), 0);
  const erv = Math.max(clampNumber(ervLiters), 0);
  const rv = Math.max(clampNumber(rvLiters), 0);
  return {
    totalLungCapacity: roundToCents(irv + tv + erv + rv),
    vitalCapacity: roundToCents(irv + tv + erv),
    inspiratoryCapacity: roundToCents(irv + tv),
    functionalResidualCapacity: roundToCents(erv + rv)
  };
};

export const calculateQpQs = (pulmonaryVeinO2: number, mixedVenousO2: number, pulmonaryArteryO2: number) => {
  const pulmonaryVein = Math.max(clampNumber(pulmonaryVeinO2), 0.01);
  const mixedVenous = Math.max(clampNumber(mixedVenousO2), 0);
  const pulmonaryArtery = Math.max(clampNumber(pulmonaryArteryO2), 0);
  const denominator = Math.max(pulmonaryVein - pulmonaryArtery, 0.01);
  const ratio = roundToCents((pulmonaryVein - mixedVenous) / denominator);
  const direction = ratio > 1 ? "Left-to-right shunt" : ratio < 1 ? "Right-to-left shunt" : "No shunt";
  return {
    ratio,
    direction
  };
};

const getBodyWaterFactor = (category: string) => {
  switch (String(category || "adult-male")) {
    case "child":
    case "adult-male":
      return 0.6;
    case "adult-female":
    case "elderly-male":
      return 0.5;
    case "elderly-female":
      return 0.45;
    default:
      return 0.6;
  }
};

export const calculateCerebralPerfusionPressure = (mapMmHg: number, icpMmHg: number) => {
  const map = Math.max(clampNumber(mapMmHg), 0);
  const icp = Math.max(clampNumber(icpMmHg), 0);
  return roundToCents(map - icp);
};

export const calculateUrineAnionGap = (urineSodiumMeqL: number, urinePotassiumMeqL: number, urineChlorideMeqL: number) => {
  const sodium = Math.max(clampNumber(urineSodiumMeqL), 0);
  const potassium = Math.max(clampNumber(urinePotassiumMeqL), 0);
  const chloride = Math.max(clampNumber(urineChlorideMeqL), 0);
  return roundToCents(sodium + potassium - chloride);
};

export const calculateCorrectedSodium = (serumSodiumMeqL: number, glucoseMgDl: number) => {
  const sodium = Math.max(clampNumber(serumSodiumMeqL), 0);
  const glucose = clampNumber(glucoseMgDl);
  return {
    correctedSodium: roundToCents(sodium + 0.024 * (glucose - 100)),
    correctedSodiumLegacy: roundToCents(sodium + 0.016 * (glucose - 100))
  };
};

export const calculateSodiumDeficit = (category: string, weightKg: number, serumSodiumMeqL: number, desiredSodiumMeqL: number) => {
  const weight = Math.max(clampNumber(weightKg), 0);
  const serumSodium = Math.max(clampNumber(serumSodiumMeqL), 0);
  const desiredSodium = Math.max(clampNumber(desiredSodiumMeqL), 0);
  const totalBodyWater = weight * getBodyWaterFactor(category);
  return {
    totalBodyWater: roundToCents(totalBodyWater),
    sodiumDeficit: roundToCents(totalBodyWater * Math.max(desiredSodium - serumSodium, 0))
  };
};

export const calculateWaterDeficit = (category: string, weightKg: number, serumSodiumMeqL: number, desiredSodiumMeqL: number) => {
  const weight = Math.max(clampNumber(weightKg), 0);
  const serumSodium = Math.max(clampNumber(serumSodiumMeqL), 0);
  const desiredSodium = Math.max(clampNumber(desiredSodiumMeqL), 0.01);
  const totalBodyWater = weight * getBodyWaterFactor(category);
  return {
    totalBodyWater: roundToCents(totalBodyWater),
    waterDeficitLiters: roundToCents(totalBodyWater * Math.max(serumSodium / desiredSodium - 1, 0))
  };
};

export const calculateBloodPhFromBicarbonate = (bicarbonateMeqL: number, carbonDioxideMmHg: number) => {
  const bicarbonate = Math.max(clampNumber(bicarbonateMeqL), 0.01);
  const carbonDioxide = Math.max(clampNumber(carbonDioxideMmHg), 0.01);
  return roundToCents(6.1 + Math.log10(bicarbonate / (0.03 * carbonDioxide)));
};

export const calculateBicarbonateDeficit = (weightKg: number, measuredBicarbonateMeqL: number, desiredBicarbonateMeqL: number, distributionFactor = 0.5) => {
  const weight = Math.max(clampNumber(weightKg), 0);
  const measured = Math.max(clampNumber(measuredBicarbonateMeqL), 0);
  const desired = Math.max(clampNumber(desiredBicarbonateMeqL), 0);
  const factor = Math.max(clampNumber(distributionFactor), 0);
  return roundToCents(weight * factor * Math.max(desired - measured, 0));
};

export const calculateCorrectedMagnesium = (serumMagnesiumMmolL: number, albuminGPerL: number) => {
  const magnesium = Math.max(clampNumber(serumMagnesiumMmolL), 0);
  const albumin = Math.max(clampNumber(albuminGPerL), 0);
  return {
    correctedMagnesium: roundToCents(magnesium + 0.005 * (40 - albumin)),
    albuminAdjustment: roundToCents(0.005 * (40 - albumin))
  };
};

export const calculateWintersFormula = (bicarbonateMeqL: number) => {
  const bicarbonate = Math.max(clampNumber(bicarbonateMeqL), 0);
  const expected = 1.5 * bicarbonate + 8;
  return {
    expectedPco2: roundToCents(expected),
    lowerRange: roundToCents(expected - 2),
    upperRange: roundToCents(expected + 2)
  };
};

export const calculateAcidBaseProfile = (
  ph: number,
  pco2MmHg: number,
  bicarbonateMeqL: number,
  sodiumMeqL: number,
  chlorideMeqL: number
) => {
  const safePh = clampNumber(ph);
  const pco2 = Math.max(clampNumber(pco2MmHg), 0);
  const bicarbonate = Math.max(clampNumber(bicarbonateMeqL), 0);
  const sodium = Math.max(clampNumber(sodiumMeqL), 0);
  const chloride = Math.max(clampNumber(chlorideMeqL), 0);
  const anionGap = roundToCents(sodium - chloride - bicarbonate);
  const acidemia = safePh < 7.35;
  const alkalemia = safePh > 7.45;
  let disorder = "Mixed / near-normal acid-base status";

  if (acidemia) {
    if (bicarbonate < 22 && pco2 <= 45) disorder = "Primary metabolic acidosis";
    else if (pco2 > 45 && bicarbonate >= 22) disorder = "Primary respiratory acidosis";
    else if (bicarbonate < 22 && pco2 > 45) disorder = "Mixed metabolic and respiratory acidosis";
  } else if (alkalemia) {
    if (bicarbonate > 26 && pco2 >= 35) disorder = "Primary metabolic alkalosis";
    else if (pco2 < 35 && bicarbonate <= 26) disorder = "Primary respiratory alkalosis";
    else if (bicarbonate > 26 && pco2 < 35) disorder = "Mixed metabolic and respiratory alkalosis";
  } else {
    if (bicarbonate < 22 && pco2 < 35) disorder = "Compensated metabolic acidosis";
    else if (bicarbonate > 26 && pco2 > 45) disorder = "Compensated respiratory acidosis or metabolic alkalosis";
  }

  return {
    ph: roundToCents(safePh),
    anionGap,
    disorder
  };
};

export const calculateSodiumChangeHypertriglyceridemia = (measuredSodiumMeqL: number, triglyceridesMgDl: number) => {
  const measuredSodium = Math.max(clampNumber(measuredSodiumMeqL), 0);
  const triglycerides = Math.max(clampNumber(triglyceridesMgDl), 0);
  const sodiumChange = roundToCents(triglycerides * 0.002);
  return {
    sodiumChange,
    correctedSodium: roundToCents(measuredSodium + sodiumChange)
  };
};

export const calculateTotalBodyWater = (
  sex: "male" | "female",
  ageYears: number,
  heightCm: number,
  weightKg: number
) => {
  const age = Math.max(clampNumber(ageYears), 0);
  const height = Math.max(clampNumber(heightCm), 0);
  const weight = Math.max(clampNumber(weightKg), 0);
  const liters = sex === "female"
    ? -2.097 + 0.1069 * height + 0.2466 * weight
    : 2.447 - 0.09156 * age + 0.1074 * height + 0.3362 * weight;
  const volumeLiters = roundToCents(liters);
  const weightKgWater = roundToCents(volumeLiters);
  const bodyWeightPercent = weight ? roundToCents((weightKgWater / weight) * 100) : 0;
  return {
    totalBodyWaterLiters: volumeLiters,
    totalBodyWaterKg: weightKgWater,
    percentageOfBodyWeight: bodyWeightPercent
  };
};

export const calculateSodiumCorrectionRate = (
  category: string,
  weightKg: number,
  serumSodiumMeqL: number,
  fluidSodiumMeqL: number,
  aimedChangePerHour: number
) => {
  const weight = Math.max(clampNumber(weightKg), 0);
  const serumSodium = Math.max(clampNumber(serumSodiumMeqL), 0);
  const fluidSodium = clampNumber(fluidSodiumMeqL);
  const aimedChange = Math.max(clampNumber(aimedChangePerHour), 0);
  const totalBodyWater = weight * getBodyWaterFactor(category);
  const deltaPerLiter = (fluidSodium - serumSodium) / Math.max(totalBodyWater + 1, 0.01);
  const flowRate = Math.abs(deltaPerLiter) > 0.0001
    ? (1000 * aimedChange) / Math.abs(deltaPerLiter)
    : 0;

  return {
    totalBodyWater: roundToCents(totalBodyWater),
    serumChangePerLiter: roundToCents(deltaPerLiter),
    flowRateMlHr: roundToCents(flowRate)
  };
};

export const calculatePaceMinutes = (distance: number, minutes: number, seconds = 0) => {
  const totalMinutes = Math.max(clampNumber(minutes), 0) + Math.max(clampNumber(seconds), 0) / 60;
  const unitDistance = Math.max(clampNumber(distance), 0);
  return unitDistance ? roundToCents(totalMinutes / unitDistance) : 0;
};

export const calculateHeartRateTarget = (age: number, restingRate: number, intensityPercent: number) => {
  const maxRate = 220 - Math.max(clampNumber(age), 0);
  return Math.round((maxRate - Math.max(clampNumber(restingRate), 0)) * (Math.max(clampNumber(intensityPercent), 0) / 100) + Math.max(clampNumber(restingRate), 0));
};

export const calculateHeartRateCalories = (
  age: number,
  sex: "male" | "female",
  weightKg: number,
  heartRate: number,
  durationMinutes: number
) => {
  const safeAge = Math.max(clampNumber(age), 0);
  const safeWeight = Math.max(clampNumber(weightKg), 0);
  const safeHeartRate = Math.max(clampNumber(heartRate), 0);
  const safeDuration = Math.max(clampNumber(durationMinutes), 0);
  const caloriesPerMinute = sex === "female"
    ? (-20.4022 + 0.4472 * safeHeartRate - 0.1263 * safeWeight + 0.074 * safeAge) / 4.184
    : (-55.0969 + 0.6309 * safeHeartRate + 0.1988 * safeWeight + 0.2017 * safeAge) / 4.184;
  const safeCaloriesPerMinute = Math.max(caloriesPerMinute, 0);
  return {
    caloriesPerMinute: roundToCents(safeCaloriesPerMinute),
    caloriesPerHour: roundToCents(safeCaloriesPerMinute * 60),
    totalCalories: roundToCents(safeCaloriesPerMinute * safeDuration)
  };
};

export const calculateMetCalories = (weightKg: number, met: number, durationMinutes: number) => {
  const safeWeight = Math.max(clampNumber(weightKg), 0);
  const safeMet = Math.max(clampNumber(met), 0);
  const safeDuration = Math.max(clampNumber(durationMinutes), 0);
  const caloriesPerMinute = safeMet * 3.5 * safeWeight / 200;
  return {
    caloriesPerMinute: roundToCents(caloriesPerMinute),
    caloriesPerHour: roundToCents(caloriesPerMinute * 60),
    totalCalories: roundToCents(caloriesPerMinute * safeDuration)
  };
};

export const calculateCooperVo2Max = (distanceMeters: number) => {
  const safeDistance = Math.max(clampNumber(distanceMeters), 0);
  const vo2Max = (safeDistance - 504.9) / 44.73;
  return {
    vo2Max: roundToCents(vo2Max),
    classification: vo2Max < 35 ? "Below average" : vo2Max < 45 ? "Average" : vo2Max < 55 ? "Above average" : "Excellent"
  };
};

export const calculateOneRepMax = (weight: number, reps: number) =>
  roundToCents(Math.max(clampNumber(weight), 0) * (1 + Math.max(clampNumber(reps), 0) / 30));

export const calculateTipSplit = (bill: number, tipPercent: number, people = 1) => {
  const subtotal = Math.max(clampNumber(bill), 0);
  const tip = percentOf(subtotal, Math.max(clampNumber(tipPercent), 0));
  const count = Math.max(Math.round(clampNumber(people, 1)), 1);
  return {
    tip,
    total: roundToCents(subtotal + tip),
    perPerson: roundToCents((subtotal + tip) / count)
  };
};

const romanMap: Array<[number, string]> = [
  [1000, "M"],
  [900, "CM"],
  [500, "D"],
  [400, "CD"],
  [100, "C"],
  [90, "XC"],
  [50, "L"],
  [40, "XL"],
  [10, "X"],
  [9, "IX"],
  [5, "V"],
  [4, "IV"],
  [1, "I"]
];

export const toRoman = (input: number) => {
  let value = Math.min(Math.max(Math.floor(clampNumber(input)), 1), 3999);
  let output = "";
  for (const [number, symbol] of romanMap) {
    while (value >= number) {
      output += symbol;
      value -= number;
    }
  }
  return output;
};

export const fromRoman = (input: string) => {
  let value = 0;
  let remaining = String(input || "").toUpperCase();
  for (const [number, symbol] of romanMap) {
    while (remaining.startsWith(symbol)) {
      value += number;
      remaining = remaining.slice(symbol.length);
    }
  }
  return value;
};

export const factorial = (input: number) => {
  const n = Math.min(Math.max(Math.floor(clampNumber(input)), 0), 170);
  let value = 1;
  for (let i = 2; i <= n; i += 1) value *= i;
  return value;
};

export const gcd = (a: number, b: number): number => {
  let x = Math.abs(Math.round(clampNumber(a)));
  let y = Math.abs(Math.round(clampNumber(b)));
  while (y) [x, y] = [y, x % y];
  return x || 1;
};

export const addFractions = (aNum: number, aDen: number, bNum: number, bDen: number) => {
  const den1 = clampNumber(aDen) || 1;
  const den2 = clampNumber(bDen) || 1;
  const numerator = clampNumber(aNum) * den2 + clampNumber(bNum) * den1;
  const denominator = den1 * den2;
  const divisor = gcd(numerator, denominator);
  return {
    numerator: numerator / divisor,
    denominator: denominator / divisor
  };
};

export const calculateStatisticsValues = (values: number[]) => {
  const data = values.map((value) => clampNumber(value)).filter((value) => Number.isFinite(value)).sort((a, b) => a - b);
  const count = data.length;
  const sum = data.reduce((total, value) => total + value, 0);
  const mean = count ? sum / count : 0;
  const median = count ? (data[Math.floor((count - 1) / 2)] + data[Math.ceil((count - 1) / 2)]) / 2 : 0;
  const variance = count ? data.reduce((total, value) => total + (value - mean) ** 2, 0) / count : 0;
  return {
    count,
    sum: roundToCents(sum),
    mean: roundToCents(mean),
    median: roundToCents(median),
    standardDeviation: roundToCents(Math.sqrt(variance))
  };
};

export const calculateProbabilityAtLeastOne = (probabilityPercent: number, trials: number) => {
  const probability = Math.min(Math.max(clampNumber(probabilityPercent) / 100, 0), 1);
  const count = Math.max(Math.round(clampNumber(trials)), 0);
  return roundToCents((1 - (1 - probability) ** count) * 100);
};

export const calculateCombination = (n: number, r: number) => {
  const total = Math.max(Math.floor(clampNumber(n)), 0);
  const chosen = Math.min(Math.max(Math.floor(clampNumber(r)), 0), total);
  return factorial(total) / (factorial(chosen) * factorial(total - chosen));
};

export const calculatePermutation = (n: number, r: number) => {
  const total = Math.max(Math.floor(clampNumber(n)), 0);
  const chosen = Math.min(Math.max(Math.floor(clampNumber(r)), 0), total);
  return factorial(total) / factorial(total - chosen);
};

export const solveQuadratic = (a: number, b: number, c: number) => {
  const aa = clampNumber(a);
  const bb = clampNumber(b);
  const cc = clampNumber(c);
  const discriminant = bb * bb - 4 * aa * cc;
  if (!aa || discriminant < 0) return { discriminant, roots: [] as number[] };
  const sqrt = Math.sqrt(discriminant);
  return {
    discriminant,
    roots: [roundToCents((-bb + sqrt) / (2 * aa)), roundToCents((-bb - sqrt) / (2 * aa))]
  };
};

export const calculateOhms = ({ voltage, current, resistance }: { voltage?: number; current?: number; resistance?: number }) => {
  const v = clampNumber(voltage ?? 0);
  const i = clampNumber(current ?? 0);
  const r = clampNumber(resistance ?? 0);
  const nextVoltage = v || i * r;
  const nextCurrent = i || (r ? nextVoltage / r : 0);
  const nextResistance = r || (nextCurrent ? nextVoltage / nextCurrent : 0);
  return {
    voltage: roundToCents(nextVoltage),
    current: roundToCents(nextCurrent),
    resistance: roundToCents(nextResistance),
    power: roundToCents(nextVoltage * nextCurrent)
  };
};

export const calculateDensityValue = (mass: number, volume: number) => {
  const safeVolume = clampNumber(volume);
  return safeVolume ? roundToCents(clampNumber(mass) / safeVolume) : 0;
};

export const calculateSpeedValue = (distance: number, time: number) => {
  const safeTime = clampNumber(time);
  return safeTime ? roundToCents(clampNumber(distance) / safeTime) : 0;
};

export const calculateHalfLifeValue = (initial: number, elapsedTime: number, halfLife: number) => {
  const safeHalfLife = Math.max(clampNumber(halfLife), 0);
  if (!safeHalfLife) return Math.max(clampNumber(initial), 0);
  return roundToCents(Math.max(clampNumber(initial), 0) * 0.5 ** (Math.max(clampNumber(elapsedTime), 0) / safeHalfLife));
};

export const calculateMileageValue = (distances: number[], rates: number[]) => {
  const rows = distances.map((distance, index) => {
    const total = Math.max(clampNumber(distance), 0) * Math.max(clampNumber(rates[index]), 0);
    return roundToCents(total);
  });
  return {
    totalDistance: roundToCents(distances.reduce((sum, distance) => sum + Math.max(clampNumber(distance), 0), 0)),
    total: roundToCents(rows.reduce((sum, value) => sum + value, 0)),
    rows
  };
};
