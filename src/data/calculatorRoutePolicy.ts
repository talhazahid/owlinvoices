export type FocusedCalculatorCategory = "invoice" | "tax" | "pricing" | "salary" | "business";

export type FocusedCalculatorRoute = {
  name: string;
  path: string;
  category: FocusedCalculatorCategory;
  description: string;
  catalogSlug?: string;
};

export const focusedCalculatorCategories = [
  { slug: "invoice", label: "Invoice Calculators", description: "Explore invoice calculators for due dates, deposits, partial payments, late fees, taxes, and totals so you can prepare clearer client billing." },
  { slug: "tax", label: "Tax Calculators", description: "Use practical tax calculators to estimate VAT, sales tax, income tax, self-employment tax, and freelance tax with editable rates and inputs." },
  { slug: "pricing", label: "Pricing Calculators", description: "Compare discounts, markup, profit margins, hourly rates, project fees, and commissions with focused pricing calculators for businesses." },
  { slug: "salary", label: "Salary Calculators", description: "Convert salary and hourly pay, estimate overtime and take-home income, and compare contractor versus employee compensation with clear calculators." },
  { slug: "business", label: "Business Calculators", description: "Plan mileage costs, payment processing fees, and break-even targets with practical calculators built for freelancers and small businesses." }
] as const;

export const focusedCalculatorRoutes: FocusedCalculatorRoute[] = [
  { name: "Invoice Calculator", path: "/create-an-invoice-free", category: "invoice", description: "Create an itemized invoice and calculate tax, discounts, shipping, and the final total." },
  { name: "Invoice Due Date Calculator", path: "/calculator/invoice-due-date-calculator", category: "invoice", description: "Add Net 7, 14, 30, 45, 60, or custom terms to an invoice date." },
  { name: "Late Payment Fee Calculator", path: "/calculator/late-payment-fee-calculator", category: "invoice", description: "Estimate a transparent late fee from an overdue balance, rate, and time period." },
  { name: "Deposit Calculator", path: "/calculator/deposit-calculator", category: "invoice", description: "Calculate an upfront project deposit and the remaining balance." },
  { name: "Partial Payment Calculator", path: "/calculator/partial-payment-calculator", category: "invoice", description: "Track payments received and the balance still due on an invoice." },
  { name: "VAT Calculator", path: "/vat-calculator", category: "tax", description: "Add or remove VAT and compare net, tax, and gross amounts." },
  { name: "Sales Tax Calculator", path: "/calculator/sales-tax-calculator", catalogSlug: "sales-tax-calculator", category: "tax", description: "Calculate sales tax and the tax-inclusive invoice total." },
  { name: "Income Tax Calculator", path: "/calculator/income-tax-calculator", catalogSlug: "income-tax-calculator", category: "tax", description: "Estimate income tax using your own current rates and assumptions." },
  { name: "Self-Employment Tax Calculator", path: "/calculator/self-employment-tax-calculator", category: "tax", description: "Estimate self-employment tax from net business profit and an editable rate." },
  { name: "Freelancer Tax Calculator", path: "/calculator/freelancer-tax-calculator", category: "tax", description: "Estimate income and self-employment taxes on freelance profit." },
  { name: "Take-Home Pay Calculator", path: "/calculator/take-home-paycheck-calculator", catalogSlug: "take-home-paycheck-calculator", category: "salary", description: "Estimate take-home pay after taxes and deductions." },
  { name: "Paycheck Calculator", path: "/paycheck-calculator", category: "salary", description: "Model salary or hourly pay, deductions, and net pay by pay period." },
  { name: "Discount Calculator", path: "/discount-calculator", category: "pricing", description: "Calculate savings and the final price after a percentage or fixed discount." },
  { name: "Markup Calculator", path: "/calculator/markup-calculator", catalogSlug: "markup-calculator", category: "pricing", description: "Convert cost and markup into a selling price." },
  { name: "Profit Margin Calculator", path: "/calculator/margin-calculator", catalogSlug: "margin-calculator", category: "pricing", description: "Calculate profit, margin, markup, cost, or selling price." },
  { name: "Hourly Rate Calculator", path: "/calculator/hourly-rate-calculator", category: "pricing", description: "Set a sustainable hourly rate from income goals, expenses, and billable hours." },
  { name: "Freelance Project Rate Calculator", path: "/calculator/freelance-project-rate-calculator", category: "pricing", description: "Build a project quote from time, rate, revisions, expenses, and contingency." },
  { name: "Commission Calculator", path: "/calculator/commission-calculator", catalogSlug: "commission-calculator", category: "pricing", description: "Calculate commission and earnings after commission." },
  { name: "Salary to Hourly Calculator", path: "/calculator/salary-to-hourly-calculator", catalogSlug: "salary-to-hourly-calculator", category: "salary", description: "Convert annual salary into hourly, weekly, and monthly equivalents." },
  { name: "Hourly to Salary Calculator", path: "/calculator/hourly-to-salary-calculator", catalogSlug: "hourly-to-salary-calculator", category: "salary", description: "Annualize an hourly rate using weekly hours and working weeks." },
  { name: "Overtime Calculator", path: "/calculator/overtime-calculator", catalogSlug: "overtime-calculator", category: "salary", description: "Calculate regular pay, overtime pay, and total earnings." },
  { name: "Contractor vs Employee Calculator", path: "/calculator/contractor-vs-employee-calculator", category: "salary", description: "Compare employee compensation with contractor revenue and costs." },
  { name: "Mileage Calculator", path: "/calculator/mileage-calculator", catalogSlug: "mileage-calculator", category: "business", description: "Calculate business distance, fuel use, or mileage cost." },
  { name: "Payment Processing Fee Calculator", path: "/calculator/payment-processing-fee-calculator", category: "business", description: "Calculate processing fees, net proceeds, or the amount to charge." },
  { name: "Break-Even Calculator", path: "/calculator/break-even-calculator", catalogSlug: "break-even-calculator", category: "business", description: "Find the sales volume or revenue needed to cover fixed and variable costs." }
];

