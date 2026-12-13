export const focusedCalculatorSectionDetails: Record<string, string[]> = {
  "invoice-due-date": [
    "The result is produced by adding the selected number of calendar days to the issue date. For example, an invoice issued on 1 March with Net 30 terms normally has a calculated due date of 31 March.",
    "Using one documented starting date also makes reminders and aging reports more reliable. If the customer must approve a deliverable before the clock starts, record that approval date instead of silently changing the invoice date.",
    "Place the due date near the invoice number and total due, then repeat the agreed term in the payment notes. Accounts-payable staff should be able to identify the deadline without reading a contract or calculating it themselves.",
    "Where a deadline falls on a non-working day, agree whether payment moves to the previous or next business day. International work may involve different banking holidays, so confirm the convention before sending a time-sensitive invoice."
  ],
  "late-fee": [
    "The proportional method used here divides the annual percentage by 365 and applies it only for the entered overdue period. It is designed for a simple interest estimate and does not compound earlier fees into the balance.",
    "For several payments, first total the amounts that have cleared and subtract them from the original balance. If payments arrived on different dates, a precise statement may require separate calculations for each period rather than one blended number.",
    "Some agreements use a fixed charge, a monthly percentage, or the lower of a contractual rate and a statutory maximum. Convert the terms carefully and never assume that an annual-rate estimate replaces the wording in the signed agreement.",
    "A professional overdue notice should separate principal from the estimated fee and identify the calculation date. This lets the customer see why the total changed and prevents the fee from appearing to be an unexplained new service charge."
  ],
  deposit: [
    "The calculator multiplies the full project value by the deposit percentage, then subtracts that amount to show the unpaid project balance. It is useful for proposals, deposit invoices, and milestone plans before work begins.",
    "A larger deposit can be appropriate when a project requires materials, subcontractors, or a substantial block of reserved time. For lower-risk repeat work, a smaller deposit or milestone schedule may provide enough protection without creating unnecessary friction.",
    "Clarify what happens if either party cancels, whether expenses are deducted before a refund, and whether work starts only after cleared payment. Precise terms protect both the customer and the supplier from different assumptions.",
    "On the final invoice, show the deposit as an amount already paid rather than as a discount. That treatment preserves the agreed project value and makes revenue, tax, and customer payment records easier to reconcile."
  ],
  "partial-payment": [
    "The percentage paid is calculated from cleared payments divided by the current invoice total. The remaining balance cannot fall below zero, so any overpayment should be reviewed separately instead of being hidden inside the invoice result.",
    "Match each payment using the invoice number, bank reference, amount, and receipt date. Reliable matching is especially important when one customer has several open invoices or sends a single transfer covering multiple documents.",
    "Keep the original invoice intact and attach a payment history or updated statement to it. Creating a replacement invoice for every installment can duplicate revenue and make both parties' records harder to reconcile.",
    "If a credit note changes the total, apply it as a documented adjustment before calculating the new balance. This keeps the arithmetic traceable and makes the remaining amount easier to defend during an audit or customer query."
  ],
  "self-employment-tax": [
    "The estimate follows a simple planning model: revenue minus entered expenses produces net earnings, and the effective rate is applied to that amount. A negative result is treated as no taxable profit for this calculation.",
    "Reconcile revenue with invoices and bank deposits, then group expenses using the categories required by your records. Consistent classification makes the estimate more useful and reduces the risk of counting the same expense twice.",
    "An effective rate blends the overall liability into one percentage, while an actual return may apply several bands and limits. The estimate will therefore become less reliable when income changes significantly or special reliefs apply.",
    "Consider moving the estimated amount into a separate tax reserve whenever customers pay invoices. Regular transfers can make quarterly or annual deadlines easier to manage than waiting to fund the full liability at the end of the period."
  ],
  "freelancer-tax": [
    "The calculator combines the income-tax and self-employment rates after estimating profit. Keeping the components visible helps you understand whether a higher reserve is driven by business profit, tax assumptions, or both.",
    "Record collected VAT or sales tax as a liability where the applicable rules require it, not as spendable income. Expense inputs should likewise exclude recoverable tax when your accounting method records that amount separately.",
    "Freelancers with employment income, investments, or multiple businesses may have a different overall rate from the one suggested by freelance profit alone. Use a rate that reflects the complete tax position rather than an isolated invoice.",
    "Review the estimate monthly or after a large project payment. A rolling forecast based on paid invoices and recorded expenses gives a more practical reserve target than an annual projection that is never refreshed."
  ],
  "hourly-rate": [
    "The revenue target combines desired income and annual operating costs. Dividing that target by realistic billable hours reveals the minimum rate needed before optional profit, tax reserves, or risk premiums are added.",
    "Calculate billable time from working weeks, weekly hours, and expected utilization. A small change in utilization can materially change the result because the same annual target must be recovered from fewer client hours.",
    "Review recurring subscriptions, equipment replacement, insurance, accounting, marketing, and workspace costs at least annually. Understating overhead can make a busy schedule appear profitable while the business still loses money.",
    "Round the result into a clear commercial rate and compare it with the value and complexity of the service. For fixed projects, use the rate internally to test whether the proposed price still covers the expected effort."
  ],
  "project-rate": [
    "The base labor amount comes from planned hours multiplied by the working rate. Revision time and direct expenses are added before contingency, giving a transparent view of how the final project estimate is constructed.",
    "Estimate discovery, meetings, production, quality checks, handover, and administration as separate tasks. This reduces optimism bias and makes it easier to explain the quote or revise it when the scope changes.",
    "Use current supplier prices and identify any costs that can vary with customer choices. Where exchange rates or third-party prices are uncertain, state how long the quote remains valid and who carries the difference.",
    "A contingency percentage is most useful for normal uncertainty inside a defined scope. New deliverables, additional revision rounds, or delayed client inputs should trigger a written change request instead of consuming the entire allowance."
  ],
  "contractor-employee": [
    "The employee side adds entered benefits to salary, while the contractor side subtracts business expenses from annual revenue. The difference is a planning comparison, not a complete measure of personal disposable income.",
    "Convert paid leave, retirement contributions, insurance, bonuses, and employer-funded benefits into reasonable annual values. Leaving benefits at zero can make a contractor offer look stronger simply because part of the employee package was omitted.",
    "Contractors should estimate software, equipment, professional insurance, accounting, marketing, and unpaid administrative time. Also consider the cash-flow effect of slower customer payments and periods between contracts.",
    "Use the financial result alongside the legal and practical characteristics of the role. A higher gross figure does not compensate automatically for an incorrectly classified relationship or unsuitable working conditions."
  ],
  "processing-fee": [
    "The fee estimate applies the percentage to the transaction amount and then adds the fixed charge. The net result shows what should remain after that fee, before refunds, disputes, conversion costs, or other processor charges.",
    "Processor pricing may differ for domestic cards, international cards, wallets, manually entered payments, and subscriptions. Use the rate attached to the actual transaction type rather than the provider's lowest advertised headline price.",
    "When surcharging is permitted, disclose the amount before payment and ensure it does not exceed applicable limits. A business may instead include expected processing costs in its general pricing to keep checkout simpler.",
    "In accounting records, debit the full customer payment and record the processor deduction as a fee expense. Matching both entries to the payout explains why the bank deposit is lower than the invoice amount."
  ],
  "sales-tax": [
    "The calculator uses a straightforward formula: taxable subtotal multiplied by the entered percentage equals sales tax. Adding that tax to the subtotal produces the amount the customer is expected to pay.",
    "Build the taxable subtotal only from items covered by the relevant rules. Discounts, delivery charges, digital products, services, resale customers, and marketplace transactions may each require different treatment.",
    "Rates can depend on the seller's location, the customer's destination, or where the service is performed. Confirm the correct sourcing rule as well as the percentage, particularly for remote and cross-border sales.",
    "Invoices should identify the tax type and rate and keep it separate from the underlying sale. Regularly reconcile the amount collected with the liability recorded for the filing period so it is not mistaken for operating cash."
  ],
  "salary-to-hourly": [
    "The hourly equivalent equals annual salary divided by weekly hours and paid weeks. Monthly and weekly figures are also shown so offers with different stated pay periods can be compared on a consistent basis.",
    "If paid leave is included in salary, count those weeks as paid even though they are not worked. If leave is unpaid, reduce paid weeks to avoid overstating the effective annual earnings represented by the schedule.",
    "The conversion does not assign a value to insurance, retirement contributions, allowances, or bonuses. Add those items separately when comparing employment packages or deciding whether a contractor rate is competitive.",
    "Use the hourly result as one reference point, then consider expected overtime and the real number of hours required by the role. A nominally higher salary can have a lower effective hourly value when working time is substantially longer."
  ],
  "hourly-to-salary": [
    "Annualized pay is calculated by multiplying the hourly rate by weekly hours and paid weeks. The result assumes the entered schedule continues consistently and therefore works best as a planning baseline.",
    "For variable schedules, use an average based on representative pay periods rather than the busiest recent week. Seasonal workers may obtain a better estimate by entering the number of weeks they realistically expect to be paid.",
    "Overtime, commissions, tips, and shift premiums should be estimated separately because they may use different rates or fluctuate. Adding them blindly to the hourly rate can overstate stable base earnings.",
    "To estimate take-home pay, continue with a paycheck calculation using current tax and deduction assumptions. The salary equivalent shown here remains a gross figure and should not be treated as money available to spend."
  ],
  overtime: [
    "The calculator separates regular pay from overtime pay and applies the selected multiplier only to overtime hours. Adding both components produces the gross pay estimate for the period entered.",
    "Enter regular and overtime hours independently so hours are not paid twice. Where local rules define a weekly threshold, check that the regular-hours input stops at that threshold before adding overtime.",
    "Common multipliers include time-and-a-half and double time, but eligibility and calculation bases vary. Some bonuses or premiums may need to be included in the regular rate before overtime is calculated.",
    "Compare the estimate with the hours, rate, and period shown on the payslip. Differences may reflect payroll cutoffs, rounding, unpaid breaks, statutory rules, or a different definition of the regular rate."
  ],
  commission: [
    "Commission is estimated by multiplying eligible sales by the entered percentage and adding any base pay. The result separates fixed and variable earnings so the contribution of each component remains clear.",
    "Use only revenue recognized by the compensation plan. Returns, cancellations, tax, shipping, discounts, uncollected invoices, and shared accounts may be excluded depending on the written scheme.",
    "Tiered plans may apply one rate to all sales after a threshold or different rates to separate bands. Calculate those bands individually when the plan cannot be represented accurately by one blended percentage.",
    "A commission statement should list the measurement period, eligible sales, adjustments, rate, and payment date. Transparent records help sales staff and finance teams resolve discrepancies without reconstructing the calculation later."
  ],
  "income-tax": [
    "The calculator subtracts entered deductions from annual income, applies the federal and state or local effective rates, and compares the estimated liability with tax already paid. The result is a planning balance due or refund estimate.",
    "Do not enter tax credits as deductions: deductions generally reduce taxable income, while credits generally reduce tax itself. Mixing the two can materially understate or overstate the result shown by this simplified model.",
    "A marginal rate applies only to income within a particular band, whereas an effective rate represents tax divided by taxable income. Using a top marginal rate for the entire amount will usually produce an inflated estimate.",
    "A displayed balance due means estimated tax exceeds payments entered; a refund means payments exceed the estimate. Filing status, allowances, credits, investment income, and jurisdiction-specific rules can change the official outcome."
  ]
};
