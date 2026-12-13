import type { CalculatorConfig, CalculatorField, CalculatorItem } from "./calculators";
import { buildProfessionalSections } from "./calculatorProfessionalContent.ts";

export type CalculatorFaq = {
  question: string;
  answer: string;
};

export type CalculatorArticleSubSection = {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
};

export type CalculatorArticleSection = {
  id?: string;
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
  links?: { label: string; href: string; description: string }[];
  subSections?: CalculatorArticleSubSection[];
};

export type CalculatorPageContent = {
  seoTitle: string;
  seoDescription: string;
  sections: CalculatorArticleSection[];
  faqs: CalculatorFaq[];
  faqIntro: string;
  relatedCalculators: CalculatorItem[];
  faqSchema: Record<string, unknown>;
};

const formatLabel = (value: string) =>
  value
    .replace(/\s+/g, " ")
    .replace(/\busa\b/gi, "USA")
    .trim();

const flattenFields = (config: CalculatorConfig) => [
  ...config.fields,
  ...(config.sections || []).flatMap((section) => section.fields)
];

const describeField = (field: CalculatorField) => {
  const label = formatLabel(field.label);
  const suffix = field.suffix ? ` ${field.suffix}` : "";
  if (field.type === "select") {
    const choices = (field.options || []).map((option) => option.label).slice(0, 4).join(", ");
    return `${label} lets you choose the scenario that matches your case${choices ? `, such as ${choices}` : ""}.`;
  }
  if (field.type === "date") {
    return `${label} is the date reference the calculator uses to count time, compare periods, or anchor the estimate.`;
  }
  if (field.type === "checkbox") {
    return `${label} turns an optional assumption on or off so you can compare the effect without changing the rest of the inputs.`;
  }
  return `${label} is the number you enter for the calculation${suffix ? `, shown in ${suffix.trim()}` : ""}.`;
};

const purposeByMode: Record<string, string> = {
  loan: "loan payment, payoff, and borrowing cost estimates",
  "auto-loan": "vehicle financing, trade-in, and payment estimates",
  retirement: "retirement savings, income, and funding gap projections",
  growth: "investment growth and contribution projections",
  stock: "stock profit, ROI, commission, and break-even selling price estimates",
  "income-tax": "income tax, withholding, and after-tax income estimates",
  "sales-tax": "sales tax and invoice total estimates",
  tax: "taxable amount, tax due, and after-tax total estimates",
  debt: "debt payoff, consolidation, and repayment estimates",
  budget: "income, spending, savings, and cash-flow estimates",
  salary: "gross pay, deductions, and take-home pay estimates",
  calorie: "calorie, nutrition, and energy-use estimates",
  "body-fat": "body composition estimates",
  "body-surface": "body surface area estimates",
  "body-weight": "body weight and target range estimates",
  pace: "running, walking, or race pace estimates",
  "heart-rate": "target heart rate estimates",
  "one-rep-max": "strength and training-load estimates",
  bac: "blood alcohol concentration estimates",
  gfr: "kidney function screening estimates",
  subnet: "IP range and network segmentation estimates",
  statistics: "summary statistics and descriptive data estimates",
  probability: "chance and outcome estimates",
  "sample-size": "survey and study sizing estimates",
  geometry: "area, volume, and dimension estimates",
  construction: "material quantity and project input estimates",
  science: "engineering or technical formula estimates",
  force: "force, mass, and acceleration estimates",
  acceleration: "acceleration estimates from motion or force inputs",
  "kinetic-energy": "kinetic energy estimates from mass and velocity",
  "normal-force": "normal force estimates on flat or inclined surfaces",
  "carbon-footprint": "carbon footprint and emissions estimates",
  "water-footprint": "water-use and footprint estimates",
  "recycling-rate": "waste recovery and recycling rate estimates",
  "tree-carbon-offset": "tree-based carbon offset estimates",
  conversion: "unit or format conversion estimates",
  date: "age, duration, date interval, and time-based calculations",
  sleep: "bedtime and sleep-cycle estimates",
  tip: "tip, split-bill, and dining total estimates",
  roman: "Roman numeral conversion",
  base64: "Base64 encoding and decoding",
  "url-codec": "URL encoding and decoding",
  time: "time span, duration, and schedule estimates",
  gpa: "GPA and grade planning estimates",
  fraction: "fraction arithmetic and ratio estimates",
  quadratic: "quadratic root estimates",
  generator: "generated values for random or utility tasks",
  rounding: "rounding and display precision",
  "long-division": "quotient and remainder results",
  matrix: "2x2 matrix determinant and invertibility estimates",
  golf: "golf handicap planning estimates"
};

const whoUsesByCategory: Record<string, string[]> = {
  Financial: [
    "Individuals comparing borrowing, repayment, savings, or retirement scenarios",
    "Freelancers and business owners preparing quotes, budgets, or client conversations",
    "Finance, payroll, or operations teams that need a quick planning estimate before final review",
    "Students learning how financial formulas behave when rates, terms, or cash flow change"
  ],
  "Fitness & Health": [
    "People tracking personal wellness, training, or nutrition planning",
    "Coaches and trainers preparing rough baseline estimates",
    "Students learning how common health formulas are structured",
    "Anyone comparing assumptions before using a more detailed medical or coaching workflow"
  ],
  Math: [
    "Students checking homework steps or formula setup",
    "Teachers building examples and quick classroom references",
    "Analysts or office teams who need a fast formula check",
    "Anyone who wants a quick sanity check before reusing a number elsewhere"
  ],
  Other: [
    "Shoppers, office teams, and households handling everyday planning tasks",
    "Students and professionals checking dates, time, conversions, or utility formulas",
    "Operations teams documenting estimates before sharing them",
    "People who want a quick answer before opening a more specialized tool"
  ]
};

const modeSpecificUsers: Array<{ pattern: RegExp; users: string[] }> = [
  { pattern: /mortgage|loan|lease|heloc|refinance|debt|credit/i, users: ["Borrowers comparing financing options", "Lenders, brokers, or advisors preparing scenario reviews", "Home buyers or vehicle buyers planning affordability"] },
  { pattern: /retirement|401k|ira|pension|social-security/i, users: ["Long-term savers planning retirement contributions", "Advisors discussing retirement income scenarios", "Employees comparing savings goals and expected income replacement"] },
  { pattern: /tax|vat|paycheck|salary/i, users: ["Employees checking pay scenarios", "Small businesses reviewing tax-sensitive totals", "Accountants or bookkeepers preparing rough pre-review estimates"] },
  { pattern: /bmi|calorie|macro|protein|body|pace|heart-rate|gfr|bac/i, users: ["Individuals tracking personal health metrics", "Coaches creating rough planning ranges", "Students learning health-related formulas"] },
  { pattern: /subnet|voltage|resistor|ohms|bandwidth|base64|url|matrix/i, users: ["Developers, IT teams, or engineers checking technical values", "Students learning technical formulas", "Operations teams documenting inputs and outputs clearly"] }
];

const scenarioByMode: Record<string, string[]> = {
  loan: [
    "when you want to compare a shorter term against a lower monthly payment",
    "before sending a financing estimate to a client, lender, or family member",
    "when extra monthly payments might shorten payoff time and reduce interest"
  ],
  retirement: [
    "when you are setting a monthly savings target for long-term planning",
    "when you want to compare retirement ages, inflation assumptions, and income goals",
    "before discussing a retirement strategy with an advisor or your household"
  ],
  growth: [
    "when you want to compare different contribution amounts over time",
    "before deciding whether a savings goal is realistic at a given return rate",
    "when inflation or tax drag changes the real value of the projection"
  ],
  stock: [
    "when you want to compare buying cost with expected selling proceeds",
    "before estimating whether commission costs materially reduce a stock trade's profit",
    "when you need a quick break-even selling price before documenting an investment scenario"
  ],
  "income-tax": [
    "when you want to estimate withholding or compare pre-tax and after-tax income",
    "before budgeting around a salary offer, bonus, or deduction change",
    "when you need a rough check before using official filing rules"
  ],
  "sales-tax": [
    "when you need to check a receipt, quote, or invoice total quickly",
    "before pricing a product or comparing tax-inclusive and tax-exclusive totals",
    "when you want to understand how a tax rate changes the final amount"
  ],
  salary: [
    "when you are comparing hourly, monthly, and annual compensation",
    "before accepting a job offer or revising staffing costs",
    "when deductions and benefits materially change take-home pay"
  ]
};

const formulaByMode: Record<string, string> = {
  loan: "The calculator uses standard amortization logic, which combines loan amount, periodic interest rate, and repayment term to estimate a payment and split each period into interest and principal.",
  "auto-loan": "The calculator combines price, down payment, trade-in, taxes, fees, and financing rate to estimate the amount financed and the periodic payment.",
  retirement: "The projection typically compounds savings over time, adds contributions, adjusts a target income for inflation, and compares the final balance with a withdrawal-based retirement target.",
  growth: "The estimate usually starts with a base amount, adds ongoing contributions, and compounds returns across the selected timeline and compounding frequency.",
  stock: "The calculator multiplies share count by buying and selling prices, adds buying commissions, subtracts selling commissions, and then compares net selling value with net buying cost to estimate profit, ROI, and break-even selling price.",
  "income-tax": "The estimate usually starts with income, then applies deductions, credits, and tax-rate assumptions to show a rough tax burden and after-tax amount.",
  "sales-tax": "The result is based on a percentage added to or backed out of a starting amount to show pre-tax and post-tax totals.",
  tax: "The calculator applies the selected tax rates and supporting assumptions to estimate the amount due, effective rate, or after-tax total.",
  salary: "The calculator converts pay periods into annualized pay, then backs out deduction and withholding assumptions to estimate net income.",
  debt: "The estimate compares balances, rates, and payment assumptions to show payoff time, total cost, and the effect of extra payments.",
  calorie: "The formula uses body data and activity assumptions to estimate energy needs, then adapts that estimate for maintenance, loss, or gain scenarios.",
  subnet: "The calculator converts an IP address and prefix length into ranges, masks, host counts, and network boundaries.",
  matrix: "The matrix result is based on the determinant of a 2x2 matrix, calculated as ad minus bc.",
  "long-division": "The result divides the dividend by the divisor to show quotient, remainder, and decimal form.",
  quadratic: "The formula applies the quadratic formula to estimate roots from the coefficients you enter.",
  base64: "The tool converts text into a Base64 string or reverses that encoding when the input is valid.",
  "url-codec": "The tool percent-encodes reserved URL characters or decodes them back into readable text.",
  roman: "The conversion follows standard Roman numeral rules for common modern notation."
};

const professionalNoteByCategory: Record<string, string> = {
  Financial: "If the result affects borrowing, taxes, payroll, compliance, investment decisions, or a signed agreement, verify it with official documents or a qualified professional.",
  "Fitness & Health": "If the result could influence medical, nutrition, pregnancy, or treatment decisions, use it as an educational estimate and verify it with a qualified clinician or specialist.",
  Math: "If the result will be used in a formal model, report, grade, or downstream calculation, verify the formula, units, and rounding rules before relying on it.",
  Other: "If the result affects contracts, regulated work, engineering safety, code compliance, or an important operational decision, verify the final numbers with the relevant standard or expert."
};

const professionalNoteForCategory = (category: string) =>
  professionalNoteByCategory[category] || professionalNoteByCategory.Other;

const pickSpecificUsers = (item: CalculatorItem) => {
  const matched = modeSpecificUsers.find((entry) => entry.pattern.test(item.slug) || entry.pattern.test(item.name));
  return matched?.users || whoUsesByCategory[item.category] || whoUsesByCategory.Other;
};

const buildRelatedCalculators = (item: CalculatorItem, allItems: CalculatorItem[]) => {
  const fromPreferredSlugs = (preferredSlugs: string[], fallbackPattern?: RegExp) => {
    const preferred = preferredSlugs
      .map((slug) => allItems.find((candidate) => candidate.slug === slug))
      .filter((candidate): candidate is CalculatorItem => Boolean(candidate) && candidate.slug !== item.slug)
      .slice(0, 3);
    if (preferred.length >= 3 || !fallbackPattern) return preferred;
    const existing = new Set(preferred.map((candidate) => candidate.slug));
    const fallback = allItems
      .filter((candidate) => candidate.slug !== item.slug && !existing.has(candidate.slug) && fallbackPattern.test(candidate.slug))
      .slice(0, 3 - preferred.length);
    return [...preferred, ...fallback];
  };

  if (/pulse-pressure/i.test(item.slug)) {
    const preferredSlugs = [
      "blood-pressure-calculator",
      "mean-arterial-pressure-calculator",
      "shock-index-calculator",
      "cardiac-output-calculator",
      "cardiac-index-calculator"
    ];
    return preferredSlugs
      .map((slug) => allItems.find((candidate) => candidate.slug === slug))
      .filter((candidate): candidate is CalculatorItem => Boolean(candidate))
      .slice(0, 3);
  }

  if (/mean-arterial-pressure|blood-pressure/i.test(item.slug)) {
    const preferredSlugs = [
      "pulse-pressure-calculator",
      "blood-pressure-calculator",
      "mean-arterial-pressure-calculator",
      "shock-index-calculator"
    ].filter((slug) => slug !== item.slug);
    return preferredSlugs
      .map((slug) => allItems.find((candidate) => candidate.slug === slug))
      .filter((candidate): candidate is CalculatorItem => Boolean(candidate))
      .slice(0, 3);
  }

  if (isRealEstateCalculator(item)) {
    return fromPreferredSlugs([
      "mortgage-calculator",
      "rental-property-calculator",
      "rent-vs-buy-calculator",
      "house-affordability-calculator",
      "roi-calculator"
    ], /mortgage|rent|property|roi|affordability|loan/i);
  }

  if (isRecipeCalculator(item)) {
    return fromPreferredSlugs([
      "recipe-scaler",
      "meal-calorie-calculator",
      "calorie-calculator",
      "grocery-calculator",
      "serving-size-calculator"
    ], /recipe|meal|calorie|grocery|serving|ingredient/i);
  }

  if (isEverydaySpendingCalculator(item)) {
    return fromPreferredSlugs([
      "discount-calculator",
      "sales-tax-calculator",
      "tip-calculator",
      "budget-calculator",
      "unit-price-calculator"
    ], /discount|tax|tip|budget|price|cost|grocery/i);
  }

  if (isConversionCalculator(item)) {
    return fromPreferredSlugs([
      "temperature-converter",
      "currency-calculator",
      "height-converter",
      "unit-converter",
      "roman-numeral-converter"
    ], /converter|conversion|currency|temperature|unit|height|roman|shoe/i);
  }

  if (isGeneratorCalculator(item)) {
    return fromPreferredSlugs([
      "password-generator",
      "random-number-generator",
      "coin-flipper-calculator",
      "password-combination-calculator",
      "dice-calculator"
    ], /password|random|generator|dice|coin/i);
  }

  if (isEntertainmentCalculator(item)) {
    return fromPreferredSlugs([
      "love-calculator",
      "random-number-generator",
      "coin-flipper-calculator",
      "compatibility-calculator",
      "friendship-calculator"
    ], /love|compatibility|friendship|random|coin|generator/i);
  }

  const sameCategory = allItems.filter((candidate) => candidate.slug !== item.slug && candidate.category === item.category);
  return sameCategory.slice(0, 3);
};

const formatFieldExample = (field: CalculatorField) => {
  const label = formatLabel(field.label);
  if (field.type === "select") {
    const firstChoice = field.options?.[0]?.label || "the matching option";
    return `Choose ${firstChoice.toLowerCase()} in ${label} when it best matches your situation.`;
  }
  if (field.type === "date") {
    return `For ${label}, enter the exact date you want the calculation to use as its reference point.`;
  }
  if (field.type === "checkbox") {
    return `Turn ${label} on only when that assumption actually applies to your case.`;
  }
  const value = field.defaultValue !== undefined && field.defaultValue !== "" ? String(field.defaultValue) : "a realistic value";
  return `For ${label}, a practical example would be ${value}${field.suffix ? ` ${field.suffix}` : ""}, as long as that reflects your real scenario.`;
};

const joinLabels = (values: string[]) => {
  if (values.length <= 1) return values[0] || "";
  if (values.length === 2) return `${values[0]} and ${values[1]}`;
  return `${values.slice(0, -1).join(", ")}, and ${values[values.length - 1]}`;
};

const seoTitleOverrides: Record<string, string> = {
  "hat-size-calculator": "Hat Size Calculator | Convert Circumference to US & UK Sizes",
  "headphone-power-calculator": "Headphone Power Calculator | Voltage, Current & Amp Headroom",
  "helium-balloons-calculator": "Helium Balloon Calculator | Lift, Gas Volume & Balloon Count",
  "hexagon-quilt-calculator": "Hexagon Quilt Calculator | Piece Count, Cut Size & Fabric",
  "hot-tub-cost-calculator": "Hot Tub Cost Calculator | Daily, Monthly & Annual Electricity",
  "hours-minutes-calculator": "Hours and Minutes Calculator | Add, Subtract & Convert Time",
  "cleaning-cost-calculator": "House Cleaning Cost Calculator | Hourly, Area & Room Quotes",
  "how-many-tables-calculator": "How Many Tables Calculator | Seats, Table Count & Required Size",
  "jacket-size-calculator": "Jacket Size Calculator | Men's & Women's US and EU Charts",
  "jeans-size-calculator": "Jeans Size Calculator | Waist, Inseam & International Charts",
  "keystrokes-per-hour-calculator": "Keystrokes per Hour Calculator | Convert WPM, KPM & KPH",
  "korean-age-calculator": "Korean Age Calculator | Traditional, Calendar & Official Age",
  "lead-time-calculator": "Lead Time Calculator | Manufacturing, Order & Supply Chain",
  // ── Finance ──
  "mortgage-calculator": "Mortgage Calculator | Estimate Monthly Payments, Interest, Taxes &",
  "loan-calculator": "Loan Calculator | Estimate Monthly Payments, Interest & Total Loan",
  "auto-loan-calculator": "Auto Loan Calculator | Estimate Car Payments, Interest & Total",
  "interest-calculator": "Interest Calculator | Calculate Simple & Compound Interest on Any",
  "payment-calculator": "Payment Calculator | Estimate Loan, Lease & Installment Payments",
  "retirement-calculator": "Retirement Calculator | Plan Savings, Income & Withdrawal Strategy",
  "amortization-calculator": "Amortization Calculator | Loan Payoff Schedule, Interest & Principal",
  "investment-calculator": "Investment Calculator | Project Returns, Growth & Future Value",
  "stock-calculator": "Stock Calculator | Estimate Profit, ROI, Break-Even & Commissions",
  "inflation-calculator": "Inflation Calculator | Compare Purchasing Power Over Time",
  "finance-calculator": "Finance Calculator | All-in-One Interest, Payment & Investment",
  "mortgage-payoff-calculator": "Mortgage Payoff Calculator | See Extra Payment Impact & Early Payoff",
  "income-tax-calculator": "Income Tax Estimate Worksheet | Model Taxes from Your Own Rates",
  "compound-interest-calculator": "Compound Interest Calculator | See How Savings Grow with Reinvested",
  "salary-calculator": "Salary Calculator | Convert Hourly, Daily, Weekly, Monthly & Annual",
  "401k-calculator": "401(k) Calculator | Estimate Retirement Savings, Employer Match &",
  "interest-rate-calculator": "Interest Rate Calculator | Calculate APR, Effective Rate & Borrowing",
  "sales-tax-calculator": "Sales Tax Calculator | Add Tax to Prices & Calculate Invoice Totals",
  "house-affordability-calculator": "House Affordability Calculator | How Much Home Can You Comfortably",
  "savings-calculator": "Savings Calculator | Project How Savings Grow with Regular Deposits",
  "rent-calculator": "Rent Calculator | Estimate Affordability, Budget & Move-In Costs",
  "marriage-tax-calculator": "Marriage Tax Calculator | Compare Joint vs. Separate Filing Tax",
  "estate-tax-calculator": "Estate Tax Calculator | Estimate Estate Value, Exemptions & Tax",
  "pension-calculator": "Pension Calculator | Estimate Monthly Payouts, Lump Sum & Retirement",
  "social-security-calculator": "Social Security Calculator | Estimate Benefits, Claiming Age &",
  "annuity-calculator": "Annuity Calculator | Estimate Payouts, Growth Phase & Retirement",
  "annuity-payout-calculator": "Annuity Payout Calculator | Calculate Monthly & Annual Annuity",
  "credit-card-calculator": "Credit Card Calculator | Estimate Interest Charges & Minimum Payment",
  "credit-cards-payoff-calculator": "Credit Cards Payoff Calculator | Plan Debt Freedom with Snowball &",
  "debt-payoff-calculator": "Debt Payoff Calculator | Build a Repayment Plan & Compare Payoff",
  "debt-consolidation-calculator": "Debt Consolidation Calculator | Compare Consolidated Loan vs.",
  "repayment-calculator": "Repayment Calculator | Estimate Loan Payoff Timeline & Total Interest",
  "student-loan-calculator": "Student Loan Calculator | Estimate Monthly Payment, Interest &",
  "college-cost-calculator": "College Cost Calculator | Estimate Tuition, Fees, Room, Board & Total",
  "simple-interest-calculator": "Simple Interest Calculator | Quick Interest Charge on Principal-Only",
  "cd-calculator": "CD Calculator | Estimate Certificate of Deposit Earnings & Maturity",
  "bond-calculator": "Bond Calculator | Price, Yield, Coupon & Maturity Return",
  "mutual-fund-calculator": "Mutual Fund Calculator | NAV, Returns & SIP Growth",
  "roth-ira-calculator": "Roth IRA Calculator | Tax-Free Retirement Growth",
  "ira-calculator": "IRA Calculator | Tax-Advantaged Savings & Growth",
  "rmd-calculator": "RMD Calculator | Minimum Distributions from Retirement",
  "vat-calculator": "VAT Calculator | Add or Remove VAT Instantly for Any Country and Rate",
  "cash-back-or-low-interest-calculator": "Cash Back vs Low Interest Calculator | Compare Auto Finance Offers",
  "auto-lease-calculator": "Auto Lease Calculator | Estimate Monthly Lease Payments, Residual &",
  "depreciation-calculator": "Depreciation Calculator | Estimate Asset Value Decline Using",
  "average-return-calculator": "Average Return Calculator | Calculate Arithmetic & Geometric Mean",
  "margin-calculator": "Margin Calculator | Calculate Profit Margin, Markup, Cost & Selling",
  "discount-calculator": "Discount Calculator | Calculate Sale Price, Savings & Final Cost",
  "business-loan-calculator": "Business Loan Calculator | Estimate Commercial Loan Payments,",
  "debt-to-income-ratio-calculator": "Debt-to-Income Ratio Calculator | Check Your DTI for Loan Approval",
  "real-estate-calculator": "Real Estate Calculator | Estimate Property ROI, Cap Rate, Cash Flow &",
  "take-home-paycheck-calculator": "Take-Home Pay Calculator | Estimate Net Pay After Taxes & Deductions",
  "personal-loan-calculator": "Personal Loan Calculator | Estimate Monthly Payment, APR & Total",
  "boat-loan-calculator": "Boat Loan Calculator | Estimate Marine Financing Payments, Interest &",
  "lease-calculator": "Lease Calculator | Estimate Equipment & Vehicle Lease Payments &",
  "refinance-calculator": "Refinance Calculator | Compare Old vs. New Loan Terms & Break-Even",
  "budget-calculator": "Budget Calculator | Track Income, Expenses & Savings with a Monthly",
  "rental-property-calculator": "Rental Property Calculator | Estimate Cash Flow, Cap Rate & ROI",
  "irr-calculator": "IRR Calculator | Estimate Internal Rate of Return for Investment Cash",
  "roi-calculator": "ROI Calculator | Calculate Return on Investment as Percentage &",
  "apr-calculator": "APR Calculator | Calculate Annual Percentage Rate Including Fees &",
  "fha-loan-calculator": "FHA Loan Calculator | Estimate Mortgage Payments with FHA Insurance &",
  "va-mortgage-calculator": "VA Loan Calculator | Estimate VA Mortgage Payments with Zero Down &",
  "home-equity-loan-calculator": "Home Equity Loan Calculator | Estimate Borrowing Power & Payment",
  "heloc-calculator": "HELOC Calculator | Estimate Home Equity Line of Credit Draw &",
  "down-payment-calculator": "Down Payment Calculator | Calculate Home Down Payment by Price",
  "rent-vs-buy-calculator": "Rent vs. Buy Calculator | Compare Long-Term Costs of Renting &",
  "payback-period-calculator": "Payback Period Calculator | Time to Recover Investment",
  "present-value-calculator": "Present Value Calculator | Discount Future Cash Flows to Today's",
  "future-value-calculator": "Future Value Calculator | Project Your Money's Worth Over Time",
  "commission-calculator": "Commission Calculator | Estimate Sales Commission, Tiered Rates &",
  "mortgage-calculator-uk": "UK Mortgage Calculator | Estimate Monthly Payments, Stamp Duty & Term",
  "canadian-mortgage-calculator": "Canadian Mortgage Calculator | Estimate Payments with CMHC Insurance",
  "mortgage-amortization-calculator": "Mortgage Amortization Calculator | Full Schedule of Principal,",
  "percent-off-calculator": "Percent Off Calculator | Calculate Discounted Price & Savings",
  "car-loan-calculator": "Car Loan Calculator | Estimate Auto Financing Payments, Interest &",
  "hourly-paycheck-calculator": "Hourly Paycheck Calculator | Estimate Take-Home Pay from Hourly Wage",
  // ── Food & Nutrition ──
  "calorie-calculator": "Calorie Calculator | Estimate Daily Energy Needs for Weight Loss,",
  "macro-calculator": "Macro Calculator | Find Your Ideal Protein, Carb & Fat Targets",
  "bee-calculator": "BEE Calculator | Estimate Basal Energy Expenditure for Nutritional",
  "harris-benedict-calculator": "Harris-Benedict Calculator | Estimate Resting Metabolic Rate & Daily",
  "katch-mcardle-calculator": "Katch-McArdle Calculator | BMR Using Lean Body Mass",
  "maintenance-calorie-calculator": "Maintenance Calorie Calculator | Find the Calories You Need to Keep",
  "calorie-deficit-calculator": "Calorie Deficit Calculator | Plan a Safe Deficit for Steady Weight",
  "rmr-calculator": "RMR Calculator | Estimate Resting Metabolic Rate & Daily Calorie Burn",
  "added-sugar-intake-calculator": "Added Sugar Intake Calculator | Check Daily Sugar Against Health",
  "fiber-calculator": "Fiber Calculator | Track Daily Fiber vs. Recommendations",
  "net-carbs-calculator": "Net Carbs Calculator | Subtract Fiber & Sugar Alcohols from Total",
  "meal-calorie-calculator": "Meal Calorie Calculator | Estimate Calories, Macros & Portions",
  "carb-calculator": "Carb Calculator | Find Your Daily Carbohydrate Target by Goal &",
  "diet-risk-score-calculator": "Diet Risk Score Calculator | Assess Eating Pattern Quality & Health",
  "calorie-intake-calculator": "Calorie Intake Calculator | Estimate Daily Calories Based on Age,",
  "glycemic-index-calculator": "Glycemic Index Calculator | Estimate Food GI Values & Blood Sugar",
  "glycemic-load-calculator": "Glycemic Load Calculator | Estimate Glycemic Load from GI &",
  "carbohydrate-calculator": "Carbohydrate Calculator | Estimate Daily Carb Needs for Energy &",
  "protein-calculator": "Protein Calculator | Find Your Ideal Daily Protein Intake by Body",
  "fat-intake-calculator": "Fat Intake Calculator | Estimate Daily Dietary Fat Target for Health",
  "tdee-calculator": "TDEE Calculator | Estimate Total Daily Energy Expenditure & Calorie",
  "eer-calculator": "EER Calculator | Estimate Energy Requirement for Daily Calorie Needs",
  "iifym-calculator": "IIFYM Calculator | Flexible Dieting Macro Split for Any Calorie Goal",
  "keto-calculator": "Keto Calculator | Estimate Ketogenic Diet Macros for Fat Adaptation",
  "gastric-sleeve-weight-loss-calculator": "Gastric Sleeve Weight Loss Calculator | Estimate Post-Surgery Weight",
  "sodium-in-salt-calculator": "Sodium in Salt Calculator | Convert Between Salt Weight & Sodium",
  "sugar-intake": "Sugar Intake Calculator | Track Added & Total Sugar Against Daily",
  "vitamin-a-calculator": "Vitamin A Calculator | Estimate Retinol & Beta-Carotene Intake",
  "dri-calculator": "DRI Calculator | Estimate Dietary Reference Intake for All Essential",
  "micronutrient-calculator": "Micronutrient Calculator | Check Daily Vitamin & Mineral Intake",
  "vitamin-calculator": "Vitamin Calculator | Estimate Daily Vitamin Needs from Diet &",
  "vitamin-d-calculator": "Vitamin D Calculator | Estimate Daily D Intake from Sun, Food &",
  "iron-calculator": "Iron Calculator | Estimate Daily Iron Intake & Compare with RDA",
  "calcium-calculator": "Calcium Calculator | Estimate Daily Calcium Intake for Bone Health",
  "magnesium-calculator": "Magnesium Calculator | Track Magnesium Intake Against Recommended",
  "zinc-calculator": "Zinc Calculator | Daily Zinc vs. Health Guidelines",
  "folate-calculator": "Folate Calculator | Estimate Folic Acid & Folate Intake for Pregnancy",
  "vitamin-c-calculator": "Vitamin C Calculator | Track Ascorbic Acid Intake Against Daily",
  "potassium-calculator": "Potassium Calculator | Estimate Daily Potassium Intake for Heart &",
  "phosphorus-calculator": "Phosphorus Calculator | Track Phosphorus Intake for Bone & Kidney",
  "selenium-calculator": "Selenium Calculator | Estimate Daily Selenium from Diet & Compare",
  "copper-calculator": "Copper Calculator | Track Copper Intake from Food & Check Against",
  "vitamin-e-calculator": "Vitamin E Calculator | Alpha-Tocopherol for Health",
  "vitamin-k-calculator": "Vitamin K Calculator | Phylloquinone for Clotting & Bone",
  "vitamin-b6-calculator": "Vitamin B6 Calculator | Pyridoxine for Brain & Metabolism",
  "vitamin-b12-calculator": "Vitamin B12 Calculator | Track Cobalamin Intake for Energy & Nerve",
  "thiamin-calculator": "Thiamin Calculator | Estimate Vitamin B1 Intake for Energy Metabolism",
  "riboflavin-calculator": "Riboflavin Calculator | Track Vitamin B2 Intake for Cell Function &",
  "niacin-calculator": "Niacin Calculator | Estimate Vitamin B3 Intake for Cholesterol & Skin",
  "choline-calculator": "Choline Calculator | Track Choline Intake for Brain, Liver &",
  "iodine-calculator": "Iodine Calculator | Estimate Daily Iodine for Thyroid Function &",
  "manganese-calculator": "Manganese Calculator | Track Manganese Intake for Bone Formation &",
  "molybdenum-calculator": "Molybdenum Calculator | Estimate Molybdenum Intake for Enzyme",
  "chromium-calculator": "Chromium Calculator | Track Chromium Intake for Blood Sugar",
  "biotin-calculator": "Biotin Calculator | Estimate Vitamin B7 Intake for Hair, Skin & Nails",
  "pantothenic-acid-calculator": "Pantothenic Acid Calculator | Track Vitamin B5 Intake for Energy &",
  "water-intake-calculator": "Water Intake Calculator | Estimate Daily Hydration Needs by Weight &",
  // ── Fitness & Health ──
  "bmi-calculator": "BMI Calculator | Calculate Body Mass Index by Height and Weight",
  "body-fat-calculator": "Body Fat Calculator | Estimate Body Fat Percentage from Measurements",
  "bmr-calculator": "BMR Calculator | Estimate Basal Metabolic Rate & Resting Calories",
  "ideal-weight-calculator": "Ideal Weight Calculator | Find Your Healthy Weight by Height & Age",
  "body-frame-size-calculator": "Body Frame Size Calculator | Measure Wrist to Determine Small, Medium",
  "navy-body-fat-calculator": "Navy Body Fat Calculator | Estimate Body Fat Using Navy Tape-Measure",
  "bedridden-patient-height-calculator": "Bedridden Patient Height Calculator | Estimate Stature from Lying",
  "body-shape-calculator": "Body Shape Calculator | Determine Body Type from Bust, Waist & Hip",
  "skinfold-body-fat-calculator": "Skinfold Body Fat Calculator | Estimate Body Fat from Caliper",
  "a1c-calculator": "A1C Calculator | Estimate Average Blood Sugar from Hemoglobin A1C",
  "homa-ir-calculator": "HOMA-IR Calculator | Estimate Insulin Resistance from Fasting Glucose",
  "quicki-calculator": "QUICKI Calculator | Insulin Sensitivity from Fasting Labs",
  "estimated-average-glucose-calculator": "eAG Calculator | Convert A1C to eAG in mg/dL or mmol/L",
  "estimated-average-glucose": "Estimated Average Glucose | Convert Between A1C & Daily Blood Sugar",
  "blood-sugar-converter": "Blood Sugar Converter | Switch Between mg/dL and mmol/L Glucose Units",
  "blood-sugar": "Blood Sugar Reference | Normal, Prediabetes & Diabetes Glucose Ranges",
  "ldl-calculator": "LDL Calculator | Estimate LDL Cholesterol Using the Friedewald",
  "vldl-calculator": "VLDL Calculator | Estimate VLDL Cholesterol from Triglycerides",
  "cholesterol-ratio-calculator": "Cholesterol Ratio Calculator | Assess Cardiac Risk from Total & HDL",
  "cholesterol-units-converter": "Cholesterol Units Converter | Switch Between mg/dL and mmol/L",
  "cholesterol-units": "Cholesterol Units Reference | Normal Ranges in mg/dL & mmol/L",
  "bmi-calculator-for-men": "BMI Calculator for Men | Male Body Mass Index with Age-Adjusted",
  "bmi-calculator-for-women": "BMI Calculator for Women | Female Body Mass Index with Age-Adjusted",
  "bmi-calculator-for-kids": "BMI Calculator for Kids | Child & Teen BMI Percentile by CDC Growth",
  "bmi-calculator-for-teens": "BMI Calculator for Teens | Adolescent Body Mass Index & Growth",
  "bmi-weight-loss-calculator": "BMI Weight Loss Calculator | Track BMI Change as You Lose or Gain",
  "geriatric-bmi-calculator": "Geriatric BMI Calculator | Senior Body Mass Index with Adjusted",
  "anorexic-bmi-calculator": "Anorexic BMI Calculator | Screen for Underweight BMI Ranges & Health",
  "pregnancy-calculator": "Pregnancy Calculator | Estimate Due Date, Conception Date & Trimester",
  "pregnancy-weight-gain-calculator": "Pregnancy Weight Gain | Track by Pre-Pregnancy BMI",
  "pregnancy-conception-calculator": "Pregnancy Conception Calculator | Estimate Conception Window &",
  "due-date-calculator": "Due Date Calculator | Estimate Baby's Arrival from LMP or IVF",
  "ovulation-calculator": "Ovulation Calculator | Find Your Most Fertile Days & Ovulation Window",
  "conception-calculator": "Conception Calculator | Estimate Best Days to Conceive Based on Your",
  "period-calculator": "Period Calculator | Track Menstrual Cycle, Predict Next Period &",
  "pace-calculator": "Pace Calculator | Running, Walking & Race per Mile or KM",
  "marathon-pace-calculator": "Marathon Pace Calculator | Plan Your 26.2 Mile Race Splits & Finish",
  "running-pace-calculator": "Running Pace Calculator | Calculate Minutes per Mile, KM Splits &",
  "walking-pace-calculator": "Walking Pace Calculator | Estimate Walk Time, Speed & Distance",
  "race-pace-calculator": "Race Pace Calculator | Plan Splits for 5K, 10K, Half & Full Marathon",
  "calories-burned-calculator": "Calories Burned Calculator | Estimate Energy Burned by Activity Type",
  "calories-burned-by-heart-rate-calculator": "Calories Burned by Heart Rate | Estimate Energy Burned from HR, Age &",
  "cycling-calorie-calculator": "Cycling Calorie Calculator | Estimate Calories Burned Biking by Speed",
  "running-calories-calculator": "Running Calories | Energy Burned by Distance & Pace",
  "vo2-max-calculator": "VO2 Max Calculator | Aerobic Capacity from Resting or Exercise",
  "karvonen-formula-calculator": "Karvonen Heart Rate Calculator | Find Target Training Zones by Age &",
  "target-heart-rate-calculator": "Target Heart Rate Calculator | Find Fat-Burn, Cardio & Peak Training",
  "one-rep-max-calculator": "One Rep Max Calculator | Estimate Your 1RM from Lifted Weight & Reps",
  "army-body-fat-calculator": "Army Body Fat Calculator | Estimate Body Fat Using Army Tape Test",
  "lean-body-mass-calculator": "Lean Body Mass Calculator | Estimate Muscle, Bone & Organ Mass Minus",
  "healthy-weight-calculator": "Healthy Weight Calculator | Find a Realistic Goal Weight by Height &",
  "body-type-calculator": "Body Type Calculator | Determine Ectomorph, Mesomorph or Endomorph",
  "body-surface-area-calculator": "Body Surface Area Calculator | Estimate BSA for Medical Dosing &",
  "weight-watcher-points-calculator": "Weight Watchers Points Calculator | Estimate WW SmartPoints for Any",
  "weight-gain-calculator": "Weight Gain Calculator | Plan Calorie Surplus for Healthy Muscle &",
  "weight-gain": "Weight Gain Guide | Calorie Surplus Calculator & Healthy Weight Gain",
  "overweight-calculator": "Overweight Calculator | Check How Many Pounds Above Healthy Weight",
  "baby-formula-calculator": "Baby Formula Calculator | Estimate Daily Formula Volume by Age &",
  "baby-milk-intake-calculator": "Baby Milk Intake Calculator | Estimate Breast Milk or Formula Needs",
  "exclusive-pumping-calculator": "Exclusive Pumping Calculator | Plan Pumping Schedule & Daily Milk",
  "gir-calculator": "GIR Calculator | Estimate Glucose Infusion Rate for Neonatal &",
  "maintenance-fluids-calculator": "Maintenance Fluids Calculator | Estimate IV Fluid Rate Using 4-2-1",
  "maintenance-fluids-children-calculator": "Pediatric IV Fluid Calculator | Maintenance Rate by Weight",
  "pediatric-blood-volume-calculator": "Pediatric Blood Volume Calculator | Estimate Total Blood Volume",
  "gfr-calculator": "GFR Calculator | Estimate Glomerular Filtration Rate for Kidney",
  "gfr": "GFR Reference | Normal Glomerular Filtration Rate Ranges by Age",
  "pediatric-gfr-calculator": "Pediatric GFR Calculator | Estimate Kidney Function in Children Using",
  "pediatric-gfr": "Pediatric GFR Reference | Normal Kidney Function Values for Children",
  "creatinine-clearance-calculator": "Creatinine Clearance Calculator | Estimate CrCl from Serum Creatinine",
  "bun-creatinine-ratio-calculator": "BUN Creatinine Ratio Calculator | Assess Kidney Function &",
  "urine-output-calculator": "Urine Output Calculator | Estimate Hourly Output Rate & Compare",
  "urr-calculator": "URR Calculator | Estimate Urea Reduction Ratio for Dialysis Adequacy",
  "fena-calculator": "FENA Calculator | Fractional Excretion of Sodium for AKI Differential",
  "feurea-calculator": "FEUrea Calculator | Fractional Excretion of Urea in Acute Kidney",
  "protein-creatinine-ratio-calculator": "Protein Creatinine Ratio Calculator | Estimate 24-Hour Protein",
  "protein-creatinine-ratio": "Protein Creatinine Ratio Reference | Spot Urine PCR Normal & Abnormal",
  "ttkg-calculator": "TTKG Calculator | Transtubular Potassium Gradient for Hyperkalemia",
  "vital-capacity-calculator": "Vital Capacity Calculator | Estimate Lung Volume by Age, Height & Sex",
  "bode-index-calculator": "BODE Index Calculator | Estimate COPD Severity & 4-Year Survival",
  "curb-65-calculator": "CURB-65 Calculator | Assess Community-Acquired Pneumonia Severity &",
  "fev1-fvc-ratio-calculator": "FEV1/FVC Ratio Calculator | Screen for Obstructive vs. Restrictive",
  "lung-capacity-calculator": "Lung Capacity Calculator | Estimate Vital, Residual & Tidal Lung",
  "endotracheal-tube-size-calculator": "ETT Size Calculator | Estimate Tube Diameter & Insertion Depth",
  "qp-qs-calculator": "Qp/Qs Calculator | Shunt Fraction for Congenital Heart Disease & Cath",
  "peak-flow-calculator": "Peak Flow Calculator | Estimate Normal Peak Expiratory Flow by Age,",
  "peak-flow": "Peak Flow Reference | Normal PEFR Values & Asthma Action Zones",
  "qsofa-calculator": "qSOFA Calculator | Quick Bedside Sepsis Screening Tool",
  "qsofa": "qSOFA Reference | Sepsis Screening Criteria & Clinical Interpretation",
  "a-a-gradient-calculator": "A-a Gradient Calculator | Estimate Alveolar-Arterial Oxygen",
  "pao2-fio2-ratio-calculator": "PaO2/FiO2 Ratio Calculator | Assess ARDS Severity & Oxygenation",
  "oxygenation-index-calculator": "Oxygenation Index Calculator | Estimate Mechanical Ventilation",
  "mean-airway-pressure-calculator": "Mean Airway Pressure Calculator | Estimate MAP for Ventilator",
  "dead-space-calculator": "Dead Space Calculator | Estimate Physiologic Dead Space Ventilation",
  "rsbi-calculator": "RSBI Calculator | Rapid Shallow Breathing Index for Extubation",
  "mean-arterial-pressure-calculator": "Mean Arterial Pressure Calculator | Estimate MAP from Systolic &",
  "pulse-pressure-calculator": "Pulse Pressure Calculator | Measure Difference Between Systolic &",
  "blood-pressure-calculator": "Blood Pressure Calculator | Normal, Elevated, Hypertensive",
  "cardiac-output-calculator": "Cardiac Output Calculator | Estimate CO from Heart Rate & Stroke",
  "cardiac-index-calculator": "Cardiac Index Calculator | Normalize Cardiac Output to Body Surface",
  "stroke-volume-calculator": "Stroke Volume Calculator | Estimate SV from Cardiac Output & Heart",
  "rate-pressure-product-calculator": "Rate Pressure Product Calculator | Estimate Myocardial Oxygen Demand",
  "duke-treadmill-score-calculator": "Duke Treadmill Score Calculator | Estimate Cardiac Risk from Exercise",
  "rcri-calculator": "RCRI Calculator | Revised Cardiac Risk Index for Perioperative Risk",
  "rcri": "RCRI Reference | Revised Cardiac Risk Index Criteria & Scoring",
  "pulmonary-vascular-resistance-calculator": "PVR Calculator | Pulmonary Vascular Resistance",
  "pvr": "PVR Reference | Normal Pulmonary Vascular Resistance Values & Wood",
  "mitral-valve-area-calculator": "Mitral Valve Area Calculator | Estimate MVA by Pressure Half-Time",
  "mitral-valve-area": "Mitral Valve Area Reference | Normal Values & Stenosis Grading",
  "abi-calculator": "ABI Calculator | Ankle-Brachial Index for Peripheral Artery Disease",
  "shock-index-calculator": "Shock Index Calculator | Heart Rate ÷ Systolic BP for Early Shock",
  "anc-calculator": "ANC Calculator | Absolute Neutrophil Count for Infection & Chemo Risk",
  "anc-without-bands-calculator": "ANC Without Bands Calculator | Neutrophil Count Excluding Band Forms",
  "lymphocyte-count-calculator": "Lymphocyte Count Calculator | Absolute Lymphocyte Count from CBC",
  "eosinophil-count-calculator": "Eosinophil Count Calculator | Absolute Eosinophil Count for Allergy &",
  "nlr-calculator": "NLR Calculator | Neutrophil-to-Lymphocyte Ratio for Inflammation &",
  "rbc-indices-calculator": "RBC Indices Calculator | Estimate MCV, MCH, MCHC from CBC Values",
  "hematocrit-to-hemoglobin-ratio-calculator": "Hematocrit to Hemoglobin Ratio | Convert Between Hct% & Hgb Values",
  "plasma-volume-calculator": "Plasma Volume Calculator | Estimate Circulating Plasma from Hct &",
  "mentzer-index-calculator": "Mentzer Index | Iron Deficiency vs. Thalassemia",
  "inr-calculator": "INR Calculator | Warfarin & Coagulation Monitoring",
  "iron-deficiency-calculator": "Iron Deficiency Calculator | Assess Iron Status from Ferritin, TIBC &",
  "fresh-frozen-plasma-dose-calculator": "Fresh Frozen Plasma Dose Calculator | Estimate FFP Volume for INR",
  "allowable-blood-loss-calculator": "Allowable Blood Loss Calculator | Estimate Surgical Blood Loss",
  "age-adjusted-d-dimer-calculator": "Age-Adjusted D-Dimer Calculator | Adjust D-Dimer Cutoff for Older",
  "blood-volume-calculator": "Blood Volume Calculator | Estimate Circulating Volume by Weight",
  "absolute-reticulocyte-count-calculator": "Absolute Reticulocyte Count Calculator | Assess Bone Marrow Response",
  "corrected-reticulocyte-count-calculator": "Corrected Reticulocyte Count | Adjust for Degree of Anemia",
  "transferrin-saturation-calculator": "Transferrin Saturation Calculator | Assess Iron Overload & Deficiency",
  "corrected-calcium-calculator": "Corrected Calcium Calculator | Adjust Serum Calcium for Albumin Level",
  "anion-gap-calculator": "Anion Gap Calculator | Assess Metabolic Acidosis from Serum",
  "serum-osmolality-calculator": "Serum Osmolality Calculator | Estimate Plasma Osmolality & Osmolal",
  "sodium-correction-calculator": "Sodium Correction Calculator | Adjust Serum Sodium for Hyperglycemia",
  "sodium-correction-rate-calculator": "Sodium Correction Rate Calculator | Guide Safe Rate of Hyponatremia",
  "sodium-deficit-calculator": "Sodium Deficit Calculator | Estimate Sodium Needed to Correct",
  "water-deficit-calculator": "Water Deficit Calculator | Free Water in Hypernatremia",
  "urine-anion-gap-calculator": "Urine Anion Gap Calculator | Assess Distal Renal Tubular Acidosis",
  "acid-base-calculator": "Acid-Base Calculator | Analyze Arterial Blood Gas for Acid-Base",
  "arterial-blood-ph-calculator": "Arterial Blood pH Calculator | Interpret ABG pH, CO2 & HCO3 Values",
  "venous-blood-ph-calculator": "Venous Blood pH Calculator | Interpret Venous Blood Gas pH &",
  "bicarbonate-deficit-calculator": "Bicarbonate Deficit | HCO3 Replacement in Acidosis",
  "corrected-magnesium-calculator": "Corrected Magnesium Calculator | Adjust Serum Mg for Low Albumin",
  "winters-formula-calculator": "Winters Formula | Compensation in Metabolic Acidosis",
  "total-body-water-calculator": "Total Body Water Calculator | Estimate TBW by Weight, Age & Sex",
  "sodium-change-calculator-in-hypertriglyceridemia": "Sodium in Hypertriglyceridemia Calculator | Correct Na for Triglyceri",
  "albumin-globulin-ratio-calculator": "Albumin Globulin Ratio Calculator | Assess Liver Function &",
  "ast-alt-ratio-calculator": "AST ALT Ratio Calculator | De Ritis Ratio for Liver Disease",
  "saag-calculator": "SAAG Calculator | Serum-Ascites Albumin Gradient for Ascites",
  "child-pugh-calculator": "Child-Pugh Calculator | Assess Liver Disease Severity & Cirrhosis",
  "apri-calculator": "APRI Calculator | AST to Platelet Ratio Index for Liver Fibrosis",
  "fib-4-calculator": "FIB-4 Calculator | Estimate Liver Fibrosis Stage from Age, AST, ALT &",
  "glasgow-coma-scale-calculator": "Glasgow Coma Scale Calculator | Assess Consciousness Level Eye,",
  "apgar-score-calculator": "APGAR Score Calculator | Assess Newborn Health at 1 & 5 Minutes After",
  "braden-scale-calculator": "Braden Scale Calculator | Assess Pressure Ulcer Risk with Sensory &",
  "morse-fall-scale-calculator": "Morse Fall Scale Calculator | Assess Patient Fall Risk in Hospital",
  "cage-questionnaire-calculator": "CAGE Questionnaire Calculator | Screen for Alcohol Use Disorder in 4",
  "centor-score-calculator": "Centor Score Calculator | Assess Strep Pharyngitis Probability &",
  "centor": "Centor Score Reference | Modified Centor Criteria for Strep Throat",
  "gad-7-calculator": "GAD-7 Calculator | Screen for Generalized Anxiety Disorder Severity",
  "phq-9-calculator": "PHQ-9 Calculator | Screen for Depression Severity & Monitor Treatment",
  "audit-c-calculator": "AUDIT-C Calculator | 3-Question Alcohol Screening for Risky Drinking",
  "audit-test-calculator": "AUDIT Test Calculator | Full 10-Question Alcohol Use Disorder",
  "has-bled-calculator": "HAS-BLED Calculator | Bleeding Risk Score for Anticoagulation",
  "heart-score-calculator": "HEART Score Calculator | Chest Pain Risk Stratification for Major",
  "4t-score-calculator": "4T Score Calculator | Assess Pretest Probability of HIT",
  "cha2ds2-vasc-calculator": "CHA2DS2-VASc Calculator | Assess Stroke Risk in Atrial Fibrillation",
  "dapt-calculator": "DAPT Calculator | Guide Dual Antiplatelet Therapy Duration After",
  "mipi-calculator": "MIPI Calculator | Mantle Cell Lymphoma International Prognostic Index",
  "gout-diagnosis-calculator": "Gout Diagnosis Calculator | Estimate Gout Probability from Clinical &",
  "sleep-debt-calculator": "Sleep Debt Calculator | Estimate Accumulated Sleep Deficit & Recovery",
  "epworth-sleepiness-scale-calculator": "Epworth Sleepiness Scale Calculator | Assess Daytime Sleepiness in 8",
  "pediatric-epworth-sleepiness-scale-calculator": "Pediatric Epworth Sleepiness Scale | Assess Child Daytime Sleepiness",
  "stop-bang-calculator": "STOP-BANG Calculator | Screen for Obstructive Sleep Apnea Risk",
  "ahi-calculator": "AHI Calculator | Apnea-Hypopnea Index for Sleep Apnea Severity",
  "absi-calculator": "ABSI Calculator | A Body Shape Index for Mortality Risk Assessment",
  "a-body-shape-index-calculator": "A Body Shape Index Calculator | ABSI Mortality Risk from Waist,",
  "adjusted-body-weight-calculator": "Adjusted Body Weight Calculator | Estimate Dosing Weight for Obese",
  "adjusted-weight-calculator": "Adjusted Weight | Ideal & Adjusted for Clinical Use",
  "bai-calculator": "BAI Calculator | Body Adiposity Index from Hip Circumference & Height",
  "bri-calculator": "BRI Calculator | Body Roundness Index for Central Obesity Assessment",
  "body-roundness-index-calculator": "Body Roundness Index Calculator | BRI from Height & Waist",
  "bsa-calculator": "BSA Calculator | Body Surface Area by Du Bois, Mosteller & Other",
  "ffmi-calculator": "FFMI Calculator | Fat-Free Mass Index for Muscle Development Tracking",
  "ponderal-index-calculator": "Ponderal Index Calculator | Rohrer Index for Body Mass Relative",
  "rfm-calculator": "RFM Calculator | Relative Fat Mass Estimate from Height & Waist Only",
  "relative-fat-mass-calculator": "Relative Fat Mass | Body Fat Without Scales or Calipers",
  "waist-to-hip-ratio-calculator": "Waist to Hip Ratio Calculator | Assess Central Obesity &",
  "waist-hip-ratio-calculator": "Waist-Hip Ratio Calculator | WHR Body Fat Distribution & Health Risk",
  "waist-to-height-ratio-calculator": "Waist to Height Ratio Calculator | WHtR as Better Predictor Than BMI",
  "waist-height-ratio-calculator": "Waist-Height Ratio Calculator | Quick Central Adiposity Screening",
  "weight-loss-percentage-calculator": "Weight Loss Percentage Calculator | Track Progress from Starting",
  "bac-calculator": "BAC Calculator | Estimate Blood Alcohol Concentration by Drinks &",
  "alcohol-unit-calculator": "Alcohol Unit Calculator | Count UK Standard Drink Units from Volume &",
  "standard-drink-calculator": "Standard Drink Calculator | Compare Alcohol Serving Sizes Across",
  "pack-year-calculator": "Pack Year Calculator | Estimate Cumulative Tobacco Exposure for Lung",
  "parkland-formula-calculator": "Parkland Formula Calculator | Estimate Burn Resuscitation Fluid",
  "cerebral-perfusion-pressure-calculator": "Cerebral Perfusion Pressure Calculator | Estimate CPP from MAP & ICP",
  "pearl-index-calculator": "Pearl Index Calculator | Estimate Contraceptive Method Failure Rate",
  "metabolic-syndrome-calculator": "Metabolic Syndrome Calculator | Assess Criteria for Diagnosis",
  "plasma-osmolality-calculator": "Plasma Osmolality Calculator | Estimate Osmolality from Na, Glucose &",
  "iv-flow-rate-calculator": "IV Flow Rate Calculator | Estimate Drops per Minute, mL per Hour &",
  "drip-rate-calculator": "Drip Rate Calculator | IV Infusion Rate in gtt/min, mL/hr & Infusion",
  "incidence-rate-calculator": "Incidence Rate Calculator | New Disease Cases per Person-Time",
  "mortality-rate-calculator": "Mortality Rate Calculator | Crude, Age-Specific & Cause-Specific",
  "nnt-calculator": "NNT Calculator | Number Needed to Treat from Absolute Risk Reduction",
  "vaccine-efficacy-calculator": "Vaccine Efficacy Calculator | Estimate Protection from Attack Rates",
  "blood-donation-due-date-calculator": "Blood Donation Due Date Calculator | Find Next Eligible Donation Date",
  "blood-donor-calculator": "Blood Donor Calculator | Check Eligibility Criteria & Donation",
  "blood-type-calculator": "Blood Type Calculator | Predict Child Blood Group from Parent Types",
  "luteal-phase-calculator": "Luteal Phase Calculator | Calculate Luteal Phase Length in Menstrual",
  "qtc-calculator": "QTc Calculator | Corrected QT Interval by Bazett, Fridericia & Other",
  "lights-criteria-calculator": "Light's Criteria Calculator | Classify Pleural Effusion as Transudate",
  "light-s-criteria": "Light's Criteria Reference | Pleural Effusion Classification Rules &",
  // ── Math ──
  "scientific-calculator": "Scientific Calculator | Full-Featured Online Tool for Trig, Logs &",
  "fraction-calculator": "Fraction Calculator | Add, Subtract, Multiply & Divide Fractions Step",
  "percentage-calculator": "Percentage Calculator | Find Percent of a Number, Increase, Decrease",
  "triangle-calculator": "Triangle Calculator | Solve Sides, Angles, Area & Perimeter",
  "volume-calculator": "Volume Calculator | Compute Volume of Cubes, Spheres, Cylinders,",
  "standard-deviation-calculator": "Standard Deviation | Population & Sample SD with Steps",
  "number-sequence-calculator": "Number Sequence Calculator | Find Next Terms in Arithmetic &",
  "percent-error-calculator": "Percent Error Calculator | Compare Experimental vs. Accepted Value",
  "exponent-calculator": "Exponent Calculator | Calculate Powers, Square Roots & Fractional",
  "binary-calculator": "Binary Calculator | Add, Subtract, Multiply & Convert Binary Numbers",
  "hex-calculator": "Hex Calculator | Hexadecimal Arithmetic, Bitwise Operations &",
  "half-life-calculator": "Half-Life Calculator | Estimate Decay Time, Remaining Quantity & Rate",
  "quadratic-formula-calculator": "Quadratic Formula | Solve ax² + bx + c = 0 with Roots",
  "slope-calculator": "Slope Calculator | Find Line Slope from Two Points, Rise Over Run &",
  "log-calculator": "Log Calculator | Evaluate Natural Log, Log Base 10 & Arbitrary Base",
  "area-calculator": "Area Calculator | Compute Surface Area of Rectangles, Circles,",
  "sample-size-calculator": "Sample Size Calculator | Find Minimum Survey or Trial Size for",
  "probability-calculator": "Probability Calculator | Calculate Single, Union, Intersection &",
  "statistics-calculator": "Statistics Calculator | Descriptive Stats, Summary & Distribution",
  "mean-median-mode-range-calculator": "Mean Median Mode Range Calculator | Central Tendency & Spread",
  "permutation-and-combination-calculator": "Permutation & Combination Calculator | Count Arrangements &",
  "z-score-calculator": "Z-Score Calculator | Standardize Values & Find Percentiles from",
  "confidence-interval-calculator": "Confidence Interval Calculator | Estimate Mean, Proportion & Margin",
  "ratio-calculator": "Ratio Calculator | Simplify, Compare & Solve Proportions",
  "distance-calculator": "Distance Calculator | Euclidean Distance in 2D & 3D Space",
  "circle-calculator": "Circle Calculator | Find Radius, Diameter, Circumference & Area",
  "surface-area-calculator": "Surface Area Calculator | Compute SA of Prisms, Pyramids, Spheres &",
  "pythagorean-theorem-calculator": "Pythagorean Theorem Calculator | Find Hypotenuse or Leg of a Right",
  "right-triangle-calculator": "Right Triangle Calculator | Solve 90-Degree Triangles with Trig &",
  "root-calculator": "Root Calculator | Calculate Square, Cube, Fourth & nth Roots of Any",
  "least-common-multiple-calculator": "LCM Calculator | Find Least Common Multiple of 2+ Numbers with Prime",
  "greatest-common-factor-calculator": "GCF Calculator | Find Greatest Common Factor with Prime Factorization",
  "factor-calculator": "Factor Calculator | Find All Factors, Pairs & Prime Factors",
  "rounding-calculator": "Rounding Calculator | Round Decimals to Nearest Whole, Tenths,",
  "matrix-calculator": "Matrix Calculator | Add, Multiply, Transpose, Determinant & Inverse",
  "scientific-notation-calculator": "Scientific Notation Calculator | Convert Between Standard &",
  "big-number-calculator": "Big Number Calculator | Arithmetic with Extremely Large Integers &",
  "prime-factorization-calculator": "Prime Factorization Calculator | Break Down Any Integer into Prime",
  "common-factor-calculator": "Common Factor Calculator | Find Shared Factors, GCF & Simplification",
  "basic-calculator": "Basic Calculator | Simple Online Tool for Addition, Subtraction &",
  "long-division-calculator": "Long Division Calculator | Divide with Step-by-Step Remainder &",
  "average-calculator": "Average Calculator | Find Arithmetic Mean, Median & Mode of a Number",
  "p-value-calculator": "P-Value Calculator | Find Statistical Significance from Z, T,",
  "absolute-value-calculator": "Absolute Value Calculator | Find Distance from Zero & Solve Absolute",
  "factorial-calculator": "Factorial Calculator | Compute n! for Permutations, Combinations &",
  "modulo-calculator": "Modulo Calculator | Find Remainder of Division & Clock Arithmetic",
  "remainder-calculator": "Remainder Calculator | Quotient & Remainder from Integer Division",
  "mean-calculator": "Mean Calculator | Calculate Arithmetic Average from a Set of Numbers",
  "median-calculator": "Median Calculator | Find the Middle Value in a Sorted Number Set",
  "mode-calculator": "Mode Calculator | Find Most Frequently Occurring Value in a Dataset",
  "range-calculator": "Range Calculator | Compute Spread Between Maximum & Minimum Values",
  "combination-calculator": "Combination Calculator | Count nCr Possible Selections Order Doesn't",
  "permutation-calculator": "Permutation Calculator | Count nPr Ordered Arrangements from a Set",
  // ── Conversion ──
  "conversion-calculator": "Conversion Calculator | All-in-One Unit Converter for Length, Mass,",
  "roman-numeral-converter": "Roman Numeral Converter | Translate Between Arabic & Roman Numerals",
  "area-converter": "Area Converter | Convert Between Acres, Square Feet, Meters, Hectares",
  "cooking-measurement-converter": "Cooking Measurement Converter | Convert Cups, Tbsp, mL, Ounces &",
  "energy-converter": "Energy Converter | Convert Joules, Calories, BTU, kWh & More Energy",
  "length-converter": "Length Converter | Convert Between Miles, KM, Feet, Inches, Meters &",
  "pressure-converter": "Pressure Converter | Convert PSI, Bar, Pascal, ATM, mmHg & Torr Units",
  "power-converter": "Power Converter | Convert Watts, Horsepower, BTU/h & Kilowatts",
  "speed-converter": "Speed Converter | Convert MPH, KPH, Knots, Mach & Meters per Second",
  "temperature-converter": "Temperature Converter | Convert Celsius, Fahrenheit & Kelvin Scales",
  "time-converter": "Time Converter | Convert Hours, Minutes, Seconds, Days & Weeks",
  "volume-converter": "Volume Converter | Convert Liters, Gallons, Cubic Meters, Fluid",
  "weight-converter": "Weight Converter | Convert Kilograms, Pounds, Ounces, Stone & Metric",
  "shoe-size-conversion": "Shoe Size Converter | Convert Men's, Women's & Kids Sizes Across US,",
  // ── Construction ──
  "concrete-calculator": "Concrete Calculator | Estimate Yards, Bags & Cost for Slabs, Footings",
  "square-footage-calculator": "Square Footage | Floor, Wall & Room Area",
  "roofing-calculator": "Roofing Calculator | Estimate Shingles, Squares & Cost for Roof",
  "tile-calculator": "Tile Calculator | Estimate Floor & Wall Tiles, Grout & Installation",
  "mulch-calculator": "Mulch Calculator | Yards, Bags & Coverage",
  "gravel-calculator": "Gravel Calculator | Tons, Yards & Coverage",
  "stair-calculator": "Stair Calculator | Rise, Run, Stringers & Treads",
  // ── Physics & Science ──
  "force-calculator": "Force Calculator | Compute F = m × a from Mass & Acceleration",
  "acceleration-calculator": "Acceleration Calculator | Find a from Velocity & Time",
  "kinetic-energy-calculator": "Kinetic Energy Calculator | Estimate KE = ½mv² from Mass & Velocity",
  "normal-force-calculator": "Normal Force Calculator | Calculate Surface Reaction on Flat &",
  "voltage-drop-calculator": "Voltage Drop Calculator | Estimate Wire Voltage Loss by Gauge, Length",
  "btu-calculator": "BTU Calculator | Estimate Heating & Cooling Capacity for Room Size",
  "horsepower-calculator": "Horsepower Calculator | Convert Between HP, kW, Torque & RPM",
  "engine-horsepower-calculator": "Engine Horsepower Calculator | Estimate HP from Torque, RPM &",
  "resistor-calculator": "Resistor Calculator | Decode 4, 5 & 6 Band Resistor Color Codes",
  "ohms-law-calculator": "Ohm's Law Calculator | Calculate Voltage, Current, Resistance & Power",
  "electricity-calculator": "Electricity Calculator | Estimate Energy Use, Cost & Power",
  "density-calculator": "Density Calculator | Find Mass ÷ Volume for Solids, Liquids & Gases",
  "mass-calculator": "Mass Calculator | Compute Mass from Density & Volume or Force &",
  "weight-calculator": "Weight Calculator | Estimate W = m × g for Any Planetary Gravity",
  "speed-calculator": "Speed Calculator | Calculate Speed, Distance & Time Relationships",
  "wind-chill-calculator": "Wind Chill Calculator | Estimate Feels-Like Temperature from Wind &",
  "heat-index-calculator": "Heat Index Calculator | Find Apparent Temperature from Humidity &",
  "dew-point-calculator": "Dew Point Calculator | Estimate Condensation Temperature from RH &",
  // ── Chemistry ──
  "molarity-calculator": "Molarity Calculator | Calculate Solution Concentration in mol/L",
  "molecular-weight-calculator": "Molecular Weight Calculator | Compute Molar Mass from Chemical",
  "mole-calculator": "Mole Calculator | Convert Between Grams, Moles, Particles & Molar",
  "molality-calculator": "Molality Calculator | Solution Concentration in mol/kg Solvent",
  "ph-calculator": "pH Calculator | Find Acidity from H+ Concentration or pKa of Weak",
  "dilution-factor-calculator": "Dilution Factor Calculator | Calculate Serial & Step Dilutions",
  "dilution-calculator": "Dilution Calculator | Compute C1V1 = C2V2 for Solution Preparation",
  "solution-dilution-calculator": "Solution Dilution Calculator | Mix Stock Solutions to Target",
  "mass-percent-calculator": "Mass Percent Calculator | Find % w/w Composition of a Solution",
  "ppm-calculator": "PPM Calculator | Convert Between Parts Per Million, mg/L & Percentage",
  "normality-calculator": "Normality Calculator | Equivalent Concentration for Titration",
  "poh-calculator": "pOH Calculator | Find Hydroxide Ion Concentration & pH from pOH",
  "hydrogen-ion-concentration-calculator": "Hydrogen Ion Concentration Calculator | Convert Between pH and [H+]",
  "mole-fraction-calculator": "Mole Fraction Calculator | Calculate Component Ratio in Gas & Liquid",
  // ── Ecology ──
  "carbon-footprint-calculator": "Carbon Footprint | Annual CO2 from Lifestyle & Travel",
  "water-footprint-calculator": "Water Footprint Calculator | Direct & Virtual Water Use Estimate",
  "recycling-rate-calculator": "Recycling Rate Calculator | Measure Waste Diversion & Recovery",
  "tree-carbon-offset-calculator": "Tree Carbon Offset Calculator | Estimate CO2 Sequestered by Tree",
  // ── Everyday ──
  "age-calculator": "Age Calculator | Calculate Exact Age in Years, Months & Days",
  "date-calculator": "Date Calculator | Add or Subtract Days, Weeks & Months to Find Future",
  "time-calculator": "Time Calculator | Add, Subtract & Convert Hours, Minutes & Seconds",
  "hours-calculator": "Hours Calculator | Track Work Hours, Time Cards & Pay Period Totals",
  "gpa-calculator": "GPA Calculator | Calculate Semester & Cumulative Grade Point Average",
  "grade-calculator": "Grade Calculator | Determine Final Grade, Weighted Score & Required",
  "height-calculator": "Height Calculator | Convert Between Feet, Inches & Centimeters",
  "height": "Height Reference | Standard Height Charts & Percentile Ranges by Age",
  "ip-subnet-calculator": "IP Subnet Calculator | CIDR Notation, Network Range, Broadcast &",
  "bra-size-calculator": "Bra Size Calculator | Measure Band & Cup Size for a Better Fit",
  "fuel-cost-calculator": "Fuel Cost Calculator | Estimate Trip Fuel Expense by Distance, MPG &",
  "gas-mileage-calculator": "Gas Mileage Calculator | Calculate MPG, Fuel Efficiency & Cost",
  "time-card-calculator": "Time Card Calculator | Add Work Hours, Breaks & Overtime for Payroll",
  "time-zone-calculator": "Time Zone Calculator | Convert Time Between UTC, EST, PST & Global",
  "gdp-calculator": "GDP Calculator | Estimate Gross Domestic Product by Expenditure",
  "tip-calculator": "Tip Calculator | Calculate Gratuity, Split Bills & Total per Person",
  "mileage-calculator": "Mileage Calculator | Estimate Driving Distance, Reimbursement & Fuel",
  "sleep-calculator": "Sleep Calculator | Find Ideal Bedtime & Wake Time by Sleep Cycle",
  "tire-size-calculator": "Tire Size Calculator | Decode Sidewall Markings & Compare Tire",
  "bandwidth-calculator": "Bandwidth Calculator | Estimate Data Transfer Time by File Size &",
  "time-duration-calculator": "Time Duration Calculator | Find Elapsed Time Between Two Clock Times",
  "day-counter": "Day Counter Calculator | Count Days Between Dates for Deadlines &",
  "day-of-the-week-calculator": "Day of the Week Calculator | Find What Day Any Past or Future Date",
  "business-days-calculator": "Business Days Calculator | Count Working Days Excluding Weekends &",
  "countdown-calculator": "Countdown Calculator | Track Days, Hours & Minutes Until an Important",
  "weeks-between-dates-calculator": "Weeks Between Dates Calculator | Count Weeks & Days Between Two",
  "recipe-scaler": "Recipe Scaler | Multiply or Divide Ingredient Quantities for Any",
  "dog-pregnancy-calculator": "Dog Pregnancy Calculator | Estimate Whelping Date from Mating",
  "cat-pregnancy-calculator": "Cat Pregnancy Calculator | Estimate Queening Date & Feline Gestation",
  "horse-gestation-calculator": "Horse Gestation Calculator | Estimate Foaling Date for Mare Pregnancy",
  "cow-gestation-calculator": "Cow Gestation Calculator | Estimate Calving Date from Breeding",
  "goat-gestation-calculator": "Goat Gestation Calculator | Estimate Kidding Date & Goat Pregnancy",
  "sheep-gestation-calculator": "Sheep Gestation Calculator | Lambing Date from Tupping Date",
  "llama-gestation-calculator": "Llama Gestation Calculator | Estimate Cria Birth Date & Alpaca",
  "mare-gestation-calculator": "Mare Gestation Calculator | Estimate Foaling Date from Last Breeding",
  "golf-handicap-calculator": "Golf Handicap Calculator | Estimate Course Handicap & Playing Index",
};

const seoDescriptionOverrides: Record<string, string> = {
  "hair-growth-calculator": "Project future hair length or estimate time to a target using current length, growth rate, retention, trims, and mixed metric or imperial units.",
  "half-square-triangle-calculator": "Calculate raw cut size, finished HST size, diagonals, and fabric-square quantities for two-at-a-time quilting with exact or trim-up allowances.",
  "hammock-hang-calculator": "Estimate hammock anchor height, suspension length, ridgeline geometry, and per-side forces using spacing, sit height, load, and hang angle.",
  "hat-size-calculator": "Convert adult or child head circumference to a recommended chart size, US hat size, UK hat size, and metric or imperial equivalents.",
  "headphone-power-calculator": "Calculate headphone power, RMS voltage, current, converted sensitivity, amplifier headroom, and output-impedance compatibility.",
  "helium-balloons-calculator": "Calculate balloons and lifting-gas volume from payload, balloon diameter, gas, fill level, envelope mass, and an optional lift reserve.",
  "hexagon-quilt-calculator": "Calculate full and half hexagon counts, actual quilt dimensions, seam-adjusted cut size, fabric area, and estimated yardage.",
  "hot-tub-cost-calculator": "Estimate daily, monthly, and annual hot tub electricity cost from active power, runtime, schedule, tariff, standby draw, and seasonal operation.",
  "hours-minutes-calculator": "Add or subtract up to six hour-and-minute durations and convert the normalized result to compound time, decimal hours, minutes, seconds, or days.",
  "cleaning-cost-calculator": "Estimate house cleaning cost from hourly, area-based, or room-based quotes, then add fees, discounts, tax, and repeat-visit projections.",
  "how-many-tables-calculator": "Calculate seats per round or rectangular table, complete tables required for guests, or minimum table size using six length units and optional reserve.",
  "jacket-size-calculator": "Match men's height and chest or women's chest and hips to published US letter and EU numeric jacket sizes using six measurement units.",
  "jeans-size-calculator": "Convert body waist or doubled laid-flat jeans width plus inseam into women's or men's US W/L, letter, UK, EU, and Italian chart sizes.",
  "keystrokes-per-hour-calculator": "Convert one known typing rate among WPM, KPM, and KPH, adjust standard word length, and project gross keystrokes and words for a timed session.",
  "korean-age-calculator": "Compare traditional Korean counting age, calendar-year age, and official international age from birth years or a known current age and birthday status.",
  "lead-time-calculator": "Calculate manufacturing, order, or supply-chain lead time with conditional workflows, mixed duration units, and calendar-date forecasting.",
  "mortgage-calculator": "Estimate monthly mortgage payments using home price, down payment, interest rate, taxes, insurance, and HOA fees with a clear cost breakdown.",
  "loan-calculator": "Calculate monthly loan payments, total interest, amortization, and total cost using loan amount, interest rate, term, and extra payments.",
  "auto-loan-calculator": "Estimate car loan payments, total interest, and vehicle financing cost using loan amount, interest rate, term, trade-in, and down payment.",
  "interest-calculator": "Calculate simple and compound interest on any principal balance over a chosen period. See how rate, time, and compounding frequency affect earnings or",
  "payment-calculator": "Estimate monthly payments for loans, leases, and installment purchases using loan amount, interest rate, and repayment term.",
  "retirement-calculator": "Plan retirement savings, estimate future income, and project withdrawals using current savings, contributions, age, expected returns, and desired income.",
  "amortization-calculator": "Build a full loan payoff schedule showing principal, interest, and remaining balance for each payment period. Compare total cost across loan terms.",
  "investment-calculator": "Project investment growth, future value, and total returns using starting amount, regular contributions, rate of return, and time horizon.",
  "stock-calculator": "Estimate stock profit, ROI, commission costs, and break-even selling price using number of shares, buy price, sell price, and brokerage fees.",
  "inflation-calculator": "Compare purchasing power across different time periods using historical or expected inflation rates. See what past money is worth today and what future",
  "finance-calculator": "All-in-one tool for interest, loan payment, savings growth, and investment estimates. Enter principal, rate, and time to get instant finance planning",
  "mortgage-payoff-calculator": "See how extra principal payments shorten your mortgage term and reduce total interest. Enter your mortgage balance, rate, term, and any extra monthly or",
  "income-tax-calculator": "Model taxable income, deductions, credits, withholding, and taxes owed using your own entered rates and assumptions for rough annual planning.",
  "compound-interest-calculator": "See how reinvested earnings accelerate wealth growth. Compare yearly, monthly, and daily compounding using principal, rate, deposits, and time.",
  "salary-calculator": "Convert salary across hourly, daily, weekly, biweekly, monthly, and annual pay to compare offers, budgets, and income scenarios.",
  "401k-calculator": "Estimate 401(k) retirement savings growth with employer match, annual contributions, expected return, and years to retirement.",
  "interest-rate-calculator": "Calculate APR, effective annual rate, nominal rate, and total borrowing cost. Compare rates across different compounding frequencies and fee structures.",
  "sales-tax-calculator": "Add or remove sales tax from any price instantly. Enter the pre-tax or post-tax amount and the tax rate to get the final total with clear subtotals.",
  "house-affordability-calculator": "Estimate how much house you can afford from income, down payment, debts, loan terms, and monthly housing costs.",
  "savings-calculator": "Project savings growth with regular deposits, interest compounding, and a target timeline. See how starting early and adding consistently builds balance",
  "rent-calculator": "Estimate rental affordability by comparing income to rent, factoring utilities, parking, insurance, and move-in costs to find a sustainable budget.",
  "marriage-tax-calculator": "Compare tax liability when filing jointly versus separately. Enter both incomes and deductions to see the marriage bonus or penalty in dollars.",
  "estate-tax-calculator": "Estimate estate tax liability and remaining value after federal and state exemptions. Enter total estate value, deductions, and chosen exemption thresholds",
  "pension-calculator": "Estimate monthly pension payouts, compare lump-sum versus annuity options, and project lifetime retirement income from defined-benefit plans.",
  "social-security-calculator": "Estimate Social Security benefits at different claiming ages. Compare early, full, and delayed retirement benefit amounts and lifetime total payouts.",
  "annuity-calculator": "Estimate annuity contributions, growth during accumulation, and monthly payout during distribution. Compare fixed, variable, and indexed annuity scenarios.",
  "annuity-payout-calculator": "Estimate monthly or annual annuity payments from a lump-sum investment. Enter principal, interest rate, payout period, and payment frequency.",
  "credit-card-calculator": "Estimate monthly interest charges and time to pay off a credit card balance. Enter balance, APR, and monthly payment to see total interest cost.",
  "credit-cards-payoff-calculator": "Build a credit card debt elimination plan using snowball or avalanche methods. Enter each card balance, APR, and minimum payment to find your debt-free",
  "debt-payoff-calculator": "Create a debt repayment plan comparing snowball and avalanche strategies. Enter multiple debts to see which payoff order saves the most interest.",
  "debt-consolidation-calculator": "Compare keeping separate debts versus consolidating into one new loan. Enter each current debt and the consolidation offer to see total savings.",
  "repayment-calculator": "Estimate loan payoff timeline, monthly payment, and total interest. Enter loan amount, interest rate, and desired monthly payment or target payoff date.",
  "student-loan-calculator": "Estimate student loan payments, total interest, payoff time, and repayment cost using balance, interest rate, loan term, and extra monthly payments.",
  "college-cost-calculator": "Estimate the total cost of a college degree including tuition, fees, room, board, books, supplies, and living expenses over the expected enrollment period.",
  "simple-interest-calculator": "Quickly calculate interest on principal-only loans. Enter principal, annual interest rate, and time in years to get interest owed and total repayment",
  "cd-calculator": "Estimate Certificate of Deposit earnings, maturity value, and annual percentage yield. Enter deposit amount, CD term, interest rate, and compounding",
  "bond-calculator": "Estimate bond price, current yield, yield to maturity, and total return. Enter face value, coupon rate, market rate, and years to maturity.",
  "mutual-fund-calculator": "Estimate mutual fund growth with systematic investment plans. Enter SIP amount, expected return, investment period, and initial lump sum.",
  "roth-ira-calculator": "Estimate tax-free Roth IRA growth and retirement withdrawals. Compare with traditional IRA using contribution limits, expected returns, and tax brackets.",
  "ira-calculator": "Estimate IRA contributions, tax deductions, growth, and retirement withdrawals. Compare Traditional and Roth IRA outcomes by tax bracket and time horizon.",
  "rmd-calculator": "Estimate annual Required Minimum Distributions from retirement accounts using IRS life expectancy tables. Enter account balance and age.",
  "vat-calculator": "Calculate VAT online in seconds. Add or remove VAT from any amount at any rate, with a clear breakdown of net price, VAT amount, and gross total.",
  "cash-back-or-low-interest-calculator": "Compare cash-back rebate versus low-interest financing on a vehicle purchase. Enter car price, both rates, rebate amount, and loan term to see which saves",
  "auto-lease-calculator": "Estimate monthly vehicle lease payments including depreciation, finance charge, taxes, and fees. Enter MSRP, residual value, money factor, and lease term.",
  "depreciation-calculator": "Estimate asset value decline using straight-line, declining balance, sum-of-years-digits, and MACRS methods. Enter purchase price, salvage value, and",
  "average-return-calculator": "Calculate arithmetic mean and geometric mean returns from a series of annual returns. Compare the two averages to understand volatility impact on true",
  "margin-calculator": "Calculate gross margin, net margin, markup percentage, and profit from cost and selling price. Essential for retail pricing and business profitability",
  "discount-calculator": "Easily calculate discounted prices, compare savings instantly, and apply tax rules for accurate selling totals from any list price.",
  "business-loan-calculator": "Estimate commercial loan payments, total interest, and borrowing cost using loan amount, interest rate, term, and any additional fees or balloon payments.",
  "debt-to-income-ratio-calculator": "Check your DTI ratio for mortgage and loan qualification. Enter monthly debt payments and gross income to see front-end, back-end, and overall DTI",
  "real-estate-calculator": "Estimate investment property ROI, cap rate, cash flow, and net operating income using purchase price, rent, expenses, financing, and appreciation",
  "take-home-paycheck-calculator": "Estimate net pay after federal and state taxes, Social Security, Medicare, and benefit deductions from your gross salary or hourly wage.",
  "personal-loan-calculator": "Estimate monthly payment, total interest, and APR for a personal loan. Enter loan amount, interest rate, origination fee, and repayment term.",
  "boat-loan-calculator": "Estimate marine financing payments, total interest, and boat loan cost using purchase price, down payment, interest rate, and loan term.",
  "lease-calculator": "Estimate equipment or vehicle lease payments, residual value, and total lease cost. Enter asset price, residual percentage, money factor, and term.",
  "refinance-calculator": "Compare your current loan with a refinance offer side by side. Enter both loan amounts, rates, terms, and closing costs to find your break-even point and",
  "budget-calculator": "Build a monthly budget by entering income, fixed expenses, variable spending, and savings goals. See surplus, deficit, and spending category breakdowns.",
  "rental-property-calculator": "Estimate rental property cash flow, cap rate, cash-on-cash return, and total ROI using purchase price, down payment, rent, expenses, and financing terms.",
  "irr-calculator": "Calculate internal rate of return from a series of cash flows. Enter initial investment and yearly net cash inflows to find the discount rate that gives",
  "roi-calculator": "Quickly calculate return on investment as a percentage and dollar gain. Enter amount invested and amount returned to see profit margin and annualized ROI.",
  "apr-calculator": "Calculate the true annual percentage rate including lender fees and closing costs, not just the nominal rate, to compare loan offers accurately.",
  "fha-loan-calculator": "Estimate FHA mortgage payments including upfront and annual mortgage insurance premiums, using home price, down payment, interest rate, and loan term.",
  "va-mortgage-calculator": "Estimate VA loan payments with zero down payment, no PMI, and the VA funding fee. Enter home price, interest rate, term, and service eligibility.",
  "home-equity-loan-calculator": "Estimate how much you can borrow against home equity and what the monthly payment will be. Enter home value, mortgage balance, rate, and term.",
  "heloc-calculator": "Estimate HELOC draw period payments, repayment phase, and total interest cost. Enter credit line amount, draw period, interest rate, and repayment term.",
  "down-payment-calculator": "Calculate your down payment from a home price or target percentage and quickly see the financed amount before you apply for a mortgage.",
  "rent-vs-buy-calculator": "Compare the long-term costs and net worth impact of renting versus buying a home. Enter home price, rent, mortgage rate, appreciation, and expected stay",
  "payback-period-calculator": "Estimate how long it takes to recover an investment from annual net cash inflows. Enter initial cost and expected yearly savings or earnings.",
  "present-value-calculator": "Discount future cash flows to today's dollars using a chosen discount rate. Enter future amount, rate, and time period to get present value.",
  "future-value-calculator": "Project what a lump sum or series of deposits will grow to over time. Enter present value, rate, periodic contributions, and compounding frequency.",
  "commission-calculator": "Estimate sales commission earnings with base salary, tiered rates, quota attainment, and bonuses. Enter revenue, commission rate, and any draw or floor",
  "mortgage-calculator-uk": "Estimate UK mortgage payments including stamp duty land tax. Enter property price, deposit, interest rate, term, and see monthly costs in GBP.",
  "canadian-mortgage-calculator": "Estimate Canadian mortgage payments with CMHC insurance premiums, stress-test qualifying rate, and amortization up to 30 years.",
  "mortgage-amortization-calculator": "Generate a full mortgage amortization table showing every payment's principal and interest split, remaining balance, and cumulative interest over the loan",
  "percent-off-calculator": "Instantly calculate the sale price and dollar savings from any percent-off discount. Enter original price and discount percentage to see the final cost.",
  "car-loan-calculator": "Estimate auto financing payments, total interest, and overall vehicle cost using car price, down payment, trade-in value, rate, and term.",
  "hourly-paycheck-calculator": "Estimate net take-home pay from hourly wages. Enter hourly rate, hours worked, pay frequency, tax withholding, and deductions to see your actual paycheck.",
  "calorie-calculator": "Estimate daily calorie needs for weight loss, maintenance, or muscle gain using age, weight, height, sex, and activity level. Get personalized energy",
  "macro-calculator": "Find your ideal daily protein, carbohydrate, and fat split based on your goal, body weight, and activity level. Perfect for flexible dieting and meal",
  "bee-calculator": "Estimate basal energy expenditure — the calories your body needs at complete rest — using the Harris-Benedict formula with your age, sex, weight, and",
  "harris-benedict-calculator": "Calculate resting metabolic rate and total daily energy needs using the classic Harris-Benedict equations. Enter age, sex, weight, height, and activity.",
  "katch-mcardle-calculator": "Estimate BMR more accurately using lean body mass rather than total weight. Ideal when you know your body fat percentage for personalized calorie targets.",
  "maintenance-calorie-calculator": "Find the exact daily calories needed to maintain your current weight. Enter your stats and activity level to stop gaining or losing unintentionally.",
  "calorie-deficit-calculator": "Plan a safe, sustainable calorie deficit for steady weight loss. Set your target weight loss rate and see daily calorie budget with projected timeline.",
  "rmr-calculator": "Estimate resting metabolic rate — the calories burned while resting — using validated formulas. Compare Mifflin-St Jeor, Harris-Benedict, and other",
  "added-sugar-intake-calculator": "Check daily added sugar consumption against WHO and AHA guidelines. Enter grams of added sugar from drinks, snacks, and processed foods.",
  "fiber-calculator": "Track daily dietary fiber intake and compare against the recommended 25-38g per day. See soluble and insoluble fiber breakdown for gut health.",
  "net-carbs-calculator": "Calculate net carbohydrates by subtracting fiber and sugar alcohols from total carbs. Essential for keto, low-carb, and diabetes meal planning.",
  "meal-calorie-calculator": "Estimate total calories, protein, carbs, and fat for any meal. Enter each food item's macros to build a meal that fits your daily targets.",
  "carb-calculator": "Find your optimal daily carbohydrate intake based on body weight, activity level, and fitness goal — whether cutting, maintaining, or building muscle.",
  "diet-risk-score-calculator": "Assess your eating pattern quality and health risk. Enter dietary habits to get a risk score for cardiovascular disease, diabetes, and nutritional",
  "calorie-intake-calculator": "Simple daily calorie estimate based on age, weight, height, sex, and general activity level. A quick starting point before fine-tuning with TDEE",
  "glycemic-index-calculator": "Estimate the glycemic index of foods and mixed meals. Compare low, medium, and high GI foods for blood sugar management and sustained energy.",
  "glycemic-load-calculator": "Calculate glycemic load from GI and carbohydrate grams per serving. More practical than GI alone for real-world blood sugar impact prediction.",
  "carbohydrate-calculator": "Estimate daily carbohydrate requirements for energy, athletic performance, and body composition goals based on your weight, activity, and training.",
  "protein-calculator": "Calculate your ideal daily protein intake in grams using body weight, activity level, and fitness goal. Essential for muscle building, recovery, and",
  "fat-intake-calculator": "Find your daily dietary fat target based on total calorie intake and health goals. Balance saturated, unsaturated, and essential fatty acid recommendations",
  "tdee-calculator": "Estimate total daily energy expenditure — the true number of calories you burn per day — accounting for BMR, activity, exercise, and the thermic effect of",
  "eer-calculator": "Calculate your estimated energy requirement using the IOM equation, factoring in age, sex, weight, height, and physical activity level for precise calorie",
  "iifym-calculator": "Flexible dieting macro split based on the If It Fits Your Macros philosophy. Get personalized protein, carb, and fat grams for any calorie goal.",
  "keto-calculator": "Find your ketogenic diet macro targets with precise net carb limits, moderate protein, and high fat ratios. Enter body stats and activity to get keto",
  "gastric-sleeve-weight-loss-calculator": "Estimate expected weight loss timeline after gastric sleeve surgery. Enter starting weight, surgery date, and typical post-op loss rates for month-by-month",
  "sodium-in-salt-calculator": "Convert between salt weight and sodium content. 1g of salt = ~400mg sodium. Useful for tracking sodium intake and reading food labels correctly.",
  "sugar-intake": "Track added sugar and total sugar intake against WHO, AHA, and national dietary guidelines. Enter daily sugar from all sources to assess health risk.",
  "vitamin-a-calculator": "Estimate retinol and beta-carotene intake from diet and supplements. Compare against RDA and upper limits for eye health, immunity, and skin.",
  "dri-calculator": "Comprehensive dietary reference intake calculator covering macronutrients, vitamins, minerals, and trace elements. Compare your intake against age and",
  "micronutrient-calculator": "Check your daily vitamin and mineral intake against RDAs and adequate intake levels. Enter diet and supplement data for a full micronutrient gap analysis.",
  "vitamin-calculator": "Estimate total daily vitamin intake from food and supplements across all 13 essential vitamins. Compare with recommended daily amounts for your age and sex",
  "vitamin-d-calculator": "Estimate vitamin D intake from sunlight exposure, fortified foods, and supplements. Compare against the 600-800 IU RDA and assess deficiency risk.",
  "iron-calculator": "Estimate daily iron intake from diet and compare with heme vs. non-heme sources. See RDA by age, sex, and pregnancy status for anemia prevention.",
  "calcium-calculator": "Track daily calcium intake for bone health and compare with the 1000-1200 mg RDA. Enter dairy, fortified foods, leafy greens, and supplement sources.",
  "magnesium-calculator": "Estimate daily magnesium intake from nuts, seeds, greens, grains, and supplements. Compare against the 310-420 mg RDA for muscle and nerve function.",
  "zinc-calculator": "Track dietary zinc from meat, shellfish, legumes, and supplements. Compare with the 8-11 mg RDA for immunity, wound healing, and hormone health.",
  "folate-calculator": "Estimate folate and folic acid intake from leafy greens, legumes, fortified grains, and prenatal supplements. Critical for pregnancy and cell division.",
  "vitamin-c-calculator": "Track ascorbic acid intake from citrus, peppers, berries, and supplements. Compare with the 75-90 mg RDA for immunity, collagen, and antioxidant protection",
  "potassium-calculator": "Estimate daily potassium intake and compare with the 2600-3400 mg recommendation. Track bananas, potatoes, beans, and other potassium-rich sources.",
  "phosphorus-calculator": "Track phosphorus intake from dairy, meat, grains, and processed foods. Important for bone health and kidney patients monitoring phosphate levels.",
  "selenium-calculator": "Estimate selenium intake from Brazil nuts, seafood, meat, and grains. Compare with the 55 mcg RDA for thyroid function and antioxidant defense.",
  "copper-calculator": "Track copper intake from shellfish, nuts, seeds, and organ meats. Compare with the 900 mcg RDA for iron metabolism, connective tissue, and nerve health.",
  "vitamin-e-calculator": "Estimate alpha-tocopherol intake from nuts, seeds, oils, and supplements. Compare with the 15 mg RDA for antioxidant cell membrane protection.",
  "vitamin-k-calculator": "Track phylloquinone intake from leafy greens, broccoli, and fermented foods. Compare with the 90-120 mcg RDA for blood clotting and bone metabolism.",
  "vitamin-b6-calculator": "Estimate pyridoxine intake from poultry, fish, potatoes, and chickpeas. Compare with the 1.3-1.7 mg RDA for protein metabolism and neurotransmitter",
  "vitamin-b12-calculator": "Track cobalamin from meat, dairy, eggs, and fortified foods. Compare with the 2.4 mcg RDA — especially important for vegans, vegetarians, and older adults.",
  "thiamin-calculator": "Estimate vitamin B1 intake from whole grains, pork, and legumes. Compare with the 1.1-1.2 mg RDA for carbohydrate metabolism and nerve function.",
  "riboflavin-calculator": "Track vitamin B2 intake from dairy, eggs, meat, and green vegetables. Compare with the 1.1-1.3 mg RDA for energy production and cellular function.",
  "niacin-calculator": "Estimate vitamin B3 intake from meat, fish, grains, and peanuts. Compare with the 14-16 mg RDA for cholesterol management and metabolic health.",
  "choline-calculator": "Track choline intake from eggs, liver, meat, and soy. Compare with the 425-550 mg RDA for brain development, liver function, and fetal health.",
  "iodine-calculator": "Estimate iodine intake from iodized salt, seafood, dairy, and seaweed. Compare with the 150 mcg RDA for thyroid hormone production and metabolism.",
  "manganese-calculator": "Track manganese from whole grains, nuts, tea, and leafy vegetables. Compare with the 1.8-2.3 mg RDA for bone formation, blood clotting, and enzyme function",
  "molybdenum-calculator": "Estimate molybdenum intake from legumes, grains, and nuts. Compare with the 45 mcg RDA for sulfur amino acid metabolism and detoxification enzymes.",
  "chromium-calculator": "Track chromium intake from broccoli, grape juice, whole grains, and meat. Compare with the 25-35 mcg RDA for blood sugar regulation and insulin sensitivity",
  "biotin-calculator": "Estimate biotin intake from eggs, nuts, seeds, and sweet potatoes. Compare with the 30 mcg RDA for healthy hair, skin, nails, and metabolism.",
  "pantothenic-acid-calculator": "Track vitamin B5 intake from avocado, mushrooms, chicken, and whole grains. Compare with the 5 mg RDA for coenzyme A synthesis and energy metabolism.",
  "water-intake-calculator": "Estimate daily hydration needs based on body weight, activity level, climate, and pregnancy. Get ounces and liters target beyond the standard 8 glasses.",
  "bmi-calculator": "Calculate BMI from height and weight, check body mass index ranges, and get a fast screening result for fitness goals and everyday health tracking.",
  "body-fat-calculator": "Estimate body fat percentage using key body measurements, compare common body-fat ranges, and track changes in body composition over time.",
  "bmr-calculator": "Estimate basal metabolic rate — the calories you burn at complete rest. Use age, sex, weight, and height to find your baseline energy needs.",
  "ideal-weight-calculator": "Find a healthy weight range based on height, age, sex, and body frame size using the Robinson, Miller, Devine, and Hamwi formulas.",
  "body-frame-size-calculator": "Measure your wrist circumference and height to determine whether you have a small, medium, or large body frame for more accurate ideal weight estimates.",
  "navy-body-fat-calculator": "Estimate body fat percentage using the U.S. Navy circumference method. Enter neck, waist, and hip measurements for a validated tape-measure body fat",
  "bedridden-patient-height-calculator": "Estimate stature from lying measurements including knee height, arm span, and demi-span. Essential for clinical nutrition and medication dosing in",
  "body-shape-calculator": "Determine your body shape category — hourglass, pear, apple, rectangle, or inverted triangle — from bust, waist, and hip circumference measurements.",
  "skinfold-body-fat-calculator": "Estimate body fat percentage from caliper measurements at 3, 4, or 7 skinfold sites using Jackson-Pollock and Durnin-Womersley prediction equations.",
  "a1c-calculator": "Convert hemoglobin A1C percentage to estimated average glucose (eAG) in mg/dL or mmol/L. Assess long-term blood sugar control over the past 2-3 months.",
  "homa-ir-calculator": "Estimate insulin resistance using fasting glucose and insulin values. HOMA-IR scores above 2.0 suggest insulin resistance requiring further evaluation.",
  "quicki-calculator": "Quantitative insulin sensitivity check using fasting insulin and glucose. QUICKI values below 0.339 indicate insulin resistance with better log-linear",
  "estimated-average-glucose-calculator": "Convert between A1C percentage and estimated average glucose. Use the ADAG study equation: eAG = 28.7 × A1C − 46.7 to estimate daily blood sugar averages.",
  "estimated-average-glucose": "Reference guide for converting A1C to eAG values. See normal, prediabetes, and diabetes ranges with mg/dL and mmol/L equivalents.",
  "blood-sugar-converter": "Instantly convert blood glucose between mg/dL and mmol/L units using the standard 18.018 conversion factor used in diabetes management worldwide.",
  "blood-sugar": "Quick reference for normal, prediabetes, and diabetes blood glucose ranges in both fasting and postprandial states across mg/dL and mmol/L.",
  "ldl-calculator": "Estimate LDL cholesterol using the Friedewald formula from total cholesterol, HDL, and triglycerides. The standard clinical calculation when direct LDL is",
  "vldl-calculator": "Estimate very low-density lipoprotein cholesterol as triglycerides divided by 5 (in mg/dL). Important for complete lipid profile assessment.",
  "cholesterol-ratio-calculator": "Assess cardiovascular risk using total cholesterol to HDL ratio, LDL to HDL ratio, and triglyceride to HDL ratio. Compare against recommended thresholds.",
  "cholesterol-units-converter": "Convert cholesterol values between mg/dL and mmol/L for total, LDL, HDL, and triglycerides. Essential for interpreting lab results across country standards",
  "cholesterol-units": "Reference guide for cholesterol normal ranges in both mg/dL and mmol/L units. Quick lookup for total, LDL, HDL, and triglyceride thresholds.",
  "bmi-calculator-for-men": "Calculate BMI specifically for men with male-specific healthy weight ranges. Enter height and weight for body mass index classification by adult male",
  "bmi-calculator-for-women": "Calculate BMI specifically for women with female-specific healthy weight ranges. Enter height and weight for body mass index classification by adult female",
  "bmi-calculator-for-kids": "Calculate BMI percentile for children and teens using CDC growth charts. Enter age, sex, height, and weight for age and sex-adjusted BMI screening.",
  "bmi-calculator-for-teens": "Calculate BMI percentile for adolescents using CDC teen growth charts. Enter age, sex, height, and weight to see where your teen falls on the BMI-for-age",
  "bmi-weight-loss-calculator": "Track your BMI as your weight changes. Set a target weight and see what BMI you will achieve at each milestone, from current to goal.",
  "geriatric-bmi-calculator": "Calculate BMI for older adults with adjusted healthy weight ranges. Research suggests a slightly higher BMI of 25-27 may be protective for seniors over 65.",
  "anorexic-bmi-calculator": "Screen for underweight BMI categories below 18.5, including moderate and severe thinness ranges. Identifies potential malnutrition requiring clinical",
  "pregnancy-calculator": "Estimate due date, conception date, and current pregnancy week using last menstrual period, ultrasound dating, or embryo transfer date. Track trimester",
  "pregnancy-weight-gain-calculator": "Track recommended pregnancy weight gain based on pre-pregnancy BMI using IOM guidelines. See week-by-week weight targets for a healthy pregnancy.",
  "pregnancy-conception-calculator": "Estimate the most likely conception date from due date, last period, or ultrasound measurements. Understand your conception window and fertilization timing",
  "due-date-calculator": "Calculate your baby's estimated due date using Naegele's rule from LMP, conception date, IVF transfer date, or ultrasound crown-rump length.",
  "ovulation-calculator": "Find your fertile window and predicted ovulation day based on cycle length. Essential for conception planning or avoiding pregnancy with cycle awareness.",
  "conception-calculator": "Estimate the best days for conception based on your menstrual cycle. Enter cycle length and last period to see fertile window and ovulation date.",
  "period-calculator": "Track your menstrual cycle, predict next period start date, and identify fertile days. Enter cycle length and last period for a personalized calendar.",
  "pace-calculator": "Calculate running, walking, or race pace per mile or kilometer. Convert between pace, speed, distance, and time for any endurance activity.",
  "marathon-pace-calculator": "Plan your marathon pacing strategy with mile-by-mile or kilometer-by-kilometer splits. Enter target finish time to see exactly what pace to hold.",
  "running-pace-calculator": "Calculate your running pace in minutes per mile or kilometer. Convert between distance, time, and pace for training runs and race planning.",
  "walking-pace-calculator": "Estimate walking speed in minutes per mile or kilometer. Calculate walk duration for any distance or find how far you can walk in a given time.",
  "race-pace-calculator": "Plan race splits for 5K, 10K, half marathon, and full marathon. Enter target finish time to get per-mile or per-kilometer pacing for each race distance.",
  "calories-burned-calculator": "Estimate energy burned during physical activities using MET values. Enter your weight, activity type, duration, and intensity for personalized calorie burn",
  "calories-burned-by-heart-rate-calculator": "Estimate calories burned using heart rate data — more accurate than activity-based estimates. Enter age, weight, average HR, and exercise duration.",
  "cycling-calorie-calculator": "Estimate calories burned cycling based on speed, distance, duration, and rider weight. Compare road cycling, mountain biking, and stationary bike energy",
  "running-calories-calculator": "Estimate calories burned while running using distance, pace, and body weight. More accurate than generic calorie estimates for run-specific energy",
  "vo2-max-calculator": "Estimate VO2 max from resting heart rate or exercise test performance. Use the Cooper test or Uth-Sorensen-Overgaard-Pedersen method for aerobic fitness.",
  "karvonen-formula-calculator": "Calculate target heart rate training zones using the Karvonen method with resting heart rate. More personalized than simple percentage-of-max formulas.",
  "target-heart-rate-calculator": "Find your fat-burning, cardio, and peak heart rate zones. Enter age and resting heart rate for personalized training intensity targets.",
  "one-rep-max-calculator": "Estimate your one-repetition maximum from submaximal lifts. Enter weight lifted and number of reps performed to predict true 1RM strength.",
  "army-body-fat-calculator": "Estimate body fat percentage using the U.S. Army tape test method. Enter height, weight, neck, and waist circumference per Army Regulation 600-9.",
  "lean-body-mass-calculator": "Estimate lean body mass — total body weight minus fat mass. Enter weight and body fat percentage to find muscle, bone, organ, and water weight.",
  "healthy-weight-calculator": "Find a realistic healthy weight range tailored to your height, frame size, and sex. Less generic than BMI alone for setting personal weight goals.",
  "body-type-calculator": "Determine your somatotype — ectomorph, mesomorph, or endomorph — from body measurements. Useful for tailoring fitness and nutrition strategies to your",
  "body-surface-area-calculator": "Estimate body surface area using Du Bois, Mosteller, Haycock, Gehan-George, and Boyd formulas. Essential for medication dosing, burn assessment, and",
  "weight-watcher-points-calculator": "Estimate Weight Watchers SmartPoints for any food using calories, saturated fat, sugar, and protein. Quick reference for WW plan followers.",
  "weight-gain-calculator": "Plan a calorie surplus for healthy weight and muscle gain. Enter current weight, target weight, and timeline to see daily calorie and macro targets.",
  "weight-gain": "Guide to healthy weight gain with calorie surplus calculations. Learn how many extra calories you need to add muscle or reach a higher body weight safely.",
  "overweight-calculator": "Check how many pounds you are above the upper boundary of a healthy weight range for your height. Simple excess-weight screening before setting a loss goal",
  "baby-formula-calculator": "Estimate daily formula volume for formula-fed infants by age and weight. See ounces per feeding and total daily intake for newborns through 12 months.",
  "baby-milk-intake-calculator": "Estimate breast milk or formula needs by baby's age and weight. Get per-feeding and daily volume recommendations for optimal infant nutrition.",
  "exclusive-pumping-calculator": "Plan pumping frequency, session duration, and daily milk output targets. Estimate freezer stash growth and daily milk needs for exclusively pumping mothers",
  "gir-calculator": "Estimate glucose infusion rate in mg/kg/min for neonatal and pediatric patients on IV fluids. Essential for NICU and PICU dextrose management.",
  "maintenance-fluids-calculator": "Calculate IV maintenance fluid rate using the 4-2-1 rule (Holliday-Segar method). Enter patient weight to get hourly and daily fluid requirements.",
  "maintenance-fluids-children-calculator": "Estimate pediatric maintenance IV fluids using the Holliday-Segar method. Enter child's weight in kg for hourly rate and 24-hour total volume.",
  "pediatric-blood-volume-calculator": "Estimate total circulating blood volume in children by age and weight. Critical for pediatric surgery, fluid resuscitation, and allowable blood loss",
  "gfr-calculator": "Estimate glomerular filtration rate using CKD-EPI, MDRD, and Cockcroft-Gault equations. Enter serum creatinine, age, sex, and race for kidney function",
  "gfr": "Reference guide for GFR ranges by CKD stage. Normal values, kidney disease classification, and when to refer to nephrology based on eGFR results.",
  "pediatric-gfr-calculator": "Estimate kidney function in children using the updated Schwartz bedside formula. Enter serum creatinine and height for pediatric eGFR in mL/min/1.73m².",
  "pediatric-gfr": "Reference for normal pediatric GFR ranges by age group. Understand kidney function values in neonates, infants, children, and adolescents.",
  "creatinine-clearance-calculator": "Estimate creatinine clearance from serum creatinine, age, weight, and sex using Cockcroft-Gault. Also calculate from 24-hour urine collection when",
  "bun-creatinine-ratio-calculator": "Assess the BUN to creatinine ratio to differentiate prerenal, intrinsic renal, and postrenal causes of acute kidney injury. Normal ratio range is 10:1 to",
  "urine-output-calculator": "Estimate hourly urine output rate in mL/kg/hr for adult and pediatric patients. Screen for oliguria using total urine volume, patient weight, and hours.",
  "urr-calculator": "Calculate urea reduction ratio to assess hemodialysis adequacy. Enter pre-dialysis and post-dialysis BUN values with URR target above 65%.",
  "fena-calculator": "Calculate fractional excretion of sodium to differentiate prerenal AKI (FENa < 1%) from acute tubular necrosis (FENa > 2%) using serum and urine labs.",
  "feurea-calculator": "Calculate fractional excretion of urea for AKI differential diagnosis when diuretics confound FENa. FEUrea < 35% suggests prerenal cause.",
  "protein-creatinine-ratio-calculator": "Estimate 24-hour urine protein from a random spot urine PCR. Enter protein and creatinine in mg/dL or mg/g to classify proteinuria severity.",
  "protein-creatinine-ratio": "Reference for spot urine protein-to-creatinine ratio interpretation. Normal, microalbuminuria, and nephrotic-range proteinuria cutoff values.",
  "ttkg-calculator": "Calculate transtubular potassium gradient to evaluate hyperkalemia. TTKG < 5 suggests renal potassium wasting; TTKG > 7 indicates appropriate renal",
  "vital-capacity-calculator": "Estimate vital capacity based on age, height, and sex. Compare measured VC against predicted values to screen for restrictive lung disease.",
  "bode-index-calculator": "Estimate COPD severity and 4-year survival using BODE index (BMI, Obstruction FEV1, Dyspnea mMRC, Exercise 6MWT). Score range 0-10.",
  "curb-65-calculator": "Assess community-acquired pneumonia severity and 30-day mortality risk using confusion, urea, respiratory rate, blood pressure, and age ≥ 65 criteria.",
  "fev1-fvc-ratio-calculator": "Calculate the FEV1/FVC ratio from spirometry to screen for obstructive (ratio < 0.70) versus restrictive (normal ratio, low FVC) lung patterns.",
  "lung-capacity-calculator": "Estimate total lung capacity, vital capacity, residual volume, functional residual capacity, and tidal volume based on age, height, sex, and predicted",
  "endotracheal-tube-size-calculator": "Estimate appropriate endotracheal tube internal diameter and insertion depth by patient age and height. Includes cuffed and uncuffed tube recommendations.",
  "qp-qs-calculator": "Calculate intrapulmonary shunt fraction (Qp/Qs ratio) for congenital heart disease assessment. Enter oxygen saturation values from cardiac catheterization.",
  "peak-flow-calculator": "Estimate normal peak expiratory flow rate based on age, height, and sex. Compare measured PEFR to predicted values for asthma management zones.",
  "peak-flow": "Reference for peak expiratory flow rate normal values and asthma action zones. Green, yellow, and red zone PEFR thresholds for adults and children.",
  "qsofa-calculator": "Quick SOFA bedside assessment for sepsis screening using respiratory rate ≥ 22, altered mentation, and systolic BP ≤ 100 mmHg. Score ≥ 2 indicates high",
  "qsofa": "Reference guide for qSOFA sepsis screening criteria. Interpretation of respiratory rate, mental status, and blood pressure components with clinical context",
  "a-a-gradient-calculator": "Calculate the alveolar-arterial oxygen gradient to assess gas exchange. Enter FiO2, PaO2, PaCO2, and atmospheric pressure for A-a gradient interpretation.",
  "pao2-fio2-ratio-calculator": "Calculate PaO2/FiO2 ratio to classify ARDS severity. P/F ratio ≤ 300 = mild, ≤ 200 = moderate, ≤ 100 = severe ARDS per Berlin definition.",
  "oxygenation-index-calculator": "Calculate oxygenation index for mechanically ventilated patients. OI = (FiO2 × MAP × 100) / PaO2. Values above 25 suggest severe respiratory failure.",
  "mean-airway-pressure-calculator": "Estimate mean airway pressure from ventilator settings — PIP, PEEP, inspiratory time, and respiratory rate. Key parameter for oxygenation management.",
  "dead-space-calculator": "Estimate physiologic dead space ventilation using the Bohr equation. Enter PaCO2 and mixed expired PCO2 where available or use end-tidal CO2.",
  "rsbi-calculator": "Calculate rapid shallow breathing index (RSBI) for spontaneous breathing trial. RSBI = respiratory rate / tidal volume in liters. Values < 105 predict",
  "mean-arterial-pressure-calculator": "Calculate mean arterial pressure from systolic and diastolic blood pressure. MAP = diastolic + (systolic - diastolic) / 3. Target MAP > 65 mmHg for organ",
  "pulse-pressure-calculator": "Calculate pulse pressure as systolic minus diastolic blood pressure. Widened pulse pressure (> 60 mmHg) may indicate arterial stiffness or aortic",
  "blood-pressure-calculator": "Classify blood pressure readings as normal, elevated, stage 1, or stage 2 hypertension per ACC/AHA guidelines. Enter systolic and diastolic values.",
  "cardiac-output-calculator": "Calculate cardiac output from heart rate and stroke volume using the Fick principle or Doppler method. CO = HR × SV. Normal range 4-8 L/min.",
  "cardiac-index-calculator": "Normalize cardiac output to body surface area. CI = CO / BSA. Normal range 2.5-4.0 L/min/m². Essential for hemodynamic assessment across different body",
  "stroke-volume-calculator": "Estimate stroke volume from cardiac output and heart rate. Also calculate from LVOT diameter and VTI using echocardiography measurements.",
  "rate-pressure-product-calculator": "Estimate myocardial oxygen demand as heart rate × systolic blood pressure. RPP > 20,000 may indicate cardiac stress during exercise testing.",
  "duke-treadmill-score-calculator": "Estimate cardiac prognosis from exercise treadmill test using exercise duration, ST-segment deviation, and angina. Low-risk ≥ 5, intermediate -10 to 4,",
  "rcri-calculator": "Estimate perioperative cardiac risk using Revised Cardiac Risk Index criteria: high-risk surgery, ischemic heart disease, heart failure, stroke/TIA,",
  "rcri": "Reference for Revised Cardiac Risk Index scoring and interpretation. RCRI criteria, point values, and associated perioperative major cardiac event rates.",
  "pulmonary-vascular-resistance-calculator": "Calculate pulmonary vascular resistance from hemodynamic data. PVR = (mPAP - PCWP) / CO in Wood units. Normal PVR < 3 Wood units or < 250 dyn·s/cm⁵.",
  "pvr": "Reference for pulmonary vascular resistance normal values and interpretation. Wood units to dyn·s/cm⁵ conversion and PH classification thresholds.",
  "mitral-valve-area-calculator": "Estimate mitral valve area by pressure half-time method from echocardiography. MVA = 220 / PHT. Normal MVA 4-6 cm²; severe MS < 1.0 cm².",
  "mitral-valve-area": "Reference for mitral valve area normal values and mitral stenosis severity grading. PHT method, planimetry, and continuity equation standards.",
  "abi-calculator": "Calculate ankle-brachial index using systolic blood pressure at ankle and arm. ABI < 0.90 indicates peripheral artery disease. Enter bilateral ankle and",
  "shock-index-calculator": "Calculate shock index as heart rate divided by systolic blood pressure. Normal range 0.5-0.7. Values > 0.9 suggest hemodynamic compromise or early shock.",
  "anc-calculator": "Calculate absolute neutrophil count from total WBC and neutrophil percentage (segs + bands). ANC < 500 indicates severe neutropenia with infection risk.",
  "anc-without-bands-calculator": "Calculate ANC using only segmented neutrophils excluding band forms. Some labs report bands separately — this version uses segmented percentage only.",
  "lymphocyte-count-calculator": "Calculate absolute lymphocyte count from total WBC and lymphocyte percentage on CBC differential. ALC < 1000 suggests lymphopenia requiring evaluation.",
  "eosinophil-count-calculator": "Calculate absolute eosinophil count from total WBC and eosinophil percentage. AEC > 500 suggests eosinophilia; > 1500 indicates hypereosinophilic syndrome.",
  "nlr-calculator": "Calculate neutrophil-to-lymphocyte ratio as an inflammatory and prognostic marker. NLR > 3-5 associated with worse outcomes in cardiac, oncologic, and",
  "rbc-indices-calculator": "Calculate MCV, MCH, and MCHC from hemoglobin, hematocrit, and RBC count. Essential for classifying anemia as microcytic, normocytic, or macrocytic.",
  "hematocrit-to-hemoglobin-ratio-calculator": "Convert between hematocrit percentage and hemoglobin concentration. Hct ≈ Hgb × 3 (rule of three). Check for discrepancies that suggest lab error or",
  "plasma-volume-calculator": "Estimate circulating plasma volume from hematocrit and total blood volume. Used in therapeutic plasma exchange and fluid resuscitation planning.",
  "mentzer-index-calculator": "Differentiate iron deficiency anemia from beta-thalassemia trait using MCV ÷ RBC count. MI < 13 suggests thalassemia trait; MI > 13 suggests iron",
  "inr-calculator": "Calculate INR from patient PT and laboratory ISI value. Target INR 2.0-3.0 for most warfarin indications. Track anticoagulation intensity for safety.",
  "iron-deficiency-calculator": "Assess iron status using ferritin, serum iron, TIBC, and transferrin saturation. TSAT < 20% and ferritin < 30 suggest iron deficiency with or without",
  "fresh-frozen-plasma-dose-calculator": "Estimate FFP volume needed to correct INR to target. Enter patient weight, current INR, target INR, and plasma volume for transfusion planning.",
  "allowable-blood-loss-calculator": "Estimate maximum allowable surgical blood loss before transfusion is indicated. Enter patient weight, starting Hct, and minimum acceptable Hct.",
  "age-adjusted-d-dimer-calculator": "Adjust D-dimer cutoff for patients over 50: age × 10 mcg/L. Reduces false positives while maintaining excellent sensitivity for VTE exclusion.",
  "blood-volume-calculator": "Estimate total circulating blood volume by patient weight and sex. Adult male ~75 mL/kg, adult female ~65 mL/kg. Essential for surgery and transfusion",
  "absolute-reticulocyte-count-calculator": "Calculate absolute reticulocyte count from reticulocyte percentage and RBC count. Assess bone marrow response to anemia. ARC > 100,000 suggests adequate",
  "corrected-reticulocyte-count-calculator": "Correct reticulocyte count for degree of anemia using reticulocyte % × (patient Hct / normal Hct). More accurate assessment of marrow erythropoietic",
  "transferrin-saturation-calculator": "Calculate transferrin saturation from serum iron and TIBC. TSAT = (iron / TIBC) × 100. Values < 20% indicate iron deficiency; > 45% suggest iron overload.",
  "corrected-calcium-calculator": "Adjust serum calcium for low albumin levels. Corrected Ca = measured Ca + 0.8 × (4.0 - albumin). Essential when albumin is below 4.0 g/dL.",
  "anion-gap-calculator": "Calculate serum anion gap (Na - Cl - HCO3) for metabolic acidosis differential. Normal gap 8-12. Elevated gap suggests MUDPILES; normal gap suggests",
  "serum-osmolality-calculator": "Estimate serum osmolality from Na, glucose, and BUN: 2×Na + glucose/18 + BUN/2.8. Compare with measured osmolality to calculate osmolal gap.",
  "sodium-correction-calculator": "Correct serum sodium for hyperglycemia: corrected Na = measured Na + 1.6 × (glucose - 100) / 100 in mg/dL. Prevents misdiagnosis of hyponatremia.",
  "sodium-correction-rate-calculator": "Guide safe sodium correction rate for hyponatremia. Target ≤ 8-10 mmol/L per 24 hours. Faster correction risks osmotic demyelination syndrome.",
  "sodium-deficit-calculator": "Estimate total body sodium deficit to correct hyponatremia. Na deficit = 0.6 × weight × (target Na - current Na) for males; use 0.5 for females.",
  "water-deficit-calculator": "Estimate free water deficit in hypernatremia. Water deficit = 0.6 × weight × (current Na / 140 - 1). Guides fluid replacement rate and composition.",
  "urine-anion-gap-calculator": "Calculate urine anion gap (Na + K - Cl) to assess distal renal tubular acidosis. Negative UAG suggests GI bicarbonate loss; positive UAG suggests RTA.",
  "acid-base-calculator": "Analyze arterial blood gas for primary acid-base disorder, compensation, and mixed disorders. Systematic approach using pH, PaCO2, and HCO3 values.",
  "arterial-blood-ph-calculator": "Interpret arterial blood gas pH, PaCO2, and HCO3 values. Classify as normal, respiratory acidosis/alkalosis, or metabolic acidosis/alkalosis with",
  "venous-blood-ph-calculator": "Interpret venous blood gas pH and electrolytes. Venous pH is typically 0.03-0.05 lower than arterial. Useful when ABG is not available.",
  "bicarbonate-deficit-calculator": "Estimate bicarbonate replacement needed in metabolic acidosis. HCO3 deficit = 0.5 × weight × (target HCO3 - current HCO3). Guide slow correction.",
  "corrected-magnesium-calculator": "Adjust serum magnesium for low albumin levels. Corrected Mg = measured Mg + 0.005 × (4.0 - albumin). Important when albumin is below 4.0 g/dL.",
  "winters-formula-calculator": "Assess respiratory compensation in metabolic acidosis. Expected PaCO2 = 1.5 × HCO3 + 8 ± 2. Higher measured PaCO2 suggests superimposed respiratory",
  "total-body-water-calculator": "Estimate total body water using Watson, Hume-Weyers, or 60% body weight formulas. TBW calculations for fluid management and pharmacokinetic dosing.",
  "sodium-change-calculator-in-hypertriglyceridemia": "Correct apparent hyponatremia caused by severe hypertriglyceridemia. Corrected Na = measured Na + (triglycerides in mg/dL / 500) when triglycerides exceed",
  "albumin-globulin-ratio-calculator": "Calculate albumin to globulin ratio from total protein and albumin. Low A/G ratio < 1.0 may indicate liver disease, inflammation, or nephrotic syndrome.",
  "ast-alt-ratio-calculator": "Calculate De Ritis ratio (AST/ALT) to differentiate liver disease etiology. Ratio > 2 suggests alcoholic hepatitis; ratio < 1 suggests viral hepatitis or",
  "saag-calculator": "Calculate serum-ascites albumin gradient. SAAG = serum albumin - ascites albumin. SAAG ≥ 1.1 suggests portal hypertension; SAAG < 1.1 suggests other causes",
  "child-pugh-calculator": "Assess liver disease severity and cirrhosis prognosis using bilirubin, albumin, INR, ascites, and encephalopathy. Class A (5-6), B (7-9), C (10-15).",
  "apri-calculator": "Calculate AST to Platelet Ratio Index for noninvasive liver fibrosis screening. APRI > 1.5 suggests significant fibrosis; APRI > 2.0 suggests cirrhosis.",
  "fib-4-calculator": "Estimate liver fibrosis using FIB-4 index: (age × AST) / (platelets × √ALT). Score < 1.45 rules out advanced fibrosis; > 3.25 suggests advanced fibrosis.",
  "glasgow-coma-scale-calculator": "Assess level of consciousness using eye (1-4), verbal (1-5), and motor (1-6) responses. Total GCS 3-15. Score ≤ 8 indicates severe brain injury.",
  "apgar-score-calculator": "Assess newborn health at 1 and 5 minutes after birth using appearance, pulse, grimace, activity, and respiration. Score 7-10 normal; < 7 requires attention",
  "braden-scale-calculator": "Assess pressure ulcer risk using sensory perception, moisture, activity, mobility, nutrition, and friction/shear. Score ≤ 18 indicates risk; ≤ 12 high risk",
  "morse-fall-scale-calculator": "Assess inpatient fall risk using history of falling, secondary diagnosis, ambulatory aid, IV therapy, gait, and mental status. Score > 45 indicates high",
  "cage-questionnaire-calculator": "Screen for alcohol use disorder with 4 questions: Cut down, Annoyed, Guilty, Eye-opener. Score ≥ 2 is clinically significant for alcohol dependence.",
  "centor-score-calculator": "Assess probability of Group A streptococcal pharyngitis using fever, tonsillar exudates, cervical adenopathy, and absence of cough. Modified Centor adds",
  "centor": "Reference for Centor and modified Centor (McIsaac) scoring criteria for strep pharyngitis. Score-driven antibiotic recommendations and testing guidance.",
  "gad-7-calculator": "Screen for generalized anxiety disorder severity over the past 2 weeks. Score 0-4 minimal, 5-9 mild, 10-14 moderate, 15-21 severe anxiety.",
  "phq-9-calculator": "Screen for depression severity and monitor treatment response using 9 DSM-5 criteria. Score 5-9 mild, 10-14 moderate, 15-19 moderately severe, 20-27 severe",
  "audit-c-calculator": "3-question alcohol screening for hazardous drinking using consumption questions from the full AUDIT. Score ≥ 4 men or ≥ 3 women indicates risky drinking.",
  "audit-test-calculator": "Full 10-question Alcohol Use Disorders Identification Test. Assess consumption, dependence symptoms, and alcohol-related problems. Score ≥ 8 indicates",
  "has-bled-calculator": "Assess 1-year major bleeding risk in atrial fibrillation patients on anticoagulation. Includes hypertension, renal/liver function, stroke, bleeding, labile",
  "heart-score-calculator": "Risk stratify emergency department chest pain patients. History, ECG, Age, Risk factors, and Troponin. Score 0-3 low risk; 4-6 moderate; 7-10 high risk for",
  "4t-score-calculator": "Assess pretest probability of heparin-induced thrombocytopenia using Thrombocytopenia, Timing, Thrombosis, and oTher causes. Score 0-3 low, 4-5",
  "cha2ds2-vasc-calculator": "Assess annual stroke risk in non-valvular atrial fibrillation. CHF, HTN, Age ≥ 75 (2 pts), DM, Stroke/TIA (2 pts), Vascular disease, Age 65-74, Sex female.",
  "dapt-calculator": "Guide dual antiplatelet therapy duration after coronary stent. Balance ischemic risk reduction against bleeding risk using patient-specific DAPT score",
  "mipi-calculator": "Calculate Mantle Cell Lymphoma International Prognostic Index using age, ECOG performance, LDH, and WBC count. Risk-stratify MCL patients.",
  "gout-diagnosis-calculator": "Estimate gout probability from clinical and laboratory criteria including joint involvement, episode characteristics, urate level, and imaging findings.",
  "sleep-debt-calculator": "Estimate accumulated sleep deficit by comparing actual sleep hours against recommended 7-9 hours per night. See recovery time needed to repay sleep debt.",
  "epworth-sleepiness-scale-calculator": "Assess daytime sleepiness by rating likelihood of dozing in 8 common situations. Score 0-24. Score ≥ 10 suggests excessive daytime sleepiness; ≥ 16 severe.",
  "pediatric-epworth-sleepiness-scale-calculator": "Assess daytime sleepiness in children by rating dozing likelihood in 8 child-appropriate scenarios. Score ≥ 10 suggests pediatric sleep disorder evaluation",
  "stop-bang-calculator": "Screen for obstructive sleep apnea risk using Snoring, Tiredness, Observed apnea, Pressure (HTN), BMI > 35, Age > 50, Neck > 40 cm, Gender male.",
  "ahi-calculator": "Calculate apnea-hypopnea index from total apnea and hypopnea events divided by sleep hours. AHI 5-15 mild, 15-30 moderate, > 30 severe OSA.",
  "absi-calculator": "Calculate A Body Shape Index using waist circumference, BMI, and height. ABSI above 0.083 indicates increased all-cause mortality risk independent of BMI.",
  "a-body-shape-index-calculator": "Estimate mortality hazard from body shape using the ABSI formula. Combines waist circumference, height, and BMI for a more complete risk picture than BMI",
  "adjusted-body-weight-calculator": "Calculate adjusted body weight for obese patients: ABW = IBW + 0.4 × (actual weight - IBW). Used for medication dosing and nutritional calculations.",
  "adjusted-weight-calculator": "Estimate ideal body weight and adjusted body weight for clinical use. Multiple formulas including Devine, Robinson, and 40% adjustment for obesity.",
  "bai-calculator": "Estimate body adiposity index using hip circumference and height. BAI = hip / height^1.5 - 18. An alternative to BMI that does not require weight",
  "bri-calculator": "Calculate body roundness index from height and waist circumference. BRI values range from 1 to 20+ and may better predict central obesity health risks than",
  "body-roundness-index-calculator": "Estimate body shape and central obesity using body roundness index. Combines height and waist circumference in an elliptical model for visceral fat",
  "bsa-calculator": "Estimate body surface area using Du Bois, Mosteller, Haycock, Gehan-George, and Boyd formulas. Critical for chemotherapy dosing, cardiac index, and burn",
  "ffmi-calculator": "Calculate fat-free mass index: FFMI = fat-free mass / height². Normalized FFMI > 25 suggests supraphysiological muscle development. Adjust for height in",
  "ponderal-index-calculator": "Calculate Rohrer ponderal index: PI = weight / height³. Used in neonatal and pediatric growth assessment as an alternative measure of body proportionality.",
  "rfm-calculator": "Estimate relative fat mass using only height and waist circumference. RFM more accurately predicts DEXA-measured body fat than BMI across ethnic groups.",
  "relative-fat-mass-calculator": "Estimate body fat percentage from height and waist circumference without scales. RFM formula validated against DEXA for quick body composition screening.",
  "waist-to-hip-ratio-calculator": "Calculate waist-to-hip ratio for central obesity and cardiovascular risk assessment. WHR > 0.90 male or > 0.85 female indicates increased health risk.",
  "waist-hip-ratio-calculator": "Compare waist and hip circumference ratio as a body fat distribution measure. Apple-shaped pattern (high WHR) carries greater metabolic risk than",
  "waist-to-height-ratio-calculator": "Calculate waist-to-height ratio. WHtR > 0.5 indicates increased cardiometabolic risk regardless of BMI. Keep your waist less than half your height.",
  "waist-height-ratio-calculator": "Quick central adiposity screen comparing waist to height. A simple metric: your waist should be less than half your height for optimal health.",
  "weight-loss-percentage-calculator": "Calculate weight loss as a percentage of starting weight. Track progress over time and compare against clinical targets of 5-10% for health improvements.",
  "bac-calculator": "Estimate blood alcohol concentration from number, type, and timing of drinks, plus body weight and sex. Understand BAC levels, legal limits, and",
  "alcohol-unit-calculator": "Count UK standard alcohol units from drink volume and ABV. 1 unit = 8g pure alcohol. Track weekly intake against the 14-unit NHS guideline.",
  "standard-drink-calculator": "Compare alcohol serving sizes across countries. Convert between US standard drinks (14g), UK units (8g), and Australian standards (10g) based on volume and",
  "pack-year-calculator": "Calculate cumulative smoking exposure in pack-years. Pack-years = (cigarettes per day / 20) × years smoked. 30+ pack-years is threshold for lung cancer",
  "parkland-formula-calculator": "Estimate burn resuscitation fluid requirements using the Parkland formula: 4 mL × weight in kg × %TBSA burned. Half given in first 8 hours, half over next",
  "cerebral-perfusion-pressure-calculator": "Calculate CPP = MAP - ICP. Target CPP 60-70 mmHg in traumatic brain injury. Enter mean arterial pressure and intracranial pressure values.",
  "pearl-index-calculator": "Estimate contraceptive failure rate as pregnancies per 100 woman-years. Compare method effectiveness using the Pearl Index from clinical trial data.",
  "metabolic-syndrome-calculator": "Assess metabolic syndrome criteria: waist circumference, triglycerides, HDL, blood pressure, and fasting glucose. 3+ positive criteria = metabolic syndrome",
  "plasma-osmolality-calculator": "Estimate plasma osmolality from sodium, glucose, and BUN concentrations. Compare measured vs. calculated osmolality to detect osmolar gap from toxins.",
  "iv-flow-rate-calculator": "Calculate IV infusion rate in mL/hr, drops per minute, and infusion duration. Enter volume, time, and drop factor for accurate intravenous fluid",
  "drip-rate-calculator": "Calculate IV drip rate in drops per minute (gtt/min) using volume, time, and tubing drop factor. Microdrip (60 gtt/mL) vs macrodrip (10, 15, or 20 gtt/mL).",
  "incidence-rate-calculator": "Calculate disease incidence rate as new cases per person-time at risk. Essential for epidemiological monitoring and outbreak investigation in defined",
  "mortality-rate-calculator": "Calculate crude, cause-specific, age-specific, and age-adjusted mortality rates. Enter deaths and population for standardized mortality comparisons.",
  "nnt-calculator": "Calculate number needed to treat from absolute risk reduction. NNT = 1/ARR. Lower NNT means more effective treatment. Consider confidence intervals and",
  "vaccine-efficacy-calculator": "Estimate vaccine efficacy from attack rates in vaccinated and unvaccinated groups. VE = 1 - (ARV/ARU). Calculate confidence intervals and absolute risk",
  "blood-donation-due-date-calculator": "Find your next eligible blood donation date. Whole blood every 56 days, double red cells every 112 days, platelets every 7 days (up to 24 times per year).",
  "blood-donor-calculator": "Quickly check blood donation eligibility criteria. Verify age, weight, hemoglobin, travel, medication, and health conditions against standard donor",
  "blood-type-calculator": "Predict possible child blood groups from parental ABO and Rh types. Understand inheritance patterns of A, B, O alleles and Rh factor compatibility.",
  "luteal-phase-calculator": "Calculate luteal phase length as days from ovulation to next period. Normal luteal phase is 12-16 days. Short luteal phase < 10 days may affect fertility.",
  "qtc-calculator": "Calculate corrected QT interval using Bazett, Fridericia, Framingham, and Hodges formulas. QTc > 450ms male or > 470ms female indicates prolonged",
  "lights-criteria-calculator": "Classify pleural effusion as transudate or exudate using Light's criteria. Pleural fluid/serum protein > 0.5, LDH > 0.6, or pleural LDH > 2/3 upper limit.",
  "light-s-criteria": "Reference for Light's criteria in pleural effusion classification. Transudate vs exudate differentiation rules and clinical interpretation with common",
  "scientific-calculator": "Full-featured online scientific calculator with trigonometry, logarithms, exponents, roots, factorials, and constants. Perfect for students, engineers, and",
  "fraction-calculator": "Add, subtract, multiply, and divide fractions with step-by-step solutions. Simplify results, convert between improper fractions and mixed numbers instantly",
  "percentage-calculator": "Calculate percentage of a number, percent increase or decrease, percent change, and percentage difference. Enter two values to find the third in any",
  "triangle-calculator": "Solve triangle sides, angles, area, and perimeter using SSS, SAS, ASA, AAS, or SSA input. Applies law of sines, law of cosines, and Heron's formula.",
  "volume-calculator": "Compute volume of cubes, rectangular prisms, spheres, cylinders, cones, pyramids, and composite shapes. Enter dimensions in your chosen unit for instant",
  "standard-deviation-calculator": "Find population standard deviation, sample standard deviation, variance, and mean from a dataset. See step-by-step calculation of sum of squared deviations",
  "number-sequence-calculator": "Find the next terms in arithmetic, geometric, quadratic, cubic, and Fibonacci sequences. Enter known terms to identify the pattern and extend the sequence.",
  "percent-error-calculator": "Calculate percent error between experimental and accepted values. Percent error = |experimental - accepted| / accepted × 100. Assess measurement accuracy.",
  "exponent-calculator": "Calculate powers, roots, and exponential expressions with any base and exponent. Handle positive, negative, fractional, and decimal exponents accurately.",
  "binary-calculator": "Perform binary addition, subtraction, multiplication, and division. Convert between binary, decimal, octal, and hexadecimal number systems with bitwise",
  "hex-calculator": "Perform hexadecimal arithmetic including addition, subtraction, multiplication, division, and bitwise AND/OR/XOR operations. Convert hex to decimal,",
  "half-life-calculator": "Calculate radioactive or biological half-life decay: remaining quantity, elapsed time, initial quantity, or decay constant. Solve exponential decay",
  "quadratic-formula-calculator": "Solve quadratic equations ax² + bx + c = 0 using the quadratic formula. Shows discriminant, real and complex roots, vertex, and axis of symmetry.",
  "slope-calculator": "Find the slope of a line from two points using rise over run. Calculate slope-intercept form, point-slope form, and angle of inclination of the line.",
  "log-calculator": "Evaluate logarithms with any base including natural log (ln), common log (log10), and custom bases. Solve for any variable in logarithmic expressions.",
  "area-calculator": "Calculate area of rectangles, circles, triangles, parallelograms, trapezoids, ellipses, and regular polygons. Enter dimensions and get instant surface area",
  "sample-size-calculator": "Find the minimum sample size needed for surveys and experiments at your desired confidence level, margin of error, and population proportion estimate.",
  "probability-calculator": "Calculate probability of single events, intersections, unions, and conditional probabilities. Supports independent and dependent events with clear formula",
  "statistics-calculator": "Compute descriptive statistics from a dataset: mean, median, mode, range, variance, standard deviation, quartiles, skewness, kurtosis, and five-number",
  "mean-median-mode-range-calculator": "Find central tendency measures and spread from your dataset. Calculate arithmetic mean, median position and value, modal frequency, and range",
  "permutation-and-combination-calculator": "Count permutations (nPr) and combinations (nCr) for any n and r values. See factorial expansions and understand the difference between ordered and",
  "z-score-calculator": "Standardize raw scores to z-scores and find percentiles from the standard normal distribution. Calculate probability above, below, or between z-values.",
  "confidence-interval-calculator": "Calculate confidence intervals for means and proportions at 90%, 95%, and 99% confidence levels. See margin of error, lower bound, and upper bound.",
  "ratio-calculator": "Simplify ratios to lowest terms, solve proportion equations, and compare ratios. Convert between part-to-part and part-to-whole ratio formats easily.",
  "distance-calculator": "Calculate Euclidean distance between two points in 2D or 3D coordinate space. Apply the distance formula: d = √((x₂-x₁)² + (y₂-y₁)² + (z₂-z₁)²).",
  "circle-calculator": "Find radius, diameter, circumference, and area of a circle from any one known measurement. Uses π with precise rounding for all geometric circle properties",
  "surface-area-calculator": "Compute surface area of cubes, prisms, pyramids, cylinders, cones, spheres, and composite solids. Enter each dimension for total exterior area results.",
  "pythagorean-theorem-calculator": "Solve for the hypotenuse or leg of a right triangle using a² + b² = c². Enter any two sides to find the third with step-by-step Pythagorean verification.",
  "right-triangle-calculator": "Solve right triangle sides and angles using trigonometry. Enter any two values (sides or angles) to get all remaining measurements with sine, cosine, and",
  "root-calculator": "Calculate square roots, cube roots, fourth roots, and any nth root. Handle negative radicands for odd roots and simplify radical expressions.",
  "least-common-multiple-calculator": "Find the least common multiple of two or more numbers using prime factorization, listing multiples, or the LCM-GCD relationship: LCM(a,b) = |a×b| /",
  "greatest-common-factor-calculator": "Find the greatest common divisor of two or more numbers using Euclidean algorithm, prime factorization, or listing factors. Simplify fractions with GCF.",
  "factor-calculator": "List all factors and factor pairs of any positive integer. Find prime factorization, identify perfect square factors, and see proper factor subsets.",
  "rounding-calculator": "Round numbers to any decimal place: nearest whole, tenths, hundredths, thousandths, or custom precision. Supports standard, floor, ceiling, and banker's",
  "matrix-calculator": "Perform matrix operations: addition, subtraction, multiplication, transpose, determinant, inverse, rank, and eigenvalues. Enter matrices up to 10×10",
  "scientific-notation-calculator": "Convert between standard decimal form and scientific notation. Multiply, divide, add, and subtract numbers in scientific notation with proper significant",
  "big-number-calculator": "Perform arithmetic with extremely large integers beyond standard calculator limits. Addition, subtraction, multiplication, division, and modulo for",
  "prime-factorization-calculator": "Decompose any integer into its unique product of prime factors. See the factor tree, prime power notation, and verification of the fundamental theorem of",
  "common-factor-calculator": "Find all factors common to two or more numbers. List shared factors, identify the greatest common factor, and simplify fractions or ratios.",
  "basic-calculator": "Simple online calculator for addition, subtraction, multiplication, division, and percentage. Clean interface for quick everyday arithmetic without",
  "long-division-calculator": "Perform long division with step-by-step quotient, remainder, and decimal places. See each subtraction and bring-down operation for learning and",
  "average-calculator": "Calculate arithmetic mean, weighted mean, median, and mode from any dataset. Quick statistical summary without needing a full statistics package.",
  "p-value-calculator": "Find statistical significance from test statistics: z-score, t-value, chi-square, and F-ratio. Determine two-tailed and one-tailed p-values with degrees of",
  "absolute-value-calculator": "Calculate the absolute value or modulus of any real number — its distance from zero on the number line. Solve simple absolute value equations.",
  "factorial-calculator": "Compute n! (n factorial) for any non-negative integer. Factorial = n × (n-1) × ... × 1. Essential for permutations, combinations, and probability",
  "modulo-calculator": "Find the remainder of division (a mod b). Calculate congruences and clock arithmetic for modular math, programming, and cryptography applications.",
  "remainder-calculator": "Find the quotient and remainder of integer division. Enter dividend and divisor to get the quotient (integer division result) and remainder separately.",
  "mean-calculator": "Calculate the arithmetic mean (average) of any set of numbers. Sum all values and divide by count for the simple average used in everyday statistics.",
  "median-calculator": "Find the middle value in a sorted dataset. For even counts, averages the two middle values. More robust to outliers than the arithmetic mean.",
  "mode-calculator": "Identify the most frequently occurring value(s) in a dataset. Supports unimodal, bimodal, and multimodal distributions with frequency counts.",
  "range-calculator": "Calculate the spread between the maximum and minimum values in a dataset. Range = max - min. Quick measure of dispersion for data analysis.",
  "combination-calculator": "Count possible combinations (nCr) where order does not matter. Calculate how many ways to choose r items from a set of n distinct items.",
  "permutation-calculator": "Count possible permutations (nPr) where order matters. Calculate how many ways to arrange r items selected from a set of n distinct items.",
  "conversion-calculator": "All-in-one unit converter for length, area, volume, mass, temperature, pressure, energy, power, speed, and time. Switch between metric, imperial, and",
  "roman-numeral-converter": "Convert between Arabic numbers and Roman numerals instantly. Supports values up to 3999 with proper subtractive notation (IV, IX, XL, XC, CD, CM).",
  "area-converter": "Convert area between acres, square feet, square meters, hectares, square miles, square yards, and square kilometers. Essential for real estate and land",
  "cooking-measurement-converter": "Convert cooking measurements between cups, tablespoons, teaspoons, milliliters, fluid ounces, pints, quarts, and gallons. Scale recipes with confidence.",
  "energy-converter": "Convert energy between joules, calories, kilocalories, BTU, kilowatt-hours, foot-pounds, and electron volts. Useful for physics, nutrition, and engineering",
  "length-converter": "Convert length and distance between miles, kilometers, meters, feet, inches, yards, centimeters, millimeters, and nautical miles. Precise conversions for",
  "pressure-converter": "Convert pressure between PSI, bar, pascal, atmosphere, torr, mmHg, inHg, and kilopascal. Essential for engineering, meteorology, and medical applications.",
  "power-converter": "Convert power between watts, kilowatts, horsepower (mechanical and metric), BTU per hour, and foot-pounds per second. Compare engine and electrical power",
  "speed-converter": "Convert speed between MPH, KPH, meters per second, knots, feet per second, and Mach. Pace and velocity conversions for travel, sports, and physics.",
  "temperature-converter": "Convert temperature between Celsius, Fahrenheit, Kelvin, Rankine, and Réaumur scales. Instant conversion with formulas: F = C×9/5+32, K = C+273.15.",
  "time-converter": "Convert time between seconds, minutes, hours, days, weeks, months, and years. Quick unit switching for scheduling, project planning, and time calculations.",
  "volume-converter": "Convert volume between liters, gallons (US and UK), cubic meters, milliliters, fluid ounces, quarts, pints, and cups. Liquid and dry volume conversions.",
  "weight-converter": "Convert weight and mass between kilograms, pounds, ounces, grams, stone, metric tons, and milligrams. Accurate conversions for health, shipping, and",
  "shoe-size-conversion": "Convert shoe sizes between US, UK, European, Japanese, and Australian sizing systems for men, women, and kids. Find your size in any international standard",
  "concrete-calculator": "Estimate concrete volume in cubic yards, bags needed, and total cost for slabs, footings, columns, and walls. Enter dimensions, thickness, and waste factor",
  "square-footage-calculator": "Calculate area in square feet and square meters for rectangular, L-shaped, and irregular floor plans. Essential for flooring, painting, and real estate.",
  "roofing-calculator": "Estimate roofing squares, bundles of shingles, underlayment, and cost for roof replacement. Enter roof dimensions, pitch, and material type.",
  "tile-calculator": "Estimate floor or wall tile quantity, grout, thinset, and total project cost. Enter room dimensions, tile size, grout width, and waste factor.",
  "mulch-calculator": "Estimate cubic yards or bags of mulch needed for landscaping beds. Enter bed area and desired depth in inches for accurate material ordering.",
  "gravel-calculator": "Estimate tons, cubic yards, or bags of gravel for driveways, paths, and drainage. Enter area, depth, and gravel type for accurate quantity and cost.",
  "stair-calculator": "Calculate stair rise, run, number of treads, stringer length, and total stair width. Meet building code requirements for comfortable and safe stairs.",
  "force-calculator": "Calculate force using Newton's second law: F = m × a. Enter mass and acceleration to find net force in newtons. Also solve for mass or acceleration.",
  "acceleration-calculator": "Calculate acceleration from initial velocity, final velocity, and time: a = (vf - vi) / t. Also solve using force and mass or distance and initial velocity",
  "kinetic-energy-calculator": "Calculate kinetic energy using KE = ½mv². Enter mass and velocity to find energy in joules. Compare KE of objects with different masses and speeds.",
  "normal-force-calculator": "Calculate normal force on flat surfaces (N = mg) and inclined planes (N = mg × cos θ). Include additional vertical forces when present.",
  "voltage-drop-calculator": "Estimate voltage drop in electrical circuits using wire gauge, length, current, and material. Compare with NEC recommended maximum 3% branch circuit drop.",
  "btu-calculator": "Estimate heating and cooling capacity in BTUs needed for room or home size. Factor in climate zone, insulation, windows, and ceiling height.",
  "horsepower-calculator": "Convert between horsepower, kilowatts, torque (lb-ft and Nm), and RPM. Calculate engine, motor, and mechanical power in all common units.",
  "engine-horsepower-calculator": "Estimate engine horsepower from torque and RPM: HP = (torque × RPM) / 5252. Also estimate from displacement, compression ratio, and volumetric efficiency.",
  "resistor-calculator": "Decode 4-band, 5-band, and 6-band resistor color codes to resistance in ohms. Find tolerance, temperature coefficient, and nearest standard E-series value.",
  "ohms-law-calculator": "Calculate voltage, current, resistance, and power using Ohm's law: V = IR and P = VI. Enter any two values to solve for the remaining electrical parameters",
  "electricity-calculator": "Estimate electricity consumption, cost, and carbon footprint of appliances. Enter wattage, hours per day, and electricity rate for monthly and yearly costs",
  "density-calculator": "Calculate density using ρ = m / V. Find density, mass, or volume of solids, liquids, and gases. Compare material densities for buoyancy and material",
  "mass-calculator": "Calculate mass from density and volume: m = ρV. Also find mass from force and acceleration using m = F/a. Solve for mass in any physics context.",
  "weight-calculator": "Calculate weight as force due to gravity: W = mg. Find weight on Earth (g = 9.81 m/s²), Moon, Mars, and other planets with custom gravity fields.",
  "speed-calculator": "Calculate speed from distance and time (v = d/t), distance from speed and time, or time from distance and speed. The classical motion relationship.",
  "wind-chill-calculator": "Estimate wind chill feels-like temperature from wind speed and actual air temperature. Uses NWS formula to assess cold weather exposure risk and frostbite",
  "heat-index-calculator": "Find the apparent heat index temperature from relative humidity and actual air temperature. Assess heat stress risk for outdoor activity safety.",
  "dew-point-calculator": "Calculate dew point temperature from relative humidity and air temperature. Predicts condensation, frost formation, and comfort level in weather",
  "molarity-calculator": "Calculate molarity (mol/L) from solute mass and solution volume. Enter grams of solute, molar mass, and desired volume for concentration preparation.",
  "molecular-weight-calculator": "Calculate molecular weight from chemical formula. Enter H2O, NaCl, C6H12O6, or any formula to get molar mass with atomic weight summation.",
  "mole-calculator": "Convert between grams, moles, and number of particles using molar mass. Enter mass to find moles, or moles to find mass with Avogadro's number.",
  "molality-calculator": "Calculate molality (mol/kg solvent) from moles of solute and kilograms of solvent. More temperature-independent than molarity for colligative properties.",
  "ph-calculator": "Calculate pH from hydrogen ion concentration [H+] or from pKa and acid/base concentrations. Determine acidity of strong and weak acid solutions.",
  "dilution-factor-calculator": "Calculate serial dilution factors for laboratory work. Enter initial concentration, dilution factor, and number of steps for stepwise concentration",
  "dilution-calculator": "Use C1V1 = C2V2 to calculate solution dilutions. Enter three known values from initial concentration/volume and final concentration/volume to find the",
  "solution-dilution-calculator": "Mix stock solutions to achieve a target working concentration. Enter stock concentration, desired final concentration, and target volume for preparation.",
  "mass-percent-calculator": "Calculate mass percent (% w/w) of a component in a solution or mixture. Enter solute mass and total solution mass for percentage composition.",
  "ppm-calculator": "Convert between parts per million, milligrams per liter, and percentage concentration. Essential for environmental, water quality, and trace analysis work.",
  "normality-calculator": "Calculate normality (equivalent concentration) for acid-base and redox titrations. Enter molarity and equivalence factor for N = M × n calculation.",
  "poh-calculator": "Calculate pOH from hydroxide ion concentration [OH-] and convert between pH and pOH using pH + pOH = 14. Assess basicity of alkaline solutions.",
  "hydrogen-ion-concentration-calculator": "Convert between pH and hydrogen ion concentration [H+]. Enter pH to find [H+] in mol/L or enter [H+] to find the pH of the solution.",
  "mole-fraction-calculator": "Calculate mole fraction of each component in gas or liquid mixtures. Enter moles of each substance to find the ratio relative to total moles.",
  "carbon-footprint-calculator": "Estimate your annual carbon footprint from home energy, transportation, diet, and consumption. Compare against national averages and find reduction",
  "water-footprint-calculator": "Estimate direct and virtual water use from household consumption, diet choices, and lifestyle. Understand hidden water in food, clothing, and products.",
  "recycling-rate-calculator": "Calculate waste diversion rate as percentage of total waste recycled versus landfilled. Track progress toward zero-waste and circular economy goals.",
  "tree-carbon-offset-calculator": "Estimate CO2 sequestered by planting trees based on species, age, and location. Calculate how many trees are needed to offset your carbon footprint.",
  "age-calculator": "Calculate your exact age in years, months, and days from date of birth. Also find total months, weeks, days lived, and next birthday countdown.",
  "date-calculator": "Add or subtract days, weeks, months, or years from any date. Find future deadlines, past anniversaries, and date-based projections instantly.",
  "time-calculator": "Add, subtract, multiply, and divide time in hours, minutes, and seconds. Perfect for summing work logs, video lengths, or event durations.",
  "hours-calculator": "Track work hours, calculate overtime, sum time cards, and convert between decimal hours and HH:MM format for payroll and time tracking.",
  "gpa-calculator": "Calculate semester and cumulative GPA from letter grades and credit hours. Use standard 4.0 scale with A+, A, A-, B+, B, B-, C+, C, C-, D, F grades.",
  "grade-calculator": "Determine final course grade from weighted categories. Calculate what score you need on a final exam to achieve your target letter grade.",
  "height-calculator": "Convert height between feet/inches and centimeters. Calculate height percentiles for children and adults by age and sex using WHO growth standards.",
  "height": "Quick height conversion reference between feet, inches, meters, and centimeters. Standard height percentile charts for different age groups.",
  "ip-subnet-calculator": "Calculate network address, broadcast address, usable host range, and subnet mask from CIDR notation. Essential for network planning and IP management.",
  "bra-size-calculator": "Measure band and cup size for an accurate bra fit. Enter underbust and full bust measurements to find your size in US, UK, and EU standards.",
  "fuel-cost-calculator": "Estimate total fuel cost for any trip by entering distance, vehicle MPG or L/100km, and current fuel price. Budget road trips and commutes accurately.",
  "gas-mileage-calculator": "Calculate fuel economy in MPG or L/100km from distance traveled and fuel consumed. Track vehicle efficiency and compare against EPA ratings.",
  "time-card-calculator": "Add daily work hours with clock-in/out times, auto-deduct breaks, and calculate weekly totals with regular and overtime hour separation.",
  "time-zone-calculator": "Convert time across global time zones including UTC, EST, CST, MST, PST, GMT, IST, JST, and AEST. Factor in daylight saving time adjustments.",
  "gdp-calculator": "Estimate Gross Domestic Product using the expenditure approach: GDP = C + I + G + (X - M). Enter consumption, investment, government spending, and net",
  "tip-calculator": "Calculate tip amount, total bill with tip, and split per person. Choose 10%, 15%, 18%, 20%, or custom percentage. Round up or split evenly.",
  "mileage-calculator": "Estimate driving distance, travel time, fuel stops, and mileage reimbursement using IRS standard rate. Plan road trips with accurate cost projections.",
  "sleep-calculator": "Find ideal bedtime or wake-up time based on 90-minute sleep cycles. Wake up between cycles to feel refreshed. Factor in average 15-minute sleep onset.",
  "tire-size-calculator": "Decode tire sidewall markings (e.g., P215/65R15) to find diameter, width, sidewall height, and circumference. Compare tire sizes for speedometer accuracy.",
  "bandwidth-calculator": "Estimate data transfer time from file size and connection speed. Convert between bits, bytes, KB, MB, GB, TB and bps, Kbps, Mbps, Gbps.",
  "time-duration-calculator": "Find elapsed time between two clock times. Calculate hours and minutes worked, flight duration, or time until an event with a simple start and end time.",
  "day-counter": "Count days between two dates including or excluding the end date. Calculate days until deadline, since an event, or total calendar days in a period.",
  "day-of-the-week-calculator": "Find what day of the week any past or future date falls on. Use Zeller's congruence or Doomsday algorithm for any Gregorian calendar date.",
  "business-days-calculator": "Count working days between two dates excluding weekends and optionally holidays. Essential for project timelines, SLA calculations, and payroll.",
  "countdown-calculator": "Track the exact time remaining until an important date — wedding, vacation, exam, product launch. See days, hours, minutes, and seconds count down.",
  "weeks-between-dates-calculator": "Calculate the number of full weeks and remaining days between two calendar dates. Useful for pregnancy tracking, project sprints, and event planning.",
  "recipe-scaler": "Multiply or divide recipe ingredient quantities for any target serving size. Scale from single-serving to family-size while maintaining flavor balance.",
  "dog-pregnancy-calculator": "Estimate whelping date for dogs based on mating date. Canine gestation averages 63 days with a normal range of 58-68 days from first mating.",
  "cat-pregnancy-calculator": "Estimate queening date for cats based on mating date. Feline gestation averages 65 days with a normal range of 61-72 days.",
  "horse-gestation-calculator": "Estimate foaling date for mares from last breeding date. Equine gestation averages 340 days with a normal range of 320-370 days.",
  "cow-gestation-calculator": "Estimate calving date for cattle from breeding date. Bovine gestation averages 283 days with breed variations from 279-292 days.",
  "goat-gestation-calculator": "Estimate kidding date for goats from breeding date. Caprine gestation averages 150 days with a range of 145-155 days.",
  "sheep-gestation-calculator": "Estimate lambing date for ewes from tupping date. Ovine gestation averages 147 days with a range of 144-152 days.",
  "llama-gestation-calculator": "Estimate cria birth date for llamas and alpacas from breeding date. Camelid gestation averages 350 days with a range of 335-360 days.",
  "mare-gestation-calculator": "Estimate foaling date for mares from last breeding or covering date. Monitor 320-370 day window with udder development and waxing signs.",
  "golf-handicap-calculator": "Estimate golf course handicap and playing index from recent scores, course rating, and slope rating. Use USGA handicap formula for net score calculation.",
};

const clampMetaDescription = (value: string) => {
  if (value.length <= 155) return value;

  const trimmed = value.slice(0, 152);
  const lastSpace = trimmed.lastIndexOf(" ");
  const base = lastSpace > 120 ? trimmed.slice(0, lastSpace) : trimmed;
  return `${base.replace(/[,.]$/, "")}...`;
};

const buildSeoTitle = (
  item: Pick<CalculatorItem, "name" | "slug" | "category">,
  config?: Pick<CalculatorConfig, "mode">,
  fields: CalculatorField[] = []
) => {
  const override = seoTitleOverrides[item.slug];
  if (override) return override;

  if (isMortgageCalculator(item)) {
    return `${item.name} | Payment, Interest & Amortization Estimate`;
  }
  if (isLoanLikeCalculator(item)) {
    return `${item.name} | Payment, Interest & Cost Estimate`;
  }
  if ((config?.mode || item.slug) === "salary") {
    return `${item.name} | Pay Conversion & Income Estimate`;
  }
  if ((config?.mode || item.slug) === "income-tax") {
    return `${item.name} | Tax Estimate & Income Planning Tool`;
  }
  if (/bmi|body-fat|body-surface|body-weight|heart-rate|pace|calorie|protein|macro|tdee|bmr/i.test(item.slug)) {
    return `${item.name} | Formula, Results & Health Planning Guide`;
  }
  if (item.category === "Math" || isMathOperationCalculator(item)) {
    return `${item.name} | Formula, Solver & Worked Examples`;
  }
  if (isConversionCalculator(item)) {
    return `${item.name} | Fast Unit Conversion & Reference Tool`;
  }
  if (item.category === "Statistics") {
    return `${item.name} | Formula, Results & Statistical Guide`;
  }
  if (item.category === "Construction") {
    return `${item.name} | Material, Dimension & Cost Estimate`;
  }
  const labels = meaningfulFields(fields).map((field) => formatLabel(field.label).toLowerCase());
  if (labels.some((label) => /date|time|age|duration/.test(label))) {
    return `${item.name} | Instant Date, Time & Duration Results`;
  }

  return `${item.name} | Formula, Results & Practical Guide`;
};

const getKeyword = (item: CalculatorItem) => {
  const cleaned = item.name
    .replace(/^Quiz:\s*/i, "")
    .replace(/\s+calculator$/i, "")
    .replace(/\s+/g, " ")
    .trim();
  return cleaned || item.name;
};

const lowerFirst = (value: string) =>
  /^[A-Z0-9\s&/+.-]+$/.test(value) && /[A-Z]/.test(value) ? value : value.toLowerCase();

const withIndefiniteArticle = (value: string) => (/^[aeiou]/i.test(value) ? `an ${value}` : `a ${value}`);

const sentenceStart = (value: string) => value ? `${value.charAt(0).toUpperCase()}${value.slice(1)}` : value;

const slugTokens = (item: CalculatorItem) => item.slug.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);

const hasToken = (item: CalculatorItem, token: string) => slugTokens(item).includes(token);

const hasPluralKeyword = (value: string) => /\b(days|hours|weeks|months|years|feet|inches|meters|grams|calories)\b$/i.test(value.trim());

const isMathOperationCalculator = (item: CalculatorItem) =>
  /basic-calculator|scientific-calculator|exponent-calculator|factorial-calculator|log-calculator|root-calculator|floor-function-calculator|ceil|rounding|antilog|square-root|cube-root|natural-log/i.test(item.slug);

const isConversionCalculator = (item: CalculatorItem) =>
  /conversion|converter|convert|unit|currency|roman|shoe|height|temperature/i.test(item.slug);

const isRecipeCalculator = (item: CalculatorItem) =>
  item.category === "Food" || /recipe|cooking|baking|serving|ingredient|nutrition|meal/i.test(item.slug);

const isEverydaySpendingCalculator = (item: CalculatorItem) =>
  /grocery|shopping|price|cost|unit-price|tip|split-bill|sale/i.test(item.slug);

const isGeneratorCalculator = (item: CalculatorItem) =>
  /password|dice|random|generator/i.test(item.slug);

const isEntertainmentCalculator = (item: CalculatorItem) =>
  /love|compatibility|friendship|name/i.test(item.slug);

const isRealEstateCalculator = (item: CalculatorItem) =>
  /real-estate|rental-property|cap-rate|rent-vs-buy/i.test(item.slug) ||
  (item.category === "Financial" && /property/i.test(item.slug));

const isAgeCalculator = (item: CalculatorItem) =>
  item.slug === "age-calculator" ||
  item.slug === "adjusted-age" ||
  item.slug === "adjusted-age-calculator" ||
  /\bage\b/i.test(getKeyword(item));

const isMortgageCalculator = (item: CalculatorItem) =>
  hasToken(item, "mortgage") ||
  item.slug === "home-equity-loan-calculator" ||
  item.slug === "heloc-calculator";

const isLoanLikeCalculator = (item: CalculatorItem) =>
  isMortgageCalculator(item) || /(?:^|-)loan(?:-|$)|credit|debt|lease|refinance|payment|apr/i.test(item.slug);

const fieldByLabel = (fields: CalculatorField[], pattern: RegExp) =>
  fields.find((field) => pattern.test(field.label));

const isUtilityField = (field: CalculatorField) =>
  /currency|unit system|units$|workflow|operation|mode|format|input style|include prior/i.test(field.label);

const meaningfulFields = (fields: CalculatorField[]) => {
  const filtered = fields.filter((field) => !isUtilityField(field));
  return filtered.length ? filtered : fields;
};

const getPrimaryField = (fields: CalculatorField[], fallback: string) =>
  formatLabel(meaningfulFields(fields)[0]?.label || fallback);

const getSecondaryField = (fields: CalculatorField[], fallback: string) =>
  formatLabel(meaningfulFields(fields)[1]?.label || fallback);

const getMetaInputList = (fields: CalculatorField[], fallback: string[] = []) => {
  const values = meaningfulFields(fields)
    .map((field) => formatLabel(field.label))
    .filter(Boolean);
  const unique = [...new Set([...values, ...fallback])];
  return unique.slice(0, 3);
};

const buildSeoDescription = (
  item: CalculatorItem,
  config: CalculatorConfig,
  fields: CalculatorField[]
) => {
  const mode = config.mode || item.slug;
  const keyword = getKeyword(item);
  const keywordLower = lowerFirst(keyword);
  const inputs = getMetaInputList(fields, [getPrimaryField(fields, "the main inputs"), getSecondaryField(fields, "supporting values")]);
  const inputsText = joinLabels(inputs.map((value) => value.toLowerCase()));

  const override = seoDescriptionOverrides[item.slug];
  if (override) return clampMetaDescription(override);

  if (isMortgageCalculator(item)) {
    return clampMetaDescription(`Estimate ${keywordLower} using ${inputsText}. Review payments, interest, fees, and payoff structure with a practical breakdown before you borrow or refinance.`);
  }
  if (isLoanLikeCalculator(item)) {
    return clampMetaDescription(`Calculate ${keywordLower} using ${inputsText}. Compare monthly payments, interest charges, payoff timing, and total borrowing cost with a clear planning breakdown.`);
  }
  if (mode === "salary") {
    return clampMetaDescription(`Use this ${keywordLower} to convert pay using ${inputsText}. Compare gross income across common pay periods and review the numbers for offers, budgets, and payroll planning.`);
  }
  if (mode === "income-tax" || /tax|vat|gst|sales-tax/.test(item.slug)) {
    return clampMetaDescription(`Estimate ${keywordLower} from ${inputsText}. Review tax impact, taxable amounts, and final totals with a practical calculator built for cleaner budgeting and pricing decisions.`);
  }
  if (item.category === "Financial") {
    return clampMetaDescription(`Use this ${keywordLower} with ${inputsText} to estimate costs, returns, payments, or rates and get a practical breakdown you can use before making money decisions.`);
  }
  if (item.category === "Fitness & Health" || item.category === "Biology") {
    return clampMetaDescription(`Estimate ${keywordLower} from ${inputsText}. Review the formula, key ranges, and practical interpretation for fitness tracking, screening, or everyday health planning.`);
  }
  if (item.category === "Math" || isMathOperationCalculator(item)) {
    return clampMetaDescription(`Solve ${keywordLower} using ${inputsText}. Get instant results, the underlying formula, and a worked method for checking homework, study steps, or quick calculations.`);
  }
  if (/probability|distribution|regression|correlation|sample-size|confidence-interval|z-score|p-value|standard-deviation|variance|mean|median|mode|statistics/.test(item.slug)) {
    return clampMetaDescription(`Calculate ${keywordLower} from ${inputsText}. Get fast statistical results with the core formula, practical interpretation, and a clearer way to verify your data.`);
  }
  if (/concrete|roof|tile|mulch|gravel|square-footage|stair|paint|lumber|material|construction/.test(item.slug)) {
    return clampMetaDescription(`Estimate ${keywordLower} using ${inputsText}. Calculate quantities, dimensions, coverage, and project planning figures before you buy materials or start work.`);
  }
  if (isConversionCalculator(item)) {
    return clampMetaDescription(`Convert ${keywordLower} quickly and accurately. Switch units, compare values, and use a clear reference tool that makes technical and everyday conversions easier to trust.`);
  }
  if (/force|acceleration|energy|voltage|ohm|density|molarity|molality|ph|dilution|molecule|chem|carbon|water-footprint|recycling|tree-carbon|physics|temperature|speed|pressure/.test(item.slug)) {
    return clampMetaDescription(`Calculate ${keywordLower} using ${inputsText}. Get fast formula-based results with practical context for science, technical work, and everyday problem solving.`);
  }

  return clampMetaDescription(`Use this ${keywordLower} with ${inputsText} to get fast results, understand the formula behind the calculation, and review a practical interpretation you can actually use.`);
};

const asCommonNoun = (keyword: string) => {
  const lowerKeyword = lowerFirst(keyword);
  if (/^[A-Z0-9\s&/+.-]+$/.test(keyword) && /[A-Z]/.test(keyword)) return keyword;
  if (/^(age|vat|bmi|gpa|apr|roi|irr|rmd|bmr|gfr|bac)$/i.test(keyword)) return lowerKeyword;
  return lowerKeyword;
};

const getWhatIsHeading = (item: CalculatorItem) => {
  const keyword = getKeyword(item);
  const lowerKeyword = lowerFirst(keyword);
  if (/^(age|vat|bmi|gpa|apr|roi|irr|rmd|bmr|gfr|bac)$/i.test(keyword)) return `What Is ${keyword}?`;
  if (isLoanLikeCalculator(item) || /discount|commission|mortgage|loan|lease|annuity|pension|tax|fee|payment/i.test(item.slug)) {
    const article = /^[aeiou]/i.test(lowerKeyword) ? "an" : "a";
    return `What Is ${article} ${keyword}?`;
  }
  return `What Is ${keyword}?`;
};

const getInputCaution = (item: CalculatorItem) => {
  if (/pulse-pressure/i.test(item.slug)) {
    return "For pulse pressure, systolic and diastolic pressure must come from the same blood pressure reading and should both be entered in mmHg. Recheck the reading if the numbers were taken at different times or with poor cuff technique.";
  }
  if (/mean-arterial-pressure|blood-pressure|systolic|diastolic/i.test(item.slug)) {
    return "For blood pressure calculations, enter systolic and diastolic values from the same reading in mmHg. Posture, cuff size, recent activity, caffeine, stress, and medication timing can all change the numbers.";
  }
  if (isAgeCalculator(item) || /date|time|duration|countdown|business-days/i.test(item.slug)) {
    return "For date and time questions, check the start date, end date, time zone, and whether the count should include the first or last day.";
  }
  if (isMathOperationCalculator(item)) {
    return "For math functions, check parentheses, signs, decimal places, operation order, and whether the input is valid for the function you are using.";
  }
  if (isConversionCalculator(item)) {
    return "For conversions, check the source unit, target unit, decimal precision, and whether the conversion is exact or approximate.";
  }
  if (isRealEstateCalculator(item)) {
    return "For real estate estimates, check financing terms, taxes, insurance, vacancy, maintenance, rent assumptions, and selling costs before relying on the result.";
  }
  if (isRecipeCalculator(item)) {
    return "For recipe scaling, check serving count, ingredient units, pan size, cooking method, and ingredients that do not scale perfectly by math alone.";
  }
  if (isGeneratorCalculator(item)) {
    return "For generated values, check length, range, allowed characters, duplicate rules, and whether the result is appropriate for security-sensitive use.";
  }
  if (isLoanLikeCalculator(item) || /tax|vat|salary|paycheck|discount|margin|markup|price|cost/i.test(item.slug)) {
    return "For money questions, check the currency, whether rates are annual or monthly, and whether taxes, fees, discounts, or insurance are already included.";
  }
  if (/bmi|body|calorie|macro|protein|fat|carb|heart|pace|gfr|bac|dose|pregnancy|health|blood|sleep|vitamin|weight/i.test(item.slug) && item.category === "Fitness & Health") {
    return "For health and fitness questions, use current measurements and the units shown on the form. Small changes in height, weight, age, dose, or activity level can change the result.";
  }
  if (/carbon|recycling|water|waste|tree|emission|footprint|offset/i.test(item.slug)) {
    return "For sustainability questions, keep the reporting period and boundary clear. Do not mix household, project, facility, product, or company-wide numbers unless that is the scope you intend.";
  }
  if (/grade|gpa|test|score/i.test(item.slug) && item.category !== "Fitness & Health") {
    return "For school and test questions, check the grading scale, weights, credits, dropped scores, and rounding policy before trusting the final number.";
  }
  if (/roof|concrete|paint|tile|floor|construction|material|stair|square-footage|gravel|mulch|fence|lawn|area|volume|distance|height|triangle|circle|square|cube|geometry/i.test(item.slug)) {
    return "For measurement and material questions, keep every dimension in the same unit system and include practical allowances such as waste, overlap, slope, thickness, or coverage.";
  }
  if (/probability|statistics|standard-deviation|mean|median|mode|variance|sample|confidence|z-score|p-value|percent|percentage|ratio|rate/i.test(item.slug)) {
    return "For math and statistics questions, be clear about the sample, population, event, or total being measured. Percentages and decimals should be entered in the format the form expects.";
  }
  if (/subnet|bandwidth|voltage|ohm|resistor|base64|url|binary|hex|matrix|electric|codec|converter/i.test(item.slug)) {
    return "For technical questions, check notation carefully. Prefixes, bases, masks, encodings, and unit symbols can change the answer even when the number looks right.";
  }
  return "Check units, dates, percentages, and boundaries before relying on the answer. Most errors come from entering values that look reasonable but do not describe the same situation.";
};

const getMetricContext = (item: CalculatorItem, mode: string) => {
  const keyword = getKeyword(item);
  if (/vat|sales.tax/i.test(item.slug)) return "pricing, invoicing, receipts, and tax-inclusive or tax-exclusive comparisons";
  if (isLoanLikeCalculator(item)) return "borrowing decisions, affordability planning, payoff strategy, and total cost comparisons";
  if (isRealEstateCalculator(item)) return "property comparison, affordability checks, rental cash-flow planning, and investment return estimates";
  if (isMathOperationCalculator(item)) return "checking math work, evaluating expressions, learning operation rules, and avoiding manual calculation errors";
  if (isConversionCalculator(item)) return "unit conversion, measurement comparison, reporting, travel, science, engineering, and everyday reference checks";
  if (isRecipeCalculator(item)) return "recipe scaling, meal planning, ingredient purchasing, nutrition estimates, and kitchen prep";
  if (isGeneratorCalculator(item)) return "creating random values, test data, examples, passwords, choices, or simulation inputs";
  if (isEntertainmentCalculator(item)) return "light entertainment, playful comparisons, and casual sharing";
  if (/bmi|body|calorie|macro|protein|fat|carb|heart|pace|gfr|bac|dose|pregnancy|health/i.test(item.slug)) return "health tracking, nutrition planning, training decisions, and conversations with qualified professionals";
  if (/carbon|recycling|water|waste|tree|emission|footprint/i.test(item.slug) || ["carbon-footprint", "water-footprint", "recycling-rate", "tree-carbon-offset"].includes(mode)) return "sustainability reporting, resource planning, waste reduction, and environmental decision-making";
  if (/roof|concrete|paint|tile|floor|area|volume|construction|material|acre|seed|fence|lawn/i.test(item.slug)) return "material planning, construction estimates, purchasing decisions, and project budgeting";
  if (isAgeCalculator(item) || /date|time|duration|business-days|countdown|week/i.test(item.slug)) return "scheduling, record keeping, eligibility checks, and time-based planning";
  if (/grade|gpa|score|test/i.test(item.slug)) return "academic planning, grade tracking, and progress checks";
  if (/subnet|bandwidth|voltage|ohm|resistor|base64|url|binary|hex|matrix/i.test(item.slug)) return "technical checks, engineering work, programming tasks, and documentation";
  if (item.category === "Financial") return "financial planning, budgeting, reporting, and scenario comparison";
  if (item.category === "Fitness & Health") return "personal tracking, wellness planning, education, and professional review";
  if (item.category === "Math") return "learning formulas, checking work, modeling, and numerical reasoning";
  return `${lowerFirst(keyword)} planning, comparison, documentation, and decision support`;
};

const summarizeFormulaInputs = (fields: CalculatorField[]) => {
  const labels = meaningfulFields(fields).slice(0, 4).map((field) => formatLabel(field.label));
  if (!labels.length) return "the visible page inputs";
  return joinLabels(labels);
};

const getFormulaExplanation = (item: CalculatorItem, mode: string, fields: CalculatorField[], resultRows: { label: string; value: string; highlight?: boolean }[]) => {
  const keyword = getKeyword(item);
  const primaryField = getPrimaryField(fields, "the main input");
  const secondaryField = getSecondaryField(fields, "the supporting input");
  const mainResult = resultRows.find((row) => row.highlight)?.label || resultRows[0]?.label || keyword;
  const resultKeyword = lowerFirst(mainResult);
  const knownFormula = formulaByMode[mode];
  if (/pulse-pressure/i.test(item.slug)) return "Pulse pressure is calculated by subtracting diastolic blood pressure from systolic blood pressure. The formula is pulse pressure = systolic pressure - diastolic pressure.";
  if (/mean-arterial-pressure/i.test(item.slug)) return "Mean arterial pressure is commonly estimated as diastolic pressure plus one third of pulse pressure. A common formula is MAP = diastolic pressure + (systolic pressure - diastolic pressure) / 3.";
  if (knownFormula) return knownFormula;
  if (isMathOperationCalculator(item)) return `${keyword} applies the selected arithmetic or math function to the expression or value you enter. Parentheses, operation order, negative signs, and rounding decide how the final answer is shown.`;
  if (isConversionCalculator(item)) return `${keyword} applies a conversion factor or format rule between the source value and the target unit. The calculation is only meaningful when the starting unit and target unit are selected correctly.`;
  if (isRealEstateCalculator(item)) return `${keyword} combines property value, cash invested, financing, income, expenses, growth, and time assumptions when those inputs are available. The result should be read as a property planning estimate, not just a generic growth number.`;
  if (isRecipeCalculator(item)) return `${keyword} uses a serving ratio: target servings divided by original servings. Ingredient amounts are multiplied by that ratio, then reviewed for practical cooking adjustments.`;
  if (isGeneratorCalculator(item)) return `${keyword} uses the selected range, length, count, and allowed options to create output. More allowed values usually means more possible results.`;
  if (isMortgageCalculator(item)) return "Mortgage payments are calculated from the loan principal, interest rate, and loan term. The standard principal-and-interest formula uses a monthly interest rate and total number of payments, then adds property tax, homeowners insurance, mortgage insurance, community or association fees, and other recurring housing costs when those inputs are included.";
  if (isAgeCalculator(item)) return "Age is calculated by comparing a birth date with a target date, then counting completed years, remaining months, and days. Day-level age can also be converted into weeks, months, or total days when the calculator exposes those result rows.";
  if (/percent|percentage|rate|ratio/i.test(item.slug)) return `${keyword} is calculated by dividing the measured part by the relevant total, then converting that ratio into a percentage or rate when needed. Check that ${primaryField} and ${secondaryField} describe the same period or population before interpreting ${resultKeyword}.`;
  if (/area|surface|volume|distance|height|triangle|circle|square|cube|geometry/i.test(item.slug)) return `${keyword} uses the geometric relationship between the entered dimensions. Keep all dimensions in compatible units before calculating ${resultKeyword}, because mixing units is the most common source of unrealistic geometry results.`;
  if (/cost|price|profit|margin|markup|discount|tax|vat/i.test(item.slug)) return `${keyword} starts with the price, rate, cost, discount, tax, or fee you enter. The calculation applies that adjustment to the base amount, then shows the final value and any useful subtotals.`;
  return `${keyword} is worked out from ${summarizeFormulaInputs(fields)}. Start by making sure those values describe the same item, period, unit system, or situation; then use ${resultKeyword} as the main number to review.`;
};

const getExampleCalculation = (item: CalculatorItem, fields: CalculatorField[], resultRows: { label: string; value: string; highlight?: boolean }[]) => {
  const keyword = getKeyword(item);
  const usableFields = meaningfulFields(fields)
    .filter((field) => field.defaultValue !== undefined && field.defaultValue !== "")
    .slice(0, 4);
  const fieldText = usableFields.length
    ? usableFields.map((field) => `${formatLabel(field.label)} = ${field.defaultValue}${field.suffix ? ` ${field.suffix}` : ""}`).join(", ")
    : `the default ${lowerFirst(keyword)} inputs shown in the calculator`;
  const result = resultRows.find((row) => row.highlight) || resultRows[0];
  if (result) {
    return `For example, enter ${fieldText}. The result is ${lowerFirst(result.label)} of ${result.value}. Replace the example numbers with your own values when you are ready to check your case.`;
  }
  return `For example, enter ${fieldText}. Then change one value at a time to see how the ${lowerFirst(keyword)} answer moves.`;
};

const getExampleFollowup = (item: CalculatorItem, keyword: string) => {
  const lowerKeyword = lowerFirst(keyword);
  if (/pulse-pressure/i.test(item.slug)) {
    return "After the example, try your own blood pressure reading. A change in either the systolic or diastolic number can widen or narrow the pulse pressure.";
  }
  if (/mean-arterial-pressure|blood-pressure/i.test(item.slug)) {
    return "After the example, use a real blood pressure reading taken with the same cuff and measurement conditions. Repeated readings are usually more useful than one isolated number.";
  }
  if (isAgeCalculator(item) || /date|time|duration|countdown|business-days/i.test(item.slug)) {
    return `After checking the example, try your own start and end dates. Date-based answers can change when a birthday, leap day, weekend, or time zone is involved.`;
  }
  if (isMathOperationCalculator(item)) {
    return "After the example, try the expression from your own problem. If the result is surprising, add parentheses or break the expression into smaller steps.";
  }
  if (isConversionCalculator(item)) {
    return "After the example, convert your own value and keep the unit label with the answer so it is not copied out of context.";
  }
  if (isRealEstateCalculator(item)) {
    return "After the example, test a conservative case with lower rent, higher expenses, or a weaker resale price. That shows how fragile the estimate is.";
  }
  if (isRecipeCalculator(item)) {
    return "After the example, check whether the scaled amount is practical in the kitchen. Small ingredients and cooking time may still need adjustment.";
  }
  if (isGeneratorCalculator(item)) {
    return "After the example, adjust the length, range, or options if the generated result is too short, too narrow, or not suitable for your use.";
  }
  if (isLoanLikeCalculator(item)) {
    return `After the example, try changing the rate, term, or payment amount. That usually shows whether the monthly payment or total cost is driving the decision.`;
  }
  if (/tax|vat|salary|paycheck|discount|margin|markup|price|cost/i.test(item.slug)) {
    return `After the example, try the same numbers with a different rate or base amount. That makes it easier to see how much the tax, discount, fee, or markup changes the final total.`;
  }
  if (/bmi|body|calorie|macro|protein|fat|carb|heart|pace|gfr|bac|dose|pregnancy|health|blood|sleep|vitamin|weight/i.test(item.slug) && item.category === "Fitness & Health") {
    return `After the example, use your own current measurements. Health and fitness results are most useful when the inputs are recent and entered in the right units.`;
  }
  if (/carbon|recycling|water|waste|tree|emission|footprint|offset/i.test(item.slug)) {
    return `After the example, replace the sample numbers with values from the same reporting period and scope. That keeps the ${lowerKeyword} result useful for comparison or reporting.`;
  }
  if (/grade|gpa|test|score/i.test(item.slug) && item.category !== "Fitness & Health") {
    return `After the example, enter your own scores, credits, weights, or grading rules. A small change in weighting can shift the final ${lowerKeyword} result.`;
  }
  if (/roof|concrete|paint|tile|floor|construction|material|stair|square-footage|gravel|mulch|fence|lawn|area|volume|distance|height|triangle|circle|square|cube|geometry/i.test(item.slug)) {
    return `After the example, use your actual measurements and add a realistic allowance for waste, cuts, slope, coverage, or site conditions if they apply.`;
  }
  if (/probability|statistics|standard-deviation|mean|median|mode|variance|sample|confidence|z-score|p-value|percent|percentage|ratio|rate/i.test(item.slug)) {
    return `After the example, replace the sample numbers with your own event, sample, population, or total. The meaning of ${lowerKeyword} depends on exactly what is being counted or compared.`;
  }
  return `After the example, replace the sample numbers with your own values. If the result feels too high or too low, check the units and change one input at a time.`;
};

const getHowToUseParagraphs = (item: CalculatorItem, keyword: string) => {
  const lowerKeyword = lowerFirst(keyword);
  if (/pulse-pressure/i.test(item.slug)) {
    return [
      "Enter the systolic pressure as the top number from a blood pressure reading, then enter the diastolic pressure as the bottom number.",
      "Use values from the same reading and the same unit, usually mmHg. If the reading seems unusual, measure again after resting and compare repeated readings rather than relying on one number."
    ];
  }
  if (/mean-arterial-pressure|blood-pressure/i.test(item.slug)) {
    return [
      "Enter the systolic and diastolic pressure from the same blood pressure reading. In a reading such as 120/80 mmHg, 120 is systolic and 80 is diastolic.",
      `Use the ${lowerKeyword} result as context, not as a diagnosis. Blood pressure readings can change with posture, stress, activity, cuff fit, and medication timing.`
    ];
  }
  if (isAgeCalculator(item) || /date|time|duration|countdown|business-days/i.test(item.slug)) {
    return [
      "Enter the start date and target date exactly as you want them counted. For official dates, use the date required by the form, record, or organization.",
      `If the ${lowerKeyword} result looks off by a day, check whether the count should include the start date, the end date, weekends, holidays, leap days, or a time zone change.`
    ];
  }
  if (isMathOperationCalculator(item)) {
    return [
      "Enter the expression or number exactly as it appears in your problem. Use parentheses when the order of operations matters.",
      "Keep extra decimal places while checking the work, then round only the final answer to the precision you need."
    ];
  }
  if (isRealEstateCalculator(item)) {
    return [
      "Start with the property price, cash invested, rent, financing terms, taxes, insurance, maintenance, and any vacancy or selling-cost assumptions that apply.",
      "Change one assumption at a time so you can see whether the result is driven by price, rent, loan terms, expenses, or expected appreciation."
    ];
  }
  if (isRecipeCalculator(item)) {
    return [
      "Enter the original servings and the target servings, then add the ingredient amount you want to scale.",
      "Use the same ingredient units as the recipe. After scaling, review small ingredients such as salt, spices, leavening, and garnish before cooking."
    ];
  }
  if (isEverydaySpendingCalculator(item)) {
    return [
      "Enter the price, quantity, discount, tax, tip, or fee values that belong to the same purchase or bill.",
      "Check whether the result is per item, per person, per serving, or for the full total before comparing options."
    ];
  }
  if (isGeneratorCalculator(item)) {
    return [
      "Choose the length, range, count, or character options first, then generate the result.",
      "For passwords or security-sensitive output, use longer values, avoid reuse, and store the result somewhere appropriate."
    ];
  }
  if (isEntertainmentCalculator(item)) {
    return [
      "Enter only the simple details requested by the form, such as names or short text fields.",
      "Read the result as entertainment. It is not a factual score and should not be used for a real decision."
    ];
  }
  if (isLoanLikeCalculator(item)) {
    return [
      "Start with the amount borrowed, interest rate, and repayment term. Then add any fees, taxes, insurance, down payment, or extra payment details that apply.",
      `Change one borrowing assumption at a time. That makes it easier to see whether the ${lowerKeyword} result is being driven by the rate, the term, the payment, or the amount financed.`
    ];
  }
  if (/tax|vat|salary|paycheck|discount|margin|markup|price|cost/i.test(item.slug)) {
    return [
      "Enter the base amount first, then add the rate, tax, discount, markup, fee, or deduction that applies to the same transaction.",
      `Check whether the starting amount already includes tax or fees. For ${lowerKeyword}, that one setting can change the final total a lot.`
    ];
  }
  if (/bmi|body|calorie|macro|protein|fat|carb|heart|pace|gfr|bac|dose|pregnancy|health|blood|sleep|vitamin|weight/i.test(item.slug) && item.category === "Fitness & Health") {
    return [
      "Enter current measurements and use the units shown beside each field. If the value came from a lab, device, or app, copy it exactly before rounding.",
      `Use the ${lowerKeyword} result as a planning or education number. If it affects health decisions, compare it with professional guidance rather than reading it in isolation.`
    ];
  }
  if (/carbon|recycling|water|waste|tree|emission|footprint|offset/i.test(item.slug)) {
    return [
      "Enter values from the same reporting period and the same boundary, such as one home, one project, one facility, or one product.",
      `For ${lowerKeyword}, keep raw amounts, recovered amounts, emissions, offsets, or resource-use values separate until you are sure they belong in the same calculation.`
    ];
  }
  if (/roof|concrete|paint|tile|floor|construction|material|stair|square-footage|gravel|mulch|fence|lawn|area|volume|distance|height|triangle|circle|square|cube|geometry/i.test(item.slug)) {
    return [
      "Measure the project area or shape carefully, then enter each dimension in the unit shown by the calculator.",
      `For ${lowerKeyword}, add waste, overlap, thickness, slope, coverage, or cut allowances when the real project will not match a perfect drawing.`
    ];
  }
  if (/grade|gpa|test|score/i.test(item.slug) && item.category !== "Fitness & Health") {
    return [
      "Enter the scores, credits, weights, or grading rules from your syllabus, transcript, or grade portal.",
      `For ${lowerKeyword}, check whether dropped scores, extra credit, category weights, and rounding rules are included before comparing the result with your school's number.`
    ];
  }
  if (/probability|statistics|standard-deviation|mean|median|mode|variance|sample|confidence|z-score|p-value|percent|percentage|ratio|rate/i.test(item.slug)) {
    return [
      "Enter the values that describe the same sample, event, population, or total. Percentages and decimals should match the format expected by the field.",
      `For ${lowerKeyword}, the result is only meaningful when the event or group being measured is clearly defined.`
    ];
  }
  if (isConversionCalculator(item)) {
    return [
      "Enter the source value, choose the unit or format it currently uses, then choose the unit or format you want to convert into.",
      "Keep the original value nearby if precision matters, because rounding or repeated conversions can make the final number less exact."
    ];
  }
  if (/subnet|bandwidth|voltage|ohm|resistor|base64|url|binary|hex|matrix|electric|codec|converter/i.test(item.slug)) {
    return [
      "Enter the value in the notation requested by the form. Prefixes, masks, bases, encodings, and unit symbols can change the meaning of a technical input.",
      `For ${lowerKeyword}, copy the result together with the input format so it can be checked or repeated later.`
    ];
  }
  if (isConversionCalculator(item)) {
    return [
      "Enter the source value, choose the unit or format it currently uses, then choose the unit or format you want to convert into.",
      "Keep the original value nearby if precision matters, because rounding or repeated conversions can make the final number less exact."
    ];
  }
  return [
    "Start with the input that is easiest to verify, then review the unit, date, rate, or option beside each remaining field.",
    `If one value is uncertain, try a low and high version. That gives you a better feel for how sensitive the ${lowerKeyword} result is.`
  ];
};

const getCommonMistakeBullets = (item: CalculatorItem, fields: CalculatorField[], keyword: string) => {
  const lowerKeyword = lowerFirst(keyword);
  const focusedFields = meaningfulFields(fields);

  if (/pulse-pressure/i.test(item.slug)) {
    return [
      "Using systolic and diastolic numbers from different blood pressure readings.",
      "Entering the numbers backward. Systolic pressure is the top number, and diastolic pressure is the bottom number.",
      "Reading pulse pressure without looking at the full blood pressure result.",
      "Treating one unusual reading as a diagnosis instead of rechecking and considering symptoms.",
      "Ignoring measurement issues such as cuff size, posture, recent exercise, caffeine, stress, or medication timing."
    ];
  }

  if (/mean-arterial-pressure|blood-pressure/i.test(item.slug)) {
    return [
      "Using systolic and diastolic values from different measurements.",
      "Entering the top and bottom blood pressure numbers in the wrong fields.",
      "Ignoring cuff size, posture, recent activity, caffeine, stress, pain, or medication timing.",
      "Treating one reading as the full picture instead of comparing repeated readings.",
      "Using the result as a diagnosis without clinical context."
    ];
  }

  if (isMathOperationCalculator(item)) {
    return [
      "Missing parentheses when the order of operations matters.",
      "Rounding an intermediate result before finishing the full calculation.",
      "Entering a negative value, exponent, root, or logarithm input in the wrong format.",
      "Using degrees when the problem expects radians, or the reverse, on scientific calculations.",
      "Copying the answer into another step without checking precision."
    ];
  }

  if (isRealEstateCalculator(item)) {
    return [
      "Ignoring property taxes, insurance, community association fees, repairs, vacancy, or management costs.",
      "Using optimistic rent, appreciation, or resale assumptions without testing a conservative case.",
      "Comparing properties without separating cash flow, cap rate, financing, and total return.",
      "Forgetting closing costs, selling costs, lender fees, or maintenance reserves.",
      "Treating one estimate as a deal decision without checking local comps and property condition."
    ];
  }

  if (isRecipeCalculator(item)) {
    return [
      "Scaling salt, spices, leavening, or thickener blindly without tasting or checking recipe type.",
      "Mixing volume and weight units without a proper ingredient conversion.",
      "Changing servings without checking pan size, cook time, or batch depth.",
      "Rounding small ingredients too aggressively.",
      "Forgetting that baking recipes usually need more precision than soups, sauces, or salads."
    ];
  }

  if (isEverydaySpendingCalculator(item)) {
    return [
      "Comparing a total price with a unit price.",
      "Forgetting tax, tip, delivery fees, deposits, coupons, or service charges.",
      "Using different package sizes or serving counts without converting them first.",
      "Rounding a per-item price too early when buying several items.",
      "Assuming the cheapest shelf price is cheapest after discounts or fees."
    ];
  }

  if (isGeneratorCalculator(item)) {
    return [
      "Using a generated value for security when the tool is only meant for everyday random choices.",
      "Making the range, length, or character set too small.",
      "Assuming random output cannot repeat.",
      "Reusing a generated password across more than one account.",
      "Saving sensitive generated values somewhere unsafe."
    ];
  }

  if (isEntertainmentCalculator(item)) {
    return [
      "Treating an entertainment score as a real measurement.",
      "Entering private or sensitive information for a playful result.",
      "Assuming spelling, capitalization, or input order has real-world meaning.",
      "Comparing results from different entertainment tools as if they use the same method.",
      "Using the result to make a decision about a person or relationship."
    ];
  }

  if (isConversionCalculator(item)) {
    return [
      "Choosing the wrong source unit before converting.",
      "Mixing similar-looking units, such as metric and imperial values or decimal and binary prefixes.",
      "Rounding too early when the converted value will be used in another calculation.",
      "Forgetting that some conversions are approximate rather than exact.",
      "Copying a converted number without its unit."
    ];
  }

  if (item.category === "Fitness & Health") {
    return [
      `Using outdated or estimated values for ${formatLabel(focusedFields[0]?.label || "the main input")}.`,
      focusedFields[1] ? `Pairing ${formatLabel(focusedFields[1].label)} with a measurement from a different time, person, or unit system.` : `Using a rough estimate without checking whether it matches the person being assessed.`,
      "Ignoring age, sex, symptoms, medications, training status, pregnancy, or health history when those details matter.",
      "Comparing the result with a reference range that does not apply to the person or situation.",
      "Using the calculator result as medical advice instead of educational context."
    ];
  }

  return [
    `Using the wrong unit for ${formatLabel(focusedFields[0]?.label || "the main input")}.`,
    focusedFields[1] ? `Pairing ${formatLabel(focusedFields[1].label)} with a value from a different source, date range, or scenario.` : `Using a rough estimate without checking whether it matches the situation you care about.`,
    `Missing a percentage sign, currency sign, date setting, or measurement suffix beside an input.`,
    `Rounding an input too early, then using that rounded number again.`,
    `Comparing two results without checking whether both tools define ${lowerKeyword} the same way.`
  ];
};

const buildInterpretationParagraph = (item: CalculatorItem, mode: string, resultRows: { label: string; value: string; highlight?: boolean }[]) => {
  const keyword = getKeyword(item);
  const mainResult = resultRows.find((row) => row.highlight)?.label || resultRows[0]?.label || keyword;
  const resultKeyword = lowerFirst(mainResult);
  if (/pulse-pressure/i.test(item.slug)) return "Pulse pressure should be read together with the full blood pressure reading. A wider or narrower number can be meaningful, but age, symptoms, medications, recent activity, measurement technique, and repeated readings all matter.";
  if (/mean-arterial-pressure|blood-pressure/i.test(item.slug)) return `${keyword} should be interpreted with the full blood pressure reading and the situation in which it was measured. One reading can be affected by stress, activity, posture, cuff size, and timing.`;
  if (isMortgageCalculator(item)) return "For a mortgage, the principal-and-interest payment is only part of the monthly cost. A realistic result should be read together with property taxes, homeowners insurance, mortgage insurance, community or association fees, closing-cost assumptions, and any extra payments.";
  if (isLoanLikeCalculator(item)) return `For ${lowerFirst(keyword)}, a higher payment, rate, or total cost usually means the scenario is more expensive or less flexible. A lower cost is useful only if the term, fees, taxes, insurance, and payoff assumptions still match the real offer.`;
  if (/profit|margin|roi|return|markup|stock/i.test(item.slug)) return `A positive result generally points to gain, surplus, or profitability, while a negative result points to loss or underperformance. Always check whether fees, taxes, shipping, commissions, or timing are included before treating ${resultKeyword} as final.`;
  if (/bmi|body|calorie|health|dose|heart|gfr|bac/i.test(item.slug)) return `Health-related results are screening or planning estimates. High, low, healthy, unhealthy, or target ranges depend on age, sex, body composition, medical history, and context, so use ${resultKeyword} as educational information rather than a diagnosis.`;
  if (/carbon|recycling|water|waste|footprint|offset/i.test(item.slug)) return `For sustainability metrics, a higher or lower result is meaningful only when the boundary is clear. Check whether the calculation covers one person, one product, one project, one facility, or one reporting period before comparing results.`;
  if (/grade|gpa|score/i.test(item.slug)) return `For grade and score results, higher values usually indicate stronger performance or more points earned. The interpretation still depends on the grading scale, weighting rules, dropped scores, and whether future assignments are included.`;
  if (isAgeCalculator(item) || /date|time|duration|countdown|business-days/i.test(item.slug)) return `Time-based results should be read with the date convention in mind. Inclusive counting, leap years, time zones, weekends, and target dates can change the result even when the underlying dates are correct.`;
  return `${resultKeyword} is the number to look at first, but it should not be read on its own. Whether the answer is high, low, good, bad, efficient, or expensive depends on the units, limits, and assumptions behind the ${lowerFirst(keyword)} calculation.`;
};

const getResultTroubleshootingParagraph = (item: CalculatorItem, keyword: string) => {
  const lowerKeyword = lowerFirst(keyword);
  if (/pulse-pressure/i.test(item.slug)) {
    return "If the number looks unusually wide or narrow, repeat the blood pressure measurement after resting and check that the cuff fit and body position were correct.";
  }
  if (/mean-arterial-pressure|blood-pressure/i.test(item.slug)) {
    return "If the answer is unexpected, recheck the blood pressure reading and consider posture, cuff size, recent activity, caffeine, stress, pain, and medication timing.";
  }
  if (item.category === "Fitness & Health") {
    return "If the answer is much higher or lower than expected, recheck the measurement, units, timing, and whether the value should be interpreted with age, sex, symptoms, medications, or medical history.";
  }
  return `If the answer is much higher or lower than expected, check the basics first: units, decimal places, percentages, date ranges, and whether each input belongs to the same case.`;
};

const getTopicDefinition = (item: CalculatorItem, fields: CalculatorField[], mode: string) => {
  const keyword = getKeyword(item);
  const lowerKeyword = lowerFirst(keyword);
  const primary = getPrimaryField(fields, "the main input");
  const secondary = getSecondaryField(fields, "the supporting input");
  const purpose = purposeByMode[mode] || getMetricContext(item, mode);
  const commonNoun = asCommonNoun(keyword);

  if (/pulse-pressure/i.test(item.slug)) {
    return [
      "Pulse pressure is the difference between the top and bottom numbers in a blood pressure reading. It reflects how far systolic pressure is from diastolic pressure.",
      "For example, a blood pressure of 120/80 mmHg has a pulse pressure of 40 mmHg. The number can give extra context, but it should be read with the full blood pressure reading and the person’s health situation."
    ];
  }
  if (/mean-arterial-pressure/i.test(item.slug)) {
    return [
      "Mean arterial pressure, often shortened to MAP, is an estimate of the average pressure in the arteries during one heartbeat cycle.",
      "MAP is usually calculated from systolic and diastolic blood pressure. It is commonly used as clinical context, especially when blood flow and perfusion matter."
    ];
  }
  if (/blood-pressure/i.test(item.slug)) {
    return [
      "Blood pressure is the force of blood against artery walls. It is written as systolic pressure over diastolic pressure, such as 120/80 mmHg.",
      "The systolic number reflects pressure while the heart contracts. The diastolic number reflects pressure while the heart relaxes between beats."
    ];
  }
  if (isAgeCalculator(item)) {
    return [
      "Age is the amount of time that has passed between a birth date and a target date. It is usually expressed in completed years, months, and days, but it can also be converted into total days, weeks, hours, or minutes.",
      "Exact age depends on calendar dates, leap years, and whether the calculation is being used for a birthday, eligibility date, record, or future event."
    ];
  }
  if (isMathOperationCalculator(item)) {
    return [
      `${item.name} helps solve arithmetic, powers, roots, logarithms, rounding, or other math functions depending on the operation shown on the page.`,
      "The important part is entering the expression or value in the right order. Parentheses, negative signs, decimal places, and operation order can change the answer."
    ];
  }
  if (isRealEstateCalculator(item)) {
    return [
      "Real estate calculations help estimate property costs, investment return, affordability, rental cash flow, or the long-term effect of buying, holding, or selling property.",
      "A useful real estate estimate includes more than the purchase price. Financing, taxes, insurance, maintenance, vacancy, rent growth, appreciation, and selling costs can all change the result."
    ];
  }
  if (isRecipeCalculator(item)) {
    return [
      "Recipe scaling adjusts ingredient amounts when you want to make more or fewer servings than the original recipe.",
      "The serving ratio is the key idea: divide the target servings by the original servings, then apply that ratio to each ingredient while watching for ingredients that need taste or cooking adjustments."
    ];
  }
  if (isEverydaySpendingCalculator(item)) {
    return [
      `${sentenceStart(commonNoun)} helps compare everyday prices, quantities, taxes, tips, discounts, or totals so you can understand the real amount paid.`,
      "The result is most useful when the price, quantity, tax, fee, and discount assumptions all describe the same purchase or household budget."
    ];
  }
  if (isGeneratorCalculator(item)) {
    if (/password/i.test(item.slug)) {
      return [
        "A password generator creates a random password from settings such as length, numbers, symbols, uppercase letters, and similar-character rules.",
        "The goal is to create a password that is long, unique, and difficult to guess. Strong generated passwords should be stored in a password manager and not reused across accounts."
      ];
    }
    return [
      `${item.name} creates a random or generated value based on the range, count, length, or option settings you choose.`,
      "Generated results are useful for examples, games, simulations, formatting, testing, classroom work, and quick choices. Security-sensitive uses need a generator designed for strong randomness."
    ];
  }
  if (isEntertainmentCalculator(item)) {
    return [
      `${item.name} is an entertainment tool that gives a playful score or result from names or simple inputs.`,
      "The result is not scientific and should not be used to judge a relationship, person, or real-life decision. Treat it as a lighthearted result for casual sharing, not a serious compatibility measure or personal advice."
    ];
  }
  if (isLoanLikeCalculator(item)) {
    const loanNoun = withIndefiniteArticle(lowerFirst(keyword));
    return [
      `${sentenceStart(loanNoun)} connects the amount borrowed, interest rate, repayment term, and payment schedule. It helps explain how much of each payment goes toward interest and how much reduces the balance.`,
      `The result is mainly used for ${purpose}. Fees, insurance, taxes, prepayment rules, and lender-specific terms can change the real cost of borrowing.`
    ];
  }
  if (/vat|sales-tax|tax|paycheck|salary|income-tax|discount|margin|markup|commission/i.test(item.slug)) {
    if (/vat/i.test(item.slug)) {
      return [
        "VAT, or value-added tax, is a tax added to many goods and services. A VAT calculation can add tax to a pre-tax price or work backward from a tax-inclusive price.",
        `The important values are ${primary}${secondary ? ` and ${secondary}` : ""}. Those numbers decide the tax amount, pre-tax price, and final price you should compare with an invoice, receipt, or quote.`
      ];
    }
    return [
      `${sentenceStart(commonNoun)} shows how money changes after a tax, deduction, discount, markup, commission, or fee is applied. The calculation usually starts with a base amount and adjusts it by a rate or fixed value.`,
      `For this topic, ${primary}${secondary ? ` and ${secondary}` : ""} determine the taxable amount, adjusted price, pay amount, or final total that should be compared against invoices, receipts, payroll records, or planning numbers.`
    ];
  }
  if (/bmi|body|calorie|macro|protein|fat|carb|heart|pace|gfr|bac|dose|pregnancy|health|blood|sleep|vitamin|weight/i.test(item.slug) && item.category === "Fitness & Health") {
    if (hasToken(item, "bmi")) {
      return [
        "BMI, or body mass index, is a screening number based on height and weight. It is often used to place a person into a general weight category.",
        "BMI does not measure body fat directly and does not fit every body type. Age, sex, muscle mass, pregnancy, medical history, and athletic training can all affect how the result should be read."
      ];
    }
    return [
      `${sentenceStart(commonNoun)} is a health or wellness measurement based on personal data such as body measurements, lab values, symptoms, nutrition targets, training details, or scoring inputs.`,
      `The result can support education and planning, but it should be interpreted with context such as age, sex, body composition, medical history, medications, measurement quality, and professional guidance.`
    ];
  }
  if (/carbon|recycling|water|waste|tree|emission|footprint|offset/i.test(item.slug)) {
    return [
      `${sentenceStart(commonNoun)} is a sustainability metric used to describe resource use, waste handling, emissions, recovery, or environmental impact within a defined boundary.`,
      `The most important part of the calculation is keeping ${primary}${secondary ? `, ${secondary},` : ""} units, reporting period, and scope consistent so the result can be compared to a baseline or target.`
    ];
  }
  if (isConversionCalculator(item)) {
    return [
      `${keyword} changes a value from one unit, scale, notation, or format into another while keeping the underlying quantity consistent.`,
      "The source value, source unit, and target unit must be selected correctly. A wrong unit can produce a precise-looking answer that is still wrong for the situation."
    ];
  }
  if (/roof|concrete|paint|tile|floor|construction|material|stair|square-footage|gravel|mulch|fence|lawn/i.test(item.slug)) {
    if (hasToken(item, "concrete")) {
      return [
        "Concrete estimates are used to work out how much concrete is needed for a slab, footing, post hole, wall, or similar project.",
        `The result depends on measurements such as ${primary}${secondary ? ` and ${secondary}` : ""}. It is usually smart to include a waste allowance because spills, uneven ground, over-excavation, and ordering minimums can change the final amount.`
      ];
    }
    return [
      `${sentenceStart(commonNoun)} helps estimate a project quantity, coverage need, cost, or layout detail from the measurements you enter.`,
      `The result depends on accurate measurements for ${primary}${secondary ? ` and ${secondary}` : ""}, plus practical allowances for waste, overlap, thickness, slope, cuts, or site conditions.`
    ];
  }
  if (/subnet|bandwidth|voltage|ohm|resistor|base64|url|binary|hex|matrix|electric|codec|converter/i.test(item.slug)) {
    return [
      `${keyword} is a technical calculation or conversion used in networking, programming, electronics, data formats, or engineering checks.`,
      `Inputs such as ${primary}${secondary ? ` and ${secondary}` : ""} must use the expected notation and units because small format differences can change the result.`
    ];
  }
  if (/grade|gpa|test/i.test(item.slug) && item.category !== "Fitness & Health") {
    return [
      `${keyword} is an academic calculation used to convert scores, weights, credits, assignments, or grading rules into a progress or final-grade estimate.`,
      `The result depends on ${primary}${secondary ? `, ${secondary},` : ""} category weights, rounding policy, dropped scores, and how much coursework remains.`
    ];
  }
  if (/percent|percentage|ratio|rate|probability|statistics|standard-deviation|mean|median|mode|variance|sample|confidence|z-score|p-value/i.test(item.slug)) {
    return [
      `${keyword} is a math or statistics concept used to summarize a relationship, distribution, probability, sample, or comparison between values.`,
      `The calculation depends on ${primary}${secondary ? ` and ${secondary}` : ""}, along with the definition of the population, sample, event, or ratio being measured.`
    ];
  }
  if (/area|surface|volume|distance|height|triangle|circle|square|cube|geometry|length|width|radius/i.test(item.slug)) {
    return [
      `${keyword} is a geometry or measurement calculation used to describe size, distance, shape, area, volume, or dimensional relationships.`,
      `The result depends on accurate values for ${primary}${secondary ? ` and ${secondary}` : ""}. All dimensions should be converted to compatible units before the formula is applied.`
    ];
  }
  if (/date|time|duration|countdown|business-days|week|hours/i.test(item.slug)) {
    return [
      `${keyword} is a time-based calculation used to compare dates, count duration, schedule work, or convert between time units.`,
      `The result depends on the start date, target date, time zone, calendar convention, and whether weekends, holidays, or inclusive counting should be included.`
    ];
  }
  if (/conversion|converter|convert|unit/i.test(item.slug)) {
    return [
      `${keyword} converts a value from one unit, format, base, or notation into another. The goal is to preserve the underlying quantity while changing how it is expressed.`,
      `The input value and selected units must match the conversion type. A wrong source unit or target unit can produce a precise-looking result that is not meaningful.`
    ];
  }
  return [
    `${sentenceStart(commonNoun)} helps turn ${primary}${secondary ? ` and ${secondary}` : ""} into a clearer answer for ${purpose}.`,
    "Use the result as a practical estimate, then compare it with the real limit, target, benchmark, or rule that applies to your situation."
  ];
};

const buildInteractionBullets = (fields: CalculatorField[], resultRows: { label: string }[]) => {
  const mainResult = resultRows[0]?.label || "the result";
  const focusedFields = meaningfulFields(fields);
  return focusedFields.slice(0, 5).map((field, index) => {
    const current = formatLabel(field.label);
    const next = focusedFields[index + 1] ? formatLabel(focusedFields[index + 1].label) : "the rest of the inputs";
    return `${current} works with ${next}; changing either one can move ${lowerFirst(mainResult)}.`;
  });
};

const buildTopicInteractionBullets = (item: CalculatorItem, fields: CalculatorField[], resultRows: { label: string }[]) => {
  if (isRealEstateCalculator(item)) {
    return [
      "Purchase price and down payment decide how much cash or financing is needed.",
      "Interest rate and loan term affect the monthly payment and total financing cost.",
      "Rent, vacancy, taxes, insurance, repairs, and management costs decide whether the property produces cash flow.",
      "Appreciation and selling costs affect the long-term return, not just the monthly result.",
      "A small change in expenses can turn a good-looking property into a weak investment."
    ];
  }
  if (isRecipeCalculator(item)) {
    return [
      "Original servings and target servings create the scaling ratio.",
      "Ingredient amount is multiplied by that ratio to estimate the new amount.",
      "Ingredient units need to stay consistent unless you intentionally convert them.",
      "Small ingredients may need practical adjustment after the math is done.",
      "Pan size and cooking method can still change the result even when ingredient amounts are correct."
    ];
  }
  if (isEverydaySpendingCalculator(item)) {
    return [
      "Base price and quantity decide the starting total.",
      "Discounts, coupons, tax, tips, and fees move the final amount paid.",
      "Package size or serving count decides whether a unit price comparison is fair.",
      "Per-person and full-order totals answer different questions.",
      "The best value can change when delivery, service fees, or minimum purchase rules apply."
    ];
  }
  if (isGeneratorCalculator(item)) {
    return [
      "Length or range controls how many possible results can be generated.",
      "Character options decide what kind of values are allowed.",
      "Allowing more characters or a wider range usually makes repeats less likely.",
      "Security-sensitive output needs stronger settings than casual examples or games.",
      "Duplicate rules matter when you need several generated results at once."
    ];
  }
  if (isEntertainmentCalculator(item)) {
    return [
      "The entered names or text are only used by the entertainment scoring rule.",
      "Small spelling changes can change the playful score.",
      "The result does not measure compatibility, personality, or relationship quality.",
      "Different entertainment tools can use completely different scoring rules.",
      "Use the output as a fun result, not as evidence."
    ];
  }
  if (isConversionCalculator(item)) {
    return [
      "The input value is read in the source unit.",
      "The selected source and target units decide the conversion factor.",
      "Rounding controls how much precision is shown in the converted result.",
      "Some conversions are exact; others depend on a convention or approximation.",
      "The converted number should always be kept with its target unit."
    ];
  }
  if (isMathOperationCalculator(item)) {
    return [
      "The expression, operation, and parentheses decide which step is evaluated first.",
      "Negative signs, exponents, roots, and logarithms can change the answer sharply.",
      "Rounding settings affect display precision, not the exact mathematical relationship.",
      "A result used in another formula should keep enough decimal places.",
      "Checking with an estimate helps catch misplaced decimals or missing parentheses."
    ];
  }
  return buildInteractionBullets(fields, resultRows);
};

const buildInputInteractionParagraphs = (item: CalculatorItem, keyword: string, inputSummary: string) => {
  const lowerKeyword = lowerFirst(keyword);
  if (isRealEstateCalculator(item)) {
    return [
      "Real estate estimates are driven by both income and cost assumptions. A property can look strong on rent alone and weak after financing, vacancy, taxes, insurance, and repairs are included.",
      "Review monthly cash flow separately from long-term return. They answer different questions and can point in different directions."
    ];
  }
  if (isRecipeCalculator(item)) {
    return [
      "Recipe scaling starts with the serving ratio, then applies that ratio to ingredient amounts.",
      "The math is straightforward, but cooking results can still change when batch size, pan size, evaporation, or seasoning balance changes."
    ];
  }
  if (isEverydaySpendingCalculator(item)) {
    return [
      "Everyday spending results depend on the base price plus the adjustments that happen before checkout or payment.",
      "Tax, tip, fees, discounts, quantity, and package size can each change which option is actually cheaper."
    ];
  }
  if (isGeneratorCalculator(item)) {
    return [
      "Generator settings define the pool of possible results.",
      "Length, range, character choices, duplicate rules, and count all affect how useful or secure the generated output is."
    ];
  }
  if (isEntertainmentCalculator(item)) {
    return [
      "Entertainment calculators use the entered text only as input to a playful scoring rule.",
      "The same real-world relationship can get a different score when spelling, order, or the tool's formula changes."
    ];
  }
  if (isConversionCalculator(item)) {
    return [
      "A conversion result depends on the value, the source unit, and the target unit.",
      "If either unit is wrong, the converted number may look exact while describing the wrong measurement."
    ];
  }
  if (isMathOperationCalculator(item)) {
    return [
      "Math results depend on operation order, parentheses, signs, and precision.",
      "If the answer looks wrong, rewrite the expression step by step before assuming the calculation itself failed."
    ];
  }
  return [
    `Most ${lowerKeyword} results are not controlled by one field alone. The answer changes when ${inputSummary} change together.`,
    "If the result surprises you, check whether the inputs belong together before assuming the answer is wrong. A formula can be mathematically correct and still be unhelpful if the values describe different periods, units, or groups."
  ];
};

const uniqueFaqs = (faqs: CalculatorFaq[]) => {
  const seen = new Set<string>();
  return faqs.filter((faq) => {
    const key = faq.question.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).slice(0, 10);
};

const buildMortgageFaqs = (item: CalculatorItem): CalculatorFaq[] => {
  const keyword = lowerFirst(getKeyword(item));
  const labeledLoan = keyword === "mortgage" ? "a mortgage" : withIndefiniteArticle(keyword);
  return [
    {
      question: `What does this ${keyword} calculator include?`,
      answer: `It estimates principal and interest from the home price, down payment, interest rate, and loan term. It can also include monthly property tax, homeowners insurance, PMI, and HOA dues so the total reflects the full housing payment.`
    },
    {
      question: `Why is principal and interest different from the total monthly payment?`,
      answer: `Principal and interest repay the loan. The total monthly payment also includes recurring ownership costs such as property tax, homeowners insurance, PMI, and HOA dues. Those costs do not reduce the loan balance.`
    },
    {
      question: `How does the down payment affect ${labeledLoan}?`,
      answer: `A larger down payment lowers the loan amount, which usually lowers the monthly principal-and-interest payment and total interest. It may also reduce or remove PMI, depending on the lender's rules and the loan type.`
    },
    {
      question: `Which loan term should I test?`,
      answer: `Use the term that matches the loan offer you are considering, then compare nearby options. Shorter terms often raise the monthly payment but reduce lifetime interest. Longer terms often lower the monthly payment but keep the balance outstanding longer.`
    },
    {
      question: `Should property tax and insurance be entered monthly or yearly?`,
      answer: `Enter monthly amounts on this page. If you only know the annual amount, divide it by 12 before entering it. For example, $3,600 per year in property tax should be entered as $300 per month.`
    },
    {
      question: `Why are PMI and HOA grouped in the chart?`,
      answer: `The chart groups PMI and HOA dues as recurring ownership costs so the main payment breakdown stays easy to scan. Open the optional cost section to enter them separately.`
    },
    {
      question: `Why is my ${keyword} estimate different from a lender quote?`,
      answer: `A lender quote can include exact escrow rules, points, closing costs, credits, PMI rules, underwriting adjustments, and current market pricing. Use this calculator for planning and comparison, then rely on the official loan estimate for final terms.`
    }
  ];
};

const buildLoanFaqs = (item: CalculatorItem, fields: CalculatorField[]): CalculatorFaq[] => {
  const keyword = lowerFirst(getKeyword(item));
  const amount = formatLabel(fieldByLabel(fields, /amount|principal|balance|price/i)?.label || "loan amount");
  const rate = formatLabel(fieldByLabel(fields, /apr|interest|rate/i)?.label || "interest rate");
  const term = formatLabel(fieldByLabel(fields, /term|months|years|period/i)?.label || "loan term");
  return [
    {
      question: `How is the ${keyword} payment calculated?`,
      answer: `The payment is based on ${amount}, ${rate}, and ${term}. Amortized loans apply interest each period, then use the remaining payment to reduce principal.`
    },
    {
      question: `Should I use APR or interest rate for ${keyword}?`,
      answer: `Use the interest rate when you want the basic loan payment. Use APR when you want a broader cost measure that may include lender fees, points, or other financing charges.`
    },
    {
      question: `How does a longer ${term.toLowerCase()} affect ${keyword}?`,
      answer: `A longer term usually lowers the monthly payment, but it often increases total interest because the debt stays outstanding for more time.`
    },
    {
      question: `What happens if I make extra payments on ${keyword}?`,
      answer: `Extra payments usually reduce principal faster, shorten payoff time, and reduce total interest when the lender applies them directly to principal.`
    },
    {
      question: `Why is my ${keyword} estimate different from a lender quote?`,
      answer: `A lender quote may include exact fees, insurance, taxes, credit adjustments, payment timing, and underwriting assumptions that a planning estimate does not fully capture.`
    },
    {
      question: `What should I compare before choosing a ${keyword} option?`,
      answer: `Compare monthly payment, total interest, upfront fees, payoff flexibility, prepayment rules, and whether the payment fits your budget over the full loan term.`
    }
  ];
};

const buildTaxFaqs = (item: CalculatorItem, fields: CalculatorField[]): CalculatorFaq[] => {
  const keyword = lowerFirst(getKeyword(item));
  const amount = formatLabel(fieldByLabel(fields, /amount|price|income|subtotal|total/i)?.label || "taxable amount");
  const rate = formatLabel(fieldByLabel(fields, /rate|tax|vat/i)?.label || "tax rate");
  return [
    {
      question: `How is ${keyword} calculated?`,
      answer: `${keyword} is usually calculated by applying ${rate} to ${amount}. Some calculators add tax to a pre-tax amount, while others back tax out of a tax-inclusive total.`
    },
    {
      question: `Should ${keyword} be added or removed from the price?`,
      answer: `Use an add-tax calculation when the starting amount excludes tax. Use a reverse-tax calculation when the total already includes tax and you need the pre-tax amount.`
    },
    {
      question: `What is the difference between tax-exclusive and tax-inclusive amounts for ${keyword}?`,
      answer: `A tax-exclusive amount is before tax is added. A tax-inclusive amount already contains tax, so the tax portion must be separated from the final total.`
    },
    {
      question: `Why does my ${keyword} result differ from an invoice or receipt?`,
      answer: `Differences usually come from rounding rules, multiple tax rates, exemptions, shipping treatment, discounts, jurisdiction rules, or whether the source total is tax-inclusive.`
    },
    {
      question: `Do discounts affect ${keyword}?`,
      answer: `Yes. If a discount reduces the taxable base, tax is calculated after the discount. Some jurisdictions or invoice rules may treat discounts differently.`
    },
    {
      question: `What ${keyword} rate should I use?`,
      answer: `Use the rate that applies to the product, customer location, transaction date, and tax category. Official invoices and tax filings should use current local rules.`
    }
  ];
};

const buildFinancialPlanningFaqs = (item: CalculatorItem, fields: CalculatorField[]): CalculatorFaq[] => {
  const keyword = lowerFirst(getKeyword(item));
  const amount = formatLabel(fieldByLabel(fields, /amount|balance|price|value|income|principal|payment/i)?.label || "starting amount");
  const rate = formatLabel(fieldByLabel(fields, /rate|return|yield|interest|growth|inflation/i)?.label || "rate");
  const time = formatLabel(fieldByLabel(fields, /year|term|period|month|time|age/i)?.label || "time period");

  if (isRealEstateCalculator(item)) {
    return [
      {
        question: "What costs should I include in a real estate estimate?",
        answer: "Include the purchase price, down payment, financing costs, property taxes, insurance, repairs, maintenance, community association fees, vacancy, management fees, and selling costs when they apply. A headline price on its own usually understates the true cost of ownership."
      },
      {
        question: "How do I estimate return on a rental property?",
        answer: "Start with expected rent, subtract operating expenses and vacancy to estimate net operating income, then compare the result with the cash invested or the property value. Taxes, repairs, financing, and vacancy assumptions can move the answer materially."
      },
      {
        question: "Does mortgage payment include every real estate cost?",
        answer: "No. A mortgage payment may cover principal and interest, and sometimes escrowed taxes and insurance, but it usually does not include maintenance, repairs, utilities, vacancy, upgrades, closing costs, or selling costs."
      },
      {
        question: "What is a good real estate return?",
        answer: "A good return depends on the market, risk, financing, property condition, local rents, taxes, and your alternative investments. Compare cash flow, appreciation assumptions, and downside risk instead of relying on a single percentage."
      },
      {
        question: "Why can two real estate calculators give different answers?",
        answer: "Differences usually come from financing assumptions, tax treatment, repairs, vacancy, appreciation, rent growth, selling costs, and whether the calculation uses cash-on-cash return, cap rate, total ROI, or monthly cash flow."
      },
      {
        question: "What should I check before buying based on a real estate calculation?",
        answer: "Check comparable sales, rent comps, property condition, loan terms, taxes, insurance, local rules, repair estimates, and whether the numbers still work if rent is lower or expenses are higher than expected."
      }
    ];
  }

  if (/retirement|401k|ira|pension|social-security|rmd/i.test(item.slug)) {
    return [
      {
        question: `How much should I save for ${keyword}?`,
        answer: `The right amount depends on current savings, expected contributions, retirement age, investment return, inflation, taxes, and how much income you want later. A useful estimate tests several scenarios instead of relying on one perfect number.`
      },
      {
        question: `How does inflation affect ${keyword}?`,
        answer: "Inflation reduces buying power over time. A future balance may look large, but it needs to be compared with future living costs, medical costs, taxes, and the income you expect to need."
      },
      {
        question: `Should I use pre-tax or after-tax numbers for ${keyword}?`,
        answer: "Use the number that matches the account or income source you are estimating. Traditional retirement accounts, Roth accounts, pensions, and Social Security can be taxed differently."
      },
      {
        question: `What return rate should I use for ${keyword}?`,
        answer: "Use a conservative long-term assumption that fits the investment mix and time horizon. Very high return assumptions can make a plan look safer than it really is."
      },
      {
        question: `Why does retirement age change ${keyword} so much?`,
        answer: "Retirement age affects how many years you can contribute, how long savings can compound, when income begins, and how many years the money may need to last."
      },
      {
        question: `Can this ${keyword} estimate replace financial advice?`,
        answer: "No. Use it for planning and comparison, then review taxes, investment risk, account rules, benefits, and withdrawal strategy with a qualified professional when the decision matters."
      }
    ];
  }

  if (/investment|savings|interest|compound|future-value|present-value|annuity|roi|irr|bond|cd|mutual|stock|return|depreciation|inflation|payback/i.test(item.slug)) {
    return [
      {
        question: `How is ${keyword} calculated?`,
        answer: `${keyword} usually compares ${amount}, ${rate}, and ${time}. The exact result depends on whether returns compound, whether contributions are added, and whether fees, taxes, or inflation are included.`
      },
      {
        question: `What return rate should I use for ${keyword}?`,
        answer: "Use a rate that matches the asset, risk level, and time period. Historical averages are not guarantees, and a small rate change can make a large difference over long periods."
      },
      {
        question: `How do contributions affect ${keyword}?`,
        answer: "Regular contributions can matter as much as the starting amount, especially over long timelines. The timing of contributions also matters because earlier money has more time to compound."
      },
      {
        question: `Should I include fees and taxes in ${keyword}?`,
        answer: "Yes when you want a realistic estimate. Fees, taxes, commissions, expense ratios, and tax timing can reduce the amount you actually keep."
      },
      {
        question: `Why is my ${keyword} result different from my account statement?`,
        answer: "Account statements may include market movement, deposits, withdrawals, dividends, fees, taxes, and exact transaction timing. A calculator estimate usually uses simplified assumptions."
      },
      {
        question: `What should I compare after calculating ${keyword}?`,
        answer: "Compare the final value, total contributions, total gain, risk, liquidity, fees, taxes, and how the result changes when the return rate is lower than expected."
      }
    ];
  }

  return [
    {
      question: `What numbers should I include in ${keyword}?`,
      answer: `Include the amounts, rates, dates, fees, and recurring costs that belong to the same financial decision. Excluding one major cost can make the result look better than the real outcome.`
    },
    {
      question: `How do rates affect ${keyword}?`,
      answer: `Rates can change borrowing cost, investment growth, tax, discount, or return. Check whether the rate is annual, monthly, fixed, variable, simple, or compounded before using it.`
    },
    {
      question: `Why does the time period matter for ${keyword}?`,
      answer: `The time period affects compounding, repayment, inflation, fees, and cash flow. A monthly assumption should not be mixed with an annual one unless it has been converted correctly.`
    },
    {
      question: `Can I use ${keyword} for budgeting?`,
      answer: `Yes, as a planning estimate. For a real budget, include cash flow timing, taxes, fees, insurance, maintenance, and any expenses that the calculator does not ask for directly.`
    },
    {
      question: `Why might my ${keyword} estimate be wrong?`,
      answer: `Common causes are outdated rates, missing fees, tax assumptions, rounded numbers, optimistic growth, or mixing values from different periods or offers.`
    },
    {
      question: `What should I review before acting on ${keyword}?`,
      answer: `Review the source numbers, compare them with official statements or quotes, and test a conservative scenario so the decision still makes sense if conditions change.`
    }
  ];
};

const buildHealthFaqs = (item: CalculatorItem, fields: CalculatorField[], resultRows: { label: string; value: string; highlight?: boolean }[]): CalculatorFaq[] => {
  const keyword = getKeyword(item);
  const lowerKeyword = lowerFirst(keyword);
  const primary = getPrimaryField(fields, "the main health input");
  const secondary = getSecondaryField(fields, "the supporting health input");
  const result = resultRows.find((row) => row.highlight)?.label || resultRows[0]?.label || keyword;
  return [
    {
      question: `How is ${lowerKeyword} calculated?`,
      answer: `${keyword} uses ${primary}${secondary ? ` and ${secondary}` : ""} with the relevant health formula or scoring method, then reports ${lowerFirst(result)} for interpretation.`
    },
    {
      question: `Is ${lowerKeyword} accurate for everyone?`,
      answer: `No. ${keyword} can be useful for screening or planning, but age, sex, body composition, medications, medical history, pregnancy, training status, and measurement quality can affect interpretation.`
    },
    {
      question: `What does a high ${lowerKeyword} result mean?`,
      answer: `A high result may indicate a higher measurement, score, risk level, or target value depending on the calculator. Read the result with the category labels and clinical context, not as a diagnosis.`
    },
    {
      question: `What does a low ${lowerKeyword} result mean?`,
      answer: `A low result may be normal, desirable, or a warning sign depending on the metric. Check the calculator's units, reference range, and whether the inputs match the person being assessed.`
    },
    {
      question: `What inputs matter most for ${lowerKeyword}?`,
      answer: `${primary} and ${secondary} often drive the result most directly. Use current measurements and the correct units before comparing the result with any reference range.`
    },
    {
      question: `Can ${lowerKeyword} replace medical advice?`,
      answer: `No. Use it as educational or planning information. Decisions about diagnosis, treatment, medication, pregnancy, or urgent symptoms should be reviewed with a qualified clinician.`
    }
  ];
};

const buildCardiovascularFaqs = (item: CalculatorItem): CalculatorFaq[] => {
  const keyword = lowerFirst(getKeyword(item));

  if (/pulse-pressure/i.test(item.slug)) {
    return [
      {
        question: "What is pulse pressure?",
        answer: "Pulse pressure is the difference between systolic blood pressure and diastolic blood pressure. For example, a reading of 120/80 mmHg has a pulse pressure of 40 mmHg."
      },
      {
        question: "How do you calculate pulse pressure?",
        answer: "Subtract the diastolic pressure from the systolic pressure. The formula is pulse pressure = systolic pressure - diastolic pressure."
      },
      {
        question: "What is a normal pulse pressure?",
        answer: "A pulse pressure around 40 mmHg is often considered typical for many adults, but the meaning depends on age, overall blood pressure, health history, medications, and the situation in which the reading was taken."
      },
      {
        question: "What does high pulse pressure mean?",
        answer: "A high pulse pressure can happen when systolic pressure is much higher than diastolic pressure. It may be related to artery stiffness, aging, exercise, stress, or certain heart and circulation conditions, so repeated high readings should be discussed with a clinician."
      },
      {
        question: "What does low pulse pressure mean?",
        answer: "A low or narrow pulse pressure means the systolic and diastolic numbers are close together. It can happen for several reasons, including measurement error, low stroke volume, or acute illness, so it should be interpreted with symptoms and the full blood pressure reading."
      },
      {
        question: "Is pulse pressure the same as blood pressure?",
        answer: "No. Blood pressure is shown as two numbers, such as 120/80 mmHg. Pulse pressure is a separate number calculated from those two readings."
      },
      {
        question: "When should I worry about pulse pressure?",
        answer: "One unusual reading is not enough to diagnose a problem. Recheck the measurement correctly and speak with a healthcare professional if readings stay unusual, are very high or very low, or come with symptoms such as chest pain, fainting, severe shortness of breath, confusion, or weakness."
      }
    ];
  }

  if (/mean-arterial-pressure|blood-pressure|systolic|diastolic/i.test(item.slug)) {
    return [
      {
        question: `What does ${keyword} measure?`,
        answer: `${getKeyword(item)} uses blood pressure readings to estimate a cardiovascular value. The result should be read together with the full blood pressure reading, symptoms, and clinical context.`
      },
      {
        question: `How is ${keyword} calculated?`,
        answer: `${getKeyword(item)} is calculated from systolic and diastolic pressure values. Make sure both readings come from the same measurement and use mmHg.`
      },
      {
        question: `What systolic pressure should I enter for ${keyword}?`,
        answer: "Enter the top number from the blood pressure reading. In a reading such as 120/80 mmHg, 120 is the systolic pressure."
      },
      {
        question: `What diastolic pressure should I enter for ${keyword}?`,
        answer: "Enter the bottom number from the blood pressure reading. In a reading such as 120/80 mmHg, 80 is the diastolic pressure."
      },
      {
        question: `Why might my ${keyword} result change between readings?`,
        answer: "Blood pressure can change with posture, activity, stress, caffeine, medication timing, pain, illness, and cuff technique. Repeated readings are more useful than one isolated number."
      },
      {
        question: `Can ${keyword} diagnose a heart problem?`,
        answer: "No. It can provide helpful context, but it does not diagnose a condition on its own. A clinician should interpret the result with symptoms, history, and other measurements."
      }
    ];
  }

  return [];
};

const buildFoodFaqs = (item: CalculatorItem, fields: CalculatorField[]): CalculatorFaq[] => {
  const keyword = lowerFirst(getKeyword(item));
  const primary = getPrimaryField(fields, "ingredient amount");
  const secondary = getSecondaryField(fields, "serving size");

  if (/recipe-scaler|recipe|serving/i.test(item.slug)) {
    return [
      {
        question: "How do I scale a recipe correctly?",
        answer: "Start with the original number of servings and the new number of servings. Multiply each ingredient by the same scale factor unless the ingredient is normally adjusted by taste, pan size, or cooking method."
      },
      {
        question: "Should every ingredient be scaled the same way?",
        answer: "Most ingredients scale evenly, but salt, spices, leavening, thickener, garnish, and cooking liquid may need small adjustments. Baking recipes are usually less forgiving than soups or sauces."
      },
      {
        question: "Can I scale a recipe from cups to grams?",
        answer: "Only when you know the ingredient's weight per cup. One cup of flour, sugar, oil, and chopped vegetables can weigh very different amounts."
      },
      {
        question: "Why did my scaled recipe not turn out the same?",
        answer: "Large batches can cook differently because pan size, depth, heat transfer, evaporation, mixing, and resting time change. Ingredient math can be correct while the cooking method still needs adjustment."
      },
      {
        question: "Should cooking time change when scaling a recipe?",
        answer: "Sometimes. Doubling ingredients does not always double cooking time. Watch texture, temperature, doneness, and pan depth instead of relying only on the original time."
      },
      {
        question: "What should I check before using a scaled recipe?",
        answer: "Check serving count, pan size, oven temperature, ingredient units, rounding, and whether small ingredients such as salt or baking powder still make sense at the new size."
      }
    ];
  }

  return [
    {
      question: `How do I measure ${keyword} accurately?`,
      answer: `Use the same measuring method for ${primary}${secondary ? ` and ${secondary}` : ""}. Weighing ingredients is usually more reliable than using cups or spoons, especially for flour, grains, oils, and dense foods.`
    },
    {
      question: `Should I use raw or cooked values for ${keyword}?`,
      answer: "Use the form that matches what the calculator asks for. Raw and cooked foods can have different weights because water and fat content change during cooking."
    },
    {
      question: `Why does serving size change ${keyword}?`,
      answer: "Serving size decides how the total is divided. If the recipe makes more or fewer servings than expected, calories, nutrients, cost, or ingredient amounts per serving will change."
    },
    {
      question: `Can I round ingredient amounts for ${keyword}?`,
      answer: "Small rounding is fine for everyday cooking, but it can matter for baking, nutrition tracking, scaling large batches, or comparing costs."
    },
    {
      question: `Why is my ${keyword} result different from a food label?`,
      answer: "Food labels use rounded serving sizes and standardized data. Homemade recipes, brands, moisture loss, trimming, and cooking method can all change the real value."
    },
    {
      question: `What should I check before using ${keyword} for meal planning?`,
      answer: "Check serving size, ingredient brand, raw versus cooked weight, added oils or sauces, and whether the result is per serving or for the full recipe."
    }
  ];
};

const buildEverydayFaqs = (item: CalculatorItem, fields: CalculatorField[]): CalculatorFaq[] => {
  const keyword = lowerFirst(getKeyword(item));
  const primary = getPrimaryField(fields, "amount");
  const secondary = getSecondaryField(fields, "quantity");

  if (/grocery|shopping|price|cost|unit-price|tip|split-bill|sale/i.test(item.slug)) {
    return [
      {
        question: `How can ${keyword} help with everyday spending?`,
        answer: `${keyword} helps compare prices, totals, quantities, or shared costs before you buy or split a bill. It is most useful when all prices use the same currency and tax or tip assumptions are clear.`
      },
      {
        question: `Should I include tax, tip, or fees in ${keyword}?`,
        answer: "Include them when you want the real amount paid at checkout or at the table. Leave them out only when you are comparing pre-tax shelf prices or base prices."
      },
      {
        question: `How do I compare two options with ${keyword}?`,
        answer: `Compare the same kind of number on both options, such as total cost, cost per item, cost per serving, or cost per unit. Mixing totals with unit prices can make the cheaper option look expensive.`
      },
      {
        question: `Why can ${keyword} differ from a receipt?`,
        answer: "Receipts may include taxes, discounts, deposits, coupons, service fees, rounding, or weighted-item pricing that was not included in the estimate."
      },
      {
        question: `What should I check before using ${keyword}?`,
        answer: `Check ${primary}${secondary ? `, ${secondary},` : ""} quantity, unit size, discounts, tax, fees, and whether the result is per person, per item, or for the full purchase.`
      },
      {
        question: `Can ${keyword} help with budgeting?`,
        answer: "Yes. It can give a quick spending estimate, but a budget should also include recurring costs, seasonal changes, and items that are easy to forget."
      }
    ];
  }

  if (/recipe|cooking|baking|serving|ingredient|nutrition|meal/i.test(item.slug)) {
    return buildFoodFaqs(item, fields);
  }

  if (/love|compatibility|friendship|name/i.test(item.slug)) {
    return [
      {
        question: `Is ${keyword} scientifically accurate?`,
        answer: `No. ${keyword} is for fun and entertainment, not a real measure of a relationship, personality, or future outcome.`
      },
      {
        question: `Why does ${keyword} give different results on different sites?`,
        answer: "Entertainment calculators often use different scoring rules, name matching, randomization, or playful formulas. The result should not be treated as factual."
      },
      {
        question: `Can I use ${keyword} to make a relationship decision?`,
        answer: "No. Real relationships depend on communication, respect, values, timing, trust, and behavior. A fun score cannot measure those things."
      },
      {
        question: `What information should I enter for ${keyword}?`,
        answer: "Enter only the basic information requested by the form. Avoid sharing private, sensitive, or identifying details for an entertainment result."
      },
      {
        question: `Why does the ${keyword} result change?`,
        answer: "The result can change when spelling, order, capitalization, or scoring rules change. That is normal for entertainment calculators."
      }
    ];
  }

  return [];
};

const buildGeneratorFaqs = (item: CalculatorItem, fields: CalculatorField[]): CalculatorFaq[] => {
  const keyword = lowerFirst(getKeyword(item));
  const primary = getPrimaryField(fields, "length");
  const secondary = getSecondaryField(fields, "options");

  if (/password/i.test(item.slug)) {
    return [
      {
        question: "What makes a strong password?",
        answer: "A strong password is long, unique, and hard to guess. Length matters more than complexity alone, and each account should use a different password."
      },
      {
        question: "How long should a generated password be?",
        answer: "Use at least 12 to 16 characters for most accounts, and longer when the site allows it. Important accounts should use longer unique passwords stored in a password manager."
      },
      {
        question: "Should I include symbols in a password?",
        answer: "Include symbols when the site accepts them, but do not rely on symbols alone. A long unique password is usually stronger than a short password with substitutions."
      },
      {
        question: "Is it safe to reuse a generated password?",
        answer: "No. Reusing passwords means one breached account can put other accounts at risk. Generate a separate password for each account."
      },
      {
        question: "Should I save generated passwords in a password manager?",
        answer: "Yes. A password manager helps store long unique passwords so you do not have to memorize or reuse them."
      }
    ];
  }

  return [
    {
      question: `What does ${keyword} generate?`,
      answer: `${keyword} creates a value based on ${primary}${secondary ? ` and ${secondary}` : ""}. The result is useful for examples, testing, games, simulations, or quick random choices.`
    },
    {
      question: `Is ${keyword} truly random?`,
      answer: "Most web tools use pseudo-random generation. That is fine for everyday choices and testing, but security, cryptography, lotteries, and audits may require a stronger verified source."
    },
    {
      question: `Can I control the range for ${keyword}?`,
      answer: "Yes, when the calculator includes minimum, maximum, length, count, or option fields. Set those limits before generating so the result fits the situation."
    },
    {
      question: `Why did ${keyword} repeat a value?`,
      answer: "Repeats can happen in random results unless the tool specifically removes duplicates. A small range makes repeats more likely."
    },
    {
      question: `What should I check before using ${keyword}?`,
      answer: "Check the range, length, allowed characters, number of results, and whether duplicates are allowed. Those settings decide what kind of output you get."
    },
    {
      question: `Can ${keyword} be used for security decisions?`,
      answer: "Only use it for security when the tool is designed for that purpose and uses appropriate randomness. Otherwise, use a dedicated security-grade generator."
    }
  ];
};

const buildSustainabilityFaqs = (item: CalculatorItem, fields: CalculatorField[]): CalculatorFaq[] => {
  const keyword = lowerFirst(getKeyword(item));
  const primary = getPrimaryField(fields, "the measured amount");
  const secondary = getSecondaryField(fields, "the comparison amount");
  return [
    {
      question: `How is ${keyword} calculated?`,
      answer: `${keyword} is calculated from ${primary}${secondary ? ` and ${secondary}` : ""}, with units and boundaries kept consistent across the reporting period.`
    },
    {
      question: `What counts in a ${keyword} calculation?`,
      answer: `Include only the activity, waste stream, resource use, or emissions source that belongs inside the same boundary. Mixing household, facility, product, and project boundaries can distort the result.`
    },
    {
      question: `Why does the reporting period matter for ${keyword}?`,
      answer: `Sustainability metrics change by month, season, project, and operation. Use one reporting period so the inputs describe the same activity window.`
    },
    {
      question: `What is considered a good ${keyword} result?`,
      answer: `A good result depends on the industry, baseline, location, and reporting goal. Compare against your prior period, a stated target, or a recognized benchmark rather than a generic number.`
    },
    {
      question: `What mistake should I avoid when calculating ${keyword}?`,
      answer: `Avoid double-counting materials, emissions, offsets, or recovered waste. Also check whether weights, volumes, and rates have been converted to compatible units.`
    },
    {
      question: `Can ${keyword} be used for reporting?`,
      answer: `It can support planning and internal reporting, but formal sustainability disclosures should follow the relevant reporting standard, data source, and audit process.`
    }
  ];
};

const buildDateTimeFaqs = (item: CalculatorItem, fields: CalculatorField[]): CalculatorFaq[] => {
  const keyword = lowerFirst(getKeyword(item));
  const plural = hasPluralKeyword(keyword);
  const beVerb = plural ? "are" : "is";
  const doesVerb = plural ? "do" : "does";
  const primary = getPrimaryField(fields, "start date");
  const secondary = getSecondaryField(fields, "end date");
  return [
    {
      question: `How ${beVerb} ${keyword} counted?`,
      answer: `${keyword} is counted from ${primary}${secondary ? ` to ${secondary}` : ""}. The answer can change depending on whether the start date, end date, weekends, holidays, leap days, or time zones are included.`
    },
    {
      question: `${sentenceStart(doesVerb)} ${keyword} include the start date?`,
      answer: "Some date calculations count the start date and some count only completed days after it. Use the convention required by the form, deadline, contract, or organization you are working with."
    },
    {
      question: `Can leap years affect ${keyword}?`,
      answer: "Yes. Leap years add February 29, which can change day counts, age calculations, deadlines, and long date ranges."
    },
    {
      question: `Why is my ${keyword} result off by one day?`,
      answer: "The usual reason is inclusive versus exclusive counting. Time zone changes, daylight saving time, and whether the end date is counted can also shift the answer."
    },
    {
      question: `Should weekends or holidays count in ${keyword}?`,
      answer: "Use calendar days when every day counts. Use business days when weekends or holidays should be excluded for work deadlines, shipping, payroll, or service windows."
    },
    {
      question: `What should I check before using ${keyword} for a deadline?`,
      answer: "Check the required time zone, cutoff time, local holiday calendar, and whether the deadline is based on calendar days, business days, or completed full days."
    }
  ];
};

const buildCycleTimeFaqs = (): CalculatorFaq[] => [
  {
    question: "What does cycle time mean in this calculator?",
    answer: "Observed average cycle time is net operating time divided by all completed units. Net operating time is the scheduled period after the planned and unplanned downtime you enter has been removed."
  },
  {
    question: "Why are rejected or rework units included in cycle time?",
    answer: "Rejected units still consumed production time, so they remain in the completed-unit count used for observed cycle time. The calculator reports first-pass yield and time per good unit separately so quality loss stays visible."
  },
  {
    question: "Is target cycle time the same as takt time?",
    answer: "No. Target cycle time is a comparison value that you enter. Takt time is based on available production time divided by customer demand, so it requires a demand value and answers a different planning question."
  },
  {
    question: "Which downtime should I subtract?",
    answer: "Subtract time when the measured process was unavailable during the same scheduled period, such as breaks, changeovers, faults, or waiting time. Keep the boundary consistent when comparing shifts, lines, or dates."
  },
  {
    question: "What does the capacity projection assume?",
    answer: "The projection assumes the observed cycle time and first-pass yield continue for the selected period and that identical parallel processes perform at the same rate. It is a planning estimate, not a production guarantee."
  },
  {
    question: "When should I time individual cycles instead?",
    answer: "Use direct cycle observations when work varies substantially by product, operator, setup, or batch. An aggregate period is useful for actual throughput, while repeated individual timings are better for studying variation and standard work."
  }
];

const buildDataUsageFaqs = (): CalculatorFaq[] => [
  { question: "How is billing-period data usage calculated?", answer: "Each daily activity is multiplied by its entered hours, data rate, and billing-period days. Downloads and other periodic data are added once, then the selected planning buffer is added to the subtotal." },
  { question: "Why can actual streaming data differ from the preset?", answer: "Services may change resolution, codec, bitrate, frame rate, and adaptive quality during playback. The presets are transparent planning rates, so use a custom rate or measured device history when you have better information." },
  { question: "Does this include uploads as well as downloads?", answer: "The estimate represents total data counted by the rates you enter. Provider accounting differs, especially for video calls, cloud backup, and shared plans, so confirm whether your plan counts upload and download traffic the same way." },
  { question: "Should game downloads be entered as gaming hours?", answer: "No. Gaming hours estimate ongoing multiplayer traffic using the entered hourly rate. Put game installs, patches, console updates, and other large transfers in Downloads, app updates, and game updates." },
  { question: "What does the planning buffer do?", answer: "The buffer adds a percentage to all estimated daily and periodic usage. It helps cover variation and unlisted activity, but it does not change the plan allowance or guarantee that the estimate will stay below a cap." },
  { question: "Why might my provider show a different total?", answer: "Providers can use different GB definitions, rounding, billing boundaries, zero-rated traffic, rollover rules, shared-device accounting, and delayed reporting. Compare the calculator with the provider's own usage meter before changing a plan." }
];

const buildDeadlineFaqs = (): CalculatorFaq[] => [
  { question: "Does this calculator know which deadline rule applies?", answer: "No. You must select the direction, day type, anchor-date treatment, weekend pattern, and excluded dates required by the governing rule. The calculator does not identify a jurisdiction or interpret a document." },
  { question: "Should the anchor date count as day 1?", answer: "That depends on the applicable statute, court rule, contract, or policy. Many rules exclude the triggering event date, but others use inclusive counting. Choose the stated convention rather than assuming one." },
  { question: "What if a calendar-day deadline lands on a weekend or holiday?", answer: "Some rules move the deadline to a working day and others do not. Calendar-day mode does not automatically adjust the final date. Check the governing rule and, when appropriate, calculate again using the required treatment." },
  { question: "How do excluded dates work?", answer: "In weekday mode, an entered excluded date is skipped if the counting path reaches it and it is not already a weekend. Enter official holidays, closure dates, or other non-working dates that apply to the specific organization and location." },
  { question: "Does the calculator add extra days for a method of service?", answer: "No. Any service-related extension must be confirmed under the current applicable rule and incorporated into the number of days you enter. Electronic, mail, and other service methods may be treated differently." },
  { question: "Does the result include a filing cutoff time?", answer: "No. The result is a calendar date only. Verify the relevant time zone, office hours, electronic filing cutoff, emergency closure rules, and whether an extension or court order changes the date." }
];

const buildDeskHeightFaqs = (): CalculatorFaq[] => [
  { question: "Is the calculated desk height a final ergonomic setting?", answer: "No. It is a stature-based starting range. Adjust the chair, keyboard, mouse, work surface, foot support, and monitor until the user can maintain a comfortable neutral posture without raised shoulders, bent wrists, reaching, or neck tilt." },
  { question: "Where should the keyboard and mouse be positioned?", answer: "Keep them directly in front and close enough that the elbows remain near the torso. Keyboard height should be near elbow height, with relaxed shoulders and wrists approximately straight and in line with the forearms." },
  { question: "What if a fixed desk is too high?", answer: "Raising the chair may bring the elbows to keyboard height, but the feet must then be supported and there must be adequate thigh clearance. A keyboard tray or a different adjustable work surface may be needed." },
  { question: "How high should the monitor be?", answer: "A common starting point places the top of the screen at or slightly below eye level, directly in front of the user. Bifocals, large or multiple displays, laptop use, and text size can require a lower or different position." },
  { question: "Why does the calculator show a range instead of one height?", answer: "People with the same stature can have different limb and torso proportions, equipment, tasks, and preferred postures. A range supports adjustment and posture checking better than a false single ideal number." },
  { question: "Should I sit or stand all day once the desk is adjusted?", answer: "No single posture should be held for long periods. Change position, make small adjustments, and take movement or recovery breaks during the day." }
];

const buildDiaperFaqs = (): CalculatorFaq[] => [
  { question: "How many diapers should I enter per day?", answer: "Use the child's recent observed average and update it as routines change. Age-based averages can be a starting guess, but feeding, sleep, illness, care arrangements, and toilet training can materially change daily use." },
  { question: "Why does the calculator round up to whole packs?", answer: "Stores normally sell sealed packs or boxes, so the remaining diaper need is divided by pack size and rounded up. The extra diapers appear as expected surplus after the planning period." },
  { question: "How does stock on hand affect the result?", answer: "Usable diapers already available are subtracted after the usage buffer is added. If current stock covers the entire buffered requirement, the purchase recommendation is zero packs." },
  { question: "What is the planning buffer for?", answer: "The buffer adds extra diapers for variation, travel, delays, or a higher-use week. It is optional and does not predict changes in size or fit." },
  { question: "Does this calculator recommend a diaper size?", answer: "No. Size and fit vary by brand and child. Use the manufacturer's current weight and fit guidance, and avoid buying a long supply in one size when a size change is likely." },
  { question: "What costs are included?", answer: "The checkout estimate includes whole packs at the entered price and the optional sales-tax rate. It does not include coupons, subscriptions, shipping, wipes, creams, disposal, reusable-diaper laundry, or refunds." }
];

const buildDilutionRatioFaqs = (): CalculatorFaq[] => [
  { question: "What does a 1:10 dilution ratio mean?", answer: "It is ambiguous without a convention. It may mean one part concentrate plus ten parts diluent, which makes eleven total parts, or one part concentrate in ten total parts. Select the wording used by the product label." },
  { question: "How do I calculate a concentrate-to-water ratio?", answer: "Add the concentrate and water parts to get total parts. Multiply the desired prepared amount by concentrate parts divided by total parts; the remainder is water." },
  { question: "How is a concentrate-to-total ratio calculated?", answer: "Divide concentrate parts by total-solution parts and multiply by the desired prepared amount. The total-solution number must be greater than the concentrate number." },
  { question: "Can I use milliliters, liters, fluid ounces, or gallons?", answer: "Yes. Ratio scaling is unit-independent, so the concentrate and diluent results use the same selected volume unit as the prepared amount. Use consistent volume measures for both components." },
  { question: "Should I round the amounts?", answer: "Use measuring equipment with resolution appropriate to the product instructions. For safety-critical or regulated mixtures, follow label tolerances and preparation procedures rather than relying on a rounded display alone." },
  { question: "Can I use this for bleach or disinfectants?", answer: "Only as an arithmetic check after reading the current product label. Follow the manufacturer's dilution, protective-equipment, contact-time, storage, and disposal instructions, and never mix products unless the label explicitly permits it." }
];

const buildDressSizeFaqs = (): CalculatorFaq[] => [
  { question: "Is this a universal dress size?", answer: "No. The result is an ASOS own-brand reference-chart estimate. Brands, countries, collections, garment cuts, and fabrics vary, so check the actual product's current chart before ordering." },
  { question: "Why does the calculator use bust, waist, and hips?", answer: "A dress can be constrained at any of those areas. The calculator finds the chart size required by each measurement and recommends the largest of the three so every entered circumference fits within that reference row." },
  { question: "How should I measure my bust?", answer: "Measure around the fullest part of the bust with the tape level and comfortably close to the body. Wear the undergarments you expect to use with the dress when practical." },
  { question: "Where should I measure waist and hips?", answer: "Measure the waist around the natural waistline. Measure the low hips around the fullest lower-hip area; the ASOS guide describes this as about 20 cm below the natural waistline." },
  { question: "What if my measurements fall into different sizes?", answer: "The largest size requirement governs this estimate. Then check the garment's shape, stretch, intended ease, and fit notes; separates, tailoring, or a different cut may fit better when proportions span sizes." },
  { question: "What if the result is above UK 30?", answer: "One or more measurements exceed this calculator's reference table. Use a retailer or brand chart covering the required range rather than extrapolating the listed sizes." }
];

const buildDriveTimeFaqs = (): CalculatorFaq[] => [
  { question: "How is moving drive time calculated?", answer: "Divide trip distance by average moving speed. The calculator keeps distance and speed in the same selected system, then converts the result to hours and minutes." },
  { question: "Are breaks included in the ETA?", answer: "Yes. Planned break minutes are added after moving drive time. The resulting elapsed duration is added to the entered 24-hour departure time, with a next-day offset when needed." },
  { question: "What average speed should I enter?", answer: "Use a realistic route average rather than the speed limit or highest speed. Account for slower roads, traffic, weather, construction, and the route mix; enter planned stops separately." },
  { question: "How is fuel use calculated?", answer: "In metric mode, fuel equals kilometers multiplied by liters per 100 kilometers and divided by 100. In US mode, US gallons equal miles divided by miles per US gallon." },
  { question: "What costs are included?", answer: "The estimate adds calculated fuel cost to the entered tolls and other trip costs. It excludes depreciation, maintenance, insurance, parking, lodging, and costs not entered." },
  { question: "Why can the real arrival time differ?", answer: "Traffic, road closures, weather, border crossings, charging or refueling, unplanned stops, and changes in route speed can all alter the real trip. Use live navigation for an operational ETA." }
];

const buildElectricitySingleUseFaqs = (): CalculatorFaq[] => [
  { question: "How do watts become kilowatt-hours?", answer: "Convert watts to kilowatts by dividing by 1,000, then multiply by hours of active use. One kilowatt used for one hour equals one kilowatt-hour." },
  { question: "How is electricity cost calculated?", answer: "Multiply total energy in kilowatt-hours by the entered price per kWh. The result covers the entered energy charge only." },
  { question: "What is the active duty cycle?", answer: "It is the percentage of elapsed time the device draws the entered power. Use 100% for continuous draw; use a lower measured or representative value for equipment that cycles on and off." },
  { question: "Should I use rated or measured power?", answer: "Measured average power is usually better. A nameplate may show maximum or nominal input, while real draw can change with mode, load, thermostat cycling, charging state, or speed." },
  { question: "Are fixed utility charges included?", answer: "No. The estimate multiplies kWh by one entered tariff. Taxes, fixed fees, demand charges, time-of-use pricing, tiers, and minimum bills are not included unless already reflected in that rate." },
  { question: "Can I calculate several identical devices?", answer: "Yes. Expand Usage pattern and enter the whole number of identical devices. The calculator multiplies per-device energy and cost by that count." }
];

const buildElectricityRecurringCostFaqs = (): CalculatorFaq[] => [
  { question: "How is recurring electricity cost calculated?", answer: "Convert power to kilowatts, multiply by equivalent active hours per use day, identical devices, and days used per week, then scale the weekly average to the billing period. Multiply the resulting kilowatt-hours by the entered price per kWh." },
  { question: "Why are watts and kilowatt-hours different?", answer: "Watts and kilowatts measure the rate of power use. Kilowatt-hours measure energy accumulated over time. One kilowatt used continuously for one hour equals one kilowatt-hour." },
  { question: "What should I enter for days used per week?", answer: "Enter a representative number from zero to seven. The calculator averages that weekly schedule across the selected billing-period length, so five means the device is normally used on five days in each seven-day week." },
  { question: "How should I use the duty cycle?", answer: "Use 100% when the device draws the entered power throughout its scheduled daily use. Enter a lower measured or representative percentage for thermostatic, compressor-driven, or variable equipment that cycles during that time." },
  { question: "Does the result match my entire utility bill?", answer: "No. It estimates the selected devices at one flat energy rate. Fixed fees, taxes, demand charges, tiers, time-of-use rates, standby consumption, and other household loads can make the bill different." },
  { question: "When should I use the single-use calculator instead?", answer: "Use the single-use calculator for one isolated session or event. Use this recurring calculator when the device follows a daily or weekly schedule and you want weekly, billing-period, or annual cost." }
];

const buildEngineHoursDistanceFaqs = (): CalculatorFaq[] => [
  { question: "Can engine hours be converted directly to miles?", answer: "No. Engine hours only record operating time. A distance estimate also needs an assumed average moving speed and an allowance for engine-on time spent idling or working while stationary." },
  { question: "What average speed should I enter?", answer: "Use a representative average only for the time the machine was moving. Do not use maximum or rated speed. Route type, traffic, terrain, load, and operating task can change the real average." },
  { question: "What counts as idle or stationary engine time?", answer: "Include engine-on time that produced no travel, such as idling, loading or unloading, stationary PTO work, warm-up, or running accessories. Enter it as a percentage or known number of hours." },
  { question: "Why does the calculator show both miles and kilometers?", answer: "The selected speed unit controls the headline distance, while both converted distances remain visible so the estimate is easy to compare or document without mixing mph and km/h." },
  { question: "Can I use this result as an odometer reading?", answer: "No. It is a scenario estimate, not measured mileage. Use the actual odometer, telematics, GPS history, or maintenance records whenever an official or operational distance is required." },
  { question: "Why might two machines with the same engine hours have different mileage?", answer: "They may have different idle shares, route speeds, duty cycles, stationary work, terrain, traffic, or operator behavior. Engine hours alone do not capture those differences." }
];

const buildEuiFaqs = (): CalculatorFaq[] => [
  { question: "What is Energy Use Intensity (EUI)?", answer: "EUI is a building's annual energy use divided by its gross floor area. It normalizes energy for building size so similarly used properties can be compared more fairly." },
  { question: "What is the difference between site and source EUI?", answer: "Site EUI uses energy consumed at the property. Source EUI includes the raw energy and upstream generation, transmission, and distribution losses needed to deliver it. Use the same basis for both the entered total and the benchmark." },
  { question: "How does the calculator annualize a partial reporting period?", answer: "A month-based total is multiplied by 12 divided by the entered months. A day-based total is multiplied by 365 divided by the entered days. This assumes the measured period is representative of a full year." },
  { question: "Can I enter utility energy in different units?", answer: "Yes. Enter kWh, MWh, GJ, kBtu, or MMBtu. The calculator converts the total internally and displays EUI in both kWh/m²/year and kBtu/ft²/year." },
  { question: "Does lower EUI always mean a more efficient building?", answer: "Not by itself. Compare the same property type, energy basis, meter coverage, climate treatment, occupancy, and operating schedule. Hospitals, data centers, schools, warehouses, and offices have very different normal loads." },
  { question: "Is this EUI weather-normalized?", answer: "No. It annualizes the entered period but does not adjust for unusually hot or cold weather. Use a benchmarking platform with weather normalization when that distinction matters." }
];

const buildEverySecondFaqs = (): CalculatorFaq[] => [
  { question: "How does the Every Second Calculator work?", answer: "It converts the entered event rate to events per second, converts the time span to seconds, multiplies them, and adds any starting count." },
  { question: "Can the rate and time span use different units?", answer: "Yes. For example, enter 120 events per minute and a time span of 2 hours. Both are converted to seconds internally before the total is calculated." },
  { question: "What is the starting count for?", answer: "Use it when the counter already has a nonzero value before the selected time period begins. The calculator adds new events during the period to that starting amount." },
  { question: "What does average interval mean?", answer: "It is the reciprocal of the event rate, shown as seconds per event. A rate of four events per second has an average interval of 0.25 seconds per event." },
  { question: "Why might a real count differ from this estimate?", answer: "The calculation assumes a constant average rate. Real demand, production, traffic, sales, messages, and natural events often rise and fall over the selected period." },
  { question: "Does this page provide live world statistics?", answer: "No. It is a general rate-over-time calculator. Enter a current, measured, or sourced rate for the event you want to estimate." }
];

const buildExpirationDateFaqs = (): CalculatorFaq[] => [
  { question: "How is the expiration date calculated?", answer: "The calculator adds the selected shelf-life interval to the start date. Days and weeks use fixed calendar-day counts, while months and years use calendar addition." },
  { question: "What happens when a destination month has fewer days?", answer: "The date is clamped to the last valid day of that month. For example, one month after January 31 is February 28 in a common year or February 29 in a leap year." },
  { question: "What does inclusive counting mean?", answer: "Inclusive counting treats the start date as day 1. With that option, a ten-day shelf life starting March 1 ends March 10. Full-interval counting ends March 11." },
  { question: "How are leap years handled?", answer: "Calendar-year addition preserves the month and day when possible, then clamps to a valid date. One year after February 29 is February 28 in a non-leap year." },
  { question: "How is the reminder date calculated?", answer: "The selected number of reminder days or weeks is subtracted from the calculated expiration date. It is a planning aid and does not change the expiration date." },
  { question: "Does the result determine whether a product is safe or effective?", answer: "No. The calculator performs date arithmetic only. Follow the controlling label, storage instructions, manufacturer guidance, applicable rules, and qualified professional advice." }
];

const buildFabricFaqs = (): CalculatorFaq[] => [
  { question: "How is the required fabric length calculated?", answer: "The calculator finds how many rectangular pieces fit across the usable roll width, rounds the required number of rows up, then adds cut spacing, both end allowances, and the selected extra-material percentage." },
  { question: "Can the piece and roll measurements use different units?", answer: "Yes. Millimeters, centimeters, meters, inches, feet, and yards are converted internally before the layout is calculated. The headline result uses the fabric-roll width unit, with meters and yards also shown." },
  { question: "What does the efficient orientation option do?", answer: "It compares an all-entered-orientation layout with an all-90-degree-rotated layout and chooses the one requiring less roll length. It does not mix orientations within a row or perform irregular nesting." },
  { question: "How is cut spacing applied?", answer: "Spacing is inserted between adjacent pieces across a row and between rows, but not outside the layout. Use edge allowance for reserved selvage and cut-end margins." },
  { question: "What should I include in extra material?", answer: "Use it as a planning buffer for shrinkage, defects, squaring, cutting loss, and other known waste. Pattern repeats and directional matching may need a separate, larger allowance." },
  { question: "Why can the real fabric purchase be larger?", answer: "Grain, nap, directional prints, repeats, seams, selvage, irregular pieces, prewashing shrinkage, defects, mixed layouts, and supplier cut increments are outside this rectangular estimate." }
];

const buildFlightRadiationFaqs = (): CalculatorFaq[] => [
  { question: "How is the flight-radiation estimate calculated?", answer: "Multiply the entered average effective-dose rate by airborne time per flight and by the number of similar flights. All dose-rate and dose units are converted internally before calculating." },
  { question: "Which dose-rate units can I use?", answer: "Enter \u00B5Sv/h, mSv/h, or mrem/h. One mSv equals 1,000 \u00B5Sv and 100 mrem, so one mrem equals 10 \u00B5Sv." },
  { question: "Does the calculator determine dose from my airports or route?", answer: "No. You must enter an estimated average dose rate. Route-specific estimates should use an aviation radiation model such as FAA CARI because altitude, latitude, trajectory, and solar conditions matter." },
  { question: "What is the dose-rate variation allowance?", answer: "It applies a simple plus-or-minus percentage to the entered rate and shows a sensitivity range. It is not a statistical confidence interval and does not model route or solar-event uncertainty." },
  { question: "Why is 35 \u00B5Sv the default comparison dose?", answer: "CDC uses about 0.035 mSv, or 35 \u00B5Sv, as an example for a U.S. east-coast to west-coast flight. It is only a comparison; real flights vary." },
  { question: "Can this result be used for medical or occupational decisions?", answer: "Not by itself. It is exposure arithmetic based on the entered rate. Aircrew, pregnant travelers, and anyone tracking occupational exposure should use official route estimates and qualified health or workplace guidance." }
];

const buildFuelPumpFaqs = (): CalculatorFaq[] => [
  { question: "How is the minimum fuel-pump flow calculated?", answer: "Target horsepower is multiplied by the entered BSFC to estimate fuel mass per hour. Fuel density converts mass to liters per hour, and the sizing margin is then added." },
  { question: "What is BSFC?", answer: "Brake-specific fuel consumption is the fuel mass an engine uses per horsepower-hour. It changes with the engine, tune, fuel, load, and operating point, so dyno or engine-builder data is preferable to a generic assumption." },
  { question: "Why does operating pressure matter?", answer: "An electric pump normally delivers less flow as pressure rises. The required flow must therefore be checked against the manufacturer's pump curve at the calculated maximum operating pressure, not against a free-flow or lower-pressure headline rating." },
  { question: "When is boost added to base fuel pressure?", answer: "Choose the 1:1 boost-referenced option when the regulator raises rail pressure one psi per psi of boost. Choose fixed rail pressure when maximum rail pressure remains at the entered base value." },
  { question: "Does the calculator derate a specific fuel pump?", answer: "No. It calculates the minimum required flow and the pressure at which that flow is needed. Pump curves vary by model, voltage, fuel, and test conditions, so the final comparison must use manufacturer data." },
  { question: "Is the sizing margin enough to guarantee the system?", answer: "No. The margin only increases the calculated demand. It does not verify injectors, filters, lines, regulator, wiring, voltage, controller, fuel compatibility, installation, or pump condition." }
];

const buildGarbageBagSizeFaqs = (): CalculatorFaq[] => [
  { question: "How is flat bag width calculated for a rectangular bin?", answer: "Add the bin length and width. That sum is half the opening perimeter, matching the two layers of a conventional flat bag. For a square bin, the result is twice one side." },
  { question: "How is flat bag width calculated for a round bin?", answer: "Multiply the bin diameter by π and divide by 2. This is half the circular opening circumference." },
  { question: "How is the required bag length calculated?", answer: "Add bin height, the entered overhang or tie allowance, and the bottom allowance. Bottom allowance is one quarter of flat bag width for rectangular and square bins, or half the diameter for a round bin." },
  { question: "What does purchase rounding do?", answer: "It rounds both calculated minimum dimensions upward to the entered increment. It never rounds a dimension below the minimum, so a 34.56-inch width rounded to whole inches becomes 35 inches." },
  { question: "Can I mix measurement units?", answer: "Yes. Each bin dimension and the rounding increment can use a different supported unit. The calculator converts them internally and displays all results in the selected result unit." },
  { question: "Why might a bag with these dimensions still not fit?", answer: "Gussets, star seals, drawstrings, elastic tops, rim thickness, taper, handles, lids, bulky contents, and manufacturer dimension conventions can change usable fit. Check the product's stated flat dimensions and test the actual bin when needed." }
];

const buildGasTripFaqs = (): CalculatorFaq[] => [
  { question: "How is trip fuel use calculated with L/100 km?", answer: "Multiply total driving distance in kilometers by the entered liters per 100 kilometers, then divide by 100. A round trip doubles the entered one-way distance before fuel use is calculated." },
  { question: "How are mpg and km/L converted?", answer: "US mpg is converted with 235.214583 divided by mpg, UK mpg with 282.480936 divided by mpg, and km/L with 100 divided by km/L. Each produces equivalent L/100 km for the calculation." },
  { question: "Why are US and UK gallons separate?", answer: "They are different volumes: one US liquid gallon is 3.785411784 liters and one UK imperial gallon is 4.54609 liters. Mixing their mpg or price definitions produces the wrong result." },
  { question: "How are additional costs and contingency applied?", answer: "Additional shared costs are added to fuel cost. The contingency percentage is then applied to that subtotal, and the resulting total is divided evenly by the number of travelers." },
  { question: "Does choosing a currency convert the price?", answer: "No. The currency selector only labels the entered and calculated values. Enter the fuel price and additional costs in one consistent currency." },
  { question: "Why can actual trip cost differ?", answer: "Traffic, idling, speed, route, elevation, weather, vehicle load, maintenance, tire pressure, driving style, and real fuel prices can all change actual consumption or cost." }
];

const buildDryerCostComparisonFaqs = (): CalculatorFaq[] => [
  { question: "How is electric dryer cost per load calculated?", answer: "Convert the cycle time to hours, multiply it by the electric dryer's power in kilowatts to get kWh per load, then multiply by the electricity price per kWh." },
  { question: "Why does a gas dryer still have an electricity cost?", answer: "A gas dryer burns gas for heat but normally uses electricity for its drum motor, fan, controls, and ignition. The calculator adds that electric cost to the burner fuel cost." },
  { question: "How are BTU, therms, and kWh converted?", answer: "One BTU per hour is about 0.00029307107 kW. One therm is 100,000 BTU and about 29.300111 kWh of gas energy. These conversions let the burner rating and gas tariff use different supported units." },
  { question: "What does the break-even gas price mean?", answer: "It is the natural-gas price at which the two dryers have the same estimated cost per load, holding cycle time, electric power, electricity price, and burner rating constant." },
  { question: "Does the comparison include purchase and installation costs?", answer: "No. It compares estimated operating energy only. Purchase price, gas-line installation, venting, maintenance, rebates, demand charges, and appliance life must be considered separately." },
  { question: "Why can my utility bill differ from this result?", answer: "Real power draw and cycle duration vary with load size, moisture, sensor settings, vent condition, appliance efficiency, standby use, and tiered or seasonal utility rates." }
];

const buildGeneratorWattageFaqs = (): CalculatorFaq[] => [
  { question: "What is the difference between running and starting watts?", answer: "Running watts are the ongoing load after startup. Starting watts are the appliance's total brief startup demand. Do not enter only the extra startup watts." },
  { question: "How does staggered startup change generator size?", answer: "When only one appliance starts at a time, the design load is total running watts plus the largest single difference between an appliance's starting and running watts. Simultaneous startup instead uses the sum of all starting watts." },
  { question: "How is the minimum kVA rating calculated?", answer: "Divide the selected design watts by 1,000, the generator power factor, and the target operating-capacity fraction. This converts real load demand into the apparent-power nameplate rating with operating headroom." },
  { question: "Why is the suggested generator larger than the appliance watts?", answer: "Power factor and the target operating-capacity limit both increase the nameplate rating needed. The extra rating helps cover reactive load and avoids planning continuous operation at full capacity." },
  { question: "Can I leave an appliance slot unused?", answer: "Yes. Set both the running and starting values for that slot to 0. A partially completed pair is rejected so it cannot silently distort the total." },
  { question: "What else should I verify before buying a generator?", answer: "Confirm voltage, phase, frequency, waveform quality, surge duration, altitude and temperature derating, fuel, duty cycle, transfer equipment, and manufacturer data. Use a qualified electrician for critical or regulated installations." }
];

const buildGloveSizeFaqs = (): CalculatorFaq[] => [
  { question: "Where should I measure my hand for glove size?", answer: "Measure around the widest part of your dominant palm just below the knuckles, excluding the thumb. Keep the tape comfortably snug rather than tight." },
  { question: "Why does the calculator round to a half inch?", answer: "The general chart uses half-inch steps. Rounding upward follows the source method and helps avoid choosing a size smaller than the measured circumference; nearest-half rounding is available for comparison." },
  { question: "Why do men's/unisex and women's charts give different letters?", answer: "The letter bands are defined differently. The same numeric hand circumference can therefore map to a different letter size depending on the chart used by the product." },
  { question: "What does numeric glove size mean?", answer: "For this general chart, the numeric size is the hand circumference in inches after the selected half-inch rounding method. Brand-specific numeric sizing may use different conventions." },
  { question: "Can I look up the hand range for an existing glove size?", answer: "Yes. Open the reverse-lookup section and select the glove letter. The calculator shows the general hand-circumference range for the active men's/unisex or women's chart." },
  { question: "Does this calculator work for safety or sports gloves?", answer: "Not reliably. It is intended for ordinary material gloves or mittens. Baseball gloves, baby mittens, specialized kitchen gloves, and hazard-rated safety gloves use product-specific sizing and standards." }
];

const buildGmatScoreFaqs = (): CalculatorFaq[] => [
  { question: "Which GMAT scores should I enter?", answer: "Enter the 60–90 scaled scores for Quantitative Reasoning, Verbal Reasoning, and Data Insights from the same current-edition practice test or score report. Do not enter raw correct-answer counts." },
  { question: "How is the estimated total calculated?", answer: "The calculator adds the three equally weighted section scores, maps the combined 180–270 range linearly to 205–805, and rounds to the nearest valid total ending in 5. This is a simplified planning model, not GMAC's official scoring engine." },
  { question: "Why must a current GMAT total end in 5?", answer: "The current total-score scale runs from 205 to 805 in 10-point intervals, so every reportable total ends in 5. This also distinguishes the scale from the previous GMAT edition." },
  { question: "Can I calculate a section score from questions correct?", answer: "No reliable one-step conversion exists. The exam is adaptive, and section scoring reflects performance characteristics beyond a simple percentage correct; unanswered questions can also cause a penalty." },
  { question: "What does the equal section score for target mean?", answer: "It is the same score in all three sections that would reach the selected target under this calculator's linear model. Other balanced combinations with the same section sum produce the same estimate." },
  { question: "Can I use this estimate in an application?", answer: "Use it for practice planning only. Admissions decisions and score submissions must rely on the official GMAT score report and current program requirements." }
];

const buildGroceryBudgetFaqs = (): CalculatorFaq[] => [
  { question: "How is the suggested grocery budget calculated?", answer: "Multiply monthly household taxable income by 4% for each adult and 1.5% for each child using the default source assumptions. If the combined percentage exceeds the household ceiling, the calculator uses the ceiling instead." },
  { question: "Should I enter monthly or annual income?", answer: "Either works. Select the matching period beside the income field. The calculator converts annual income to a monthly amount before applying the budget rates." },
  { question: "Can I enter weekly grocery spending?", answer: "Yes. Weekly spending is multiplied by 52 and divided by 12 for the monthly comparison. Annual spending is divided by 12." },
  { question: "Why can the 20% ceiling change the result?", answer: "The per-person rates can add to more than 20% for a large household. The default source method limits the suggested monthly amount to 20% of household taxable income." },
  { question: "Are 4% per adult and 1.5% per child official limits?", answer: "No. They reproduce the source calculator's planning method, not a universal nutrition or affordability standard. Adjust them for local prices, dietary needs, benefits, and household circumstances." },
  { question: "What does the single-person reference range show?", answer: "For a one-adult household, it shows the monthly amount between the adult planning rate and the separate upper reference rate. With defaults, that is 4% to 10% of monthly taxable income." }
];

const buildGvwrFaqs = (): CalculatorFaq[] => [
  { question: "What is the difference between GVWR and actual GVW?", answer: "GVWR is the maximum loaded vehicle weight specified by the manufacturer. GVW is what the vehicle, occupants, cargo, equipment, and applicable tongue load actually weigh at a particular time." },
  { question: "How is the calculated GVWR cross-check found?", answer: "Add the entered empty vehicle weight and manufacturer-rated payload capacity. Compare the result with the certification label; the label value remains authoritative." },
  { question: "What should current payload include?", answer: "Include occupants, cargo, added equipment or accessories, and trailer tongue or king-pin weight when applicable. Do not count the empty vehicle weight again." },
  { question: "Can I mix kilograms, pounds, and tons?", answer: "Yes. Each weight can use kilograms, pounds, metric tonnes, or US short tons, and the calculator converts them to a common basis before calculating." },
  { question: "Does remaining payload guarantee that the vehicle is safe?", answer: "No. The vehicle can be within GVWR yet exceed a front or rear axle rating, tire limit, towing combination rating, or a legal limit. Load distribution and securement also matter." },
  { question: "Where should I find the real GVWR and payload limits?", answer: "Use the vehicle certification and tire/loading labels plus the owner's manual for that exact vehicle. For actual weight, use a suitable vehicle scale and check axle weights where possible." }
];

const buildGwamFaqs = (): CalculatorFaq[] => [
  { question: "How is gross words per minute calculated?", answer: "Divide the counted words by typing time in minutes. For example, 200 words in 90 seconds is 200 ÷ 1.5 = 133.333 gross words per minute." },
  { question: "Why can I enter seconds, minutes, or hours?", answer: "The calculator converts every duration to minutes before dividing. This avoids requiring you to convert a short typing test manually." },
  { question: "What is a standardized typing word?", answer: "It is a fixed number of characters used to compare typing tests. Five characters per word is a common convention, but the relevant test may count spaces and punctuation differently." },
  { question: "What is the difference between gross and net WPM?", answer: "Gross WPM measures output before an error penalty. This calculator's optional net estimate subtracts uncorrected word-level errors per test minute and floors the result at zero." },
  { question: "How is estimated accuracy calculated?", answer: "The simple estimate is 100 × (counted words − uncorrected word-level errors) ÷ counted words, limited to 0–100%. A typing platform may use a different error definition." },
  { question: "Can I compare results from different typing tests?", answer: "Only when the tests use compatible word, character, punctuation, correction, error, and duration rules. Compare both the method and the numeric result." }
];

const buildHairGrowthFaqs = (): CalculatorFaq[] => [
  { question: "What is the average hair growth rate?", answer: "The default planning rate is 0.5 inch per month, or 1.27 centimeters per month. It is an average rather than a prediction for one person, so use a measured personal rate when available." },
  { question: "How is projected future hair length calculated?", answer: "Convert the duration to months, multiply it by the biological growth rate and retention percentage, subtract average trimming or removal, and add the resulting net length change to current hair length." },
  { question: "How is the time to a target length calculated?", answer: "Subtract current length from target length, then divide by the effective net monthly growth rate. If the target is already met, the time is zero; if trimming exceeds retained growth, a longer target cannot be reached under those assumptions." },
  { question: "What does length retention mean?", answer: "Length retention is the share of biological growth that remains as visible length after modeled breakage or shedding. It does not change the follicle's biological growth rate; it changes the amount of length retained." },
  { question: "How should I enter occasional trims?", answer: "Convert them to an average monthly rate. For example, trimming 1 inch every 4 months is an average removal rate of 0.25 inch per month." },
  { question: "Why might my actual hair length differ from the estimate?", answer: "Hair grows in cycles and varies with genetics, age, health, hormones, nutrition, hair type, care, breakage, shedding, trims, and measurement technique. Concerning hair loss or scalp changes need appropriate medical evaluation." }
];

const buildHalfSquareTriangleFaqs = (): CalculatorFaq[] => [
  { question: "What is a half-square triangle unit?", answer: "An HST unit is a finished square made from two right triangles, commonly of contrasting fabrics. The two-at-a-time method sews two equal raw squares together and cuts them apart to create two HST units." },
  { question: "Why does the traditional method add 7/8 inch?", answer: "The traditional two-at-a-time cutting rule adds a total 7/8 inch to the desired finished square side to account for diagonal seams and seam allowances. It is a fixed 7/8 inch, converted when metric units are selected." },
  { question: "Should I use 7/8 inch or 1 inch?", answer: "Use 7/8 inch for the traditional exact cut. Use the 1-inch oversize option when you prefer extra material for pressing and squaring up, then trim each sewn HST to the exact finished size." },
  { question: "What does custom total allowance mean?", answer: "It is the full amount added to raw square side length beyond the desired finished size. It is not the seam allowance on one side. Use it when a pattern, ruler, sewing method, or personal test block specifies a different cut-size difference." },
  { question: "How many raw fabric squares do I need?", answer: "Each pair uses one square from fabric A and one from fabric B and yields two HST units. The calculator rounds an odd requested unit count up to a complete pair, producing one extra unit." },
  { question: "Does this work for four-at-a-time or eight-at-a-time HSTs?", answer: "No. The sizing and quantity rules here are specifically for the common two-at-a-time method. Four-at-a-time, eight-at-a-time, foundation-paper, and specialty-ruler methods use different cutting formulas and grain considerations." }
];

const buildHammockHangFaqs = (): CalculatorFaq[] => [
  { question: "What hang angle should I use for a hammock?", answer: "A 30-degree suspension angle from horizontal is a common planning target. Comfort and the real setup can vary, but very shallow angles increase suspension and anchor forces sharply." },
  { question: "How is required anchor height calculated?", answer: "For the symmetric model, anchor height adds the hammock body's modeled sag and the suspension segment's vertical rise to the preferred sit height. The calculation assumes equal-height anchors and level ground." },
  { question: "How is suspension tension calculated?", answer: "Static tension in each side equals total supported weight force divided by twice the sine of the hang angle. Vertical force is half the supported weight, and horizontal force equals weight force divided by twice the tangent of the angle." },
  { question: "Why are tension results not shown in kilograms?", answer: "Kilograms measure mass, while tension is force. The calculator accepts load in kilograms or pounds, converts it to weight force using standard gravity, and reports forces in newtons, pound-force, or kilogram-force." },
  { question: "What working load limit should I enter?", answer: "Enter the manufacturer's published working load limit for one complete suspension side in the selected unit. Do not substitute breaking strength, and remember that the lowest-rated component or connection can govern the system." },
  { question: "Does a passing rating comparison prove the hammock is safe?", answer: "No. The comparison covers only the entered per-side limit under a static simplified model. Anchors, trees, fasteners, straps, knots, hardware, fabric, stitching, wear, dynamic loading, installation, and manufacturer instructions still require separate checks." }
];

const buildHatSizeFaqs = (): CalculatorFaq[] => [
  { question: "How do I measure my head for a hat?", answer: "Wrap a flexible tape level around the most prominent forehead and the furthest point at the back of the head, about 1-2 centimeters (0.4-0.8 inch) above the ears. Keep it comfortably snug and repeat the measurement." },
  { question: "What should I do if my head circumference is between sizes?", answer: "The default method chooses the next listed circumference, following the source recommendation to choose the larger size because a slightly roomy hat is generally easier to adjust. You can open the fit options to compare the nearest chart row." },
  { question: "Are US and UK hat sizes the same?", answer: "No. For the same circumference, the US numeric size is usually one eighth larger than the UK size. Use the result in the system printed by the manufacturer rather than treating the two labels as interchangeable." },
  { question: "Is a 7 3/8 hat for a 7 3/8-inch head?", answer: "No. A value such as 7 3/8 is a numeric hat-size designation, not head circumference in inches. A 59-centimeter adult head, about 23.2 inches, maps to US 7 3/8 and UK 7 1/4 in this chart." },
  { question: "How does the child hat-size chart work?", answer: "The child chart maps measured circumference to US and UK sizes plus a broad age guide. Age alone is not a reliable fit measurement, so use actual circumference and confirm it against the seller's chart." },
  { question: "Why might a brand recommend a different hat size?", answer: "Hat sizing is not perfectly universal. Brand grading, crown shape, material stretch, liners, hairstyle, intended fit, and tape placement can shift the best choice, so the product-specific chart should make the final decision." }
];

const buildHeadphonePowerFaqs = (): CalculatorFaq[] => [
  { question: "How is required headphone power calculated?", answer: "Subtract sensitivity in dB SPL at 1 milliwatt from the target SPL, divide by 10, and raise 10 to that power. The result is required average power in milliwatts." },
  { question: "How do I convert dB SPL at 1 volt to dB SPL at 1 milliwatt?", answer: "Add 10 times log base 10 of headphone impedance divided by 1000 to the 1-volt sensitivity. The calculator performs this conversion after impedance and the correct sensitivity reference are selected." },
  { question: "How are required voltage and current calculated?", answer: "Convert required power to watts, then take the square root of power times impedance for RMS voltage. Divide RMS voltage by impedance for RMS current, using the nominal resistive-load approximation." },
  { question: "How should I compare an amplifier power rating?", answer: "Use the amplifier's power rating at the same headphone impedance, or the nearest documented load with appropriate caution. A wattage quoted at a different impedance does not prove the same voltage, current, distortion, or clipping performance." },
  { question: "What is the one-eighth output-impedance rule?", answer: "It is a rule of thumb that amplifier output impedance should be no more than one eighth of headphone impedance. A lower output impedance generally reduces frequency-response interaction with changing headphone impedance, but it is not the only compatibility criterion." },
  { question: "Does the target SPL mean that level is safe to listen to?", answer: "No. The result estimates electrical capability, not a safe continuous volume. Hearing risk depends on sound level, exposure duration, program content, fit, calibration, and individual factors, so use conservative volume and appropriate hearing-safety guidance." }
];

const buildHeliumBalloonsFaqs = (): CalculatorFaq[] => [
  { question: "How is lift per balloon calculated?", answer: "The calculator approximates a balloon as a sphere, applies the selected fill percentage, and multiplies effective gas volume by ambient-air density minus lifting-gas density. It then subtracts balloon, knot, and string mass to get usable net lift." },
  { question: "How many 11-inch helium balloons lift 75 kilograms?", answer: "The source reports 6,129 after rounded intermediate values. Using the full 11-inch spherical volume and 1.0715 grams of lift per liter gives 6,129.023 balloons, so this calculator strictly rounds up to 6,130 before adding envelope mass or reserve." },
  { question: "Why does balloon and string mass matter?", answer: "The balloon material, knot, ribbon, string, clips, and attachments are lifted by the gas too. For small balloons, a few grams can consume a large share of gross buoyancy, so ignoring this mass can substantially understate balloon count." },
  { question: "What does extra lift reserve do?", answer: "It increases the payload target by the selected percentage before balloon count is rounded upward. It is a planning margin for imperfect assumptions, not a safety certification or an altitude prediction." },
  { question: "Can I use hydrogen, methane, or ammonia instead of helium?", answer: "The calculator shows them only for density comparison. Hydrogen and methane are flammable, and ammonia is toxic and corrosive. They are not suitable substitutes for ordinary party balloons." },
  { question: "Can balloon count predict how high the balloons will rise?", answer: "No. Altitude and ascent depend on changing pressure, temperature, air density, balloon expansion and burst limits, leakage, wind, attachments, and control systems. This calculator is a sea-level static lift estimate." }
];

const buildHexagonQuiltFaqs = (): CalculatorFaq[] => [
  { question: "What does hexagon size mean in this calculator?", answer: "It means the finished side length of one regular hexagon, measured from one vertex to the next after sewing. It is not the width across flats, the point-to-point height, or the raw cut side." },
  { question: "How are hexagon columns and rows calculated?", answer: "For the flat-top layout, width across flats is square root of three times side length and vertical row pitch is one and a half times side length. Column and row counts are rounded upward to cover the requested quilt dimensions." },
  { question: "Does the 85 by 95 inch source example match?", answer: "Yes. With a 3-inch finished side, the calculator returns 17 columns, 21 rows, 344 full hexagons, and 20 half hexagons, matching the source example." },
  { question: "Why are half hexagons included?", answer: "Half hexagons fill alternating edge gaps in the modeled rectangular quilt top. The exact edge treatment can differ by pattern, so compare these counts with the construction method you plan to use." },
  { question: "How is seam allowance added to a regular hexagon?", answer: "The allowance is treated as a perpendicular offset from every finished edge. The raw cut side is finished side plus two times the allowance divided by the square root of three." },
  { question: "Is the fabric length an exact purchase quantity?", answer: "No. It is an area-based estimate divided by usable fabric width after the selected waste percentage. Real nesting, grain, directional prints, fussy cutting, selvages, shrinkage, and partial-piece reuse can change required yardage." }
];

const buildHotTubCostFaqs = (): CalculatorFaq[] => [
  { question: "How is hot tub electricity cost calculated?", answer: "Convert power to kilowatts, multiply by hours to get kilowatt-hours, then multiply by the electricity tariff per kilowatt-hour. Weekly and annual results also apply operating days and powered weeks." },
  { question: "Does the published 1,000-watt example equal 4 dollars per day?", answer: "Yes. With 1,000 watts, 2 active hours, no standby, and a tariff of 2 dollars per kilowatt-hour, the tub uses 2 kilowatt-hours and costs 4 dollars for that operating day." },
  { question: "What should I enter for average active power?", answer: "Use a measured average or a representative rated draw for the period you call active. A heater's maximum nameplate power can overstate average use if it cycles, while omitting pumps, jets, or controls can understate it." },
  { question: "How does standby power work?", answer: "Standby power is applied only during powered hours outside the active-runtime window. This keeps background circulation, controls, and freeze protection separate from active energy and prevents double-counting the same hour." },
  { question: "Can I model a seasonal hot tub shutdown?", answer: "Yes. Reduce powered weeks per year. Both active and standby energy stop outside that modeled period, while operating days per week continue to describe the schedule within powered weeks." },
  { question: "Why can the actual bill differ from this estimate?", answer: "Heater cycling, weather, water and air temperature, insulation, cover condition, setpoint, tub volume, pumps, jets, filtration, tariff periods, taxes, and maintenance can all change actual cost. Representative energy-meter data gives a better average-power input." }
];

const buildHoursMinutesFaqs = (): CalculatorFaq[] => [
  { question: "What is 4 hours 56 minutes plus 6 hours 48 minutes?", answer: "It is 11 hours 44 minutes. The minute sum is 104 minutes, which carries to 1 hour 44 minutes; adding that carried hour to the original 10 hours gives 11 hours 44 minutes." },
  { question: "How do I subtract hours and minutes?", answer: "Choose Subtract for the duration being removed. The calculator converts every component to seconds, applies the sign, sums the values, and then normalizes the net result, so borrowing across minutes and hours is handled automatically." },
  { question: "How do I convert hours and minutes to decimal hours?", answer: "Divide minutes by 60 and add the result to hours. For example, 4 hours 15 minutes is 4 plus 15 divided by 60, or 4.25 decimal hours." },
  { question: "Can the result be negative?", answer: "Yes. If subtracted duration exceeds added duration, the result keeps one leading minus sign and shows the magnitude as normalized days, hours, minutes, and seconds." },
  { question: "Why must each minutes field be less than 60?", answer: "Each row represents a normalized hours-and-minutes pair. Values of 60 minutes or more should carry into the hours field; this rule prevents two different-looking inputs from representing the same component pair." },
  { question: "Does this calculator handle clock times and daylight saving time?", answer: "No. It combines elapsed durations only. It does not know dates, time zones, daylight-saving transitions, work breaks, overtime rules, or start and end clock times." }
];

const buildCleaningCostFaqs = (): CalculatorFaq[] => [
  { question: "How do I calculate cleaning cost by the hour?", answer: "Multiply the provider's price per labor hour by total billable worker-hours. Two cleaners working four hours each may mean eight labor hours, so confirm whether the quote uses worker-hours, team-hours, or a fixed total." },
  { question: "Does the published 40 zloty for 8 hours example equal 320 zloty?", answer: "Yes. Select hourly pricing and PLN, then enter 40 per labor hour and 8 billable hours with no adjustments. The base and per-visit total are PLN 320.00." },
  { question: "How does area-based cleaning pricing work?", answer: "Multiply area to clean by the quoted price per matching square meter or square foot. The selected area unit labels both values; the calculator does not silently convert a rate quoted in the other unit." },
  { question: "Can I enter half a bathroom?", answer: "Yes. Some providers count a separate toilet as half a bathroom, but practices vary. Fractional room counts are supported so the calculator can reproduce the provider's written rule." },
  { question: "In what order are fee, discount, and tax applied?", answer: "The calculator adds the fixed per-visit fee to the base charge, subtracts the percentage discount, and then calculates tax on the discounted amount." },
  { question: "Why might the actual cleaning invoice differ?", answer: "Cleaning type, property condition, minimums, supplies, appliances, windows, laundry, pets, access, parking, travel, tips, cancellation terms, recurring discounts, and local tax rules may not be captured by a simple quote model." }
];

const buildHowManyTablesFaqs = (): CalculatorFaq[] => [
  { question: "How many 150-centimeter-radius round tables do I need for 200 guests?", answer: "With 70 centimeters of circumference per person, one table seats 13 whole people. Two hundred divided by 13 rounds upward to 16 complete tables, providing 208 seats." },
  { question: "How are seats at a round table calculated?", answer: "Divide circumference, two times pi times radius, by personal edge space and round down to whole seats. The result is geometric edge capacity before checking chairs, table bases, or room clearance." },
  { question: "How are seats at a rectangular table calculated?", answer: "Divide length by personal edge space, round down, and multiply by two for both long sides. If head seating is enabled, add one seat at each end." },
  { question: "How long should an eight-seat rectangular table be?", answer: "At 60 centimeters per person, eight long-side seats require 240 centimeters. If two people sit at the heads, the remaining six split across the long sides and require 180 centimeters." },
  { question: "Why does seat capacity round down but table count round up?", answer: "A fraction of a place setting is not a usable whole seat, so table capacity rounds down. A fraction of a table cannot seat the remaining guests, so required table count rounds up." },
  { question: "What else should I check before arranging tables?", answer: "Check chair width and arms, table legs or bases, place settings, centerpieces, aisle and service clearances, wheelchair access, exits, venue inventory, and local occupancy requirements." }
];

const buildJacketSizeFaqs = (): CalculatorFaq[] => [
  { question: "Which measurements determine men's jacket size?", answer: "Use standing height and chest circumference. The calculator finds the chart row required by each measurement and selects the larger row so a tighter chest or greater height is not ignored." },
  { question: "Which measurements determine women's jacket size?", answer: "Use chest and hip circumferences. Measure chest around the fullest part and hips around the widest part with feet together, then use the larger chart row required by the two measurements." },
  { question: "What men's jacket size fits 5 feet 11 inches and a 106-centimeter chest?", answer: "The published chart places that combination at about US XL and EU 54. A chest nearer 113 centimeters can move the recommendation to EU 56 even though the US letter remains XL." },
  { question: "What does women's US M correspond to?", answer: "In the published chart, women's US M corresponds to EU 38, typically covering an 86-89 centimeter chest and 96-98 centimeter hips." },
  { question: "Why can two EU sizes have the same US letter?", answer: "The chart sometimes pairs one broad US letter with two adjacent EU rows. Keep the EU number when comparing products because the letter alone can hide that difference." },
  { question: "Why might a brand recommend a different jacket size?", answer: "Jacket sizing is not universal. Brand grading, garment cut, fabric, intended ease, insulation, layering, and measurement technique can change the best fit, so the seller's own chart should make the final decision." }
];

const buildJeansSizeFaqs = (): CalculatorFaq[] => [
  { question: "How do I measure my waist for jeans?", answer: "For the source chart's body workflow, wrap a flexible tape level around your waist at belly-button level, keep it comfortably close to the body, and enter the full circumference." },
  { question: "How do I measure a pair of jeans laid flat?", answer: "Lay the jeans flat without stretching them and measure straight across the waistband at the button. The calculator doubles that width to estimate the jeans waist circumference." },
  { question: "How do I measure jeans inseam length?", answer: "Measure from the crotch seam down the inside leg to the hem, or from your groin to the desired hem point. The calculator compares it with 30-inch short, 32-inch regular, and 34-inch long standards." },
  { question: "What does women's waist size 32 correspond to?", answer: "The published women's row for a 32-inch waist is 32/32, US numeric 14 or L, UK 18, EU 46, Italy 50, Russia 54, and Japan 13/15." },
  { question: "What is UK women's size 10 in the US jeans chart?", answer: "The published conversion row is a 28-inch waist: US 28/32, numeric 6, or S; UK 10; EU 38; and Italy 42." },
  { question: "What happens when my waist is between men's listed rows?", answer: "The default method selects the next listed waist so it does not recommend a smaller chart row. The optional nearest method compares absolute distance, with midpoint ties resolved toward the larger waist." },
  { question: "Why might a brand recommend a different jeans size?", answer: "Rise, cut, stretch, wash, fabric recovery, shrinkage, vanity sizing, body shape, and brand grading vary. Use this chart as a starting point and confirm the product-specific size guide." }
];

const buildKeystrokesPerHourFaqs = (): CalculatorFaq[] => [
  { question: "How do I convert words per minute to keystrokes per minute?", answer: "Multiply WPM by the selected keystrokes per standard word. With the published five-keystroke convention, 18 WPM equals 90 KPM." },
  { question: "How do I convert words per minute to keystrokes per hour?", answer: "Multiply WPM by keystrokes per standard word and then by 60 minutes per hour. At five keystrokes per word, KPH equals WPM times 300, so 18 WPM equals 5,400 KPH." },
  { question: "How do I convert KPH to KPM?", answer: "Divide keystrokes per hour by 60. For example, 8,000 KPH divided by 60 is 133.333 KPM." },
  { question: "How many WPM is 8,000 KPH?", answer: "At five keystrokes per standard word, 8,000 KPH is 133.333 KPM and 26.667 WPM." },
  { question: "Why does the calculator use five keystrokes per word?", answer: "It is a normalization convention used to compare typing rates, not a claim that every real word contains five characters. A test or workflow can define another standard word length." },
  { question: "Does KPH measure typing accuracy?", answer: "Not by itself. This is a gross rate conversion. Tests can count errors, corrections, spaces, punctuation, and net speed differently, so compare results only when the testing rules match." },
  { question: "How is the session projection calculated?", answer: "Multiply KPM and WPM by the session duration in minutes. It assumes the converted gross rate continues throughout the session and does not subtract breaks, corrections, or fatigue." }
];

const buildKoreanAgeFaqs = (): CalculatorFaq[] => [
  { question: "How is traditional Korean counting age calculated?", answer: "Subtract the birth year from the current year and add one. This traditional system treats a newborn as one and adds a year every January 1." },
  { question: "What was the traditional Korean age in 2019 for someone born in 1993?", answer: "It was 27: 2019 minus 1993 plus one. International age was 26 after the birthday or 25 before it." },
  { question: "How do I convert current international age to traditional Korean age?", answer: "Add one if the birthday has already occurred in the current year, or add two if it has not occurred yet." },
  { question: "Is traditional Korean counting age the official age in South Korea?", answer: "No. South Korea standardized international full-year age for legal and social use from June 28, 2023. The traditional result is best treated as a cultural or historical comparison." },
  { question: "What is calendar-year age?", answer: "It is current year minus birth year, starting at zero at birth and changing every January 1. It is one less than traditional Korean counting age." },
  { question: "Why can traditional age be one or two years above international age?", answer: "Traditional age starts at one and changes on January 1, while international age starts at zero and changes on the birthday. The gap is one after the birthday and two before it." },
  { question: "Can I use this result for legal eligibility?", answer: "Do not use the traditional result by itself. Apply the exact age definition and reference date in the relevant law, contract, program, or form; some specific systems can retain special age rules." }
];

const buildLeadTimeFaqs = (): CalculatorFaq[] => [
  { question: "How is manufacturing lead time calculated?", answer: "Add pre-processing, processing, and post-processing time. For example, 1 day of preparation, 5 days of production, and 2 days after production produce an 8-day manufacturing lead time." },
  { question: "Is cycle time the same as manufacturing lead time?", answer: "No. Cycle time is the active processing component. Manufacturing lead time also includes work before and after processing, so it is normally at least as long as cycle time." },
  { question: "How do I forecast an order delivery date?", answer: "Add the stated whole calendar-day lead time to the order date. This calculator treats day 0 as the order date and includes weekends and holidays unless your organization applies a different calendar." },
  { question: "How is actual order lead time counted?", answer: "Subtract the order date from the delivery date. July 1 to July 15 is 14 elapsed calendar days because the order date is excluded and the delivery date completes the interval." },
  { question: "How is supply-chain lead time calculated?", answer: "Add supply delay and reorder delay. The published example uses a 1-day supply delay plus a 14-day reorder delay, giving 15 days." },
  { question: "Can I mix minutes, hours, days, and weeks?", answer: "Yes for manufacturing and supply-chain durations. Each component is converted to a common duration before addition, and you can display the result in minutes, hours, days, or weeks." },
  { question: "Why might the real lead time be longer?", answer: "Queues, batching, cut-off times, supplier variation, weekends, holidays, inspections, transport, partial shipments, and disruptions can all add time. Use the relevant business calendar and service rules for commitments." }
];

const buildConstructionFaqs = (item: CalculatorItem, fields: CalculatorField[]): CalculatorFaq[] => {
  const keyword = lowerFirst(getKeyword(item));
  const primary = getPrimaryField(fields, "project size");
  const secondary = getSecondaryField(fields, "material coverage");
  return [
    {
      question: `How is ${keyword} calculated?`,
      answer: `${keyword} is calculated from measurements such as ${primary}${secondary ? ` and ${secondary}` : ""}. The result depends on consistent units, project dimensions, and any waste or coverage factor.`
    },
    {
      question: `Should I add waste factor for ${keyword}?`,
      answer: `Yes for most material estimates. Cutting, overlap, breakage, uneven surfaces, compaction, and installation mistakes can increase the amount needed.`
    },
    {
      question: `What units should I use for ${keyword}?`,
      answer: `Use one unit system for all dimensions before calculating. Mixing feet and inches, square feet and square yards, or metric and imperial units can produce a wrong material estimate.`
    },
    {
      question: `Why might my ${keyword} material estimate be too low?`,
      answer: `Common causes include missing waste, ignoring slope or thickness, measuring only part of the area, using the wrong coverage rate, or excluding edges and openings.`
    },
    {
      question: `Can I use ${keyword} for ordering materials?`,
      answer: `Use it as a planning estimate, then check product coverage, installation method, local code, supplier recommendations, and contractor measurements before ordering.`
    },
    {
      question: `How do project dimensions affect ${keyword}?`,
      answer: `Small changes in length, width, depth, slope, or thickness can materially change quantity. Recheck measurements before using the result for purchasing.`
    }
  ];
};

const buildMathFaqs = (item: CalculatorItem, fields: CalculatorField[]): CalculatorFaq[] => {
  const keyword = lowerFirst(getKeyword(item));
  const primary = getPrimaryField(fields, "first value");
  const secondary = getSecondaryField(fields, "second value");

  if (/basic-calculator|scientific-calculator|exponent-calculator|factorial-calculator|log-calculator|root-calculator|floor-function-calculator|ceil|rounding|antilog|square-root|cube-root|natural-log/i.test(item.slug)) {
    return [
      {
        question: `What can I solve with the ${lowerFirst(item.name)}?`,
        answer: `Use it for arithmetic or function work involving ${primary}${secondary ? ` and ${secondary}` : ""}. It is best for checking steps, comparing answers, or avoiding manual errors in longer calculations.`
      },
      {
        question: "Why does the order of operations matter?",
        answer: "Multiplication, division, powers, roots, parentheses, and functions are evaluated in a defined order. Changing that order can change the answer even when the same numbers are used."
      },
      {
        question: "How many decimal places should I keep?",
        answer: "Keep extra decimal places while working, then round the final answer to the precision needed for the assignment, report, estimate, or next calculation."
      },
      {
        question: "Why is my calculator answer different from my manual answer?",
        answer: "The usual causes are rounding too early, missing parentheses, entering a negative number incorrectly, using degrees instead of radians, or applying the operation in the wrong order."
      },
      {
        question: "How do I check if a math result is reasonable?",
        answer: "Estimate the answer first, then compare it with the calculator result. If the direction or size looks wrong, recheck signs, decimals, parentheses, and units."
      },
      {
        question: "What mistake should I avoid with math functions?",
        answer: "Avoid copying a result into the next step without checking whether it was rounded, whether the input was in the right mode, and whether the function accepts that kind of value."
      }
    ];
  }

  if (/fraction|ratio/i.test(item.slug)) {
    return [
      {
        question: `How do I simplify ${keyword}?`,
        answer: `Simplify by finding a common factor and dividing both parts by it. For ratios and fractions, the relationship stays the same as long as both sides are changed consistently.`
      },
      {
        question: `Can ${keyword} be written as a decimal or percent?`,
        answer: "Yes. A fraction or ratio can often be converted into a decimal or percentage, but the best format depends on whether you are comparing parts, rates, shares, or totals."
      },
      {
        question: `Why does the order matter in ${keyword}?`,
        answer: "Order matters when the calculation compares one value to another. Reversing the numerator and denominator can completely change the meaning."
      },
      {
        question: `What is the most common mistake with ${keyword}?`,
        answer: "The most common mistake is mixing part-to-part and part-to-whole comparisons. Make sure the denominator is the total only when the formula calls for the total."
      },
      {
        question: `How do I check a ${keyword} answer?`,
        answer: "Convert it into another equivalent form or multiply back through the relationship. If the converted value does not match the original comparison, recheck the setup."
      }
    ];
  }

  if (/probability|statistics|standard-deviation|mean|median|mode|variance|sample|confidence|z-score|p-value/i.test(item.slug)) {
    return [
      {
        question: `What data do I need for ${keyword}?`,
        answer: `Use values from the same sample, population, event, or study. Mixing groups or time periods can make a statistical result look precise while answering the wrong question.`
      },
      {
        question: `How do I interpret ${keyword}?`,
        answer: `Interpret ${keyword} with the sample size, distribution, assumptions, and question being asked. A number by itself is rarely enough to explain the full result.`
      },
      {
        question: `Does sample size affect ${keyword}?`,
        answer: "Yes. Sample size can affect uncertainty, stability, and confidence. Small samples often move more when one data point changes."
      },
      {
        question: `Why is my ${keyword} result different from another statistics tool?`,
        answer: "Different tools may use sample versus population formulas, different rounding rules, one-tailed versus two-tailed tests, or different assumptions about the data."
      },
      {
        question: `What should I check before reporting ${keyword}?`,
        answer: "Check the formula version, input data, outliers, missing values, rounding, units, and whether the method matches the question you are trying to answer."
      }
    ];
  }

  if (/area|surface|volume|distance|height|triangle|circle|square|cube|geometry|length|width|radius|slope/i.test(item.slug)) {
    return [
      {
        question: `What measurements do I need for ${keyword}?`,
        answer: `Use the dimensions requested by the calculator, such as ${primary}${secondary ? ` and ${secondary}` : ""}. All measurements should be in compatible units before you use the result.`
      },
      {
        question: `Why do units matter for ${keyword}?`,
        answer: "Geometry results can change dramatically when inches, feet, yards, centimeters, meters, square units, and cubic units are mixed. Convert first, then calculate."
      },
      {
        question: `Should I round measurements for ${keyword}?`,
        answer: "Measure as accurately as practical and avoid rounding too early. Round the final answer to a useful level for the project, drawing, or assignment."
      },
      {
        question: `How can I check a ${keyword} result?`,
        answer: "Compare it with a rough estimate, sketch, or known formula. If the result seems too large or too small, recheck dimensions, unit conversions, and whether the right formula was used."
      },
      {
        question: `What is the common mistake in ${keyword}?`,
        answer: "The common mistake is entering a diameter where a radius is needed, using area units for length, or mixing measurements from different unit systems."
      }
    ];
  }

  return [
    {
      question: `What does ${keyword} mean in math?`,
      answer: `${keyword} is a way to compare, transform, summarize, or solve values using a defined rule. The meaning depends on what ${primary}${secondary ? ` and ${secondary}` : ""} represent.`
    },
    {
      question: `How do I set up ${keyword} correctly?`,
      answer: "Write down what each input represents before calculating. The formula only answers the right question when the values match the same unit system, group, or condition."
    },
    {
      question: `Why can the order of inputs matter for ${keyword}?`,
      answer: "Some operations are not reversible. Subtraction, division, ratios, rates, roots, and ordered pairs can produce a different result when the inputs are swapped."
    },
    {
      question: `How precise should ${keyword} be?`,
      answer: "Keep enough decimal places while calculating, then round the final answer to the level needed for classwork, reporting, estimating, or comparison."
    },
    {
      question: `How do I check if a ${keyword} answer makes sense?`,
      answer: "Estimate the answer first, then compare the calculator result with that rough expectation. If they are far apart, recheck signs, units, decimals, and the formula setup."
    },
    {
      question: `What is the common mistake in ${keyword}?`,
      answer: `The common mistake is using the right formula with mismatched inputs. Check that ${primary}${secondary ? ` and ${secondary}` : ""} use the same convention before trusting the result.`
    }
  ];
};

const buildTechFaqs = (item: CalculatorItem, fields: CalculatorField[]): CalculatorFaq[] => {
  const keyword = lowerFirst(getKeyword(item));
  const primary = getPrimaryField(fields, "input value");
  const secondary = getSecondaryField(fields, "configuration value");
  return [
    {
      question: `How does ${keyword} work?`,
      answer: `${keyword} uses ${primary}${secondary ? ` and ${secondary}` : ""} to apply the relevant networking, encoding, electrical, or data-format rule.`
    },
    {
      question: `What input format should I use for ${keyword}?`,
      answer: `Use the format shown by the input labels and units. Technical calculators are sensitive to prefixes, base systems, masks, voltage units, byte units, and encoded characters.`
    },
    {
      question: `Why is my ${keyword} result different from another tool?`,
      answer: `Differences usually come from binary versus decimal units, rounding, prefix notation, subnet conventions, encoding rules, or different assumptions about reserved values.`
    },
    {
      question: `Can ${keyword} be used in production systems?`,
      answer: `Use it to check work and document assumptions, then validate production networking, electrical, or code changes against official specs and operational constraints.`
    },
    {
      question: `What common mistake affects ${keyword}?`,
      answer: `The most common mistake is entering the right value in the wrong format, such as decimal instead of binary, annual instead of monthly, or volts instead of millivolts.`
    },
    {
      question: `What should I verify after calculating ${keyword}?`,
      answer: `Verify units, notation, boundary conditions, reserved ranges, and whether the result is meant for planning, troubleshooting, documentation, or implementation.`
    }
  ];
};

const buildConversionFaqs = (item: CalculatorItem, fields: CalculatorField[]): CalculatorFaq[] => {
  const keyword = lowerFirst(getKeyword(item));
  const readableKeyword = keyword.replace(/\s+converter$/i, "");
  const primary = getPrimaryField(fields, "input value");
  const secondary = getSecondaryField(fields, "target unit");
  return [
    {
      question: `How does ${readableKeyword} conversion work?`,
      answer: `${sentenceStart(readableKeyword)} conversion changes ${primary}${secondary ? ` into ${secondary}` : ""} while keeping the underlying quantity or meaning consistent. The conversion factor or format rule decides the final value.`
    },
    {
      question: `What unit should I start with for ${readableKeyword} conversion?`,
      answer: "Start with the unit or format your source number already uses. Choosing the wrong starting unit is one of the fastest ways to get a believable but wrong answer."
    },
    {
      question: `Why is my ${readableKeyword} conversion result rounded?`,
      answer: "Some conversions produce long decimals. Rounding makes the answer easier to use, but you may need more precision for engineering, finance, science, or official records."
    },
    {
      question: `Can ${readableKeyword} conversion lose precision?`,
      answer: "Yes. Rounding, unit definitions, encoding rules, and repeated conversions can lose precision. Keep the original value if you need to audit or reverse the conversion later."
    },
    {
      question: `What should I check before using ${readableKeyword} conversion?`,
      answer: "Check the source unit, target unit, decimal separator, prefix, symbol, and whether the conversion is exact or based on an approximation."
    }
  ];
};

const buildAcademicFaqs = (item: CalculatorItem, fields: CalculatorField[]): CalculatorFaq[] => {
  const keyword = lowerFirst(getKeyword(item));
  const primary = getPrimaryField(fields, "score");
  const secondary = getSecondaryField(fields, "weight");
  return [
    {
      question: `How is ${keyword} calculated?`,
      answer: `${keyword} is calculated from academic inputs such as ${primary}${secondary ? ` and ${secondary}` : ""}. Weighted calculators multiply each score by its weight before combining results.`
    },
    {
      question: `Do assignment weights affect ${keyword}?`,
      answer: `Yes. A heavily weighted exam or project can change the final result more than several lightly weighted assignments. Check the syllabus weighting before interpreting the result.`
    },
    {
      question: `Why is my ${keyword} different from my school portal?`,
      answer: `School systems may use dropped scores, category weights, late penalties, extra credit, minimum grades, or rounding rules that are not visible from the raw scores alone.`
    },
    {
      question: `What score do I need to reach a target ${keyword}?`,
      answer: `Use the current grade, remaining assignment weights, and target grade to estimate the score needed. The answer depends on how much graded work remains.`
    },
    {
      question: `Should I round grades while calculating ${keyword}?`,
      answer: `Avoid rounding intermediate scores. Round only the final result unless your class or school policy specifies a different rule.`
    },
    {
      question: `Can ${keyword} predict my final grade exactly?`,
      answer: `It can estimate the final grade when the weights and scores are correct. It cannot account for policy changes, ungraded work, or instructor adjustments unless you include them.`
    }
  ];
};

const buildFallbackFaqs = (
  item: CalculatorItem,
  fields: CalculatorField[],
  resultRows: { label: string; value: string; highlight?: boolean }[],
  relatedCalculators: CalculatorItem[]
): CalculatorFaq[] => {
  const keyword = getKeyword(item);
  const lowerKeyword = lowerFirst(keyword);
  const primary = getPrimaryField(fields, `${keyword} input`);
  const secondary = getSecondaryField(fields, "supporting input");
  const rawResult = resultRows.find((row) => row.highlight)?.label || resultRows[0]?.label || `${keyword} result`;
  const result = /^(primary estimate|main result|result|output)$/i.test(rawResult) ? `${keyword} result` : rawResult;
  const related = relatedCalculators[0];
  return uniqueFaqs([
    {
      question: `What does ${lowerKeyword} mean?`,
      answer: `${keyword} describes a specific relationship between the values you enter, especially ${primary}${secondary ? ` and ${secondary}` : ""}. The result is useful when those values describe the same real-world case.`
    },
    {
      question: `When is ${lowerKeyword} useful?`,
      answer: `${keyword} is useful when you need a quick estimate before comparing options, checking a document, planning a task, or explaining a number to someone else.`
    },
    {
      question: `Which assumptions matter most for ${lowerKeyword}?`,
      answer: `The most important assumptions are the ones behind ${primary}${secondary ? `, ${secondary},` : ""} units, timing, and scope. If those assumptions are wrong, ${lowerFirst(result)} can look precise but still be misleading.`
    },
    {
      question: `How should I interpret ${lowerKeyword}?`,
      answer: `Read ${lowerFirst(result)} with the inputs beside it. A high or low answer only makes sense after you know the unit, time period, comparison point, and any limits of the calculation.`
    },
    {
      question: `Why might ${lowerKeyword} look different somewhere else?`,
      answer: `Another tool may use different rounding, units, default assumptions, formulas, or boundaries. Compare the inputs before assuming either answer is wrong.`
    },
    {
      question: `What mistake should I avoid with ${lowerKeyword}?`,
      answer: `Avoid mixing values from different people, projects, dates, unit systems, or scenarios. The calculation works best when every input belongs to the same case.`
    },
    ...(related ? [{
      question: `What should I compare with ${lowerKeyword}?`,
      answer: `${related.name} can help with a nearby question when you want a second view of the same decision, measurement, or planning problem.`
    }] : [])
  ]);
};

const buildTopicFaqs = (
  item: CalculatorItem,
  fields: CalculatorField[],
  resultRows: { label: string; value: string; highlight?: boolean }[],
  relatedCalculators: CalculatorItem[]
) => {
  if (isMortgageCalculator(item)) return buildMortgageFaqs(item);
  if (isLoanLikeCalculator(item)) return buildLoanFaqs(item, fields);
  if (/vat|sales-tax|tax|paycheck|salary|income-tax|discount|margin|markup|commission/i.test(item.slug)) return buildTaxFaqs(item, fields);
  if (item.category === "Food" || /recipe|cooking|baking|serving|ingredient|nutrition|meal/i.test(item.slug)) return buildFoodFaqs(item, fields);
  const everydayFaqs = buildEverydayFaqs(item, fields);
  if (everydayFaqs.length) return everydayFaqs;
  if (/password|dice|random|generator/i.test(item.slug)) return buildGeneratorFaqs(item, fields);
  if (item.category === "Fitness & Health") {
    const cardiovascularFaqs = buildCardiovascularFaqs(item);
    return cardiovascularFaqs.length ? cardiovascularFaqs : buildHealthFaqs(item, fields, resultRows);
  }
  if (/carbon|recycling|water|waste|tree|emission|footprint|offset/i.test(item.slug)) return buildSustainabilityFaqs(item, fields);
  if (isAgeCalculator(item) || /date|time|duration|countdown|business-days|week|hours|calendar/i.test(item.slug)) return buildDateTimeFaqs(item, fields);
  if (/floor-function|ceil|rounding|basic-calculator|scientific-calculator|exponent-calculator|factorial-calculator|log-calculator|root-calculator|antilog|square-root|cube-root|natural-log/i.test(item.slug)) return buildMathFaqs(item, fields);
  if (/roof|concrete|paint|tile|floor|construction|material|stair|square-footage|gravel|mulch|fence|lawn/i.test(item.slug)) return buildConstructionFaqs(item, fields);
  if (/conversion|converter|convert|unit|currency|roman|shoe|height|temperature/i.test(item.slug)) return buildConversionFaqs(item, fields);
  if (/subnet|bandwidth|voltage|ohm|resistor|base64|url|binary|hex|matrix|electric|codec/i.test(item.slug)) return buildTechFaqs(item, fields);
  if (/grade|gpa|score|test/i.test(item.slug) && item.category !== "Fitness & Health") return buildAcademicFaqs(item, fields);
  if (item.category === "Math" || /percent|percentage|ratio|rate|probability|statistics|standard-deviation|mean|median|mode|variance|sample|confidence|z-score|p-value|area|surface|volume|distance|height|triangle|circle|square|cube|geometry|fraction/i.test(item.slug)) return buildMathFaqs(item, fields);
  if (item.category === "Financial") return buildFinancialPlanningFaqs(item, fields);
  return buildFallbackFaqs(item, fields, resultRows, relatedCalculators);
};

const buildFaqIntro = (item: CalculatorItem) => {
  const keyword = lowerFirst(getKeyword(item));
  if (item.slug === "cycle-time-calculator") {
    return "Common questions about production cycle time, downtime, good units, targets, and capacity projections.";
  }
  if (item.slug === "data-usage-calculator") {
    return "Common questions about streaming rates, billing periods, downloads, data caps, and planning buffers.";
  }
  if (item.slug === "deadline-calculator") {
    return "Common questions about anchor dates, working days, closures, service rules, and filing cutoffs.";
  }
  if (item.slug === "desk-height-calculator") {
    return "Common questions about seated and standing desk height, keyboard placement, monitor position, and neutral posture.";
  }
  if (item.slug === "diaper-calculator") {
    return "Common questions about daily diaper use, pack rounding, stock on hand, buffers, sizing, and cost.";
  }
  if (item.slug === "dilution-ratio-calculator") {
    return "Common questions about ratio conventions, concentrate and diluent amounts, volume units, rounding, and safe product use.";
  }
  if (item.slug === "dress-size-calculator") {
    return "Common questions about body measurements, brand-specific charts, international size equivalents, and fitting between sizes.";
  }
  if (item.slug === "drive-time-calculator") {
    return "Common questions about moving time, planned breaks, ETA, fuel use, realistic speed, and shared trip costs.";
  }
  if (item.slug === "electricity-cost-single-usage-calculator") {
    return "Common questions about watts, kilowatt-hours, duty cycle, measured power, electricity tariffs, and multiple devices.";
  }
  if (item.slug === "electricity-cost-calculator") {
    return "Common questions about recurring appliance schedules, watts, kilowatt-hours, duty cycle, billing periods, and electricity tariffs.";
  }
  if (item.slug === "engine-hours-to-miles-converter-calculator") {
    return "Common questions about engine hours, moving speed, idle and stationary time, miles, kilometers, and why this conversion is only an estimate.";
  }
  if (item.slug === "eui-calculator") {
    return "Common questions about site and source EUI, annual energy, gross floor area, unit conversion, annualization, and building benchmarks.";
  }
  if (item.slug === "every-second-calculator") {
    return "Common questions about constant event rates, mixed time units, starting counts, intervals, rounding, and real-world variability.";
  }
  if (item.slug === "expiration-date-calculator") {
    return "Common questions about shelf-life intervals, calendar-month addition, inclusive counting, leap years, reminder dates, and result limitations.";
  }
  if (item.slug === "fabric-calculator") {
    return "Common questions about roll width, rectangular piece layout, rotation, mixed units, cut spacing, edge allowances, extra material, and pattern limitations.";
  }
  if (item.slug === "flight-radiation-calculator") {
    return "Common questions about effective dose rate, airborne time, dose units, route dependence, sensitivity ranges, comparisons, and estimation limitations.";
  }
  if (item.slug === "fuel-pump-calculator") {
    return "Common questions about BSFC, fuel density, required pump flow, boost-referenced pressure, pump curves, sizing margins, and system limitations.";
  }
  if (item.slug === "garbage-bag-size-calculator") {
    return "Common questions about rectangular, square, and round-bin formulas, flat bag width, bag length, bottom allowance, purchase rounding, mixed units, and fit limitations.";
  }
  if (item.slug === "gas-calculator") {
    return "Common questions about trip distance, L/100 km, km/L, US and UK mpg, gallon definitions, shared costs, contingency, currencies, and estimation limits.";
  }
  if (item.slug === "generator-wattage-calculator") {
    return "Common questions about running watts, starting watts, staggered startup, power factor, operating headroom, kVA sizing, unused appliance slots, and installation checks.";
  }
  if (item.slug === "glove-size-calculator") {
    return "Common questions about measuring palm circumference, half-inch rounding, men's/unisex and women's charts, numeric sizes, reverse lookup, brand variation, and glove types.";
  }
  if (item.slug === "gmat-score-calculator") {
    return "Common questions about current GMAT section scales, total-score intervals, the estimate model, adaptive scoring, target planning, and official score reports.";
  }
  if (item.slug === "grocery-calculator") {
    return "Common questions about household grocery-budget rates, income and spending periods, the household ceiling, current-spending comparisons, and planning limitations.";
  }
  if (item.slug === "gvwr-calculator") {
    return "Common questions about GVWR versus actual GVW, payload contents, mixed weight units, remaining capacity, axle limits, labels, and scale checks.";
  }
  if (item.slug === "gwam-calculator") {
    return "Common questions about gross and net words per minute, time conversion, standardized character words, error penalties, accuracy, and test comparability.";
  }
  if (item.slug === "hair-growth-calculator") {
    return "Common questions about average hair growth, future-length projections, target timing, length retention, trims, mixed units, and individual variation.";
  }
  if (item.slug === "half-square-triangle-calculator") {
    return "Common questions about HST finished and raw sizes, 7/8-inch and 1-inch allowances, two-at-a-time cutting, mixed units, and fabric-square quantities.";
  }
  if (item.slug === "hammock-hang-calculator") {
    return "Common questions about hammock hang angle, anchor height, suspension geometry, force units, per-side working load limits, and setup safety.";
  }
  if (item.slug === "hat-size-calculator") {
    return "Common questions about measuring head circumference, adult and child charts, US and UK sizes, between-size choices, and brand-specific fit.";
  }
  if (item.slug === "headphone-power-calculator") {
    return "Common questions about headphone impedance, sensitivity references, required power, RMS voltage and current, amplifier headroom, and listening safety.";
  }
  if (item.slug === "helium-balloons-calculator") {
    return "Common questions about balloon volume, gross and net lift, balloon mass, gas volume, lift reserve, gas hazards, and altitude limitations.";
  }
  if (item.slug === "hexagon-quilt-calculator") {
    return "Common questions about finished hexagon size, flat-top layout, full and half pieces, seam allowance, mixed units, fabric width, and yardage estimates.";
  }
  if (item.slug === "hot-tub-cost-calculator") {
    return "Common questions about active and standby power, kilowatt-hours, daily and annual electricity cost, seasonal shutdowns, tariffs, and real-world usage differences.";
  }
  if (item.slug === "hours-minutes-calculator") {
    return "Common questions about adding and subtracting durations, carrying minutes into hours, negative results, decimal hours, input limits, and clock-time limitations.";
  }
  if (item.slug === "cleaning-cost-calculator") {
    return "Common questions about hourly, area, and room-based cleaning quotes, worker-hours, half bathrooms, fees, discounts, taxes, and invoice differences.";
  }
  if (item.slug === "how-many-tables-calculator") {
    return "Common questions about round and rectangular seating capacity, whole-seat rounding, tables for guests, required table size, head seats, and event clearances.";
  }
  if (item.slug === "jacket-size-calculator") {
    return "Common questions about men's and women's jacket measurements, US and EU size labels, chart matching, boundary cases, and brand-specific fit.";
  }
  if (item.slug === "jeans-size-calculator") {
    return "Common questions about body and garment measurements, doubled waistband width, inseam standards, international chart sizes, between-size matching, and brand fit.";
  }
  if (item.slug === "keystrokes-per-hour-calculator") {
    return "Common questions about converting WPM, KPM, and KPH, the five-keystroke standard word, session projections, zero rates, and typing accuracy.";
  }
  if (item.slug === "korean-age-calculator") {
    return "Common questions about traditional Korean counting age, calendar-year age, official international age, birthday timing, the 2023 standardization, and eligibility.";
  }
  if (item.slug === "lead-time-calculator") {
    return "Common questions about manufacturing, order, and supply-chain lead time, cycle time, elapsed calendar days, mixed units, and operational delays.";
  }
  if (/pulse-pressure/i.test(item.slug)) {
    return "Common questions about pulse pressure, systolic and diastolic blood pressure, and what wide or narrow readings can mean.";
  }
  if (/mean-arterial-pressure|blood-pressure|systolic|diastolic/i.test(item.slug)) {
    return `Common questions about ${keyword}, blood pressure readings, and how to interpret the result safely.`;
  }
  if (item.category === "Fitness & Health") {
    return `Common questions about ${keyword}, input values, result ranges, and when professional guidance matters.`;
  }
  if (/date|time|duration|countdown|business-days|week|hours|calendar/i.test(item.slug)) {
    return `Common questions about ${keyword}, date counting, time periods, deadlines, and off-by-one results.`;
  }
  if (/roof|concrete|paint|tile|floor|construction|material|stair|square-footage|gravel|mulch|fence|lawn/i.test(item.slug)) {
    return `Common questions about ${keyword}, measurements, material quantities, waste allowance, and ordering decisions.`;
  }
  if (/conversion|converter|convert|unit|currency|roman|shoe|height|temperature/i.test(item.slug)) {
    return `Common questions about ${keyword}, source units, target units, rounding, and conversion accuracy.`;
  }
  if (/password|dice|random|generator/i.test(item.slug)) {
    return `Common questions about ${keyword}, settings, randomness, repeats, and when the result is safe to use.`;
  }
  if (/grocery|shopping|recipe|cooking|baking|serving|ingredient|nutrition|meal|tip|split-bill|love|compatibility|friendship|name/i.test(item.slug)) {
    return `Common questions about ${keyword}, practical inputs, result meaning, and mistakes to avoid.`;
  }
  if (item.category === "Financial") {
    return `Common questions about ${keyword}, assumptions, costs, rates, and how to read the result before making a money decision.`;
  }
  if (item.category === "Math") {
    return `Common questions about ${keyword}, formulas, units, precision, and how to check whether the answer makes sense.`;
  }
  if (item.category === "Food") {
    return `Common questions about ${keyword}, ingredient measurements, serving sizes, and practical kitchen or nutrition estimates.`;
  }
  return `Common questions about ${keyword}, useful assumptions, result interpretation, and mistakes to avoid.`;
};

const buildMortgageSections = (
  item: CalculatorItem,
  fields: CalculatorField[],
  resultRows: { label: string; value: string; highlight?: boolean }[],
  relatedCalculators: CalculatorItem[]
): CalculatorArticleSection[] => {
  const keyword = getKeyword(item);
  const homePrice = formatLabel(fieldByLabel(fields, /home price|property value|purchase price/i)?.label || "Home price");
  const downPayment = formatLabel(fieldByLabel(fields, /down payment/i)?.label || "Down payment");
  const interestRate = formatLabel(fieldByLabel(fields, /interest rate|rate/i)?.label || "Interest rate");
  const loanTerm = formatLabel(fieldByLabel(fields, /loan term|term/i)?.label || "Loan term");
  const resultLabels = resultRows.slice(0, 8).map((row) => row.label);
  const exampleCalculation = getExampleCalculation(item, fields, resultRows);

  return [
    {
      heading: getWhatIsHeading(item),
      paragraphs: [
        "A mortgage is a loan used to buy a home or other real estate. The borrower repays the lender over time through scheduled payments that usually include principal and interest.",
        "Mortgage planning is about more than the loan payment. Property taxes, homeowners insurance, mortgage insurance, community or association fees, closing costs, and maintenance can all affect whether a home is affordable."
      ]
    },
    {
      heading: `${keyword} Formula and Calculation Method`,
      paragraphs: [
        "The standard mortgage payment formula is M = P[r(1 + r)^n] / [(1 + r)^n - 1], where M is the monthly principal-and-interest payment, P is the loan principal, r is the monthly interest rate, and n is the total number of monthly payments.",
        `The main inputs are ${homePrice}, ${downPayment}, ${interestRate}, and ${loanTerm}. ${homePrice} minus ${downPayment} gives the loan principal, ${interestRate} drives the interest portion, and ${loanTerm} controls how many monthly payments spread out the loan.`,
        "When taxes, insurance, mortgage insurance, community association fees, or other costs are included, those recurring amounts are added to principal and interest to estimate the total monthly housing cost."
      ]
    },
    {
      heading: `How to Use the ${item.name}`,
      paragraphs: [
        "Start with the purchase price, down payment, loan term, and interest rate. Then add property tax, homeowners insurance, mortgage insurance, community association fees, and other recurring costs if you want a realistic monthly housing estimate.",
        "Change one mortgage assumption at a time. That makes it easier to see whether the monthly cost changed because of the interest rate, down payment, loan term, taxes, insurance, or extra principal payments."
      ],
      subSections: [
        {
          heading: "Step-by-step",
          bullets: [
            `Enter ${homePrice} for the property you want to evaluate.`,
            `Enter ${downPayment} as a dollar amount or percentage, depending on the option selected.`,
            `Set ${loanTerm} and ${interestRate} to match the loan offer or planning assumption.`,
            "Open the optional costs section to add property tax, homeowners insurance, mortgage insurance, community association fees, and other recurring costs.",
            "Review principal and interest separately from taxes and recurring costs before comparing homes."
          ]
        },
        {
          heading: "Input guide",
          bullets: [
            `${homePrice} is the purchase price or property value used to size the loan.`,
            `${downPayment} reduces the amount borrowed and can affect mortgage insurance.`,
            `${interestRate} is the annual mortgage rate used to calculate monthly interest.`,
            `${loanTerm} is the repayment period, commonly 15, 20, or 30 years.`,
            "Property tax, homeowners insurance, mortgage insurance, community association fees, and other costs turn the loan payment into a fuller housing-cost estimate."
          ]
        }
      ]
    },
    {
      heading: "Example Calculation",
      paragraphs: [
        exampleCalculation,
        "For example, a higher down payment lowers the principal, while a higher interest rate raises the principal-and-interest payment. Adding taxes and insurance explains why the full monthly housing cost can be much higher than the loan payment alone."
      ]
    },
    {
      heading: "Understanding Your Results",
      paragraphs: [
        "Read the principal-and-interest payment separately from the total monthly housing cost. Principal and interest show the loan repayment, while taxes, insurance, mortgage insurance, community association fees, and other costs show the broader monthly obligation.",
        resultLabels.length
          ? `Useful output rows include ${resultLabels.join(", ")}. These rows help separate loan repayment from escrow-style and recurring ownership costs.`
          : "A realistic mortgage result should separate principal and interest from taxes, insurance, mortgage insurance, and recurring property costs.",
        "A lower monthly payment is not automatically better if it comes from a much longer term or a higher total interest cost. Compare both monthly affordability and total cost over the life of the loan."
      ]
    },
    {
      heading: "Why This Metric Matters",
      paragraphs: [
        "Mortgage estimates help buyers understand affordability before making an offer, applying for a loan, or comparing lender quotes. They also show how sensitive monthly cost is to interest rates, loan term, and down payment.",
        "A mortgage estimate is useful for budgeting because homeownership costs are recurring. Taxes, insurance, mortgage insurance, community association fees, and maintenance can materially change whether the payment fits a household budget."
      ],
      bullets: [
        "Home buyers comparing purchase prices and down payments",
        "Borrowers reviewing lender quotes or refinance options",
        "Real estate agents and loan officers explaining affordability",
        "Households planning monthly housing budgets"
      ]
    },
    {
      heading: `Common Mistakes When Calculating ${keyword}`,
      bullets: [
        "Looking only at principal and interest instead of the full monthly housing cost.",
        "Forgetting property taxes, homeowners insurance, mortgage insurance, community association fees, or other recurring costs.",
        "Using an unrealistic interest rate instead of a current lender quote or market-based assumption.",
        "Entering the down payment as dollars when the calculator is set to percent, or percent when it is set to dollars.",
        "Choosing a longer loan term for a lower payment without checking the total interest paid."
      ]
    },
    {
      heading: "How Mortgage Assumptions Affect Monthly Payments",
      paragraphs: [
        "A larger down payment reduces the loan amount, which usually lowers the monthly payment and may reduce mortgage insurance. A higher interest rate raises the cost of borrowing and can increase the payment even when the home price stays the same.",
        "A longer term spreads repayment over more months, which usually lowers the payment but increases total interest. Taxes, insurance, community association fees, and mortgage insurance do not reduce principal, but they still affect the monthly amount a borrower must budget for."
      ],
      bullets: [
        "Higher home price usually increases the loan amount and total monthly housing cost.",
        "Higher down payment usually lowers principal, interest, and sometimes mortgage insurance.",
        "Higher interest rate increases the cost of borrowing.",
        "Longer loan term usually lowers monthly payment but raises lifetime interest.",
        "Taxes, insurance, community association fees, and mortgage insurance can materially change affordability."
      ]
    },
    {
      heading: `${keyword} Limitations`,
      paragraphs: [
        "A mortgage estimate is only as accurate as the inputs. Lender fees, points, closing costs, credit score adjustments, escrow rules, local taxes, insurance quotes, and underwriting requirements can change the final loan terms.",
        professionalNoteForCategory(item.category),
        "Use the calculator for planning, then compare the result with an official Loan Estimate, closing disclosure, tax bill, insurance quote, and lender-specific mortgage insurance rules before making a final decision."
      ]
    },
    {
      heading: `Related ${keyword} Calculators`,
      paragraphs: [
        relatedCalculators.length
          ? "These calculators cover nearby mortgage, loan, payoff, affordability, and real-estate planning questions."
          : "Related calculators can help you compare affordability, payoff, refinance, and broader real-estate decisions."
      ],
      bullets: relatedCalculators.map((related) => `${related.name}: useful for a related mortgage or borrowing question.`),
      links: relatedCalculators.map((related) => ({
        label: related.name,
        href: related.href || `/calculator/${related.slug}`,
        description: `Open the ${related.name.toLowerCase()} for a related mortgage or borrowing comparison.`
      }))
    }
  ];
};

const buildFaqs = (
  item: CalculatorItem,
  fields: CalculatorField[],
  resultRows: { label: string; value: string; highlight?: boolean }[],
  mode: string,
  relatedCalculators: CalculatorItem[]
): CalculatorFaq[] => {
  const keyword = getKeyword(item);
  const lowerKeyword = lowerFirst(keyword);
  const primaryField = fields[0]?.label || "the first input";
  const secondaryField = fields[1]?.label || "the next input";
  const mainResult = resultRows.find((row) => row.highlight)?.label || "the main result";
  const resultKeyword = lowerFirst(mainResult);
  const related = relatedCalculators[0];
  const metricContext = getMetricContext(item, mode);

  const qaFaqs: Partial<Record<string, CalculatorFaq[]>> = {
    "take-home-paycheck-calculator": [
      { question: "How is take-home pay calculated?", answer: "Start with the gross pay for one paycheck. Subtract income and regional taxes calculated on taxable pay, payroll contributions calculated on gross pay, and any pre-tax, post-tax, or extra withholding deductions. The amount left is your estimated take-home pay for that paycheck." },
      { question: "What is the difference between gross pay and take-home pay?", answer: "Gross pay is what you earn before taxes and deductions. Take-home pay, also called net pay, is what remains after the deductions you enter have been taken out. Your payslip may include additional benefits or adjustments that are not included here." },
      { question: "What should I enter under Extra earnings?", answer: "Enter bonus and commission amounts paid with this paycheck. If you are paid hourly, add overtime hours and choose the multiplier your employer uses, such as 1.5 for time-and-a-half. Leave unused fields at zero." },
      { question: "Which taxes and deductions should I include?", answer: "Use the effective rates or amounts that match your pay statement: primary income tax, state or regional tax, Social Security or pension, Medicare or health tax, and any pre-tax, post-tax, or extra withholding. A tax professional or payroll department can confirm the right rates for your situation." },
      { question: "Why does my paycheck differ from this estimate?", answer: "Real payroll can include tax brackets, filing status, benefit premiums, retirement limits, credits, garnishments, local taxes, and employer-specific rules. This calculator uses the simple rates and deductions you enter, so compare its assumptions with a current payslip before relying on the number." },
      { question: "Can I use this calculator for hourly pay and overtime?", answer: "Yes. Choose Hourly pay, enter your rate and paid hours for the paycheck, then add overtime hours and the overtime multiplier in Extra earnings. The calculator adds regular and overtime pay before applying the tax and deduction assumptions." }
    ],
    "price-per-sqft-calculator": [
      { question: "What area should I use for price per square foot?", answer: "Use the same area definition for every property you compare. Interior living area, gross building area, and lot area are different measures and should not be mixed." },
      { question: "Can I use monthly rent instead of a sale price?", answer: "Yes, but compare monthly rent per square foot only with other monthly-rent figures. Do not compare rent per square foot directly with a purchase-price result." },
      { question: "Does a lower price per square foot mean a better property?", answer: "Not necessarily. Location, condition, usable layout, amenities, fees, taxes, and renovation needs can justify different unit prices." }
    ],
    "canadian-mortgage-calculator": [
      { question: "How is a Canadian mortgage rate compounded?", answer: "Canadian fixed mortgage rates are normally quoted as nominal annual rates compounded semi-annually. This calculator converts that rate to an equivalent monthly rate for monthly payments." },
      { question: "Is amortization the same as the mortgage term?", answer: "No. Amortization is the estimated time needed to repay the mortgage, while the mortgage term is the shorter contract period before renewal or refinancing." },
      { question: "How are tax and insurance entered?", answer: "Property tax is entered as an annual percentage of home price. Home insurance and mortgage insurance are annual dollar amounts; maintenance or community fees are monthly." }
    ],
    "3x-rent-calculator": [
      { question: "Does the 3x rent rule use gross or net income?", answer: "It usually uses gross household income before tax, but landlords may use another definition. Confirm the written screening criteria." },
      { question: "Can applicants combine their income?", answer: "Often yes, but only when the landlord accepts combined household income. Guarantor and roommate rules vary by property and jurisdiction." },
      { question: "Can I use a multiplier other than 3x?", answer: "Yes. Screening ratios vary, so the calculator lets you change the multiplier and also work backward from income to maximum rent." }
    ],
    "3d-printing-calculator": [
      { question: "Should I use filament length or slicer weight?", answer: "Use the slicer's estimate when available and confirm the selected material. Length is converted to weight from filament diameter and density." },
      { question: "What should the waste allowance include?", answer: "Include supports, purge material, calibration, failed prints, and normal scrap. A reliable process may need a small allowance; prototypes may need more." },
      { question: "Does this include every business cost?", answer: "No. Add machine depreciation, maintenance, setup, post-processing, packaging, tax, and shipping when they apply to the quote." }
    ],
    "12-hour-shift-calculator": [
      { question: "How many shifts per week should I enter?", answer: "Enter the paid schedule you actually expect, such as three 12-hour shifts. The calculator no longer assumes five 12-hour shifts per week." },
      { question: "Does the calculator apply local overtime law?", answer: "No. Enter the regular hours and overtime rate that apply under your employment agreement and jurisdiction." },
      { question: "Are breaks and night differentials included?", answer: "Not automatically. Use paid hours and the applicable hourly rates; unpaid breaks, weekend premiums, and night differentials should be reviewed separately." }
    ],
    "3d-printer-buy-vs-outsource-calculator": [
      { question: "Which ownership costs should I include?", answer: "Include printer price, setup and accessories, material, electricity, labor, maintenance, failed prints, consumables, and post-processing when they are material to the decision." },
      { question: "What should an outsourcing quote include?", answer: "Confirm whether the quote includes design setup, supports, finishing, tax, shipping, revisions, and failed-print risk before comparing it with ownership." },
      { question: "What does break-even price per model mean?", answer: "It is the ownership-cost basis divided by the expected print quantity. The result is sensitive to utilization: printing fewer models makes each owned print more expensive." }
    ]
  };
  if (qaFaqs[item.slug]) return qaFaqs[item.slug]!;

  if (mode === "cycle-time-dedicated" || item.slug === "cycle-time-calculator") {
    return buildCycleTimeFaqs();
  }
  if (mode === "data-usage-dedicated" || item.slug === "data-usage-calculator") {
    return buildDataUsageFaqs();
  }
  if (mode === "deadline-dedicated" || item.slug === "deadline-calculator") {
    return buildDeadlineFaqs();
  }
  if (mode === "desk-height-dedicated" || item.slug === "desk-height-calculator") {
    return buildDeskHeightFaqs();
  }
  if (mode === "diaper-dedicated" || item.slug === "diaper-calculator") {
    return buildDiaperFaqs();
  }
  if (mode === "dilution-ratio-dedicated" || item.slug === "dilution-ratio-calculator") {
    return buildDilutionRatioFaqs();
  }
  if (mode === "dress-size-dedicated" || item.slug === "dress-size-calculator") {
    return buildDressSizeFaqs();
  }
  if (mode === "drive-time-dedicated" || item.slug === "drive-time-calculator") {
    return buildDriveTimeFaqs();
  }
  if (mode === "electricity-single-use-dedicated" || item.slug === "electricity-cost-single-usage-calculator") {
    return buildElectricitySingleUseFaqs();
  }
  if (mode === "electricity-recurring-cost-dedicated" || item.slug === "electricity-cost-calculator") {
    return buildElectricityRecurringCostFaqs();
  }
  if (mode === "engine-hours-distance-dedicated" || item.slug === "engine-hours-to-miles-converter-calculator") {
    return buildEngineHoursDistanceFaqs();
  }
  if (mode === "eui-dedicated" || item.slug === "eui-calculator") {
    return buildEuiFaqs();
  }
  if (mode === "every-second-dedicated" || item.slug === "every-second-calculator") {
    return buildEverySecondFaqs();
  }
  if (mode === "expiration-date-dedicated" || item.slug === "expiration-date-calculator") {
    return buildExpirationDateFaqs();
  }
  if (mode === "fabric-dedicated" || item.slug === "fabric-calculator") {
    return buildFabricFaqs();
  }
  if (mode === "flight-radiation-dedicated" || item.slug === "flight-radiation-calculator") {
    return buildFlightRadiationFaqs();
  }
  if (mode === "fuel-pump-dedicated" || item.slug === "fuel-pump-calculator") {
    return buildFuelPumpFaqs();
  }
  if (mode === "garbage-bag-size-dedicated" || item.slug === "garbage-bag-size-calculator") {
    return buildGarbageBagSizeFaqs();
  }
  if (mode === "gas-trip-dedicated" || item.slug === "gas-calculator") {
    return buildGasTripFaqs();
  }
  if (mode === "dryer-cost-comparison-dedicated" || item.slug === "gas-vs-electric-dryer-calculator") {
    return buildDryerCostComparisonFaqs();
  }
  if (mode === "generator-wattage-dedicated" || item.slug === "generator-wattage-calculator") {
    return buildGeneratorWattageFaqs();
  }
  if (mode === "glove-size-dedicated" || item.slug === "glove-size-calculator") {
    return buildGloveSizeFaqs();
  }
  if (mode === "gmat-score-dedicated" || item.slug === "gmat-score-calculator") {
    return buildGmatScoreFaqs();
  }
  if (mode === "grocery-budget-dedicated" || item.slug === "grocery-calculator") {
    return buildGroceryBudgetFaqs();
  }
  if (mode === "gvwr-dedicated" || item.slug === "gvwr-calculator") {
    return buildGvwrFaqs();
  }
  if (mode === "gwam-dedicated" || item.slug === "gwam-calculator") {
    return buildGwamFaqs();
  }
  if (mode === "hair-growth-dedicated" || item.slug === "hair-growth-calculator") {
    return buildHairGrowthFaqs();
  }
  if (mode === "half-square-triangle-dedicated" || item.slug === "half-square-triangle-calculator") {
    return buildHalfSquareTriangleFaqs();
  }
  if (mode === "hammock-hang-dedicated" || item.slug === "hammock-hang-calculator") {
    return buildHammockHangFaqs();
  }
  if (mode === "hat-size-dedicated" || item.slug === "hat-size-calculator") {
    return buildHatSizeFaqs();
  }
  if (mode === "headphone-power-dedicated" || item.slug === "headphone-power-calculator") {
    return buildHeadphonePowerFaqs();
  }
  if (mode === "helium-balloons-dedicated" || item.slug === "helium-balloons-calculator") {
    return buildHeliumBalloonsFaqs();
  }
  if (mode === "hexagon-quilt-dedicated" || item.slug === "hexagon-quilt-calculator") {
    return buildHexagonQuiltFaqs();
  }
  if (mode === "hot-tub-cost-dedicated" || item.slug === "hot-tub-cost-calculator") {
    return buildHotTubCostFaqs();
  }
  if (mode === "hours-minutes-dedicated" || item.slug === "hours-minutes-calculator") {
    return buildHoursMinutesFaqs();
  }
  if (mode === "cleaning-cost-dedicated" || item.slug === "cleaning-cost-calculator") {
    return buildCleaningCostFaqs();
  }
  if (mode === "how-many-tables-dedicated" || item.slug === "how-many-tables-calculator") {
    return buildHowManyTablesFaqs();
  }
  if (mode === "jacket-size-dedicated" || item.slug === "jacket-size-calculator") {
    return buildJacketSizeFaqs();
  }
  if (mode === "jeans-size-dedicated" || item.slug === "jeans-size-calculator") {
    return buildJeansSizeFaqs();
  }
  if (mode === "keystrokes-per-hour-dedicated" || item.slug === "keystrokes-per-hour-calculator") {
    return buildKeystrokesPerHourFaqs();
  }
  if (mode === "korean-age-dedicated" || item.slug === "korean-age-calculator") {
    return buildKoreanAgeFaqs();
  }
  if (mode === "lead-time-dedicated" || item.slug === "lead-time-calculator") {
    return buildLeadTimeFaqs();
  }

  if (isMortgageCalculator(item)) {
    return buildMortgageFaqs(item);
  }

  if (isAgeCalculator(item)) {
    const ageLabel = lowerKeyword === "age" ? "age" : lowerKeyword;
    const ageCalculatorLabel = lowerKeyword === "age" ? "an age calculator" : `${withIndefiniteArticle(ageLabel)} calculator`;
    return [
      {
        question: `How does ${ageCalculatorLabel} work?`,
        answer: `${ageCalculatorLabel.replace(/^a/, "A").replace(/^an/, "An")} compares a birth date with a target date and counts the completed years, remaining months, and remaining days between them. Some age calculators also convert the same date difference into total months, weeks, days, hours, or minutes.`
      },
      {
        question: lowerKeyword === "age" ? "Does an age calculator account for leap years?" : `Does ${ageLabel} account for leap years?`,
        answer: `A date-based ${ageLabel} calculation accounts for leap years because it counts actual calendar dates rather than assuming every year has the same number of days. Leap years mainly affect total days, weeks, and exact date differences.`
      },
      {
        question: `Can I calculate ${ageLabel} in months and days?`,
        answer: `Yes. Use the birth date and target date fields to calculate ${ageLabel} in completed years, months, and days. For babies, children, eligibility dates, and records, months-and-days age is often more useful than rounded age in years.`
      },
      {
        question: lowerKeyword === "age" ? "How many days old am I?" : `How many days old am I in ${ageLabel}?`,
        answer: "To find how many days old you are, enter your birth date and use today's date as the target date. The calculator counts the calendar days between those dates, including leap days when they occur."
      },
      {
        question: `Can I calculate someone's ${ageLabel} on a future date?`,
        answer: "Yes. Change the target date to a future birthday, event, deadline, or eligibility date. The result shows how old the person will be on that date."
      },
      {
        question: `Why is my ${ageLabel} different from another calculator?`,
        answer: `${keyword} results can differ when one tool uses inclusive counting, rounds months differently, ignores time zones, or reports approximate months instead of calendar months. For official records, use the exact birth date and the exact target date required by the organization.`
      },
      {
        question: lowerKeyword === "age" ? "Should I enter a birth date or only a birth year?" : `Should I enter a birth date or only a birth year for ${ageLabel}?`,
        answer: "Use the full birth date when you need an exact age. A birth year alone can only give an approximate age because it does not know whether the birthday has already occurred on the target date."
      }
    ];
  }

  return buildTopicFaqs(item, fields, resultRows, relatedCalculators);
};

const buildSections = (
  item: CalculatorItem,
  config: CalculatorConfig,
  fields: CalculatorField[],
  relatedCalculators: CalculatorItem[]
): CalculatorArticleSection[] => {
  const mode = config.mode || item.slug;
  const resultRows = config.resultRows || [];
  if (item.slug === "take-home-paycheck-calculator") return [
    { id: "what-is-take-home-pay", heading: "What is take-home pay?", paragraphs: ["Take-home pay is the amount left from a paycheck after the taxes, payroll contributions, and deductions you enter. It is also called net pay. Gross pay is the amount before those deductions.", "Use this calculator to create a clear first estimate from either an annual salary or an hourly wage. It is useful for budgeting and comparing offers, but your employer's payroll system remains the final source for an actual paycheck."] },
    { id: "how-the-paycheck-calculation-works", heading: "How the paycheck calculation works", paragraphs: ["The calculator first converts your salary or hourly hours into gross pay for one pay period. It then adds any bonus, commission, or overtime you enter, subtracts taxable allowances and pre-tax deductions, and applies the tax rates to the appropriate base.", "Finally, it subtracts payroll contributions, post-tax deductions, and extra withholding. The result card shows both the estimated take-home amount and the supporting numbers so you can see what changed."], bullets: ["Gross paycheck = regular pay + extra earnings.", "Taxable pay = gross paycheck - pre-tax deductions - tax-free allowance.", "Take-home pay = gross paycheck - taxes - deductions and withholding."] },
    { id: "how-to-use-the-paycheck-calculator", heading: "How to use the paycheck calculator", paragraphs: ["Choose how often you are paid and whether you are paid by annual salary or hourly wage. Enter only the fields that describe this paycheck, then open Extra earnings or Taxes and deductions when you need to add more detail.", "Keep the period consistent: an annual salary is converted to one paycheck using the pay frequency, while hourly pay uses the paid hours in that paycheck. Change one assumption at a time when comparing job offers or budgets."], bullets: ["Leave unused bonus, commission, overtime, and deduction fields at zero.", "Use rates as percentages, not decimal values.", "Compare the result with a recent payslip and update assumptions when your benefits or withholding change."] },
    { id: "understanding-the-result", heading: "Understanding the result", paragraphs: ["The large number is your estimated take-home pay for the selected pay period. Gross paycheck shows earnings before deductions, taxable pay shows the amount used for income and regional taxes, and Total taxes combines the rates you entered.", "Annual net pay is the same estimate projected across the selected number of pay periods. It is a planning figure, not a guarantee of your year-end tax liability or refund."] },
    { id: "salary-and-hourly-pay", heading: "Salary and hourly pay use different inputs", paragraphs: ["For annual salary, the calculator divides the yearly amount by the number of pay periods. For hourly pay, it multiplies your hourly rate by paid hours in the paycheck and adds any overtime calculated with the selected multiplier.", "Choose the option that matches your payslip. Do not enter an hourly rate as an annual salary or use annual hours in the paid-hours field, because the result would describe a different period from the one you intended."] },
    { id: "extra-earnings-and-overtime", heading: "How extra earnings affect your paycheck", paragraphs: ["Bonus and commission are added to the selected paycheck before taxes are estimated. Hourly workers can also add overtime hours; the multiplier controls how much each overtime hour is worth relative to the regular rate.", "Keep variable earnings separate from your base pay when planning a budget. A one-time bonus can increase this paycheck without changing your dependable annual salary, while regular overtime may need its own realistic average."] },
    { id: "taxes-and-deductions-explained", heading: "Taxes and deductions explained", paragraphs: ["Income and regional tax rates apply to taxable pay after pre-tax deductions and a tax-free allowance. Social Security, pension, Medicare, or health rates apply to gross pay in this simplified model.", "Pre-tax deductions reduce the taxable base and are also included in deductions. Post-tax deductions and extra withholding reduce the final take-home amount but do not reduce the taxable pay used for the rate calculations."] },
    { id: "paycheck-calculator-limitations", heading: "Important limitations", paragraphs: ["Payroll rules vary by country, state, province, employer, filing status, benefit plan, and tax year. This tool uses effective rates and simple deductions rather than official tax tables, tax credits, contribution caps, or employer-specific payroll rules.", "For filing, withholding changes, benefits enrollment, or an employment decision, verify the assumptions with your payslip, payroll team, official tax guidance, or a qualified professional."] }
  ];
  if (item.slug === "lead-time-calculator" && config.contentSections?.length) {
    return config.contentSections.map((section) => ({
      id: section.id,
      heading: section.title,
      paragraphs: [section.body]
    }));
  }
  if (["0-60-calculator", "2020-vision-calculator", "compression-ratio-calculator", "compression-ratio-to-psi-calculator", "cord-wood-calculator", "coronavirus-mask-calculator", "child-cost-calculator", "cross-stitch-calculator", "crosswind-calculator", "curtain-panel-calculator", "curtain-size-calculator", "cycle-time-calculator", "data-usage-calculator", "date-to-date-calculator", "day-of-the-year-calculator", "deadline-calculator", "desk-height-calculator", "diaper-calculator", "dilution-ratio-calculator", "dress-size-calculator", "drive-time-calculator", "electricity-cost-single-usage-calculator", "electricity-cost-calculator", "engine-hours-to-miles-converter-calculator", "eui-calculator", "every-second-calculator", "expiration-date-calculator", "fabric-calculator", "flight-radiation-calculator", "fuel-pump-calculator", "garbage-bag-size-calculator", "gas-calculator", "gas-vs-electric-dryer-calculator", "generator-wattage-calculator", "glove-size-calculator", "gmat-score-calculator", "grocery-calculator", "gvwr-calculator", "gwam-calculator", "hair-growth-calculator", "half-square-triangle-calculator", "hammock-hang-calculator", "hat-size-calculator", "headphone-power-calculator", "helium-balloons-calculator", "hexagon-quilt-calculator", "hot-tub-cost-calculator", "hours-minutes-calculator", "cleaning-cost-calculator", "how-many-tables-calculator", "jacket-size-calculator", "jeans-size-calculator", "keystrokes-per-hour-calculator", "korean-age-calculator"].includes(item.slug) && config.contentSections?.length) {
    const preservedIds: Record<string, string[]> = {
      "0-60-calculator": ["0-60-definition-and-usefulness", "what-factors-impact-the-0-60-performance", "how-to-estimate-0-60-times", "using-the-0-60-calculator"],
    };
    return config.contentSections.map((section, index) => ({
      id: preservedIds[item.slug]?.[index],
      heading: section.title,
      paragraphs: [section.body]
    }));
  }
  if (item.slug === "acres-per-hour-calculator") return [
    { id: "how-to-use-acres-per-hour-calculator", heading: "How to use acres per hour calculator", paragraphs: ["Enter the tool width, the field speed, and the overlap percentage. The calculator uses those values to estimate area covered per hour, then combines the rate with plot area to estimate the total working time.", "Use the same real-world conditions for every input. A transport speed, a full-width implement, or an overlap estimate that is too low can make the area-per-hour result too optimistic."] },
    { id: "formulas-behind-mowing-time-calculator", heading: "Formulas behind mowing time calculator", paragraphs: ["For US field units, area per hour is width in feet times speed in miles per hour times one minus overlap, divided by 8.25. The time to complete the work is plot area divided by area per hour.", "Overlap is entered as a percent because real passes usually cover part of the previous pass. A higher overlap lowers effective coverage and increases the time required for the same plot area."] },
    { id: "other-useful-tools-for-agriculture-and-gardening", heading: "Other useful tools for agriculture and gardening", paragraphs: ["This estimate is useful for mowing, plowing, seeding, spraying, and similar field work where tool width and travel speed determine capacity.", "For planning, test a conservative speed and a higher overlap value. That gives a more practical schedule when turns, refills, obstacles, terrain, and setup time reduce the actual work rate."] }
  ];
  if (item.slug === "allele-frequency-calculator") return [
    { id: "what-is-allele-frequency", heading: "What is allele frequency?", paragraphs: ["Allele frequency describes how common a gene variant is within a population. In this calculator, the focus is a recessive-disease model where the observed disease frequency is used to estimate the mutant allele frequency.", "The result is a population-level estimate. It should not be treated as a personal diagnostic result or a substitute for genetic counseling."] },
    { id: "how-to-use-the-allele-frequency-calculator", heading: "How to use the allele frequency calculator?", paragraphs: ["Choose whether disease occurrence is entered as a proportion or a percentage, then enter the occurrence value. The calculator estimates the healthy allele frequency p, mutant allele frequency q, and carrier frequency 2pq.", "The occurrence value should represent the same population you want to analyze. Mixing data from different populations, disease definitions, or screening methods can distort the estimate."] },
    { id: "how-to-calculate-allele-frequency", heading: "How to calculate allele frequency?", paragraphs: ["For a recessive disease under Hardy-Weinberg assumptions, disease frequency is q squared. The mutant allele frequency q is the square root of that disease frequency, and the healthy allele frequency p is one minus q.", "Carrier frequency is 2pq. The calculator also reports the reciprocal carrier frequency so the result can be read as an approximate one-in-N value."] },
    { id: "what-is-the-hardy-weinberg-equation", heading: "What is the Hardy-Weinberg equation?", paragraphs: ["The Hardy-Weinberg equation is p squared plus 2pq plus q squared equals 1. It describes expected genotype frequencies when mating is random and the population is not affected by selection, mutation, migration, or genetic drift.", "Real populations may not meet those assumptions exactly. Use the output as a model-based estimate and verify important interpretations with appropriate genetics expertise."] }
  ];
  if (item.slug === "animal-mortality-rate-calculator") return [
    { id: "what-is-the-mortality-rate-or-animal-death-rate-animal-mortality-definition", heading: "What is the mortality rate, or animal death rate? Animal mortality definition", paragraphs: ["Animal mortality rate measures deaths against the animals available during the period. It is used for farms, shelters, research groups, and veterinary records when the population changes over time.", "The calculator follows a stock-flow approach: opening stock plus newborns gives available stock, and deaths are inferred after subtracting sold animals and closing stock."] },
    { id: "how-to-calculate-mortality-rate-cumulative-mortality-and-case-mortality", heading: "How to calculate mortality rate, cumulative mortality, and case mortality", paragraphs: ["Available stock equals opening stock plus number of newborns. Number of deaths equals available stock minus animals sold and closing stock.", "Mortality rate equals deaths divided by available stock. Cumulative mortality is shown with the same available-stock denominator so it is directly comparable with the mortality rate. Case mortality equals deaths from disease divided by disease cases."], bullets: ["Available stock = opening stock + newborns.", "Deaths = available stock - animals sold - closing stock.", "Cumulative mortality = deaths / available stock.", "Case mortality = disease deaths / disease cases."] },
    { id: "example-calculating-and-translating-the-result-of-mortality-measures", heading: "Example: Calculating and translating the result of mortality measures", paragraphs: ["Suppose the opening stock is 100 animals, 20 are born, 10 are sold, and 105 remain at the end. Available stock is 120 and deaths are 5.", "The mortality rate is 5 / 120, or about 4.17%. If there are 12 disease cases and 3 disease deaths, case mortality is 25%."] },
    { id: "factors-influencing-animal-health-and-animal-mortality", heading: "Factors influencing animal health and animal mortality", paragraphs: ["Mortality can be affected by age mix, nutrition, housing, weather, transport stress, vaccination status, biosecurity, disease pressure, and treatment timing.", "Recordkeeping also matters. Missing births, sales, transfers, or deaths can make the calculated rates look better or worse than the real outcome."] },
    { id: "problems-of-the-mortality-rate-parameter", heading: "Problems of the mortality rate parameter", paragraphs: ["Mortality rate is useful for screening and comparison, but it does not identify cause of death or prove that one management change caused the result.", "Use the output with clinical notes, necropsy results, disease testing, age groups, and management history before making veterinary or operational decisions."] }
  ];
  if (item.slug === "bird-age-calculator") return [
    { id: "bird-years-to-human-years", heading: "Bird years to human years", paragraphs: ["Bird age is compared with human age by scaling the bird's age against the average lifespan for the selected species.", "The proportional relationship is human age equals bird age multiplied by human life expectancy and divided by average bird lifespan."] },
    { id: "how-long-do-pet-birds-live-the-average-lifespan-of-pet-birds", heading: "How long do pet birds live? The average lifespan of pet birds", paragraphs: ["Small pet birds often have shorter average lifespans than larger parrots, but care quality matters. Species lifespans are estimates and can vary by care, breed, diet, and health. The calculator includes species assumptions for budgies, cockatiels, lovebirds, zebra finches, canaries, African grey parrots, and conures.", "Use the custom lifespan option when you have a better estimate for the species, breed, or individual bird you are comparing."] },
    { id: "faqs", heading: "FAQs", paragraphs: ["The result is a lifespan-scaled comparison, not a veterinary assessment.", "Diet, housing, enrichment, genetics, disease history, and regular avian veterinary care can all change how old a bird behaves or how long it may live."] }
  ];
  if (item.slug === "bulb-spacing-calculator") return [
    { id: "a-bit-about-garden-bulbs", heading: "A bit about garden bulbs", paragraphs: ["Garden bulbs need enough space for roots, foliage, and flowers to develop without crowding. Recommended spacing varies by plant, so the calculator lets you pick a common bulb type or set a custom spacing.", "The border input reserves space around the edge of the bed before rows and plants per row are counted."] },
    { id: "how-to-use-the-bulb-spacing-calculator", heading: "How to use the bulb spacing calculator", paragraphs: ["Choose a rectangular or triangular planting grid, enter the bed length, width, and border offset, then select the bulb type.", "Rectangular grids multiply rows by plants per row. Triangular grids offset every other row and use about 0.866 times the plant spacing between rows."] },
    { id: "what-bulbs-to-plant-in-fall", heading: "What bulbs to plant in fall?", paragraphs: ["Fall-planted bulbs commonly include tulips, daffodils, crocus, hyacinths, alliums, muscari, and snowdrops.", "Planting depth, climate, drainage, and chilling needs still matter beyond spacing."] },
    { id: "what-bulbs-to-plant-in-spring", heading: "What bulbs to plant in spring?", paragraphs: ["Spring planting often suits tender bulbs and summer-flowering plants in cold climates.", "Check the variety's mature spread and local frost timing before finalizing the bed layout."] },
    { id: "faqs", heading: "FAQs", paragraphs: ["The count is an estimate for a rectangular bed. Irregular edges, paths, existing plants, and decorative clusters can reduce the practical number of bulbs you should buy.", "When the design is decorative, buy a small buffer and place bulbs by visual spacing rather than relying only on the exact computed count."] }
  ];
  if (item.slug === "area-converter") return [
    { id: "area-converter", heading: "Area converter", paragraphs: ["The area converter translates one surface measurement into square meters, square feet, metric area units, imperial area units, and other reference units.", "Enter any area value and choose its unit. The remaining fields update from the same base area so the conversion can be checked across several unit systems at once."] },
    { id: "how-to-convert-m-to-ft", heading: "How to convert m² to ft²?", paragraphs: ["One square meter is about 10.7639 square feet. To convert from square meters to square feet, multiply the value by 10.7639.", "To convert square feet back to square meters, multiply by 0.09290304 or divide by 10.7639. Area conversions use squared length factors, not simple length factors."] },
    { id: "how-many-acres-are-in-a-hectare", heading: "How many acres are in a hectare?", paragraphs: ["One hectare equals about 2.47105 acres. One acre equals about 0.404686 hectares.", "These units are often used for land, farms, lots, and fields, so the converter keeps hectares and acres available together with square feet, square yards, and square meters."] },
    { id: "faqs", heading: "FAQs", paragraphs: ["Square units describe surface area. A length conversion such as meters to feet must be squared before it can be used for area.", "For practical estimates, keep enough decimal places when converting between very small and very large area units."] }
  ];
  if (item.slug === "grass-seed-calculator") return [
    { id: "how-to-use-the-grass-seed-calculator", heading: "How to use the grass seed calculator?", paragraphs: ["Choose the lawn shape, then enter the dimensions for that shape. Rectangles use width and length, circles use radius, ellipses use full lawn length and full lawn width, and triangles use base and height.", "Enter the grass seed coverage rate from the seed label. The calculator estimates the area and seed quantity for the selected shape."] },
    { id: "using-the-grass-seed-calculator-example", heading: "Using the grass seed calculator - example", paragraphs: ["For a rectangular lawn that is 10 m wide and 10 m long, the area is 100 m².", "If the seed coverage rate is 2.5 kg per 1000 m², the required seed is 100 x 2.5 / 1000 = 0.25 kg."] },
    { id: "what-is-the-coverage-rate", heading: "What is the coverage rate?", paragraphs: ["Coverage rate is the amount of seed recommended for a known lawn area. It can differ for new lawns, overseeding, grass variety, climate, and soil conditions.", "Use the rate printed on the seed package when available, and consider buying a small buffer for uneven spreading or irregular lawn edges."] }
  ];
  if (item.slug === "iv-flow-rate" || item.slug === "iv-flow-rate-calculator") return [
    { id: "what-is-the-iv-flow-rate", heading: "What is the IV flow rate?", paragraphs: ["IV flow rate is the infusion volume delivered per unit of time, commonly displayed as mL/hr.", "Use the result as a reference only. Always verify IV rates with clinical protocol or a qualified healthcare professional."] },
    { id: "iv-flow-rate-formula", heading: "IV flow rate formula", paragraphs: ["The pump-rate formula is IV flow rate = IV volume / infusion time in hours.", "When time is entered in minutes, the calculator converts minutes to hours before calculating the mL/hr result."] },
    { id: "how-to-calculate-the-iv-flow-rate", heading: "How to calculate the IV flow rate", paragraphs: ["Enter the IV volume, then choose whether the infusion time is in hours, minutes, or hours plus minutes.", "The calculator shows a dash until enough valid information is available. Zero volume, zero time, and division by zero are rejected instead of producing a misleading result."] },
    { id: "iv-drip-rate-calculations", heading: "IV drip rate calculations", paragraphs: ["Drip-rate mode estimates drops per minute from the IV volume, infusion time, and drop factor.", "The drip-rate formula is drops/min = volume x drop factor / infusion time in minutes. Enter the drop factor in drops per mL when using this mode."] }
  ];
  if (item.slug === "annealing-temperature-calculator") return [
    { id: "an-introduction-to-the-polymerase-chain-reaction", heading: "An introduction to the polymerase chain reaction", paragraphs: ["Polymerase chain reaction, or PCR, is a lab method that amplifies a selected DNA sequence through repeated temperature cycles.", "The annealing temperature controls how primers bind to the template, so it is one of the main settings adjusted when building or troubleshooting a PCR protocol."] },
    { id: "a-brief-overview-of-dna-structure", heading: "A brief overview of DNA structure", paragraphs: ["DNA is made from paired bases on complementary strands. The strength of those base interactions affects melting temperature and primer binding.", "Because primer and target/product stability both matter, the calculator uses both melting temperatures rather than only a primer sequence count."] },
    { id: "a-really-brief-explanation-of-dna-replication", heading: "A really brief explanation of DNA replication", paragraphs: ["DNA replication begins when primers bind to the template and polymerase extends them into a new strand.", "PCR repeats that process in a controlled machine, cycling between strand separation, primer annealing, and extension."] },
    { id: "what-is-pcr", heading: "What is PCR?", paragraphs: ["PCR is used to copy DNA for research, diagnostics, cloning, sequencing preparation, and many other molecular biology workflows.", "A good annealing temperature helps balance yield and specificity: too low may produce nonspecific products, while too high may reduce primer binding."] },
    { id: "the-ingredients-of-pcr", heading: "The ingredients of PCR", paragraphs: ["A PCR reaction typically contains template DNA, forward and reverse primers, nucleotides, polymerase, buffer, magnesium, and water.", "Primer melting temperature, target/product melting temperature, reagent chemistry, and salt conditions all influence the practical annealing temperature."] },
    { id: "the-steps-of-a-pcr-cycle", heading: "The steps of a PCR cycle", paragraphs: ["A cycle usually starts with denaturation, where the DNA strands separate. The reaction then cools for primer annealing and warms again for extension.", "The annealing step is where this calculator is most useful, because it gives a starting temperature for primer binding."] },
    { id: "what-is-the-pcr-annealing-temperature", heading: "What is the PCR annealing temperature?", paragraphs: ["PCR annealing temperature is the temperature used while primers bind to the target DNA. It is usually lower than the primer melting temperature.", "This calculator estimates annealing temperature from primer and product melting temperatures using the formula Ta = 0.3 x primer Tm + 0.7 x product Tm - 14.9."] },
    { id: "how-to-use-our-pcr-annealing-temperature-calculator", heading: "How to use our PCR annealing temperature calculator", paragraphs: ["Enter the primer melting temperature and the target/product melting temperature in degrees Celsius. The result field returns the estimated annealing temperature.", "Use consistent melting-temperature assumptions. Values below 40 °C are unusual for many PCR workflows, so the calculator shows a warning when the annealing temperature or entered melting temperatures look unusually low."] },
    { id: "now-what", heading: "Now what?", paragraphs: ["Treat the result as a starting point for experimental optimization. Gradient PCR can test nearby temperatures when specificity or yield is uncertain.", "If the reaction fails, review primer design, magnesium concentration, template quality, polymerase recommendations, and cycle timing before changing only the annealing temperature."] },
    { id: "faqs", heading: "FAQs", paragraphs: ["The calculator does not design primers or verify target specificity. It only estimates an annealing temperature from the two melting temperatures you enter.", "If primer dimers or nonspecific bands appear, raise the annealing temperature or redesign primers as appropriate for the assay."] }
  ];
  if (item.slug === "basal-area-calculator") return [
    { id: "what-is-basal-area", heading: "What is basal area?", paragraphs: ["Basal area is the cross-sectional area of a tree stem measured at breast height. Foresters use it to describe how much of a stand is occupied by tree trunks, which helps compare density across plots.", "For one tree, the calculator converts diameter at breast height into a circular stem area. For multiple trees, it adds the tree areas and reports the stand density for the measured plot."] },
    { id: "how-to-calculate-basal-area", heading: "How to calculate basal area", paragraphs: ["The single-tree formula is basal area = pi x (DBH / 2)^2. When DBH is entered in inches, the calculator converts square inches to square feet for the displayed result.", "For a plot with several trees, calculate each tree's basal area from its DBH and add those values. The total describes the measured trees before any per-acre scaling is applied."] },
    { id: "how-do-you-calculate-basal-area-per-acre", heading: "How do you calculate basal area per acre?", paragraphs: ["Basal area per acre equals the summed basal area of the measured trees divided by the plot area in acres. A half-acre plot is therefore doubled to estimate the per-acre value.", "This value is a stand-level density estimate. It is most meaningful when the measured area and tree list represent the stand you want to evaluate."] },
    { id: "how-to-use-the-basal-area-calculator", heading: "How to use the basal area calculator", paragraphs: ["Choose whether you are calculating one tree or more than one tree. For one tree, enter the diameter at breast height and read the basal area result.", "For multiple trees, enter DBH values for up to 50 trees and the area covered by those trees. The calculator reports the counted trees, the summed basal area, and basal area per acre."] },
    { id: "faqs", heading: "FAQs", paragraphs: ["Diameter at breast height is normally measured at a standard height on the tree trunk. Keep the same DBH convention across all trees in a stand comparison.", "Basal area is not the same as canopy cover or timber volume. It is a compact way to summarize stem density, so field sampling choices strongly affect the result."] }
  ];
  if (item.slug === "benadryl-dosage-for-dogs-calculator") return [
    { id: "can-you-give-a-dog-benadryl", heading: "Can you give a dog Benadryl?", paragraphs: ["Some veterinarians use diphenhydramine, commonly sold as Benadryl, for dogs in specific situations. The dose should still be confirmed with a veterinarian, especially for small dogs, puppies, pregnant dogs, older dogs, or dogs taking other medicine.", "Do not use combination cold, sinus, decongestant, alcohol-containing, or xylitol-containing products. The calculator only estimates diphenhydramine amount from body weight and does not replace veterinary instructions."] },
    { id: "what-is-benadryl-used-for-in-dogs", heading: "What is Benadryl used for in dogs?", paragraphs: ["Diphenhydramine may be discussed for allergy symptoms, mild itching, motion sickness, or reactions where a veterinarian recommends an antihistamine. The appropriate choice depends on the cause of the symptoms.", "Severe swelling, breathing problems, collapse, repeated vomiting, or suspected toxin exposure needs urgent veterinary care instead of a home dosage estimate."] },
    { id: "how-much-benadryl-can-i-give-to-my-dog", heading: "How much Benadryl can I give to my dog?", paragraphs: ["Enter your dog's weight to estimate the dosage by weight. The calculator also converts that amount into common 25 mg tablets, 12.5 mg chewable tablets, and liquid labeled 12.5 mg per 5 mL.", "Rounding matters because commercial forms come in fixed strengths. Use the result as a conversation aid and follow the exact product, frequency, and maximum daily dose recommended by your veterinarian."] },
    { id: "faqs", heading: "FAQs", paragraphs: ["The liquid result assumes a concentration of 12.5 mg per 5 mL. If your bottle has a different concentration, the milliliter result will not apply.", "A zero or negative weight is rejected because dosage must be based on a real body weight. When in doubt, weigh the dog and ask a veterinary professional before giving medication."] }
  ];
  if (item.slug === "529-calculator") return [
    { id: "the-529-account-what-is-a-529-plan", heading: "The 529 account - What is a 529 plan?", paragraphs: ["A 529 plan is a tax-advantaged education savings account used to prepare for future qualified education costs. Families typically use it to invest over many years before college, trade school, or another eligible program begins.", "This calculator estimates how much money may be needed by projecting school costs with inflation, growing current savings, and spreading the remaining funding need across monthly contributions."] },
    { id: "types-of-529-savings-plan", heading: "Types of 529 savings plan", paragraphs: ["The two common categories are education savings plans and prepaid tuition plans. Education savings plans work like investment accounts, while prepaid tuition plans buy future eligible tuition credits under a program's rules.", "The calculator is designed for the savings-plan workflow because it uses investment return, current savings, future costs, and monthly contributions. It does not model state-specific prepaid tuition contracts."] },
    { id: "what-are-qualified-education-expenses", heading: "What are qualified education expenses?", paragraphs: ["Qualified expenses commonly include tuition, required fees, books, supplies, some computer costs, and eligible room and board for students enrolled at least half time. Some K-12 tuition and apprenticeship expenses may also qualify under current rules.", "Withdrawals used for non-qualified expenses can create taxes and penalties. Verify the exact rules for the beneficiary, school, state tax treatment, and timing before relying on a withdrawal plan."] },
    { id: "how-does-a-529-plan-work", heading: "How does a 529 plan work?", paragraphs: ["You contribute after-tax money to the account, invest it, and use qualified withdrawals for education expenses. Investment gains can be tax-free when withdrawals meet the qualified expense rules.", "The calculator uses the student's current age and school starting age to estimate the first school year. It then inflates each school year's annual cost, grows the initial investment, and calculates the monthly deposit needed to cover the projected gap."] },
    { id: "how-to-use-the-529-calculator-and-select-the-best-529-plan", heading: "How to use the 529 calculator and select the best 529 plan?", paragraphs: ["Enter currency first, then the student's current age, expected school start age, number of school years, current annual cost, cost inflation, initial investment, and expected annual investment return. Enable custom years when the deposit period differs from the automatic age-based period.", "The comparison section lets you set a tax bracket so the result can show an equivalent taxable-account contribution. That is a simplified comparison; fees, state deductions, investment choice, and withdrawal rules still matter when selecting a plan."] },
    { id: "how-to-calculate-college-savings-529-fund-example", heading: "How to calculate college savings? 529 fund example", paragraphs: ["Suppose a student is 10, starts school at 18, attends for 4 years, and today's annual cost is $25,000. With 4% cost inflation, the calculator estimates each annual cost at the future year when it is paid.", "If the account already has $10,000 and earns 6% per year, that starting amount is grown over the deposit period. The remaining projected need is converted into a monthly contribution using the same monthly return assumption."] },
    { id: "how-much-money-should-i-invest-in-a-529-plan", heading: "How much money should I invest in a 529 plan?", paragraphs: ["The monthly contribution is a planning target, not a guarantee. Increasing the contribution can help create a buffer for higher inflation, lower returns, fees, housing costs, or extra school years.", "A conservative plan often tests several scenarios: lower investment return, higher annual cost inflation, different school lengths, and a smaller current balance. Review those scenarios before setting an automatic contribution."] },
    { id: "is-there-any-reason-i-shouldnt-start-a-529-college-savings-plan", heading: "Is there any reason I shouldn't start a 529 college savings plan?", paragraphs: ["A 529 plan can be less flexible than a taxable account if the beneficiary does not use the money for qualified education expenses. Investment risk also matters because balances can fall before tuition is due.", "Before committing, compare plan fees, state tax benefits, investment menus, beneficiary-change rules, financial-aid effects, and alternatives such as Roth IRA contributions, taxable savings, scholarships, or direct tuition payments."] },
    { id: "faqs", heading: "FAQs", paragraphs: ["The calculator assumes monthly contributions and a constant annual return converted to a monthly rate. Real investment returns vary by year.", "Currency changes the display symbol only; it does not convert school costs or investment balances between currencies."] }
  ];
  if (item.slug === "altman-z-score-calculator") return [
    { id: "what-is-altman-z-score", heading: "What is Altman Z-Score?", paragraphs: ["Altman Z-Score is a financial distress screening model that combines several accounting and market measures into one score. It is often used as a quick bankruptcy-risk indicator for public manufacturing-style companies.", "The score combines working capital, retained earnings, EBIT, market value of equity, liabilities, sales, and total assets. It should be reviewed with current filings, cash flow, debt maturity, industry context, and qualitative risk factors."] },
    { id: "how-to-calculate-altman-z-score-the-altman-z-score-formula", heading: "How to calculate Altman Z-Score? The Altman Z-Score formula", paragraphs: ["The classic formula is Z = 1.2 x working capital/assets + 1.4 x retained earnings/assets + 3.3 x EBIT/assets + 0.6 x market value of equity/liabilities + sales/assets.", "This calculator can derive net working capital from accounts receivable, inventory, and accounts payable; market value of equity from shares and share price; and retained earnings from net income minus dividends. You can then review each ratio used in the final score."], bullets: ["Net working capital = accounts receivable + inventory - accounts payable.", "Market value of equity = shares outstanding x share price.", "Retained earnings estimate = net income - dividend per share x shares outstanding."] },
    { id: "how-to-interpret-the-altman-z-score", heading: "How to interpret the Altman Z-Score?", paragraphs: ["A score above 2.99 is commonly treated as a safe zone, 1.81 to 2.99 as a gray zone, and below 1.81 as a distress zone. These thresholds are screening bands, not certainties.", "Use the result to identify scenarios that deserve deeper review. Asset quality, liquidity, refinancing risk, accounting changes, one-time gains, cyclical revenue, and industry differences can all change the real credit picture."] },
    { id: "faqs", heading: "FAQs", paragraphs: ["A negative Altman Z-Score can occur when profitability, working capital, or retained earnings are weak relative to assets and liabilities. It usually calls for deeper review rather than an automatic conclusion.", "The original public manufacturing formula is not ideal for every company. Private firms, banks, insurers, startups, and asset-light businesses may need different credit models."] }
  ];
  if (item.slug === "403b-calculator") return [
    { id: "what-is-a-403b-plan", heading: "What is a 403(b) plan?", paragraphs: ["A 403(b) plan is a workplace retirement savings plan commonly offered by public schools, universities, hospitals, churches, and other tax-exempt organizations. Employees can contribute part of their salary, and some employers add matching or non-elective contributions.", "The account is designed for long-term retirement saving. Contributions, investment growth, employer contributions, fees, and withdrawal rules all affect the final balance, so the calculator focuses on the inputs that drive the projection rather than treating a 403(b) as a simple savings account."] },
    { id: "how-does-a-403b-work", heading: "How does a 403(b) work?", paragraphs: ["The employee chooses a contribution rate or annual contribution, and the employer may contribute a separate percentage or dollar amount. Those contributions are invested over time, and investment returns compound until retirement.", "This calculator projects the balance year by year. It starts with current salary, contribution age, retirement age, current balance, expected return, salary growth, and employer contribution, then estimates the future value of those contributions and the investment return created by compounding."] },
    { id: "how-to-use-the-403b-calculator-for-your-403b-retirement-plan", heading: "How to use the 403(b) calculator for your 403(b) retirement plan", paragraphs: ["Choose what you would like to know: the initial balance required, the final 403(b) balance, the salary needed, the required contribution percentage, the retirement age, or the required rate of return. The visible fields change based on that choice so the final answer is not entered manually.", "Enter currency first for display, then complete the employee savings plan and employer contribution sections. Contribution percentage fields are percentages of salary. Annual contribution fields are calculated from salary and contribution percentage so users can see the dollar effect without typing the final answer."] },
    { id: "difference-between-401k-vs-403b-account", heading: "Difference between 401(k) vs 403(b) account", paragraphs: ["A 401(k) is usually offered by private-sector employers, while a 403(b) is typically offered by public schools and certain nonprofit or tax-exempt employers. Both are tax-advantaged retirement accounts and can include employee contributions, employer contributions, and investment growth.", "The practical differences usually come from plan provider, investment choices, fees, employer rules, and eligibility. When comparing plans, review contribution limits, matching formulas, vesting, administrative expenses, and whether Roth or pre-tax contributions are available."] },
    { id: "pros-and-cons-of-403b-plan", heading: "Pros and cons of 403(b) plan", paragraphs: ["The main benefit of a 403(b) is automated retirement saving through payroll deductions. Employer contributions and compound growth can materially increase the final balance over a long career.", "The tradeoffs are that investment options may be limited, fees may vary by plan provider, and early withdrawals can trigger taxes or penalties. The calculator is useful for scenario planning, but actual retirement decisions should also consider plan documents, tax rules, and investment risk."] },
    { id: "403b-calculator-disclaimer", heading: "403(b) calculator disclaimer", paragraphs: ["This 403(b) calculator is an educational planning tool. It does not account for every tax rule, contribution limit, catch-up rule, vesting schedule, fund fee, market decline, withdrawal tax, employer matching cap, or plan-specific restriction.", "Use the result as a scenario estimate, not a guarantee. Confirm plan rules with your employer or plan administrator and consider professional financial advice before changing retirement contribution rates or investment strategy."] },
    { id: "faqs", heading: "FAQs", paragraphs: ["A higher contribution percentage usually increases the projected balance, but the exact effect depends on salary, salary growth, employer contribution, current balance, years until retirement, and investment return.", "If the calculator is solving for a missing value, that value is displayed as a result or read-only calculated field. Users should enter the assumptions they know and let the calculator solve the target value."] }
  ];
  if (item.slug === "arm-mortgage-calculator" || item.slug === "10-1-arm-calculator") return [
    { id: "what-is-an-adjustable-rate-mortgage-arm", heading: "What is an adjustable-rate mortgage (ARM)?", paragraphs: ["An adjustable-rate mortgage is a home loan with an interest rate that can change after an initial fixed period. A 10/1 ARM keeps the starting rate for ten years, then typically adjusts once per year according to the contract rules.", "The lower starting rate can reduce early payments, but the borrower accepts future rate uncertainty. Caps, floors, adjustment frequency, and lender fees should be reviewed before comparing the ARM with a fixed-rate mortgage."] },
    { id: "how-does-an-adjustable-rate-mortgage-work", heading: "How does an adjustable-rate mortgage work?", paragraphs: ["The calculator starts with the mortgage balance, term, beginning interest rate, compounding frequency, points, up-front fee, and annual fee. It then estimates the first monthly payment and a later payment after rate adjustments.", "Adjustment assumptions can be entered as a periodic expected adjustment or as an expected interest rate at the last period. The result is an estimate of payment behavior, paid interest, added costs, APR, and total payments."] },
    { id: "what-are-the-four-types-of-caps-that-affect-adjustable-rate-mortgages", heading: "What are the four types of caps that affect adjustable-rate mortgages?", paragraphs: ["ARM contracts may include an initial adjustment cap, a periodic cap, a lifetime cap, and an interest-rate floor. These limits control how far the rate may move when the fixed period ends and during later adjustments.", "The calculator exposes a rate cap and floor so scenarios stay within the range you want to test. Use contract-specific caps when available, because small cap changes can materially change the estimated last payment."] },
    { id: "what-is-an-advantage-of-an-adjustable-rate-mortgage-adjustable-rate-mortgage-pros-and-cons", heading: "What is an advantage of an adjustable-rate mortgage? - Adjustable rate mortgage pros and cons", paragraphs: ["The main advantage is a lower initial payment when the starting ARM rate is below a fixed-rate quote. That can help a borrower who expects to sell, refinance, or pay down the loan before the rate adjusts.", "The disadvantage is payment risk. If rates rise after the fixed period, the payment can increase and the total cost can become higher than expected. Use the cap, floor, and adjustment fields to test realistic high-payment cases."] },
    { id: "what-are-the-common-types-of-adjustable-rate-mortgages", heading: "What are the common types of adjustable rate mortgages?", paragraphs: ["Common ARM types include 3/1, 5/1, 7/1, and 10/1. The first number is the number of fixed-rate years; the second number describes the adjustment interval after that period.", "A 10/1 ARM is usually more stable than a 5/1 ARM during the first decade, but the starting rate may be higher. Compare first payment, last estimated payment, and total payments rather than only the advertised rate."] },
    { id: "how-to-use-the-arm-mortgage-calculator", heading: "How to use the ARM mortgage calculator", paragraphs: ["Enter currency first, then mortgage balance, term, beginning rate, compounding frequency, points, up-front fee, annual fee, ARM type, and adjustment assumptions. Keep all interest-rate fields as annual percentages.", "If you choose expected adjustment, the calculator increases the rate by that periodic amount until the cap is reached. If you choose expected interest rate at the last period, the calculator uses that rate subject to the cap and floor."] },
    { id: "disclaimer", heading: "Disclaimer", paragraphs: ["This calculator is a planning tool, not a loan disclosure. Real ARM contracts can include index margins, reset dates, teaser-rate rules, escrow changes, taxes, insurance, prepayment assumptions, and lender fees not modeled here.", "Use lender documents and professional advice before making a mortgage decision. The output should be treated as a scenario comparison, not a guarantee of future payment or APR."] },
    { id: "faqs", heading: "FAQs", paragraphs: ["A 10/1 ARM keeps its starting rate for ten years and then adjusts periodically. It may be useful when the borrower expects to move or refinance before adjustment risk becomes important.", "The first payment is not the whole story. Review the last estimated payment, total interest, additional costs, and total payments to understand the risk of the adjustable-rate structure."] }
  ];
  if (item.slug === "12-hour-shift-calculator") return [
    { id: "how-to-use-the-12-hour-shift-pay-calculator", heading: "How to use the 12-hour shift pay calculator?", paragraphs: ["Enter the regular hourly wage, overtime hourly wage, and the number of regular hours in the 12-hour shift. The calculator treats the remaining hours as overtime.", "For example, if a shift has 8 regular hours and 4 overtime hours, daily pay equals regular wage x 8 plus overtime wage x 4. Currency only controls display; it does not convert exchange rates."] },
    { id: "results-of-overtime-pay-calculator", heading: "Results of overtime pay calculator", paragraphs: ["The result card shows pay per shift, week, average month, year, and average paid hourly rate. Weekly and annual totals use the paid shifts per week and paid weeks per year that you enter; the calculator does not assume five 12-hour shifts.", "Average wage per hour divides total shift pay by 12 paid hours. If part of the shift is an unpaid break, reduce paid regular or overtime hours according to the payroll rules that apply to you."] },
    { id: "other-tools-that-might-be-useful-for-you", heading: "Other tools that might be useful for you", paragraphs: ["Use this calculator with paycheck, salary, hourly wage, and overtime calculators when comparing schedules or estimating take-home pay. For payroll, confirm overtime rules, breaks, premiums, taxes, and deductions in your jurisdiction.", "Employers and contractors can use the result for rough budgeting, but final payroll should follow local labor law and employment agreements."] }
  ];
  if (item.slug === "28-36-rule-calculator") return [
    { id: "what-is-the-2836-rule-of-debt-ratio", heading: "What is the 28/36 rule of debt ratio?", paragraphs: ["The 28/36 rule compares monthly housing costs and total monthly debt with gross monthly income. The front-end ratio checks housing affordability, while the back-end ratio checks the broader debt burden.", "It is a screening rule, not an approval guarantee. Lenders may use different limits depending on credit profile, loan program, reserves, property taxes, insurance, and local underwriting standards."] },
    { id: "2836-rule-formula", heading: "28/36 rule formula", paragraphs: ["Front-end ratio = housing costs / income x 100. Back-end ratio = total debt / income x 100.", "Housing costs may be entered directly or built from individual housing expenses. When itemized expenses are enabled, the calculator adds principal loan amount, loan interest, property tax, and insurance before calculating the front-end ratio."], bullets: ["Housing costs are compared with income for the 28% rule.", "Housing costs plus other debts are compared with income for the 36% rule.", "Use monthly amounts for income, housing costs, and debt payments."] },
    { id: "how-to-calculate-2836-mortgage-rule-an-example", heading: "How to calculate 28/36 mortgage rule - an example", paragraphs: ["If monthly income is $5,000 and housing costs are $1,400, the front-end ratio is 28%. If other monthly debts are $400, total debt is $1,800 and the back-end ratio is 36%.", "A result at or below both benchmarks suggests the scenario fits the conventional 28/36 guideline. A higher result does not automatically make the mortgage impossible, but it should trigger a closer review of affordability and lender rules."] },
    { id: "what-price-house-can-i-afford", heading: "What price house can I afford?", paragraphs: ["The calculator does not convert a debt ratio into a home price by itself because the affordable price depends on down payment, rate, term, property tax, insurance, HOA fees, and lender rules.", "Use the housing-cost estimate as a monthly affordability checkpoint, then test the same assumptions in a mortgage calculator to translate the payment into a possible purchase price."] }
  ];
  if (item.slug === "ceiling-function-calculator") return [
    { id: "ceiling-function-in-math", heading: "Ceiling function in math", paragraphs: ["The ceiling function returns the smallest integer that is greater than or equal to x. It is useful whenever a fractional result must be rounded upward to a whole count.", "Examples include calculating the number of packages, groups, payment periods, or containers needed when a partial unit still requires a full unit."] },
    { id: "examples-of-ceiling-function-computation", heading: "Examples of ceiling function computation", paragraphs: ["For positive values, ceil(2.4) = 3 and ceil(7) = 7. For negative values, ceil(-2.4) = -2 because -2 is greater than -2.4 and is the nearest integer above it.", "The key rule is not simply adding one. If x is already an integer, the ceiling result is the same integer."], bullets: ["ceil(0.2) = 1", "ceil(3) = 3", "ceil(-1.8) = -1"] },
    { id: "graph-of-the-ceiling-function", heading: "Graph of the ceiling function", paragraphs: ["The graph of the ceiling function is a step graph. It stays flat between integers and jumps at each integer boundary.", "Each interval maps to the next integer at or above every value in that interval."] }
  ];
  if (item.slug === "floor-function-calculator") return [
    { id: "what-is-the-floor-function-in-math", heading: "What is the floor function in math?", paragraphs: ["The floor function returns the greatest integer that is less than or equal to x. It is commonly used when a fractional result must be rounded down to a whole number.", "For example, floor(4.9) = 4 because 4 is the largest integer not greater than 4.9."] },
    { id: "properties-of-floor-function", heading: "Properties of floor function", paragraphs: ["If x is already an integer, floor(x) equals x. If x has a decimal part, the result is the integer below it.", "For negative numbers, rounding down moves farther from zero. That means floor(-2.4) = -3, not -2."], bullets: ["floor(0.9) = 0", "floor(3) = 3", "floor(-1.2) = -2"] },
    { id: "graph-of-the-floor-function", heading: "Graph of the floor function", paragraphs: ["The floor function graph is a step graph. The output remains constant across each interval between consecutive integers.", "The graph jumps at integer boundaries because the greatest integer less than or equal to x changes at those points."] }
  ];
  if (item.slug === "floor-division-calculator") return [
    { id: "what-is-floor-division", heading: "What is floor division?", paragraphs: ["Floor division divides one number by another and returns the greatest integer less than or equal to the exact quotient. It is different from ordinary division because the answer is intentionally converted to a whole-number quotient.", "This is useful whenever partial groups cannot be counted as complete groups. If 10 items are divided into groups of 3, floor division returns 3 complete groups, with 1 item remaining."] },
    { id: "how-to-perform-floor-division", heading: "How to perform floor division", paragraphs: ["Start with the dividend, divide it by the divisor, and then apply the floor function to the exact quotient. The calculator also reports the remainder so you can verify what is left after the complete groups are counted.", "The divisor must be nonzero. When negative values are used, remember that floor rounding moves toward the lower integer, not necessarily toward zero."], bullets: ["10 divided by 3 gives 3.333..., so floor division is 3.", "12 divided by 4 gives 3 exactly, so the remainder is 0.", "-10 divided by 3 gives -3.333..., so floor division is -4."] },
    { id: "floor-division-examples-in-real-life", heading: "Floor division examples in real life", paragraphs: ["Floor division appears in packaging, scheduling, logistics, coding, and batch planning. It answers questions such as how many full boxes can be filled, how many full teams can be formed, or how many complete cycles fit into a time window.", "Use the remainder with the quotient. The quotient gives the count of complete units, while the remainder tells you whether another partial unit, leftover quantity, or separate handling step is needed."] },
    { id: "floor-division-calculator-formula", heading: "Floor division calculator formula", paragraphs: ["The quotient is calculated as floor(dividend / divisor). The remainder is calculated as dividend - divisor x floor(dividend / divisor).", "For the example 10 and 3, the quotient is floor(10 / 3) = 3. The remainder is 10 - 3 x 3 = 1. These two values satisfy dividend = divisor x quotient + remainder."] },
    { id: "floor-division-in-python-and-other-languages", heading: "Floor division in Python and other languages", paragraphs: ["Programming languages may expose floor division through an operator or function. Python uses // for floor division, while other languages may use integer division or require an explicit floor() call.", "Be careful with negative numbers and decimals because language behavior can differ. If exact behavior matters, test known examples and confirm whether the language rounds down, truncates toward zero, or applies a different integer-division rule."] }
  ];
  if (item.slug === "fractional-exponent-calculator") return [
    { id: "fractional-exponents-with-the-numerator-equal-to-1", heading: "Fractional exponents with the numerator equal to 1", paragraphs: ["A fractional exponent with numerator 1 represents a root. The expression x^(1/2) means the square root of x, x^(1/3) means the cube root of x, and x^(1/d) means the d-th root of x.", "This is why fractional exponents connect powers and radicals. Instead of writing a radical sign, you can write the same operation as a power with a fractional exponent."] },
    { id: "fractional-exponents-with-a-numerator-different-from-1-any-fraction", heading: "Fractional exponents with a numerator different from 1 (any fraction)", paragraphs: ["For x^(n/d), the denominator describes the root and the numerator describes the power. You can calculate the d-th root of x first and then raise the result to n, or raise x to n first and then take the d-th root when the arithmetic is valid.", "For example, 16^(3/2) can be read as the square root of 16, then cubed. The square root is 4, and 4 cubed is 64."] },
    { id: "negative-and-fractional-exponents", heading: "Negative and fractional exponents", paragraphs: ["Negative exponents represent reciprocals, while fractional exponents represent roots. Combining them is possible, but it can make the interpretation less obvious, especially when the base is negative.", "This calculator keeps the base nonnegative so the result stays in the real-number workflow most users expect. For negative bases and fractional powers, complex-number rules may be required."] },
    { id: "fraction-exponent-calculator-how-to-use", heading: "Fraction exponent calculator - how to use", paragraphs: ["Enter the base x, numerator n, and denominator d. The calculator returns x raised to the power n divided by d and updates the result panel as the values change.", "The denominator cannot be zero because division by zero is undefined. The base must be nonnegative in this real-number calculator. If you need to solve for a missing exponent component, rearrange the equation with logarithms and verify the domain restrictions."] }
  ];
  if (item.slug === "fraction-to-decimal-calculator") return [
    { id: "how-to-use-the-fraction-to-decimal-converter", heading: "How to use the fraction to decimal converter", paragraphs: ["Choose whether the value is a simple fraction or a mixed number. Enter the numerator and denominator, and enter the whole number only when mixed-number mode is selected.", "Use the rounding selector to control the displayed decimal. If you choose a custom number of places, keep it between 0 and 16 decimal places."] },
    { id: "fractions-and-decimals-introduction", heading: "Fractions and decimals - introduction", paragraphs: ["A fraction represents division: numerator divided by denominator. A decimal is another way to write the same value using powers of ten.", "Some fractions terminate, such as 1/4 = 0.25. Others repeat, such as 1/3 = 0.333..., so rounding is often needed for display."] },
    { id: "how-to-convert-a-fraction-to-a-decimal-by-hand-the-first-method", heading: "How to convert a fraction to a decimal by hand - the first method", paragraphs: ["The direct method is long division. Divide the numerator by the denominator and continue until the decimal terminates or until you have enough decimal places.", "For mixed numbers, convert the fractional part and then add it to the whole number. For example, 2 7/8 becomes 2 + 0.875 = 2.875."] },
    { id: "how-to-turn-a-fraction-into-a-decimal-by-hand-the-second-method", heading: "How to turn a fraction into a decimal by hand - the second method", paragraphs: ["If the denominator can be changed into 10, 100, 1000, or another power of ten, multiply numerator and denominator by the same value. The numerator then maps directly to decimal places.", "For example, 3/4 can be rewritten as 75/100, so the decimal is 0.75."] },
    { id: "78-as-a-decimal-fraction-to-decimal-examples", heading: "7/8 as a decimal - fraction to decimal examples", paragraphs: ["The fraction 7/8 converts to 0.875 because 7 divided by 8 is 0.875. Rounded to two decimal places, it becomes 0.88.", "A mixed-number example is 2 7/8. The fractional part is 0.875, so the mixed number converts to 2.875."] }
  ];
  if (item.slug === "convert-fraction-to-percentage-calculator") return [
    { id: "fraction-to-percentage-method", heading: "Fraction to percentage method", paragraphs: ["A fraction can be converted into a percentage by dividing the numerator by the denominator and multiplying the result by 100.", "The calculator also includes the reverse direction. Enter a percentage to see the reduced fraction that represents the same value."] },
    { id: "fraction-to-percentage-formula", heading: "Fraction to percentage formula", paragraphs: ["The formula is percentage = numerator / denominator x 100. For example, 3 / 4 x 100 = 75%.", "For percentage to fraction, write the percentage over 100 and reduce it. For example, 75% becomes 75/100, which reduces to 3/4."] },
    { id: "faqs", heading: "FAQs", paragraphs: ["A denominator of zero is undefined, so it cannot be converted to a percentage. Percentages greater than 100% are valid and convert to improper fractions or mixed numbers.", "Negative fractions convert to negative percentages using the same formula. Keep numerator and denominator signs consistent with the value you intend to represent."] }
  ];
  if (item.slug === "decimal-to-fraction-calculator") return [
    { id: "why-is-it-helpful-to-convert-a-decimal-to-a-fraction", heading: "Why is it helpful to convert a decimal to a fraction?", paragraphs: ["Fractions often make exact values easier to read than rounded decimals. They are useful for measurements, recipes, ratios, dimensions, and school math because the relationship between numerator and denominator stays visible.", "A reduced fraction can also prevent rounding drift. For example, 1.25 is exactly 5/4, while a rounded decimal may hide whether the original value was exact or only an approximation."] },
    { id: "how-to-turn-a-decimal-into-a-fraction", heading: "How to turn a decimal into a fraction", paragraphs: ["For a terminating decimal, count the digits after the decimal point. Remove the decimal point, place the resulting integer over the matching power of ten, and reduce the fraction.", "For example, 0.75 has two decimal places, so it starts as 75/100. Reducing by 25 gives 3/4. The calculator performs this reduction automatically."] },
    { id: "how-to-convert-a-repeating-decimal-to-a-fraction", heading: "How to convert a repeating decimal to a fraction", paragraphs: ["A repeating decimal needs a slightly different setup because the repeating digits continue forever. Mark how many trailing digits repeat so the calculator can treat the value as repeating instead of as a rounded terminating decimal.", "For example, 1.222... becomes 11/9, not 61/50. The repeating-digits field tells the calculator which interpretation to use."] },
    { id: "how-to-use-decimal-to-fraction-calculator-fraction-converter-in-practice", heading: "How to use decimal to fraction calculator - fraction converter in practice", paragraphs: ["Enter the decimal value exactly as you want it converted. If the final decimal digits repeat, enter the count of repeating digits; otherwise leave the repeating-digits field at zero.", "The result panel shows the decimal entered, the reduced fraction, a mixed number when the value has a whole-number part, and the calculation line used to produce the result."] }
  ];
  if (item.slug === "decimal-to-percent-calculator") return [
    { id: "what-are-decimals-an-introduction", heading: "What are decimals? An introduction", paragraphs: ["A decimal writes a number using place values after a decimal point. Decimals are common in calculations, measurements, money, rates, and data entry because they work naturally with base-ten arithmetic.", "The decimal 0.75 means seventy-five hundredths, while 1.25 means one and twenty-five hundredths. Those same values can also be shown as percentages."] },
    { id: "what-are-percentages-an-introduction", heading: "What are percentages? An introduction", paragraphs: ["A percentage expresses a value per one hundred. It is a compact way to show shares, rates, increases, discounts, and comparisons.", "For example, 75% means 75 out of 100, which is the same value as the decimal 0.75."] },
    { id: "how-to-convert-decimal-to-percent-by-hand", heading: "How to convert decimal to percent by hand", paragraphs: ["Multiply the decimal by 100 and add the percent sign. Moving the decimal point two places to the right gives the same result.", "For example, 0.75 x 100 = 75%, and 1.25 x 100 = 125%."] },
    { id: "how-to-turn-a-decimal-into-a-percent-examples", heading: "How to turn a decimal into a percent - examples", paragraphs: ["The decimal 0.5 becomes 50%. The decimal 0.0125 becomes 1.25%. The decimal 2 becomes 200%.", "Values above 100% are valid when the decimal is greater than 1, because the value is more than one full whole."] },
    { id: "how-to-use-the-decimal-to-percentage-converter", heading: "How to use the decimal to percentage converter", paragraphs: ["Enter a decimal value to see the matching percentage. The result panel shows the decimal entered, the percentage, and the conversion row used to calculate it.", "This page is intentionally one way: decimal to percent. If you need the reverse direction, divide the percentage by 100 separately."] },
    { id: "how-to-convert-percent-to-a-decimal-by-hand", heading: "How to convert percent to a decimal by hand", paragraphs: ["Divide the percentage by 100 and remove the percent sign. This reverses the decimal-to-percent operation.", "For example, 12.5% divided by 100 equals 0.125."] },
    { id: "how-to-turn-a-percent-into-a-decimal-examples", heading: "How to turn a percent into a decimal - examples", paragraphs: ["50% becomes 0.5, 125% becomes 1.25, and 1.25% becomes 0.0125.", "The direction matters: decimal to percent multiplies by 100, while percent to decimal divides by 100."] },
    { id: "use-our-tool-as-a-percentage-to-decimal-converter", heading: "Use our tool as a percentage to decimal converter", paragraphs: ["For a percentage-to-decimal conversion, divide the percentage by 100. For example, 3% becomes 0.03.", "The editable calculator above remains focused on decimal-to-percent conversion so users do not confuse the direction of the calculation. This keeps classroom examples and quick checks easier to audit."] }
  ];
  if (item.slug === "degrees-of-freedom-calculator") return [
    { id: "what-are-degrees-of-freedom-definition", heading: "What are degrees of freedom? Definition", paragraphs: ["Degrees of freedom describe how many independent values can vary in a statistical calculation after constraints are applied. They are a core part of t-tests, chi-square tests, ANOVA, regression, and many other inferential methods.", "The exact value depends on the test design. A one-sample t-test uses a different formula from a chi-square table or an ANOVA model, so the calculator starts by asking for the test type."] },
    { id: "how-to-find-degrees-of-freedom-formulas", heading: "How to find degrees of freedom - formulas", paragraphs: ["For a one-sample t-test, degrees of freedom equal N - 1. For a two-sample t-test with equal variances, they equal N1 + N2 - 2.", "For a chi-square contingency table, degrees of freedom equal (rows - 1) x (columns - 1). For ANOVA, within-group degrees of freedom equal N - k, between-group degrees of freedom equal k - 1, and total degrees of freedom equal N - 1. Welch's unequal-variance t-test uses the Welch-Satterthwaite approximation and can produce a decimal value."] },
    { id: "example-how-to-calculate-degrees-of-freedom-by-hand", heading: "Example: How to calculate degrees of freedom by hand?", paragraphs: ["If a one-sample test has 11 observations, the degrees of freedom are 11 - 1 = 10. The single constraint is the sample mean estimated from the data.", "If a chi-square table has 3 rows and 4 columns, the degrees of freedom are (3 - 1) x (4 - 1) = 6. The row and column totals constrain how many table cells can vary freely."] },
    { id: "degrees-of-freedom-calculator", heading: "Degrees of freedom calculator", paragraphs: ["Choose the statistical test type, then fill only the fields relevant to that test. The result panel updates with the degrees of freedom and the formula branch used.", "Calculated degrees-of-freedom outputs are shown as results, not editable inputs. This avoids the common mistake of typing the final answer manually instead of entering sample sizes, rows, columns, groups, or variance values."] },
    { id: "faqs", heading: "FAQs", paragraphs: ["Why can Welch degrees of freedom be a decimal? Welch's method estimates degrees of freedom from two sample variances and sample sizes, so the approximation is not always a whole number.", "Can degrees of freedom be negative? No. If a formula creates a negative value, the inputs are not valid for that statistical test, such as having more ANOVA groups than observations."] }
  ];
  if (item.slug === "adr-calculator") return [
    { id: "what-is-the-average-daily-rate", heading: "What is the average daily rate?", paragraphs: ["Average daily rate, usually abbreviated ADR, is the average room revenue earned for each room sold during a period. Hotels, resorts, hostels, and other lodging businesses use it to track pricing performance without mixing the result with unsold inventory.", "ADR is a revenue metric rather than a complete profitability measure. It does not subtract housekeeping, staffing, utilities, commissions, or other operating costs, and it should be reviewed with occupancy and revenue per available room."] },
    { id: "average-daily-rate-calculator-how-to-calculate-adr", heading: "Average daily rate calculator - How to calculate ADR?", paragraphs: ["Enter rooms revenue earned and the number of rooms sold for the same period. The calculator divides room revenue by sold rooms: ADR = rooms revenue earned / number of rooms sold.", "The estimated ADR section provides a planning view. It divides average monthly room revenue by 30 days and by the number of rooms in the property. This assumes an even month and should be treated as a quick forecast rather than a booking-level projection."], bullets: ["Use room revenue only; exclude food, parking, spa, and other non-room sales.", "Count occupied rooms sold, not total rooms available.", "Keep revenue and room counts within the same reporting period."] },
    { id: "average-daily-rate-examples-using-the-adr-formulas", heading: "Average daily rate examples using the ADR formulas", paragraphs: ["Suppose a hotel earns $24,000 in room revenue after selling 160 room nights. Its ADR is $24,000 / 160 = $150 per sold room.", "For a planning example, a 40-room property expecting $180,000 in average monthly room revenue has an estimated ADR of $180,000 / 30 / 40 = $150. This simplified estimate effectively assumes every room contributes revenue every day, so a realistic forecast should also consider occupancy."], bullets: ["A higher room rate can raise ADR even when fewer rooms are sold.", "Discounting may lower ADR while improving occupancy and total revenue.", "Compare equivalent periods because weekends, holidays, and seasons can materially change demand."] },
    { id: "how-to-increase-your-adr", heading: "How to increase your ADR?", paragraphs: ["Properties can improve ADR through demand-based pricing, room upgrades, minimum-stay rules, direct-booking offers, and better segmentation of leisure, group, and corporate guests. The objective is not simply to charge more, but to sell the right room to the right guest at an appropriate rate.", "Monitor competitor rates and booking pace, but avoid copying prices without considering your location, room quality, reputation, amenities, cancellation terms, and channel costs."], bullets: ["Package added value instead of relying only on discounts.", "Use room-type and length-of-stay controls during high demand.", "Review channel commissions alongside the displayed room rate."] },
    { id: "importance-of-average-daily-rate-adr", heading: "Importance of average daily rate (ADR)", paragraphs: ["ADR helps managers evaluate pricing strategy, compare periods, prepare budgets, and identify whether revenue changes are being driven by rates or room volume. Owners and analysts also use it when comparing similar properties in the same market.", "A useful review combines ADR with occupancy, RevPAR, cancellation levels, channel mix, and operating margins. Together these measures show whether a higher average rate is producing stronger business performance."] },
    { id: "limitations-of-the-average-daily-rate-adr", heading: "Limitations of the average daily rate (ADR)", paragraphs: ["ADR ignores unsold rooms, non-room revenue, operating expenses, and distribution costs. Two hotels can report the same ADR while having very different occupancy, profitability, or guest acquisition costs.", "Definitions may also differ between reports. Taxes, resort fees, complimentary rooms, day-use rooms, and cancellations should be treated consistently before comparing results across properties or periods."] },
    { id: "faqs", heading: "FAQs", paragraphs: ["ADR is calculated from room revenue and rooms sold, while RevPAR incorporates all available rooms. ADR can therefore rise even if occupancy falls.", "A good ADR depends on property type, market, season, guest mix, and cost structure. The most useful benchmark is a comparable set of properties and the same period in prior years."] }
  ];
  if (item.slug === "affo-calculator") return [
    { id: "what-is-affo", heading: "What is AFFO?", paragraphs: ["Adjusted funds from operations, or AFFO, is a non-GAAP measure commonly used to evaluate the recurring cash-generating capacity of a real estate investment trust. It starts with funds from operations and adjusts for recurring property expenditures and other items that can affect sustainable distributions.", "AFFO is often compared with dividends to assess payout coverage. Because companies may define adjustments differently, investors should read the reconciliation in the REIT's filings rather than treating every published AFFO figure as directly comparable."] },
    { id: "how-to-calculate-affo-affo-vs-ffo", heading: "How to calculate AFFO? AFFO vs. FFO", paragraphs: ["The calculator first estimates FFO: net income + depreciation and amortization + losses on property sales - gains on property sales - interest income. It then estimates AFFO as FFO + rent increases - capital expenditures - routine maintenance amounts.", "FFO removes major accounting effects that can obscure real-estate operating performance. AFFO goes further by accounting for recurring capital needs and adjustments intended to approximate cash available for distribution."], bullets: ["Use values from the same reporting period.", "Enter gains and losses as positive amounts in their named fields.", "Do not double-count capital expenditures or maintenance already included in another adjustment."] },
    { id: "what-is-the-difference-between-ffo-and-affo", heading: "What is the difference between FFO and AFFO?", paragraphs: ["FFO primarily adjusts net income for real-estate depreciation, amortization, and property-sale gains or losses. AFFO adjusts FFO for recurring expenditures and revenue adjustments that management believes better represent sustainable cash flow.", "AFFO is generally more useful for dividend coverage, but it is also less standardized. Compare the company's calculation over time, inspect each adjustment, and consider debt service, leasing costs, and upcoming capital requirements before drawing a conclusion."], bullets: ["FFO is more standardized within REIT reporting practice.", "AFFO is closer to recurring distributable cash flow but varies by issuer.", "Neither measure replaces the cash-flow statement, balance sheet, or debt maturity analysis."] },
    { id: "faqs", heading: "FAQs", paragraphs: ["AFFO can be negative when recurring capital and maintenance needs exceed FFO and positive rent adjustments. A high AFFO does not automatically make a REIT attractive because leverage, asset quality, tenant concentration, and valuation still matter.", "The AFFO payout ratio is commonly calculated as dividends divided by AFFO. Use the same period and share basis for both amounts, and verify whether the company reports total AFFO or AFFO per share."] }
  ];
  if (item.slug === "after-tax-cost-of-debt-calculator") return [
    { id: "what-is-the-after-tax-cost-of-debt", heading: "What is the after-tax cost of debt?", paragraphs: ["After-tax cost of debt is the effective interest rate a company pays after accounting for the tax benefit associated with deductible interest expense. It is commonly used when estimating the weighted average cost of capital and comparing debt financing with equity financing.", "The measure does not mean the lender charges a lower rate. It reflects that eligible interest expense may reduce taxable corporate income, lowering the economic cost borne by the business."] },
    { id: "how-to-calculate-the-after-tax-cost-of-debt-using-the-after-tax-cost-of-debt-formula", heading: "How to calculate the after-tax cost of debt using the after-tax cost of debt formula?", paragraphs: ["The core formula is after-tax cost of debt = cost of debt x (1 - marginal corporate tax rate). If a company pays 8% on debt and faces a 25% marginal tax rate, its estimated after-tax cost is 8% x 0.75 = 6%.", "The calculator can derive the tax rate from net income and pre-tax income using tax rate = 1 - net income / pre-tax income. Use figures from the same reporting period and confirm that unusual or non-tax items do not distort the implied rate."], bullets: ["Cost of debt should reflect the current borrowing rate or yield, not only a historical coupon.", "Use a marginal corporate tax rate when evaluating an incremental financing decision.", "Tax shields may be limited when a company cannot use deductions fully."] },
    { id: "what-are-the-benefits-of-calculating-the-after-tax-cost-of-debt", heading: "What are the benefits of calculating the after-tax cost of debt?", paragraphs: ["The result helps finance teams compare funding choices on a consistent basis, estimate WACC, evaluate projects, and understand how taxes affect borrowing economics. It can also make scenario analysis clearer when rates or tax assumptions change.", "It remains an estimate. Fees, issuance discounts, floating rates, tax-loss positions, deduction limits, jurisdictional rules, and changes in capital structure can make the realized financing cost different from the simple formula."] }
  ];
  if (item.slug === "alabama-tax-calculator") return [
    { id: "which-are-the-alabama-taxes", heading: "Which are the Alabama taxes?", paragraphs: ["An Alabama paycheck may include federal income tax, Alabama individual income tax, Social Security, Medicare, and an occupational or local income tax where applicable. Post-tax deductions and retirement contributions can further change take-home pay.", "This calculator keeps those components separate so the result can be reviewed per pay period. Tax jurisdiction choices represent the local rates exposed by the source calculator: Bessemer, Birmingham, Gadsden, and Macon County."] },
    { id: "how-do-i-calculate-alabama-income-tax", heading: "How do I calculate Alabama income tax?", paragraphs: ["Start with annual adjusted gross income, subtract eligible retirement contributions and the applicable deduction, then apply the relevant federal and Alabama brackets. Credits, dependent allowances, FICA, local tax, and post-tax deductions are incorporated separately.", "Select the correct filing status, tax year, pay frequency, and jurisdiction. Enter annual amounts for income, itemized deductions, retirement contributions, and post-tax deductions; the calculator converts the annual estimate into the chosen pay period."], bullets: ["Bi-weekly means 26 pay periods, while semi-monthly means 24.", "Itemized deductions cannot exceed income.", "Retirement and post-tax deductions are each limited to 50% of income in this model."] },
    { id: "how-to-calculate-alabama-state-income-tax-for-a-married-couple", heading: "How to calculate Alabama state income tax for a married couple?", paragraphs: ["Choose Married filing jointly and enter the couple's combined annual income and deductions. Joint federal and Alabama thresholds are then used before payroll contributions and local tax are deducted.", "Married filing separately is a distinct selection and should not be approximated by dividing a joint return in half. Filing status affects brackets, deductions, Medicare thresholds, and the resulting pay-period estimate."] },
    { id: "disclaimer", heading: "Disclaimer", paragraphs: ["This calculator is an educational estimate based on the tax-year choices available in the source workflow. It does not account for every credit, exemption, withholding election, benefit, municipal rule, or change enacted after the selected year.", "Use current official Alabama and IRS guidance or payroll software for filing and withholding decisions. A tax professional can help when income includes self-employment, multiple states, non-wage income, or unusual deductions."] },
    { id: "faqs", heading: "FAQs", paragraphs: ["Adjusted gross income is entered annually even when the result is displayed weekly, bi-weekly, semi-monthly, monthly, or daily. Changing pay frequency changes the per-period display, not annual income.", "Local occupational taxes vary by jurisdiction and employment location. Select the source option that applies to the workplace, and verify the rate with the relevant local authority."] }
  ];
  if (item.slug === "auto-loan-calculator") return [
    { id: "what-is-an-auto-loan", heading: "What is an auto loan?", paragraphs: ["An auto loan is a secured installment loan used to purchase a vehicle. The vehicle serves as collateral, and the borrower repays the principal plus interest in fixed monthly installments over the loan term.", "Lenders consider the vehicle price, down payment, trade-in value, credit history, and interest rate when determining the loan amount and terms. The monthly payment depends on how much is financed, the interest rate, and the repayment period."], bullets: ["The price of the car is the total purchase price before any down payment or trade-in.", "Money you have represents your available cash for a down payment.", "Trade-in value is the credit a dealer offers for your current vehicle."] },
    { id: "how-does-a-car-loan-work", heading: "How does a car loan work?", paragraphs: ["When you take out an auto loan, the lender pays the dealer the purchase price minus your down payment and trade-in credit. You then repay the lender in monthly installments over an agreed period.", "Interest accrues on the outstanding balance. Early in the term, a larger share of each payment goes toward interest. As the balance decreases, more of each payment goes toward principal. Making extra payments or a larger down payment can reduce total interest and shorten the loan term."], subSections: [{ heading: "Factors that affect your auto loan", paragraphs: ["Loan amount: the portion of the car price you finance after down payment and trade-in.", "Interest rate: determined by credit score, loan term, lender, and market conditions.", "Loan term: longer terms mean lower monthly payments but more total interest.", "Sales tax: added to the purchase price and may be included in the financed amount."] }] },
    { id: "car-loan-payment-formula", heading: "Car loan payment formula", paragraphs: ["Monthly payments are calculated using the standard amortization formula for installment loans.", "M = P x r x (1+r)^n / ((1+r)^n - 1), where M is the monthly payment, P is the loan amount (car price minus down payment and trade-in, plus applicable tax), r is the monthly interest rate (annual rate divided by 12), and n is the total number of monthly payments.", "The loan amount equals the price of the car minus money you have minus trade-in value, with sales tax added in most cases."], bullets: ["Higher down payments and trade-in values reduce the loan amount.", "Lower interest rates and shorter terms produce lower total interest costs.", "Sales tax is calculated on the purchase price minus trade-in value in many jurisdictions."] },
    { id: "car-loan-calculator-an-example-of-calculations", heading: "Example auto loan calculation", paragraphs: ["Consider a $35,000 car with $5,000 cash available and a $3,000 trade-in. With a 7% sales tax applied to the price after trade-in, the tax is $2,240. The loan amount is $35,000 - $5,000 - $3,000 + $2,240 = $29,240.", "At a 5% annual interest rate over 60 months, the monthly interest rate is 0.4167%. The monthly payment calculates to approximately $551.82. Total interest over the loan term is about $3,869.20, and the total cost including tax and interest is about $42,109.20."], bullets: ["Input your specific price, down payment, and trade-in values.", "Adjust the interest rate to match your credit profile.", "Compare different loan terms to find the right balance of payment and total cost."] },
    { id: "how-to-use-the-auto-loan-payment-calculator", heading: "How to use the auto loan payment calculator", paragraphs: ["Enter the car price, your available cash, trade-in value, sales tax rate, interest rate, and loan term. The calculator instantly estimates your monthly payment, total loan amount, and total interest paid.", "Adjust any input to see how it affects the payment. Try a larger down payment, a lower interest rate, or a shorter term to find the most affordable financing option."], subSections: [{ heading: "Tips for getting the best auto loan", bullets: ["Shop around for the lowest interest rate from banks, credit unions, and dealer financing.", "Make the largest down payment you can afford without depleting your emergency savings.", "Check your credit report before applying so you can correct errors and improve your score.", "Compare loan terms: a 48-month loan may have a higher payment but much less total interest than a 72-month loan."] }] },
    { id: "pros-and-cons-of-taking-an-auto-loan", heading: "Pros and cons of taking an auto loan", paragraphs: ["Auto loans make vehicle purchases accessible without paying the full price upfront, letting you spread the cost over several years. They can also help build credit history when payments are made on time.", "However, vehicles depreciate quickly, which can leave you owing more than the car is worth (negative equity). Interest costs add to the total purchase price, and missed payments can damage credit and lead to repossession."], subSections: [{ heading: "When an auto loan makes sense", bullets: ["You need a reliable vehicle for work, family, or daily transportation.", "You can afford the monthly payments within your budget.", "You have stable income and good-to-excellent credit for a competitive rate."] }, { heading: "When to consider alternatives", bullets: ["Buying a less expensive used vehicle with cash.", "Delaying the purchase to save a larger down payment.", "Using public transit, car-sharing, or ride-hailing if your driving needs are limited."] }] },
    { id: "faqs", heading: "Frequently asked questions", paragraphs: ["The loan term significantly affects your monthly payment and total interest. Longer terms (72-84 months) have lower payments but more total interest. Shorter terms (36-48 months) have higher payments but less total interest and faster equity building.", "A down payment of at least 10-20% of the car price is recommended to avoid negative equity from the start.", "Trade-in value is applied directly to the purchase price, reducing the amount you need to finance or pay out of pocket."] }
  ];

  const professionalSections = buildProfessionalSections(item.slug, relatedCalculators);
  if (professionalSections) return professionalSections;

  if (item.slug === "apy-calculator") {
    return [
      {
        id: "what-is-apy",
        heading: "What is APY?",
        paragraphs: [
          "Annual percentage yield measures the effective return earned over one year after compounding is included. It is useful when comparing deposit products that quote similar rates but compound at different intervals.",
          "APY is different from a nominal annual percentage rate because APY includes the effect of earning interest on earlier interest."
        ]
      },
      {
        id: "how-does-this-apy-calculator-work",
        heading: "How does this APY calculator work?",
        paragraphs: [
          "Enter the nominal annual rate and compounding frequency to calculate APY. You can also change APY to find the equivalent nominal rate.",
          "The deposit and term fields translate the rate into an estimated ending balance and interest earned."
        ]
      },
      {
        id: "how-to-calculate-annual-percentage-yield",
        heading: "How to calculate annual percentage yield",
        paragraphs: [
          "The calculation uses APY = (1 + APR / n)^n - 1, where n is the number of compounding periods per year.",
          "Rates are converted from percentages to decimals before applying the formula and converted back for display."
        ]
      },
      {
        id: "difference-between-apr-and-apy",
        heading: "Difference between APR and APY",
        paragraphs: [
          "APR commonly describes a nominal yearly rate, while APY shows the effective yearly change after compounding. They are equal when compounding occurs only once per year.",
          "When compounding happens more frequently, APY will normally be higher than the corresponding nominal APR."
        ]
      }
    ];
  }

  if (item.slug === "google-adsense-calculator") {
    return [
      {
        id: "what-is-google-adsense",
        heading: "What is Google AdSense?",
        paragraphs: [
          "Google AdSense is an advertising platform that lets eligible publishers earn revenue from ads displayed alongside their website content. Earnings depend on traffic, the number of ad opportunities, click-through rate, and the value of each click.",
          "This calculator connects those inputs so you can estimate impressions, clicks, and revenue for a consistent reporting period."
        ]
      },
      {
        id: "google-adsense-revenue-calculator-usage-example",
        heading: "Google AdSense revenue calculator usage example",
        paragraphs: [
          "Suppose a site records 100,000 monthly pageviews, displays three ads per page, has a 2% click-through rate, and earns $2 per click. That produces 300,000 ad impressions, 6,000 estimated clicks, and $12,000 in estimated revenue.",
          "Use the same time period for pageviews, clicks, and revenue. Mixing daily traffic with monthly revenue will produce a misleading result."
        ],
        bullets: [
          "Ad impressions = pageviews x ads per page.",
          "Clicks = ad impressions x CTR.",
          "Estimated revenue = clicks x CPC."
        ]
      },
      {
        id: "how-does-google-adsense-work-maximize-your-earnings",
        heading: "How does Google AdSense work? How to improve earnings",
        paragraphs: [
          "AdSense revenue can improve when qualified traffic, viewable ad placements, click-through rate, or advertiser demand increases. More ads do not automatically mean better performance because excessive placements can reduce usability and engagement.",
          "Compare one change at a time and monitor page speed, viewability, CTR, CPC, and revenue per thousand pageviews before deciding whether a layout change helped."
        ]
      },
      {
        id: "how-much-does-adsense-pay-per-1000-views-what-is-the-google-adsense-profit",
        heading: "How much does AdSense pay per 1,000 views?",
        paragraphs: [
          "There is no universal payment for 1,000 views. Revenue varies by audience location, topic, advertiser competition, device, season, ad format, and the share of impressions that are actually viewable.",
          "For a useful comparison, calculate revenue per thousand pageviews from your own reporting data instead of relying on a broad industry average."
        ]
      }
    ];
  }

  if (item.slug === "accounting-profit-calculator") {
    return [
      {
        id: "what-is-accounting-profit-how-to-calculate-accounting-profit",
        heading: "What is accounting profit?",
        paragraphs: [
          "Accounting profit is the revenue remaining after subtracting explicit business costs recorded in the accounts. These costs commonly include operating expenses, depreciation, interest, and taxes.",
          "It measures reported profitability but does not include implicit opportunity costs such as the owner's forgone salary or return on invested capital."
        ]
      },
      {
        id: "accounting-profit-calculator-accounting-profit-formula",
        heading: "Accounting profit formula",
        paragraphs: [
          "Accounting profit equals total revenue minus total explicit costs. Total explicit costs are the sum of operating expenses, depreciation, interest, and taxes entered in the calculator.",
          "The operating margin divides accounting profit by revenue, making businesses of different sizes easier to compare."
        ]
      },
      {
        id: "accounting-vs-economic-profit-an-example",
        heading: "Accounting profit vs. economic profit",
        paragraphs: [
          "Economic profit goes further by subtracting implicit opportunity costs as well as explicit costs. A company can therefore report a positive accounting profit while producing little or no economic profit.",
          "Use accounting profit for financial reporting context and economic profit when evaluating whether resources could earn more in an alternative use."
        ]
      }
    ];
  }

  if (item.slug === "cap-rate-calculator") {
    return [
      { id: "what-is-the-cap-rate-definition", heading: "What is the cap rate?", paragraphs: ["The capitalization rate is a quick estimate of the annual, unlevered return produced by an income-generating property. It compares net operating income with the property's purchase price or current market value.", "A 7% cap rate means the property's annual NOI is equal to roughly 7% of its value. It is not a guaranteed return or a precise payback period because income, expenses, occupancy, and market value can change."] },
      { id: "what-is-the-cap-rate-formula", heading: "Cap rate formula", paragraphs: ["The basic formula is cap rate = annual net operating income / property value. Multiply the decimal result by 100 to express it as a percentage.", "NOI should be measured before mortgage payments, depreciation, and income tax. This keeps properties comparable even when owners use different financing and tax structures.", "When vacancy and expenses are percentages, estimate NOI as gross income x (1 - vacancy rate) x (1 - operating expense rate). If you know total operating expenses, subtract them directly from income after vacancy."], bullets: ["Property value: purchase price or a reasonable current market estimate.", "Gross income: scheduled annual rent and recurring property income.", "Vacancy allowance: expected income lost while units are empty or rent is uncollected.", "Operating expenses: insurance, maintenance, management, utilities paid by the owner, and similar recurring costs."] },
      { id: "how-to-calculate-the-cap-rate", heading: "How to calculate the cap rate", paragraphs: ["Start by putting every income and expense on the same annual basis. Monthly rent should be multiplied by 12, while occasional costs should be converted to a realistic annual allowance.", "For example, consider a property worth $200,000 that can produce $30,000 in annual gross rent. Assume 2% vacancy and operating expenses equal to 20% of income after vacancy.", "Income after vacancy is $29,400. Estimated operating expenses are $5,880, leaving NOI of $23,520. Dividing $23,520 by $200,000 gives an 11.76% cap rate."], subSections: [{ heading: "Step-by-step", bullets: ["Enter the property value or expected purchase price.", "Enter annual gross rental income.", "Estimate a long-run vacancy rate instead of assuming full occupancy.", "Enter either an operating expense percentage or a reviewed annual expense total.", "Check the calculated NOI before relying on the cap rate.", "Compare the result with similar local properties, not a universal target."] }, { heading: "Expenses normally excluded from NOI", bullets: ["Mortgage principal and interest", "Owner income taxes", "Depreciation and other non-cash tax deductions", "Major one-off capital improvements, which should be reviewed separately"] }] },
      { id: "capitalization-rate-application-selling-a-property", heading: "Using cap rate when selling property", paragraphs: ["Cap rate can also be rearranged to estimate value: property value = NOI / market cap rate. If a property produces $33,600 of sustainable NOI and comparable assets trade near a 9.7% cap rate, the indicated value is about $346,392.", "This is a starting point, not an appraisal. Lease quality, deferred maintenance, zoning, tenant concentration, and unusual contract terms can justify a different price."] },
      { id: "how-to-evaluate-your-property-with-its-capitalization-rate", heading: "Evaluating a property with cap rate", paragraphs: ["Cap rate is most useful when comparing properties with similar use, location, age, condition, and lease structure. A higher cap rate may indicate greater income, but it can also signal higher vacancy risk, weaker tenants, expensive maintenance, or lower expected growth.", "If the market requires a 10% cap rate and a property produces $12,000 of annual NOI, the income approach indicates a value near $120,000."] },
      { id: "how-does-a-change-in-net-income-affect-the-value-of-a-property", heading: "How net income affects property value", paragraphs: ["At a constant market cap rate, property value moves directly with sustainable NOI. Increasing annual NOI from $12,000 to $15,000 at a 10% cap rate raises the indicated value from $120,000 to $150,000.", "Only durable income improvements should be capitalized. A temporary rent spike or deferred repair bill should not be treated like permanent recurring income."] },
      { id: "how-does-a-change-in-cap-rate-affect-the-value-of-a-property-the-importance-of-interest-rates-for-cap-rate", heading: "How cap rate changes affect value", paragraphs: ["At a constant NOI, value moves inversely to the required cap rate. An asset producing $12,000 of NOI is worth $120,000 at 10%, but only $100,000 at 12%.", "Required returns may rise when interest rates, financing costs, perceived risk, or alternative investment yields increase. Falling required returns can support higher values even when rent is unchanged."] },
      { id: "cap-rates-and-housing-booms", heading: "Cap rates and property cycles", paragraphs: ["During strong property markets, investors may accept lower yields and bid prices upward, causing cap rates to compress. During periods of tighter credit or higher uncertainty, prices may weaken and cap rates may expand.", "Very low cap rates can reflect strong fundamentals, but they can also indicate optimistic growth assumptions. Review whether current rents and expenses can support the valuation without relying entirely on future appreciation."] },
      { id: "how-to-calculate-cap-rate-when-you-buy-a-house-what-is-a-good-cap-rate", heading: "What is a good cap rate?", paragraphs: ["There is no universal good cap rate. Lower-risk, high-demand properties often trade at lower cap rates, while properties with operational, tenant, or location risk may need higher cap rates to attract buyers.", "Use recent transactions, broker research, appraisals, and local rental data. Broad ranges can help with initial screening, but they should not replace market-specific evidence."], bullets: ["Compare the same property type and neighborhood.", "Use stabilized rather than unusually high or low one-year income.", "Check lease expiry dates and tenant credit quality.", "Allow for near-term repairs and capital expenditure.", "Run scenarios with both higher vacancy and a higher required cap rate."] },
      { id: "property-evaluation-techniques", heading: "Property evaluation techniques", paragraphs: ["Cap rate belongs to the income approach, but investors commonly use several methods together."], bullets: ["Sales comparison: compare prices paid for similar nearby assets.", "Replacement cost: estimate land plus construction cost, adjusted for depreciation and obsolescence.", "Income approach: value the expected economic benefits using cap rates or discounted cash flow.", "Discounted cash flow: model changing rents, expenses, capital expenditure, and resale value over multiple years."] },
      { id: "property-evaluation-ratios", heading: "Property evaluation ratios", paragraphs: ["Cap rate excludes financing, so complementary ratios help answer different questions."], bullets: ["Cash-on-cash return = annual cash remaining after debt service / cash invested.", "Total ROI can include cash flow, principal reduction, and value change.", "Debt-service coverage ratio = NOI / required debt payments.", "Gross rent multiplier = property price / gross scheduled rent.", "Expense ratio = operating expenses / effective gross income."] },
      { id: "limitations-of-the-capitalization-rate", heading: "Limitations of cap rate", paragraphs: ["Cap rate is a single-period snapshot. It does not model financing, future rent growth, inflation, resale timing, tax effects, or the timing of major repairs.", "It is less useful for short-term flips, vacant development sites, owner-occupied homes, and assets whose value depends mainly on redevelopment rather than stabilized rental income.", "Treat it as a screening and comparison tool. Before investing, review leases, operating statements, physical condition, legal restrictions, financing terms, and multiple downside scenarios."] }
    ];
  }

  if (item.slug === "3x-rent-calculator") {
    return [
      { id: "how-to-calculate-3-times-the-rent", heading: "How to calculate 3 times the rent", paragraphs: ["The 3x rent guideline compares gross monthly household income with monthly rent. Multiply rent by the selected screening multiplier to estimate required income, or divide known gross income by that multiplier to estimate maximum rent.", "For $1,800 rent at 3x, the corresponding gross monthly income is $5,400 and the annual equivalent is $64,800."], bullets: ["Required monthly income = monthly rent x screening multiplier.", "Required annual income = required monthly income x 12.", "Maximum rent = gross monthly income / screening multiplier."] },
      { id: "how-much-is-3x-the-rent", heading: "How much is 3x the rent?", paragraphs: ["Three times rent is an income threshold, not an additional payment. A tenant does not pay three months of rent each month; they demonstrate income equal to three times the monthly rent.", "Security deposits, advance rent, utilities, and application fees are separate from this calculation."] },
      { id: "can-landlords-ask-for-3x-the-rent-information", heading: "Can landlords ask for 3x rent information?", paragraphs: ["Landlords and property managers may request income documentation as part of a lawful and consistently applied screening policy. Rules differ by jurisdiction, housing program, and source-of-income protections.", "Applicants may be asked for pay statements, tax records, employment letters, benefit documentation, or other proof. This calculator does not determine whether a specific screening practice is legally permitted."] },
      { id: "is-the-income-gross-or-taxed-in-the-3x-rent-calculator", heading: "Should the 3x rent calculation use gross or net income?", paragraphs: ["The conventional 3x rent guideline normally uses gross income before tax and payroll deductions. Confirm the landlord's written criteria because some organizations use net income, annual income, or a different multiplier.", "If income varies, use a documented average over the period requested by the landlord rather than the strongest individual month."] }
    ];
  }

  if (item.slug === "50-30-20-rule-calculator") {
    return [
      { id: "what-is-the-503020-rule-how-to-make-a-budget", heading: "What is the 50/30/20 rule?", paragraphs: ["The 50/30/20 rule is a simple budgeting framework that divides monthly after-tax income into three broad groups: 50% for necessities, 30% for wants, and 20% for savings and additional debt repayment.", "It is a starting allocation rather than a strict requirement. Housing costs, family obligations, income volatility, and local prices can make another split more realistic."], bullets: ["Necessities include essential housing, basic utilities, food, transport, insurance, and minimum debt payments.", "Wants include optional subscriptions, entertainment, travel, upgrades, and discretionary shopping.", "The final 20% can support emergency savings, investing, retirement contributions, and debt payments above the minimum."] },
      { id: "how-does-the-503020-rule-calculator-work", heading: "How does the 50/30/20 calculator work?", paragraphs: ["Enter monthly income after taxes and mandatory payroll deductions. The calculator multiplies that amount by 50%, 30%, and 20% to produce suggested spending limits.", "Classify expenses by purpose rather than merchant. Internet service needed for work may be a necessity, while a premium entertainment package from the same provider may be a want."], subSections: [{ heading: "Using the result", bullets: ["Compare actual necessities with the 50% target.", "Reduce discretionary spending first when the budget is negative.", "Treat minimum debt payments as necessities and additional principal payments as part of the 20% category.", "Review the split again when income, rent, insurance, or family responsibilities change."] }] },
      { id: "an-example-of-the-503020-budgeting-rule", heading: "Example of the 50/30/20 budgeting rule", paragraphs: ["With $5,000 of monthly after-tax income, the guideline assigns $2,500 to necessities, $1,500 to wants, and $1,000 to savings or additional debt repayment.", "If necessities already total $3,000, the household can either use a temporary adjusted split, reduce fixed costs where possible, or lower the wants allocation so savings do not disappear entirely."] }
    ];
  }

  if (item.slug === "70-20-10-rule-money-calculator") return [
    { id: "how-to-use-the-702010-budget-calculator-for-the-702010-money-rule", heading: "How to use the 70/20/10 budget calculator", paragraphs: ["Enter after-tax income and select the interval in which that income is received. The calculator converts it to a monthly amount and suggests 70% for needs, 20% for savings, and 10% for investing or faster debt repayment.", "The split is a planning framework, not a mandatory rule. Adjust it when essential costs or financial priorities require a different allocation."] },
    { id: "how-to-calculate-your-budget-with-the-702010-rule", heading: "How to calculate a 70/20/10 budget", paragraphs: ["For $5,000 of monthly take-home income, the guideline assigns $3,500 to needs, $1,000 to savings, and $500 to investments or additional debt payments."], bullets: ["Needs can include housing, food, transport, utilities, insurance, and minimum debt payments.", "Savings can include an emergency fund and near-term goals.", "The final 10% can support investments or principal payments above required minimums."] },
    { id: "why-use-the-702010-budgeting-method", heading: "Why use the 70/20/10 budgeting method?", paragraphs: ["The framework gives essential spending more room than the 50/30/20 rule and separates savings from longer-term investing or accelerated debt payoff.", "Review actual transactions before classifying them and revisit the percentages after major income, housing, or family changes."] }
  ];

  if (item.slug === "absence-percentage-calculator") return [
    { id: "how-to-calculate-the-percentage-of-absence-of-a-companys-employees", heading: "How to calculate employee absence percentage", paragraphs: ["Absence percentage equals total absent employee-days divided by total available employee-days, multiplied by 100. Available employee-days equal the number of employees multiplied by scheduled workdays.", "For 50 employees scheduled for 20 days, there are 1,000 available employee-days. If 25 days are missed, the absence percentage is 2.5%."], bullets: ["Use the same reporting period for employee count, scheduled days, and absent days.", "Define whether approved leave, holidays, partial days, and remote work count as absence before comparing periods."] },
    { id: "consequences-of-high-absenteeism-among-employees", heading: "Consequences of high employee absenteeism", paragraphs: ["Persistent absence can increase overtime, temporary staffing, scheduling disruption, workload imbalance, and service delays. It may also signal safety, morale, management, or workplace-health problems.", "The percentage identifies a pattern but does not explain its cause. Review absence categories and team-level context before acting."] },
    { id: "the-importance-of-monitoring-employee-absence-rate", heading: "Why monitor employee absence rate?", paragraphs: ["A consistent measure helps compare departments and periods, estimate staffing capacity, and evaluate whether interventions improve attendance.", "Use trends and comparable periods rather than reacting to one short-term spike caused by seasonal illness or a small team."] },
    { id: "know-the-acceptable-employee-absenteeism-rate-for-your-company", heading: "What is an acceptable absence rate?", paragraphs: ["There is no universal acceptable percentage. Industry, location, workforce size, leave policy, seasonality, and job risk all affect expected absence.", "Compare with your own historical baseline and relevant industry data, while complying with employment, disability, medical-leave, and privacy requirements."] }
  ];

  if (item.slug === "accrual-ratio-calculator") return [
    { id: "what-is-the-accrual-ratio-the-balance-sheet-accrual-ratio-and-the-cash-flow-accrual-ratio", heading: "What is the accrual ratio?", paragraphs: ["The accrual ratio compares accounting accruals with average net operating assets. Analysts use it to examine how much reported earnings depend on non-cash accounting adjustments rather than cash generation.", "The balance-sheet method measures the change in net operating assets. The cash-flow method starts with net income and removes operating and investing cash flow."], bullets: ["Net operating assets equal operating assets minus operating liabilities.", "Positive ratios can indicate earnings exceeding related cash flow or growth in operating accruals.", "Negative ratios can indicate stronger cash realization, but interpretation depends on business conditions and accounting events."] },
    { id: "how-to-calculate-the-accrual-ratio-the-accrual-ratio-formula", heading: "How to calculate the accrual ratio", paragraphs: ["For the balance-sheet method, subtract beginning net operating assets from ending net operating assets, then divide by their average.", "For the cash-flow method, subtract cash flow from operations and investing from net income, then divide by average net operating assets.", "With beginning NOA of $300,000 and ending NOA of $340,000, average NOA is $320,000. The $40,000 increase produces a 12.5% balance-sheet accrual ratio."], bullets: ["Beginning NOA = beginning operating assets - beginning operating liabilities.", "Ending NOA = ending operating assets - ending operating liabilities.", "Balance-sheet ratio = (ending NOA - beginning NOA) / average NOA.", "Cash-flow ratio = (net income - operating cash flow - investing cash flow) / average NOA."] },
    { id: "how-to-apply-the-accrual-ratio-to-analyze-earnings-quality", heading: "Using accrual ratio to assess earnings quality", paragraphs: ["A rising positive ratio may justify closer review because a larger share of earnings may be tied to receivables, inventory, estimates, capitalization, or other accruals. It is not proof of poor reporting on its own.", "Compare the same company over multiple periods and with similar firms. Acquisitions, restructuring, rapid growth, seasonal working capital, and changes in accounting policy can materially affect the ratio."], bullets: ["Review cash conversion and working-capital movements.", "Reconcile unusual asset or liability changes with financial statement notes.", "Use both ratio methods when reliable cash-flow and balance-sheet data are available.", "Avoid comparing companies with substantially different operating models."] }
  ];

  if (item.slug === "accumulated-depreciation-calculator") return [
    { id: "what-is-accumulated-depreciation-exactly", heading: "What is accumulated depreciation exactly?", paragraphs: ["Accumulated depreciation is the total depreciation expense recorded for an asset from the date it entered service through the reporting date. It is a contra-asset balance, so it reduces the asset's historical cost on the balance sheet without changing that original cost.", "Net book value equals the asset cost minus accumulated depreciation. Book value is an accounting measure and may differ from resale value, replacement cost, or market value."], bullets: ["Asset cost is the original capitalized amount.", "Salvage value is the estimated value remaining at the end of useful life.", "Useful life is the period over which the depreciable amount is allocated."] },
    { id: "how-to-calculate-the-accumulated-depreciation", heading: "How to calculate accumulated depreciation", paragraphs: ["The calculator supports straight line, declining balance, sum of the year's digits, and units of production. Each method allocates the depreciable amount differently, so select the method used by the accounting policy before entering its conditional fields.", "For the straight-line example of a $25,000 asset, $3,000 salvage value, 15-year life, and three elapsed years, annual depreciation is $1,466.67. Accumulated depreciation is $4,400 and net book value is $20,600."], bullets: ["Straight line spreads cost minus salvage value evenly over useful life.", "Declining balance applies a fixed rate to the opening book value each year.", "Sum of the year's digits applies larger fractions earlier in the asset's life.", "Units of production allocates depreciation according to actual output."] },
    { id: "how-to-use-our-accumulated-depreciation-calculator", heading: "How to use the accumulated depreciation calculator", paragraphs: ["Choose the accumulated depreciation method first. The calculator then displays only the inputs required for that method. Units of production adds one actual-output field for each selected year, matching the source calculator's conditional workflow.", "Use consistent periods and do not mix financial-reporting useful life with a different tax schedule. The displayed latest-year depreciation helps reconcile the accumulated balance with the current period expense."], bullets: ["Do not enter salvage value above asset cost.", "For sum of the year's digits, requested year cannot exceed useful life.", "For units of production, total actual units should not exceed estimated lifetime units.", "Use a separate tax schedule when tax rules differ from book depreciation."] },
    { id: "faqs", heading: "Frequently asked questions", paragraphs: ["Accumulated depreciation normally increases each reporting period until the asset is disposed of or fully depreciated. A repair does not automatically reset depreciation, while a qualifying capital improvement may change the depreciable basis or useful life.", "When an asset is sold or retired, both its cost and related accumulated depreciation are removed from the accounts. Any difference between proceeds and carrying amount is generally recognized as a gain or loss, subject to applicable accounting rules."] }
  ];

  if (item.slug === "actual-cash-value-calculator") return [
    { id: "what-is-actual-cash-value-actual-cash-value-definition", heading: "What is actual cash value?", paragraphs: ["Actual cash value estimates an item's current value after accounting for age-related depreciation. Insurance policies often use it to determine a covered loss payment when the policy does not provide replacement-cost settlement.", "The result is an estimate based on straight-line age depreciation. Condition, obsolescence, local prices, policy wording, deductibles, and insurer-specific methods can produce a different claim value."], bullets: ["Purchase price is the item's original cost.", "Expected life is its estimated total useful life.", "Current life is its age at the valuation date."] },
    { id: "how-to-calculate-the-actual-cash-value", heading: "How to calculate actual cash value", paragraphs: ["Divide current age by expected life to estimate the share of value consumed, then multiply the purchase price by the remaining-life fraction.", "A $2,000 item with a 10-year expected life and a current age of four years has used 40% of its life. Its estimated actual cash value is $1,200 and estimated depreciation is $800."], bullets: ["Depreciation rate = current life / expected life.", "Actual cash value = purchase price x (expected life - current life) / expected life.", "Depreciation = purchase price - actual cash value."] },
    { id: "why-is-actual-cash-value-important-actual-cash-value-vs-replacement-cost", heading: "Actual cash value vs. replacement cost", paragraphs: ["Actual cash value generally deducts depreciation, while replacement cost estimates what it would cost to buy a comparable new item. A replacement-cost policy may therefore produce a larger covered amount, although deductibles and coverage limits still apply.", "Review the policy's valuation clause before relying on an estimate. Insurers may consider physical condition, comparable products, market evidence, or special depreciation tables instead of using age alone."], bullets: ["Actual cash value reflects estimated remaining value.", "Replacement cost focuses on obtaining a comparable new replacement.", "Market value reflects what a buyer may pay and is not necessarily either insurance measure."] },
    { id: "faqs", heading: "Frequently asked questions", paragraphs: ["Current life should not exceed expected life in this model. Once the expected life is fully consumed, the formula reaches zero, although an item may still have resale or salvage value in practice.", "For a claim, retain receipts, photographs, model information, maintenance records, and comparable replacement prices. These records can support a more specific valuation than a generic depreciation estimate."] }
  ];

  if (item.slug === "afn-calculator") return [
    { id: "what-is-additional-funds-needed", heading: "What is additional funds needed?", paragraphs: ["Additional funds needed, or AFN, estimates the external financing required to support a projected increase in assets after considering financing generated through liabilities and retained earnings.", "A positive AFN indicates a financing gap. A negative result indicates that projected internal and spontaneous financing exceeds the asset increase."], bullets: ["Asset growth creates the financing requirement.", "Liability growth can provide spontaneous financing.", "Retained earnings provide internally generated financing."] },
    { id: "how-to-calculate-additional-funds-needed-additional-funds-needed-equation", heading: "How to calculate additional funds needed", paragraphs: ["Subtract the projected change in liabilities and change in retained earnings from the projected change in assets. All three values must cover the same forecast period.", "If assets increase by $150,000, liabilities increase by $60,000, and retained earnings increase by $35,000, additional funds needed equal $55,000."], bullets: ["AFN = change in assets - change in liabilities - change in retained earnings.", "Internal and spontaneous financing = change in liabilities + change in retained earnings.", "Use forecast changes rather than ending balances."] },
    { id: "why-is-it-important-to-calculate-afn", heading: "Why is it important to calculate AFN?", paragraphs: ["AFN helps identify a financing requirement before growth consumes cash. It can support borrowing plans, equity discussions, working-capital decisions, and scenario analysis.", "Review sales growth, asset intensity, payment terms, profitability, dividend policy, and financing timing before relying on the estimate."], bullets: ["Compare base, downside, and high-growth scenarios.", "Separate working-capital needs from long-term capital investment.", "Reconcile AFN with a cash-flow forecast and borrowing capacity."] },
    { id: "faqs", heading: "Frequently asked questions", paragraphs: ["AFN is not necessarily the amount a company should borrow. Combine it with cash balances, financing timing, liquidity requirements, and available credit.", "A negative AFN can indicate surplus financing capacity, but forecast timing and operational reserves still matter."] }
  ];

  if (item.slug === "agi-calculator") return [
    { id: "what-is-agi", heading: "What is AGI?", paragraphs: ["Adjusted gross income is gross taxable income minus qualifying adjustments to income. It is used as the starting point for several later U.S. federal income-tax calculations.", "This calculator organizes common income and adjustment categories. It does not determine whether every amount is taxable or deductible under current law."], bullets: ["Gross income combines the entered income categories.", "Adjustments are deductions taken before standard or itemized deductions.", "AGI equals gross income minus adjustments."] },
    { id: "uses-of-agi", heading: "Uses of AGI", paragraphs: ["AGI can affect deductions, credits, retirement contributions, healthcare provisions, and other tax items. Modified adjusted gross income may start with AGI and add back specified amounts.", "Verify the result against the applicable tax-year instructions or a qualified tax professional because tax treatment and eligibility can change."], bullets: ["Estimate the base used by tax calculations.", "Compare the effect of permitted adjustments.", "Prepare information before completing a return.", "Do not confuse AGI with taxable income."] },
    { id: "how-to-calculate-agi", heading: "How to calculate AGI", paragraphs: ["Add the entered salary, business, investment, capital-gain, retirement-distribution, and other income. Then total eligible adjustments such as IRA contributions, student-loan interest, educator expenses, HSA contributions, and other listed deductions.", "With $71,200 of gross income and $4,000 of adjustments, estimated AGI is $67,200. The calculator enforces the referenced source limits of $250 for educator expenses and $2,500 for student-loan interest."], bullets: ["Gross income = sum of entered income.", "Total adjustments = sum of entered adjustment categories.", "AGI = gross income - total adjustments.", "Enter zero for categories that do not apply."] },
    { id: "faqs", heading: "Frequently asked questions", paragraphs: ["AGI is not the same as modified adjusted gross income or taxable income. Each measure applies additional rules.", "Category caps mirror the referenced calculator and are not a guarantee of the deduction allowed for a particular taxpayer or tax year."] }
  ];

  if (item.slug === "annuity-future-value-calculator") return [
    { id: "what-is-an-annuity", heading: "What is an annuity?", paragraphs: ["An annuity is a long-term financial contract between an individual and an insurance company. The individual makes regular payments or a lump-sum contribution, and the annuity returns periodic payments or a lump sum that includes accumulated interest.", "The future value of an annuity measures how much a stream of regular payments will be worth at a specific point in the future, given a stated interest rate and compounding frequency. Insurance companies, retirement planners, and investors use this estimate to compare annuity products and savings strategies."], bullets: ["Payment amount is the recurring deposit made each period.", "Interest rate is the annual rate applied to the annuity.", "The term is the duration over which payments are made or the annuity accumulates."] },
    { id: "types-of-annuities", heading: "Types of annuities", paragraphs: ["Annuities are classified by when payments occur and how they grow."], subSections: [{ heading: "Ordinary annuity vs. annuity due", paragraphs: ["An ordinary annuity makes payments at the end of each period. Most loan payments and traditional retirement plan contributions follow this structure.", "An annuity due makes payments at the beginning of each period. Rent, insurance premiums, and some retirement payouts use this structure. Because each payment earns interest for one additional period, annuity due produces a slightly higher future value than an ordinary annuity with the same inputs."] }, { heading: "Fixed vs. growing annuities", paragraphs: ["A fixed annuity assumes a constant payment amount throughout the term. Most calculators use this default assumption.", "A growing annuity increases each payment by a fixed growth rate, which can help model inflation-adjusted contributions or rising income streams. When the growth rate equals the periodic interest rate, the future value simplifies to the payment amount multiplied by the number of periods and adjusted for the annuity type."] }] },
    { id: "how-to-use-our-annuity-calculator", heading: "How to use our annuity calculator", paragraphs: ["Enter the payment amount, interest rate, annuity term, compounding frequency, and payment frequency. Choose between ordinary annuity and annuity due under the Type of annuity option.", "The calculator shows the future value and breaks down the periodic equivalent interest rate, equivalent annual rate, and total number of periods. Expand the Advanced parameters section to set a growth rate for growing annuity scenarios or to enter a custom number of periods directly."], subSections: [{ heading: "Example", paragraphs: ["Suppose you deposit $1,000 per month into an ordinary annuity earning 5% annual interest compounded monthly for 10 years. With monthly compounding and monthly payments, the periodic equivalent interest rate is approximately 0.4167%. The total number of periods is 120. The future value of this annuity would be approximately $155,282.", "Adjust the payment amount, term, or rate to compare different strategies. Switching to annuity due increases the result by one period of interest because each payment is invested sooner."] }] },
    { id: "faqs", heading: "Frequently asked questions", paragraphs: ["The compounding frequency determines how often interest is calculated and added to the principal. More frequent compounding increases the effective interest rate and the future value for the same nominal annual rate.", "Continuous compounding produces the highest future value because interest is theoretically added at every instant."], bullets: ["Payment frequency should match how often you actually contribute or receive payments.", "The growth rate should only be used when payments are expected to increase regularly.", "Switching from an ordinary annuity to annuity due can increase the estimated future value by roughly one period's interest."] }
  ];

  if (item.slug === "mortgage-refinance-calculator" || item.slug === "cash-out-refinance-calculator") {
    const isCashOut = item.slug === "cash-out-refinance-calculator";
    return [
      { id: "why-refinance-a-mortgage", heading: "Why refinance a mortgage?", paragraphs: [isCashOut ? "A cash-out refinance replaces the existing mortgage with a larger new loan and returns the difference as cash. Borrowers use it to consolidate debt, fund improvements, or access home equity, but the added balance and closing costs must be reviewed carefully." : "Mortgage refinancing replaces an existing home loan with a new loan. A borrower may refinance to lower the rate, change the remaining term, move from an adjustable rate to a fixed rate, or consolidate loan costs into a clearer payment plan.", "The key question is not only whether the new payment is lower. Compare the remaining principal, refinance costs, interest over the new term, and the time needed to recover those costs before deciding."] },
      { id: "should-i-refinance-my-mortgage-the-rule-of-thumb", heading: "Should I refinance my mortgage - the rule of thumb", paragraphs: ["A common rule of thumb is to refinance only when the rate reduction and payment savings justify the closing costs within the time you expect to keep the loan. The break-even point shows how many months of savings are needed to recover points and fixed refinance costs.", "Rules of thumb are useful for screening, not final approval. A shorter term can raise the payment while reducing total interest, and a longer term can lower the payment while increasing the total amount paid."], bullets: ["Lower rate: compare payment savings and total interest.", "Shorter term: check whether the higher payment fits the budget.", "Cash-out amount: confirm that the new balance still leaves enough equity.", "Closing costs: include lender fees, points, appraisal, title, and other settlement charges."] },
      { id: "common-types-of-refinance-mortgage-loans", heading: "Common types of refinance mortgage loans", paragraphs: ["Rate-and-term refinancing changes the rate, term, or both without intentionally increasing the loan balance for cash proceeds. It is often used to reduce monthly payment, shorten payoff time, or move to a more predictable loan structure.", "Cash-out refinancing increases the new principal above the old balance and pays the excess to the borrower. It can be useful when the cash is deployed productively, but it also turns home equity into secured debt."] },
      { id: "how-to-refinance-mortgage", heading: "How to refinance mortgage?", paragraphs: ["Start by entering the current mortgage amount, original loan date, term, interest rate, and compounding frequency. Then enter the proposed refinance date, term, rate, compounding frequency, points, fixed refinance costs, and any cash adjustment.", "The calculator estimates the current remaining balance, new principal, current and new monthly payments, refinance costs, break-even period, and interest savings. Use lender disclosures for final numbers because escrows, prepaid interest, tax treatment, and local closing costs can change the result."] },
      { id: "how-to-use-the-mortgage-refinance-calculator", heading: "How to use the mortgage refinance calculator", paragraphs: ["Use the Current mortgage section for the original loan details and the Mortgage refinancing section for the new loan offer. Currency is only a display choice; it does not convert exchange rates.", "Mortgage points are treated as a percentage of the new principal, and costs of refinancing are added as a fixed amount. Cash out increases the new principal, while cash paid into refinance reduces it."], bullets: ["Keep interest rates as annual percentages.", "Use the same compounding convention shown in the loan offer.", "If the break-even point is longer than your expected holding period, refinancing may not recover its costs.", "Review monthly payment change, total interest saved, and net savings after refinance costs together."] },
      { id: "disclaimer", heading: "Disclaimer", paragraphs: ["This calculator is a planning estimate based on standard amortization math. It does not replace a loan estimate, closing disclosure, tax advice, or lender underwriting.", "Actual refinance offers may include escrow changes, mortgage insurance, prepayment penalties, discount points, origination charges, title fees, and rounding rules that are not fully modeled here."] },
      { id: "faqs", heading: "FAQs", paragraphs: ["A lower monthly payment can still cost more over time if the new term is much longer or fees are high. Compare the total interest change and break-even point before relying on the payment alone.", "Cash-out refinance proceeds are not free money. They increase secured debt and can raise the payment or extend the payoff period even when the stated rate is lower."] }
    ];
  }

  if (item.slug === "3d-printer-buy-vs-outsource-calculator") return [
    { id: "different-types-of-3d-printers", heading: "Different types of 3D printers", paragraphs: ["3D printers use several technologies, each with different cost profiles, material requirements, and output quality. Fused deposition modeling (FDM) is the most common for hobbyists and small businesses because printers and filaments are affordable.", "Stereolithography (SLA) and selective laser sintering (SLS) produce higher-resolution parts but cost significantly more. Your choice of technology directly affects whether owning a printer or outsourcing makes more financial sense."], bullets: ["FDM printers are the cheapest to buy and operate, making them ideal for functional prototypes and batch production.", "SLA printers use liquid resin and produce smooth surfaces but require post-processing and have higher material costs.", "SLS printers use powdered nylon and can produce strong, complex parts without support structures."] },
    { id: "the-process-of-3d-printing", heading: "The process of 3D printing", paragraphs: ["A typical 3D printing workflow involves designing or sourcing a 3D model, slicing it with software, loading filament, and running the print. Post-processing may include support removal, sanding, and painting.", "The hidden costs include electricity, filament waste from failed prints, software licenses, and your time. These add up quickly when you are producing multiple models or running the printer for long hours."], bullets: ["Slicing software converts your 3D model into layer-by-layer instructions (G-code) for the printer.", "Heated beds improve adhesion but consume additional electricity during the print."] },
    { id: "using-the-calculator", heading: "Using the calculator", paragraphs: ["Select whether you are buying for personal use or commercial purposes. Personal mode compares raw buying cost against outsourcing cost. Commercial mode adds labor, selling price, and break-even analysis.", "Enter the printer price, filament cost and density, model volume, quantity, electricity costs, and any design or shipping fees. The calculator breaks down total buying cost, total outsourcing cost, savings, and the break-even price per model."], bullets: ["Choose 'Custom' printer model to enter your own printer price.", "If you have free slicing software, select 'Yes' to exclude software cost from the calculation.", "Commercial mode lets you set a selling price per model and shipping costs to calculate profit."] },
    { id: "how-to-reduce-the-model-printing-costs", heading: "How to reduce the model printing costs", paragraphs: ["Reduce material cost by optimizing model orientation, using lower infill percentages, and choosing cheaper filament types when strength requirements allow. Batch printing multiple models reduces per-model time and electricity cost.", "Buying filament in bulk, maintaining your printer to reduce failed prints, and using free slicing software all contribute to lower operating costs over time."], bullets: ["Higher infill uses more material and time; use 10-20% for prototypes and 50-100% for functional parts.", "Printing multiple copies in one run shares the fixed costs of printer warm-up and bed preparation across all models."] },
    { id: "why-are-3d-printers-so-useful", heading: "Why are 3D printers so useful?", paragraphs: ["3D printers enable rapid prototyping, custom parts production, and small-batch manufacturing without tooling costs. For businesses, they can reduce lead times from weeks to hours.", "The financial advantage depends on volume. Occasional users often save money by outsourcing, while frequent users with predictable demand benefit from owning a printer."], bullets: ["Prototyping: test designs quickly before committing to expensive manufacturing.", "Replacement parts: produce hard-to-find components on demand.", "Custom products: offer personalized items at scale."] }
  ];

  if (item.slug === "403b-calculator") return [
    { id: "what-is-a-403b-plan", heading: "What is a 403(b) plan?", paragraphs: ["A 403(b) plan is a tax-advantaged retirement savings account available to employees of public schools, nonprofits, and certain religious organizations. It functions similarly to a 401(k) but is designed for the tax-exempt sector.", "Contributions are deducted from your paycheck before taxes, reducing your taxable income in the current year. Investment gains grow tax-deferred until you withdraw them in retirement."], bullets: ["Only certain employers — public schools, 501(c)(3) nonprofits, and some religious organizations — offer 403(b) plans.", "For 2026, the annual contribution limit is $23,500 for employees under 50, with catch-up contributions available for those 50 and older."] },
    { id: "how-does-a-403b-work", heading: "How does a 403(b) work?", paragraphs: ["You choose a percentage of your salary or a fixed dollar amount to contribute each pay period. Many employers match a portion of your contribution, which accelerates account growth.", "Investment options typically include mutual funds and annuity contracts. The compound growth over decades can turn modest regular contributions into a substantial retirement balance."], bullets: ["Employer matching is essentially free money — contribute at least enough to capture the full match.", "Some plans offer Roth contributions, where you pay taxes now but withdraw tax-free in retirement."] },
    { id: "how-to-use-the-403b-calculator-for-your-403b-retirement-plan", heading: "How to use the 403(b) calculator", paragraphs: ["Select what you want to find out from the dropdown: final balance, initial balance, required salary, contribution percentage, retirement age, or required rate of return. Fill in the remaining fields with your salary, contribution rates, current age, retirement age, and expected return.", "The calculator projects year-by-year account growth, showing how salary increases and compound interest build your balance over time. It also displays employer contributions separately so you can see the full picture."], bullets: ["Use 'Final balance' mode to project how much you will have at retirement.", "Use 'Required rate of return' mode to find what growth rate you need to hit a target balance.", "Adjust the employer contribution percentage to see the impact of different matching levels."] },
    { id: "difference-between-401k-vs-403b-account", heading: "Difference between 401(k) vs. 403(b) account", paragraphs: ["Both 401(k) and 403(b) plans offer tax-deferred growth and similar contribution limits, but they differ in who offers them and some specific features. 401(k) plans are offered by private employers, while 403(b) plans are for the tax-exempt sector.", "Some 403(b) plans allow additional catch-up contributions for employees with 15 or more years of service, a feature not available in 401(k) plans."], bullets: ["Both plans have the same annual employee contribution limit for 2026.", "403(b) plans may offer fewer investment options compared to 401(k) plans.", "The 15-year catch-up rule allows long-tenured 403(b) participants to contribute an extra $3,000 per year."] },
    { id: "pros-and-cons-of-403b-plan", heading: "Pros and cons of 403(b) plan", paragraphs: ["The main advantage is tax-deferred growth, which lets your investments compound more efficiently than in a taxable account. Employer matching further boosts returns.", "Potential drawbacks include limited investment choices, early withdrawal penalties, and required minimum distributions starting at age 73."], bullets: ["Pros: tax-deferred growth, employer matching, reduced current taxable income, automatic payroll deductions.", "Cons: limited investment options compared to IRAs, penalties for early withdrawal before age 59½, required minimum distributions apply."] },
    { id: "403b-calculator-disclaimer", heading: "403(b) calculator disclaimer", paragraphs: ["This calculator provides estimates based on constant annual salary growth and a steady rate of return. Actual investment returns vary year to year and may be negative. Tax laws, contribution limits, and plan rules change periodically.", "Consult a qualified financial advisor or your plan administrator for advice specific to your situation. Do not rely solely on calculator projections for retirement planning decisions."] },
    { id: "faqs", heading: "FAQs", paragraphs: ["The calculator assumes a fixed annual salary increase and constant rate of return throughout the accumulation period. In reality, both will fluctuate.", "Employer contributions are modeled at the same percentage as your input. Actual matching formulas may have caps or vesting schedules that are not reflected here."] }
  ];

  if (item.slug === "acceleration-calculator") return [
    { id: "what-is-acceleration-acceleration-definition", heading: "What is acceleration? \u2014 acceleration definition", paragraphs: ["Acceleration is the rate at which velocity changes with time. In everyday language, acceleration means speeding up, but in physics it refers to any change in velocity\u2014including slowing down (deceleration) and changing direction.", "The standard unit is meters per second squared (m/s\u00B2). An object in free fall near Earth's surface accelerates at approximately 9.81 m/s\u00B2, commonly expressed as 1 g."] },
    { id: "how-to-find-acceleration-acceleration-calculator", heading: "How to find acceleration? \u2013 acceleration calculator", paragraphs: ["This calculator offers three paths: compute acceleration from the speed difference and time, from the distance traveled, or from mass and force via Newton's second law. Choose the formula that matches the measurements you already have.", "Each formula assumes constant acceleration. If the acceleration changes during the motion, these equations produce an average value over the entered interval."] },
    { id: "acceleration-formula-three-acceleration-equations", heading: "Acceleration formula \u2014 three acceleration equations", paragraphs: ["Speed difference formula: a = (v\u2082 \u2212 v\u2081) / t. This is the most direct definition of average acceleration\u2014the final speed minus the initial speed, divided by the elapsed time.", "Distance traveled formula: a = 2 \u00D7 (d \u2212 v\u2080 \u00D7 t) / t\u00B2. This is derived from the kinematic equation d = v\u2080\u00B7t + \u00BD\u00B7a\u00B7t\u00B2 and works when you know the distance covered from rest or from a known starting speed.", "Mass and force formula (Newton's second law): a = F / m. The net force acting on an object divided by its mass gives the resulting acceleration."], bullets: ["a = (v\u2082 \u2212 v\u2081) / t \u2014 use when you know initial speed, final speed, and time.", "a = 2 \u00D7 (d \u2212 v\u2080 \u00D7 t) / t\u00B2 \u2014 use when you know initial speed, distance, and time.", "a = F / m \u2014 use when you know net force and mass."] },
    { id: "acceleration-units", heading: "Acceleration units", paragraphs: ["The SI unit of acceleration is meters per second squared (m/s\u00B2). Common alternatives include feet per second squared (ft/s\u00B2), standard gravity (g = 9.80665 m/s\u00B2), and kilometers per hour per second (km/h\u00B7s).", "In physics problems, always convert all inputs to consistent units before calculating. Mixing meters with feet or seconds with hours produces meaningless results unless the conversion is handled first."] },
    { id: "acceleration-examples", heading: "Acceleration examples", paragraphs: ["Car acceleration: a car reaches 10 m/s from rest in 5 seconds. Using the speed difference formula, a = (10 \u2212 0) / 5 = 2 m/s\u00B2.", "Distance example: an object starts from rest and travels 100 m in 5 seconds. a = 2 \u00D7 (100 \u2212 0 \u00D7 5) / 5\u00B2 = 8 m/s\u00B2.", "Force example: a 50 N net force acts on a 10 kg mass. a = 50 / 10 = 5 m/s\u00B2."] },
    { id: "faqs", heading: "FAQs", paragraphs: ["Is acceleration the same as speed? No. Speed is a scalar describing how fast something moves, while acceleration describes how that speed changes over time.", "Can acceleration be negative? Yes. Negative acceleration (deceleration) means the object is slowing down. The sign depends on the chosen coordinate system.", "What is the difference between average and instantaneous acceleration? Average acceleration covers a time interval. Instantaneous acceleration is the limit as the time interval approaches zero."] }
  ];

  if (item.slug === "net-pay-calculator") return [
    { id: "whats-the-difference-between-net-and-gross", heading: "What's the difference between net and gross?", paragraphs: ["Gross pay is the amount before tax is removed. Net pay is the amount left after tax. The tax amount is the difference between the two figures.", "A tax percentage based on gross pay is not numerically identical to a markup percentage based on net pay, so select the direction that matches your calculation."] },
    { id: "how-to-use-the-gross-to-net-calculator", heading: "How to use the gross to net calculator", paragraphs: ["Choose gross to net when you know the gross amount and the percentage deducted from it. Choose net to gross when you know the net amount and the tax percentage measured from net.", "Enter the available amount and tax rate. The calculator updates the gross amount, net amount, and tax amount immediately."] },
    { id: "fica-taxes", heading: "FICA taxes", paragraphs: ["US paychecks may include Social Security and Medicare deductions in addition to income tax. This calculator applies one combined percentage and does not reproduce a complete payroll return.", "For payroll planning, combine only deductions that use the same taxable base."] },
    { id: "how-do-i-calculate-gross-given-net-and-tax-from-net", heading: "How do I calculate gross given net and tax from net?", paragraphs: ["When the tax rate applies to gross, recover gross from net with gross = net / (1 - tax rate). For a net amount of $4,000 and a 25% tax rate, gross is $5,333.33.", "The tax amount is gross minus net, which is $1,333.33 in this example."] },
    { id: "how-do-i-calculate-net-given-gross-and-tax-from-gross", heading: "How do I calculate net given gross and tax from gross?", paragraphs: ["When tax is expressed as a percentage of gross, net equals gross multiplied by one minus the tax rate. A $5,000 gross amount with a 20% deduction produces $4,000 net.", "A tax-from-gross rate must stay below 100%, otherwise no positive net amount remains."] },
    { id: "faqs", heading: "FAQs", paragraphs: ["This percentage converter does not apply tax brackets, allowances, credits, or jurisdiction-specific payroll rules.", "Gross-to-net and net-to-gross percentages differ because they use different base amounts. A 20% deduction from gross corresponds to a 25% addition to net."] }
  ];

  if (item.slug === "credit-card-minimum-payment-calculator") return [
    { id: "what-is-credit-card-minimum-payment", heading: "What is credit card minimum payment?", paragraphs: ["A credit card minimum payment is the smallest amount the issuer requires for a billing period. It may be a fixed floor, a percentage of the balance, or a percentage plus accrued interest.", "Paying only the minimum can keep an account current, but it usually extends repayment and increases total interest."] },
    { id: "what-is-the-credit-card-minimum-payment-calculator-formula", heading: "What is the credit card minimum payment calculator formula?", paragraphs: ["For a flat-percentage plan, each payment is the larger of the fixed minimum and the selected percentage of the current balance. For percentage-plus-interest, monthly interest is added to that percentage comparison.", "Fixed-payment mode applies the same selected payment each month. Desired-term mode uses the standard amortization payment needed to repay the balance within the chosen number of months."] },
    { id: "how-to-use-the-credit-card-minimum-payment-calculator", heading: "How to use the credit card minimum payment calculator?", paragraphs: ["Enter the statement balance and APR, then select minimum payments, fixed payments, or a desired payback term. Every plan is calculated independently.", "Use the optional extra payment to compare faster payoff. Change capitalization frequency only when the card agreement uses a frequency other than monthly."] },
    { id: "disclaimer", heading: "Disclaimer", paragraphs: ["This estimate assumes no new purchases, fees, penalties, or rate changes. Actual card statements may use daily balances, transaction-specific rates, and issuer-specific minimum-payment rules.", "Check the card agreement and statement before making repayment decisions."] }
  ];

  if (item.slug === "adjusted-body-weight-calculator" || item.slug === "adjusted-weight-calculator") return [
    { id: "what-is-adjusted-body-weight", heading: "What is adjusted body weight?", paragraphs: ["Adjusted body weight (ABW) is a calculated weight used in clinical settings, particularly when estimating medication doses for patients whose actual body weight may not accurately reflect their lean body mass.", "ABW sits between the actual body weight and the ideal body weight. It uses a correction factor (commonly 0.4, or 40%) to partially account for the excess weight that differs from lean tissue."] },
    { id: "how-to-use-the-adjusted-body-weight-calculator", heading: "How to use the adjusted body weight calculator?", paragraphs: ["Select the sex, then enter the height and actual body weight. The calculator first computes the ideal body weight using the Robinson formula, then applies the ABW formula to produce the adjusted body weight.", "Keep height and weight in consistent metric units for the most straightforward calculation. The result is displayed in the same unit as the actual weight you entered."] },
    { id: "how-to-calculate-adjusted-body-weight", heading: "How to calculate adjusted body weight?", paragraphs: ["The adjusted body weight formula is ABW = IBW + 0.4 \u00D7 (actual weight \u2212 IBW). This means the adjusted weight equals the ideal body weight plus 40% of the difference between actual and ideal weight.", "Ideal body weight is calculated using the Robinson formula. For males: IBW = 52 + 1.9 \u00D7 (height in cm \u2212 152.4) / 2.54. For females: IBW = 49 + 1.7 \u00D7 (height in cm \u2212 152.4) / 2.54."], bullets: ["Calculate IBW using the Robinson formula based on sex and height.", "Find the excess weight: actual weight \u2212 IBW.", "Multiply the excess by the correction factor (0.4).", "Add the result to IBW to get ABW."] },
    { id: "calculating-adjusted-body-weight-example", heading: "Calculating adjusted body weight \u2014 example", paragraphs: ["Example: a 170 cm male weighing 70 kg. First, compute the ideal body weight: IBW = 52 + 1.9 \u00D7 (170 \u2212 152.4) / 2.54 = 52 + 1.9 \u00D7 6.929 = 52 + 13.165 \u2248 65.2 kg.", "Then compute the adjusted body weight: ABW = 65.2 + 0.4 \u00D7 (70 \u2212 65.2) = 65.2 + 0.4 \u00D7 4.8 = 65.2 + 1.9 \u2248 67.1 kg."] },
    { id: "limitations-of-the-adjusted-body-weight-calculator", heading: "Limitations of the adjusted body weight calculator", paragraphs: ["The Robinson formula was developed in the 1980s and may not represent every population equally well. The 40% correction factor is a common clinical convention, not a universally proven constant.", "This calculator provides a planning estimate. Individual clinical judgment, current guidelines, and patient-specific factors should always supplement the result, especially for weight-based medication dosing."] },
    { id: "faqs", heading: "FAQs", paragraphs: ["When is adjusted body weight used instead of actual weight? ABW is most commonly used for weight-based drug dosing in obese patients, though clinical practice varies by medication and institution.", "Why is the correction factor 0.4? This value was derived from observations that approximately 40% of excess body weight in obesity is metabolically active lean tissue.", "Should I always use ABW for medication dosing? No. The appropriate weight metric depends on the specific drug, patient characteristics, and current evidence. Always consult a qualified healthcare professional."] }
  ];

  if (isMortgageCalculator(item)) {
    return buildMortgageSections(item, fields, resultRows, relatedCalculators);
  }

  const purpose = purposeByMode[mode] || "the calculation topic, inputs, and result";
  const whoUses = pickSpecificUsers(item);
  const scenarios = scenarioByMode[mode] || [
    "when you want a fast first-pass estimate before doing a manual review",
    "when one assumption change could materially affect the answer",
    "before copying a number into a quote, plan, report, or note"
  ];
  const fieldExamples = fields.slice(0, 8).map(formatFieldExample);
  const keyword = getKeyword(item);
  const lowerKeyword = lowerFirst(keyword);
  const formulaSummary = getFormulaExplanation(item, mode, fields, resultRows);
  const exampleCalculation = getExampleCalculation(item, fields, resultRows);
  const interpretation = buildInterpretationParagraph(item, mode, resultRows);
  const topicDefinition = getTopicDefinition(item, fields, mode);
  const metricContext = getMetricContext(item, mode);
  const resultLabels = resultRows.slice(0, 8).map((row) => row.label);
  const inputSummary = summarizeFormulaInputs(fields);
  const focusedFields = meaningfulFields(fields);
  const inputCaution = getInputCaution(item);
  const howToUseParagraphs = getHowToUseParagraphs(item, keyword);
  const commonMistakes = getCommonMistakeBullets(item, fields, keyword);
  const interactionBullets = buildTopicInteractionBullets(item, fields, resultRows);
  const interactionParagraphs = buildInputInteractionParagraphs(item, keyword, inputSummary);

  return [
    {
      heading: getWhatIsHeading(item),
      paragraphs: topicDefinition
    },
    {
      heading: `${keyword} Formula and Calculation Method`,
      paragraphs: [
        formulaSummary,
        `The main values to check are ${inputSummary}. Those values should describe the same situation before you rely on the ${lowerKeyword} result.`,
        inputCaution
      ]
    },
    {
      heading: `How to Use the ${item.name}`,
      paragraphs: howToUseParagraphs,
      subSections: [
        {
          heading: "Step-by-step",
          bullets: [
            `Enter ${formatLabel(focusedFields[0]?.label || "the main input")} using the unit shown on the form.`,
            focusedFields[1] ? `Add ${formatLabel(focusedFields[1].label)} with the same time period, unit system, or scenario in mind.` : `Review any optional settings before using the result.`,
            `Look at ${resultLabels.slice(0, 3).join(", ") || "the main result"} before making a decision.`,
            `Adjust one value at a time if you want to compare different ${lowerKeyword} cases.`
          ]
        },
        {
          heading: "Input guide",
          bullets: fields.slice(0, 12).map((field) => describeField(field))
        }
      ]
    },
    {
      heading: "Example Calculation",
      paragraphs: [
        exampleCalculation,
        getExampleFollowup(item, keyword)
      ],
      bullets: fieldExamples.slice(0, 5)
    },
    {
      heading: "Understanding Your Results",
      paragraphs: [
        interpretation,
        resultLabels.length
          ? `Useful result lines include ${resultLabels.join(", ")}. Read them together instead of relying only on the first number.`
          : `If the result looks unrealistic, check the input units and whether the values describe the same scenario.`,
        getResultTroubleshootingParagraph(item, keyword)
      ]
    },
    {
      heading: "Why This Metric Matters",
      paragraphs: [
        `${keyword} matters because it helps with ${metricContext}. A clear number makes it easier to compare options and explain why one choice looks better than another.`,
        `Use it ${scenarios[0]}. It can also help ${scenarios[1]}. Treat the result as a practical estimate, not as a promise that every real-world detail has been captured.`
      ],
      bullets: whoUses
    },
    {
      heading: `Common Mistakes When Calculating ${keyword}`,
      bullets: commonMistakes
    },
    {
      heading: `How ${keyword} Inputs Work Together`,
      paragraphs: interactionParagraphs,
      bullets: interactionBullets
    },
    {
      heading: `${keyword} Limitations`,
      paragraphs: [
        `The ${lowerKeyword} result is only as good as the values you enter. Even a correct formula can mislead you if the inputs are outdated, rounded too much, or measured under different conditions.`,
        professionalNoteForCategory(item.category),
        `If you plan to share the answer, keep the inputs with it. That makes the ${lowerKeyword} calculation easier to check, repeat, or update later.`
      ]
    },
    {
      heading: `Related ${keyword} Calculators`,
      paragraphs: [
        relatedCalculators.length
          ? `These related calculators cover follow-up questions that often come up when working with ${lowerKeyword}.`
          : `Related calculators can help when you want to compare a nearby idea or follow-up question.`
      ],
      bullets: relatedCalculators.map((related) => `${related.name}: compare a nearby ${lowerFirst(getKeyword(related))} question.`),
      links: relatedCalculators.map((related) => ({
        label: related.name,
        href: related.href || `/calculator/${related.slug}`,
        description: `Use the ${related.name.toLowerCase()} to compare a nearby ${lowerFirst(getKeyword(related))} question.`
      }))
    }
  ];
};

export const getCalculatorPageContent = (
  item: CalculatorItem,
  config: CalculatorConfig,
  allItems: CalculatorItem[]
): CalculatorPageContent => {
  const fields = flattenFields(config);
  const relatedCalculators = buildRelatedCalculators(item, allItems);
  const resultRows = config.resultRows || [];
  const sections = buildSections(item, config, fields, relatedCalculators);
  const faqs = buildFaqs(item, fields, resultRows, config.mode || item.slug, relatedCalculators);

  return {
    seoTitle: buildSeoTitle(item, config, fields),
    seoDescription: buildSeoDescription(item, config, fields),
    sections,
    faqs,
    faqIntro: buildFaqIntro(item),
    relatedCalculators,
    faqSchema: {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.answer
        }
      }))
    }
  };
};