export const focusedCatalogSlugs = focusedCalculatorRoutes.flatMap((route) => route.catalogSlug ? [route.catalogSlug] : []);

// Access-log review on 2026-07-26: routes with at least 25 non-obvious-bot 200 requests
// across the available nginx rotations. These remain 200 pending Search Console and
// backlink-tool review, but are intentionally absent from navigation and the sitemap.
export const legacyCalculatorHoldSlugs = [
  "mortgage-calculator", "auto-loan-calculator", "loan-calculator", "house-affordability-calculator",
  "interest-calculator", "401k-calculator", "inflation-calculator", "salary-calculator",
  "long-division-calculator", "finance-calculator", "college-cost-calculator",
  "compound-interest-calculator", "picture-frame-calculator", "budget-calculator",
  "interest-rate-calculator", "tip-calculator", "payment-calculator", "debt-payoff-calculator",
  "mayan-numeral-calculator", "mortgage-payoff-calculator", "debt-consolidation-calculator",
  "savings-calculator", "rectangle-calculator", "big-number-calculator"
] as const;

export const calculatorRedirects: Record<string, string> = {
  "/calculator/vat-calculator": "/vat-calculator",
  "/calculator/discount-calculator": "/discount-calculator",
  "/mileage-reimbursement-calculator": "/calculator/mileage-calculator",
  "/calculator/mileage-reimbursement-calculator": "/calculator/mileage-calculator",
  "/calculator/hourly-paycheck-calculator": "/paycheck-calculator",
  "/calculator/net-pay-calculator": "/paycheck-calculator",
  "/calculator/percent-off-calculator": "/discount-calculator",
  "/calculator/percentage-discount-calculator": "/discount-calculator",
  "/calculator/double-discount-calculator": "/discount-calculator",
  "/calculator/triple-discount-calculator": "/discount-calculator",
  "/calculator/gross-margin-calculator": "/calculator/margin-calculator",
  "/calculator/net-profit-margin-calculator": "/calculator/margin-calculator",
  "/calculator/operating-margin-calculator": "/calculator/margin-calculator",
  "/calculator/margin-calculator-classic": "/calculator/margin-calculator",
  "/calculator/sales-commission-calculator": "/calculator/commission-calculator",
  "/calculator/consulting-fees-calculator": "/calculator/hourly-rate-calculator",
  "/calculator/paypal-fee-calculator": "/calculator/payment-processing-fee-calculator"
};

export const retainedCalculatorPaths = new Set(focusedCalculatorRoutes.map((route) => route.path));
export const legacyHoldPaths = new Set(legacyCalculatorHoldSlugs.map((slug) => `/calculator/${slug}`));
