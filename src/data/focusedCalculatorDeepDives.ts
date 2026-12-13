export type FocusedCalculatorDeepDive = {
  formula: string;
  example: string;
  interpretation: string;
  workflow: string;
};

export const focusedCalculatorDeepDives: Record<string, FocusedCalculatorDeepDive> = {
  "invoice-due-date": {
    formula: "The core calculation is invoice date plus the agreed number of calendar days. Net 7 adds seven days, Net 30 adds thirty days, and a custom term adds the exact number entered; the calculation does not automatically move a weekend or public-holiday deadline.",
    example: "If an invoice is issued on 12 August with Net 30 terms, the initial calculated deadline is 11 September. If the agreement says payment must arrive on a banking day and that date is unavailable, apply the contract's stated adjustment convention before publishing the due date.",
    interpretation: "The calculated date is the operational deadline to display on the invoice and use in reminders. It is not necessarily the date cash reaches the bank, because payment processing, approval queues, and international transfers can add time after a customer initiates payment.",
    workflow: "Before sending, confirm the issue date, term, calculated deadline, customer purchase-order requirements, and holiday treatment. Save those values with the invoice so reminder timing and accounts-receivable aging can be reproduced later without relying on memory."
  },
  "late-fee": {
    formula: "This calculator uses simple daily interest: overdue balance multiplied by the annual rate, multiplied by overdue days, divided by 365. It does not compound fees, and it assumes the entered annual rate applies uniformly throughout the overdue period.",
    example: "For a $5,000 unpaid balance, a 12% annual rate, and 45 overdue days, the estimate is $73.97. The revised balance would be $5,073.97, provided the contract and applicable rules permit that rate and method.",
    interpretation: "Read the fee separately from the original principal. A small fee may still justify a reminder, while a large fee should prompt an additional check of the rate format, overdue-day count, partial payments, and any statutory cap before it is communicated.",
    workflow: "Retain the original invoice, signed terms, payment history, reminder dates, and fee calculation. On the notice, state the calculation date and explain that the balance may change if payment remains outstanding, rather than presenting an undated total."
  },
  deposit: {
    formula: "Deposit amount equals total project value multiplied by the deposit percentage. Remaining balance equals project value minus the deposit, so a 30% deposit on a $10,000 project produces $3,000 upfront and $7,000 remaining.",
    example: "A designer quoting $6,400 with a 40% deposit would request $2,560 before starting. The later milestone or final invoice should show the full $6,400 value, credit the $2,560 already paid, and request only the remaining $3,840.",
    interpretation: "The deposit result is a payment allocation, not an automatic price increase or discount. Compare it with unavoidable upfront costs and reserved capacity to decide whether the percentage provides adequate protection without placing an unreasonable burden on the customer.",
    workflow: "Confirm the project total, tax treatment, deposit percentage, refund policy, start condition, and remaining-payment milestones. Record the cleared deposit against the same customer and project reference so it can be credited correctly on every later invoice."
  },
  "partial-payment": {
    formula: "Remaining balance equals the current invoice total minus cleared payments. Percentage paid equals cleared payments divided by the invoice total, multiplied by 100; where payments exceed the invoice, the displayed balance stops at zero and the excess requires separate review.",
    example: "If a $2,400 invoice receives an $800 installment, 33.33% has been paid and $1,600 remains. A later $600 payment raises the cleared total to $1,400, making the updated balance $1,000 without creating a second sale.",
    interpretation: "Use the remaining balance as the amount currently collectible, while keeping the percentage paid as a progress indicator. If the number disagrees with accounting records, check credit notes, refunds, transaction fees, and whether every entered payment actually cleared.",
    workflow: "Match each receipt to the original invoice number, record its date and method, and send an updated statement when useful. Preserve the initial total and every adjustment so the customer can reconcile the balance from the same documentary trail."
  },
  "self-employment-tax": {
    formula: "The planning model subtracts deductible business expenses from revenue to estimate net earnings, then multiplies that amount by the effective self-employment tax rate entered. It does not calculate jurisdiction-specific thresholds, contribution caps, credits, or progressive income tax.",
    example: "With $80,000 revenue, $20,000 eligible expenses, and a 15% effective rate, estimated net earnings are $60,000 and the tax reserve is $9,000. Changing the rate by only two percentage points changes the reserve by $1,200.",
    interpretation: "The result is most useful as a cash-reserve target. A zero or low estimate may be legitimate when expenses are high, but it can also reveal missing revenue, duplicated expenses, or an effective rate that does not represent the user's complete circumstances.",
    workflow: "Reconcile invoices, receipts, expense categories, and tax payments at least monthly. Replace provisional rates with current official estimates as the year progresses, and keep enough detail to explain how the reserve was derived if income changes materially."
  },
  "freelancer-tax": {
    formula: "Taxable freelance profit is revenue minus deductible business expenses. The calculator applies the entered income-tax and self-employment rates to that profit separately, then combines them to estimate the overall tax reserve.",
    example: "A freelancer with $70,000 revenue and $10,000 expenses has $60,000 estimated profit. At effective rates of 18% income tax and 14% self-employment tax, the combined planning reserve is $19,200 before payments already made.",
    interpretation: "The combined percentage is a budgeting assumption, not a tax bracket. Read the two tax components separately so an unrealistic total can be traced to the relevant rate rather than obscured inside one unexplained figure.",
    workflow: "Update revenue when the accounting method recognizes it, record deductible costs consistently, exclude collected sales tax or VAT where appropriate, and compare reserves with official installment requirements before each payment deadline."
  },
  "hourly-rate": {
    formula: "Required hourly rate equals desired annual income plus annual business expenses, divided by realistic billable hours. Billable hours are working weeks multiplied by weekly hours and utilization, so non-client work is explicitly reflected in the price.",
    example: "A consultant targeting $72,000 income with $18,000 overhead needs $90,000 revenue. With 1,200 realistic billable hours, the baseline is $75 per hour before any additional profit, tax buffer, urgency premium, or project risk adjustment.",
    interpretation: "Treat the result as a financial floor rather than a universal market price. If the calculated rate seems unusually high, check utilization and expenses; if it seems low, confirm that leave, administration, taxes, and replacement equipment have not been omitted.",
    workflow: "Review the inputs quarterly, compare estimated hours with time-tracking data, and test completed projects against the baseline. Raise or restructure pricing when repeated scope growth or non-billable work pushes realized hourly earnings below the sustainable target."
  },
  "project-rate": {
    formula: "The estimate combines planned production hours, revision hours, hourly value, and direct expenses, then applies contingency to the defined cost base. The result represents a scoped project price rather than an open-ended promise to perform unlimited work.",
    example: "A project requiring 50 production hours and 8 revision hours at $90 per hour creates $5,220 labor. Adding $500 expenses and 10% contingency produces an indicative quote of $6,292 before any applicable tax.",
    interpretation: "Compare the final quote with the implied hours, commercial value, and customer's budget. A high contingency may indicate an unclear brief; a very low one may leave no room for ordinary uncertainty, coordination, or minor rework.",
    workflow: "Attach assumptions, deliverables, revision limits, expense treatment, milestones, and change-request terms to the quote. After delivery, compare actual hours and costs with the estimate so future project rates improve rather than repeating the same estimation error."
  },
  "contractor-employee": {
    formula: "The employee comparison adds annual salary and valued benefits. The contractor comparison subtracts operating expenses from invoiced revenue; both sides remain before personal tax so location-specific tax treatment does not create a false universal answer.",
    example: "An $80,000 salary plus $16,000 of benefits represents $96,000 total employee compensation. A contractor billing $120,000 with $18,000 business costs retains $102,000 before personal tax, only $6,000 above that employee package.",
    interpretation: "A positive contractor difference is not automatically better compensation. Consider unpaid leave, revenue gaps, insurance, administrative time, payment delays, and risk; a negative difference may still be acceptable when flexibility or ownership has substantial personal value.",
    workflow: "Use annual values from actual offers, document how benefits were valued, estimate realistic billable months, and create low, expected, and high contractor scenarios. Separately confirm legal worker classification rather than treating compensation as the determining test."
  },
  "processing-fee": {
    formula: "Processor fee equals transaction amount multiplied by the percentage rate, plus the fixed fee. Net proceeds equal gross payment minus that charge; the gross-up calculation solves for the payment needed to retain a specified net amount after both components.",
    example: "At 2.9% plus $0.30, a $1,000 payment produces an estimated $29.30 fee and $970.70 net proceeds. To retain exactly $1,000, the required gross payment is higher because the percentage also applies to the additional amount.",
    interpretation: "Use the fee result for transaction-level cost and the net result for cash-flow planning. If a real payout differs, check international pricing, currency conversion, refunds, disputes, subscription charges, and whether several transactions were grouped into one bank deposit.",
    workflow: "Confirm the applicable pricing table, currency, card type, and surcharge rules before invoicing. In bookkeeping, record gross revenue and processor expense separately, then reconcile both with the processor statement and bank payout."
  },
  "sales-tax": {
    formula: "Sales tax equals taxable subtotal multiplied by the verified tax rate. The customer total equals taxable subtotal plus tax, while exempt items and charges excluded by local rules must remain outside the taxable base.",
    example: "A taxable subtotal of $1,250 at 8.25% produces $103.13 tax after currency rounding and a total of $1,353.13. If only $1,000 of the invoice is taxable, applying the rate to the full amount would overstate tax by $20.63.",
    interpretation: "The tax line is money collected for an authority rather than ordinary business revenue. An unexpectedly large result often indicates that an annual percentage was entered incorrectly, an exempt amount was included, or the wrong transaction location was used.",
    workflow: "Confirm nexus or registration obligations, sourcing location, taxable items, exemptions, rate date, and rounding policy. Preserve the calculation with the invoice and reconcile collected tax to the liability account before filing."
  },
  "salary-to-hourly": {
    formula: "Hourly equivalent equals annual salary divided by weekly hours and paid weeks. Weekly pay equals salary divided by paid weeks, while the monthly equivalent uses the annual salary divided by twelve for a consistent gross comparison.",
    example: "A $78,000 salary based on 40 hours for 52 paid weeks represents $37.50 per hour. If the role regularly requires 50 hours without additional pay, the practical hourly equivalent falls to $30 even though the stated salary is unchanged.",
    interpretation: "Use the result to normalize offers with different schedules, not as a complete measure of compensation. Paid leave, retirement contributions, insurance, bonuses, job security, and commuting costs can outweigh a modest difference in hourly equivalent.",
    workflow: "Verify contracted and realistic weekly hours, paid weeks, base salary, and recurring benefits. Compare both the formal schedule and an expected real-hours scenario, especially for roles where unpaid overtime is common."
  },
  "hourly-to-salary": {
    formula: "Annualized salary equals hourly rate multiplied by hours per week and paid weeks per year. Weekly pay is rate multiplied by weekly hours, and the monthly equivalent divides the annualized result by twelve.",
    example: "An employee earning $32 per hour for 37.5 hours over 50 paid weeks has estimated annual base pay of $60,000. Using 52 weeks instead would overstate earnings by $2,400 if two weeks are genuinely unpaid.",
    interpretation: "The result describes regular gross earnings under the entered schedule. It should not be read as guaranteed annual income where shifts vary, nor as take-home pay before taxes, benefits, garnishments, and other payroll deductions are applied.",
    workflow: "Build expected, conservative, and high-hours scenarios when schedules fluctuate. Add overtime, commission, tips, and premiums separately, then use a paycheck calculator for net-pay planning rather than mixing every variable into the base hourly rate."
  },
  overtime: {
    formula: "Regular pay equals regular hours multiplied by the base rate. Overtime pay equals overtime hours multiplied by the base rate and overtime multiplier; adding both gives estimated gross pay for the selected period.",
    example: "At $24 per hour, 40 regular hours produce $960. Ten overtime hours at a 1.5 multiplier produce $360, making estimated gross pay $1,320 before payroll taxes, benefit deductions, withholding, and any employer-specific payroll adjustments.",
    interpretation: "Check the regular and overtime components separately before relying on the total. A discrepancy can come from double-counted hours, an incorrect threshold, a multiplier applied to the wrong base rate, or payroll rules covering bonuses and shift premiums.",
    workflow: "Keep approved time records, scheduled hours, unpaid breaks, applicable thresholds, and the employer's payroll period together. Compare the estimate with the payslip and raise differences using the exact hours and rate rather than only the final total."
  },
  commission: {
    formula: "Commission equals eligible sales multiplied by the commission rate, with base pay added separately when supplied. The simple model assumes one rate; tiered, quota-based, or product-specific plans require separate band calculations.",
    example: "Eligible sales of $85,000 at 4% generate $3,400 commission. Adding $2,500 base pay produces $5,900 gross compensation for the period before returns, clawbacks, payroll taxes, or other adjustments.",
    interpretation: "Read commission and base compensation as separate drivers of the result. If the estimate differs from a statement, check recognized revenue, canceled orders, split credit, thresholds, accelerators, caps, and the plan's payment timing.",
    workflow: "Retain the written plan, qualifying sales report, adjustment log, rate, quota status, and approval period. A transparent commission statement should let both the salesperson and finance team reproduce the amount without relying on an unexplained spreadsheet total."
  },
  "income-tax": {
    formula: "Taxable income equals annual income minus entered deductions, never below zero. Federal and state or local effective rates are applied to that amount separately, then total estimated tax is compared with payments already made.",
    example: "With $75,000 income, $10,000 deductions, 14% federal tax, 4% state tax, and $9,000 already paid, taxable income is $65,000 and estimated tax is $11,700. The planning balance due is therefore $2,700.",
    interpretation: "A balance due means estimated liability exceeds entered payments; a refund means payments exceed the estimate. Neither result includes every bracket, credit, filing-status rule, special income type, or jurisdictional adjustment used on an official return.",
    workflow: "Use current full-year income, supported deductions, effective rates from a reliable source, and confirmed payments. Revisit the estimate after major income changes and compare it with official tax-year tools before changing withholding or making a filing decision."
  }
};
