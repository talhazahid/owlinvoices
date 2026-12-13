export type CalculatorFaq = { question: string; answer: string };
export type CalculatorGuide = { title: string; paragraphs: string[]; faqs: CalculatorFaq[] };

export const focusedCalculatorGuides: Record<string, CalculatorGuide> = {
  "invoice-due-date": {
    title: "How to calculate an invoice due date",
    paragraphs: [
      "An invoice due date is the calendar date by which a customer is expected to pay. This calculator adds the selected payment term to the invoice date, making Net 7, Net 14, Net 30, and other agreements easier to translate into an exact deadline.",
      "Use the issue date shown on the invoice rather than the date the work started or the date the document was drafted. If a contract defines a different starting event, such as client acceptance or delivery, follow that agreement and record the basis clearly.",
      "An exact due date is easier for customers and accounts-payable teams to process than a vague instruction such as ‘pay within one month.’ Display both the payment term and calculated date on the invoice so there is no ambiguity.",
      "Before sending the invoice, consider weekends, public holidays, and any agreed grace period. The calculator performs a calendar-day estimate; contractual terms or local payment rules may require a different treatment."
    ],
    faqs: [
      { question: "What does Net 30 mean on an invoice?", answer: "Net 30 generally means payment is due 30 calendar days after the invoice date, unless the contract defines the term differently." },
      { question: "Should weekends be included in the due-date calculation?", answer: "Standard net terms usually use calendar days. If payment must fall on a business day, adjust the calculated date according to the agreement." },
      { question: "Can I use a custom payment term?", answer: "Yes. Enter the number of days agreed with the customer and keep that same term visible on the final invoice." }
    ]
  },
  "late-fee": {
    title: "How to estimate a late payment fee",
    paragraphs: [
      "A late payment fee compensates a business for an overdue balance and may encourage timely payment. This calculator applies an annual rate proportionally to the number of overdue days, then adds the estimated fee to the unpaid invoice balance.",
      "Use only the balance that is actually overdue. If the customer has made a partial payment, subtract it before calculating the fee so interest is not charged on money already received.",
      "The annual rate and calculation method should match the signed contract, invoice terms, and applicable law. A fee mentioned for the first time after an invoice becomes overdue may not be enforceable, so communicate the policy before work begins.",
      "When requesting payment, show the original invoice amount, payments received, overdue days, fee calculation, and revised balance separately. A transparent breakdown makes the reminder easier to verify and reduces avoidable disputes."
    ],
    faqs: [
      { question: "How is the late fee calculated?", answer: "The estimate uses overdue balance × annual rate × overdue days ÷ 365." },
      { question: "Can I charge a late fee without mentioning it on the invoice?", answer: "Requirements vary. Use a fee only when it is supported by your agreement and permitted by the rules that apply to the transaction." },
      { question: "Should a partial payment reduce the late fee?", answer: "Yes. Calculate the fee from the remaining overdue balance rather than the invoice’s original total." }
    ]
  },
  deposit: {
    title: "How to calculate a project deposit",
    paragraphs: [
      "A project deposit is an upfront payment collected before all work is completed. This calculator converts the agreed deposit percentage into a payment amount and shows the balance that remains for later invoicing.",
      "The right deposit depends on project risk, scheduling, material costs, and the amount of capacity reserved for the customer. Many service businesses use a percentage, while product or event work may require enough to cover non-refundable costs.",
      "State whether the deposit is refundable, when it becomes earned, and what milestone triggers the remaining payment. These conditions belong in the proposal or contract as well as the deposit invoice.",
      "Keep the project total, deposit received, and outstanding balance visible on later invoices. This creates a clear payment trail and prevents the deposit from being mistaken for an additional charge."
    ],
    faqs: [
      { question: "What percentage should I request as a deposit?", answer: "There is no universal percentage. Choose a rate that reflects project risk, upfront costs, and the terms accepted by the customer." },
      { question: "Is a deposit part of the project total?", answer: "Normally yes. It is an advance payment credited against the agreed total rather than an extra fee, unless the contract says otherwise." },
      { question: "How should I show a deposit on the final invoice?", answer: "List the full project amount, subtract the deposit already paid, and display the remaining balance due." }
    ]
  },
  "partial-payment": {
    title: "How to track a partial invoice payment",
    paragraphs: [
      "A partial payment reduces an invoice without closing it. This calculator subtracts the amount received from the invoice total and shows both the remaining balance and the percentage already paid.",
      "Enter all cleared payments connected to the invoice, including deposits or approved installments. Do not count a promised transfer until it has been received and matched to the correct invoice record.",
      "A balance statement should preserve the original invoice number and show the payment date, amount received, and updated amount due. Keeping one reference avoids duplicate records and helps the customer reconcile the transaction.",
      "If taxes, credits, refunds, or late fees change the invoice after a partial payment, update the underlying invoice first. Then calculate the remaining balance from the revised total and retain an audit trail of the adjustment."
    ],
    faqs: [
      { question: "Does a partial payment create a new invoice?", answer: "Usually no. Record the payment against the original invoice and issue an updated balance statement or receipt when appropriate." },
      { question: "What happens if the payment exceeds the invoice total?", answer: "The calculator stops the outstanding balance at zero. Review the excess separately as a possible credit or refund." },
      { question: "Should a deposit count as a partial payment?", answer: "Yes, when the deposit is credited toward the same project or invoice total." }
    ]
  },
  "self-employment-tax": {
    title: "Understanding a self-employment tax estimate",
    paragraphs: [
      "Self-employment tax is commonly estimated from business profit rather than gross revenue. This calculator subtracts entered business expenses from revenue and applies the effective rate you provide to the remaining profit.",
      "Use complete revenue records and only legitimate business expenses supported by receipts or accounting records. Personal spending and costs reimbursed by a client may need different treatment under local rules.",
      "The editable rate makes the tool useful for planning across jurisdictions, but it does not reproduce progressive bands, thresholds, credits, caps, or special deductions. Obtain the effective rate from an official estimator or qualified adviser when accuracy matters.",
      "Use the result to plan cash reserves and estimated payments, not as a filed tax return. Review the estimate regularly because income, expenses, legislation, and contribution limits can change during the year."
    ],
    faqs: [
      { question: "Is self-employment tax based on revenue or profit?", answer: "It is often based on net business earnings, but exact rules differ. This calculator applies your rate after subtracting entered expenses." },
      { question: "Does this calculator include income tax?", answer: "No. It estimates only the self-employment component represented by the rate you enter." },
      { question: "Which rate should I use?", answer: "Use a current effective rate from official guidance or a professional calculation for your jurisdiction and circumstances." }
    ]
  },
  "freelancer-tax": {
    title: "How to plan taxes on freelance income",
    paragraphs: [
      "Freelancers may need to reserve money for both income tax and self-employment or social contributions. This calculator estimates taxable profit from revenue and expenses, then applies the two effective rates entered.",
      "Separate business revenue from sales tax or VAT collected on behalf of an authority. Likewise, enter only deductible business expenses that are appropriate for your location and supported by reliable records.",
      "Effective rates are useful for budgeting but simplify real tax systems. Progressive brackets, allowances, credits, filing status, contribution ceilings, and other income can materially change the final liability.",
      "Treat the estimate as a reserve target and compare it with official quarterly or annual calculations. Updating the figures as invoices are paid and expenses are recorded helps avoid relying on an outdated annual guess."
    ],
    faqs: [
      { question: "How much should a freelancer set aside for tax?", answer: "The amount depends on local rules and total income. Enter current effective rates from an official source to create a practical reserve estimate." },
      { question: "Should unpaid invoices be included as revenue?", answer: "That depends on whether your accounting method recognizes income when billed or when paid. Follow the method used for your records and return." },
      { question: "Does the estimate include VAT or sales tax?", answer: "No. Taxes collected from customers should normally be tracked separately from freelance profit." }
    ]
  },
  "hourly-rate": {
    title: "How to set a sustainable hourly rate",
    paragraphs: [
      "A sustainable hourly rate must cover more than personal income. This calculator combines the desired annual income with business expenses and divides that revenue target by realistic billable hours.",
      "Not every working hour can be invoiced. Administration, marketing, proposals, training, bookkeeping, and time between projects reduce utilization, which is why the billable percentage has a significant effect on the required rate.",
      "Use annual expenses that are necessary to operate the business, including software, equipment, insurance, professional services, and workspace costs. Add taxes or profit separately if they are not already reflected in the income target.",
      "The calculated rate is a baseline rather than a mandatory price. Market positioning, specialist expertise, project risk, urgency, and value to the customer may justify a different quote."
    ],
    faqs: [
      { question: "What is a billable utilization rate?", answer: "It is the percentage of working time that can realistically be charged to clients after non-billable business work is considered." },
      { question: "Should business expenses be included in my hourly rate?", answer: "Yes. A rate that covers only personal income can leave the business unable to pay its operating costs." },
      { question: "Can I use the hourly rate for fixed-price projects?", answer: "Yes. Estimate the project hours, multiply by the baseline rate, and then account for scope risk, revisions, and direct expenses." }
    ]
  },
  "project-rate": {
    title: "How to build a freelance project rate",
    paragraphs: [
      "A project rate turns estimated effort and direct costs into a clear fixed-price quote. This calculator combines planned work, revision time, hourly value, expenses, and a contingency allowance.",
      "Start with a defined scope and break the work into realistic tasks. Include communication, project management, testing, delivery, and revision time rather than estimating only the visible production work.",
      "Direct expenses may include licensed assets, travel, subcontractors, printing, hosting, or specialist tools required for the engagement. Explain whether these costs are included in the quote or billed separately.",
      "Contingency protects the estimate from reasonable uncertainty, but it is not a substitute for scope control. Define revision limits, change-request pricing, payment milestones, and delivery assumptions in the proposal."
    ],
    faqs: [
      { question: "How many revision hours should I include?", answer: "Base the allowance on the agreed revision rounds and your experience with similar work, then define what counts as a revision." },
      { question: "What should contingency cover?", answer: "It can cover reasonable estimation uncertainty and minor unforeseen work, while major scope changes should use a separate change request." },
      { question: "Should expenses be marked up?", answer: "That depends on your agreement and pricing policy. If you add a handling margin, disclose how expenses are billed." }
    ]
  },
  "contractor-employee": {
    title: "How to compare contractor and employee compensation",
    paragraphs: [
      "Salary and contractor revenue are not directly equivalent. This calculator compares employee salary plus benefits with contractor revenue after entered business expenses, giving a clearer starting point for the decision.",
      "Employee benefits can include employer retirement contributions, health coverage, paid leave, bonuses, and other compensation. Contractors may need to purchase the same protections and fund unpaid time from their own revenue.",
      "The comparison is before personal tax because classification and tax treatment vary widely. Contractors should also consider administration, insurance, equipment, payment delays, and gaps between engagements.",
      "Compensation is only one part of the choice. Work flexibility, stability, intellectual-property terms, legal classification, career development, and control over how the work is performed may be equally important."
    ],
    faqs: [
      { question: "Should contractor revenue be higher than employee salary?", answer: "Often yes, because contractor revenue may need to cover benefits, unpaid leave, business expenses, and periods without billable work." },
      { question: "Does this calculator determine legal worker status?", answer: "No. Worker classification depends on legal tests and the actual working relationship, not only compensation." },
      { question: "Are taxes included in the comparison?", answer: "No. The result is a before-tax planning comparison because tax treatment depends on location and individual circumstances." }
    ]
  },
  "processing-fee": {
    title: "How to calculate payment processing fees",
    paragraphs: [
      "Payment processors commonly charge a percentage of the transaction plus a fixed fee. This calculator estimates the fee deducted from a payment, the net proceeds, and the gross amount needed to receive a target amount.",
      "Enter the rate and fixed fee that apply to the specific payment method, country, currency, and card type. International cards, currency conversion, subscriptions, and manual entry may use different pricing.",
      "If customers are asked to cover a processing fee, check card-network rules and local law before adding a surcharge. In some markets the charge must be disclosed, capped, or prohibited.",
      "For accurate bookkeeping, record the customer’s gross payment and the processor fee separately rather than recording only the net bank deposit. This preserves the full sale value and the related business expense."
    ],
    faqs: [
      { question: "Why does the fee include a fixed amount?", answer: "Many processors combine a percentage charge with a small fixed charge for each successful transaction." },
      { question: "How do I receive an exact net amount?", answer: "Use the gross-up result, which accounts for the fact that the percentage fee is charged on the higher amount." },
      { question: "Can I pass processing fees to a customer?", answer: "Only when your processor terms and applicable law permit it, and when the charge is disclosed correctly." }
    ]
  },
  "sales-tax": {
    title: "How to calculate sales tax",
    paragraphs: [
      "Sales tax is generally added to the taxable price of goods or services. This calculator multiplies the pre-tax amount by the entered rate and shows the tax amount and tax-inclusive total.",
      "Use the taxable subtotal rather than automatically taxing every invoice charge. Product exemptions, service rules, shipping treatment, customer status, and transaction location can change the amount subject to tax.",
      "The applicable rate may combine state, regional, city, or other local rates. Confirm the current rate and sourcing rules for the place where the sale is considered taxable.",
      "Show the pre-tax subtotal, tax rate, tax amount, and final total separately on the invoice. Keep collected sales tax distinct from business revenue in your accounting records."
    ],
    faqs: [
      { question: "Is sales tax calculated before or after a discount?", answer: "Rules vary, but tax is often applied to the price after eligible discounts. Confirm the treatment required for the transaction." },
      { question: "Is shipping subject to sales tax?", answer: "It depends on the jurisdiction and transaction. Check current local guidance before including shipping in the taxable subtotal." },
      { question: "Does the calculator find my local tax rate?", answer: "No. Enter a verified current rate for the relevant transaction location." }
    ]
  },
  "salary-to-hourly": {
    title: "How to convert annual salary to an hourly rate",
    paragraphs: [
      "A salary-to-hourly conversion divides annual salary by the number of paid working hours in a year. This calculator uses weekly hours and paid weeks to show hourly, weekly, and monthly equivalents.",
      "Use the schedule attached to the salary rather than a generic 40-hour assumption. Part-time contracts, unpaid leave, compressed schedules, and seasonal work can materially change the effective hourly amount.",
      "The result represents gross base salary. Bonuses, employer benefits, overtime, taxes, and deductions are not included unless they are already part of the annual figure entered.",
      "An hourly equivalent is useful when comparing offers or contractor rates, but it does not capture job security, paid leave, benefits, flexibility, or business expenses. Compare total compensation before making a decision."
    ],
    faqs: [
      { question: "How do I calculate an hourly rate from salary?", answer: "Divide the annual salary by the total number of paid working hours in the year. Find those hours by multiplying weekly hours by paid weeks. For example, 40 hours × 52 weeks gives 2,080 annual paid hours, and $72,000 ÷ 2,080 gives an hourly equivalent of about $34.62.\n\nUse the schedule you actually expect to work. If the same $72,000 role regularly requires 50 hours a week, its practical hourly value falls because the salary is spread across more time." },
      { question: "How do I convert my annual salary into an hourly wage?", answer: "Start with gross annual salary, weekly hours, and paid weeks. Multiply weekly hours by paid weeks, then divide salary by that annual-hours figure. The calculator performs both steps automatically and also shows weekly and monthly comparisons.\n\nPaid vacation normally remains part of the salary, so those weeks still count as paid. Reduce the paid-weeks figure only when the salary does not cover unpaid leave, seasonal breaks, or other unpaid gaps." },
      { question: "How do you calculate annual salary to hourly pay?", answer: "Use the formula: annual salary ÷ (hours per week × paid weeks per year). A $60,000 salary based on 37.5 hours for 52 paid weeks equals 1,950 annual hours and an hourly equivalent of about $30.77.\n\nThis is a gross-pay comparison, not take-home pay. Taxes and payroll deductions reduce what reaches your bank account, while benefits and bonuses may increase the overall value of the job." },
      { question: "How do you calculate hourly pay from an annual salary?", answer: "First confirm whether the annual figure is base salary only or includes guaranteed extra pay. Divide that salary by realistic annual paid hours rather than assuming every job follows a 40-hour, 52-week schedule.\n\nThe resulting hourly amount is useful for comparing jobs with different schedules. It does not automatically price insurance, retirement contributions, paid leave, job security, flexibility, or commuting time, so review those separately." },
      { question: "How does an hourly-to-annual salary calculation work?", answer: "The reverse calculation multiplies hourly pay by weekly hours and paid weeks. For example, $25 an hour × 40 hours × 52 weeks equals $52,000 in estimated annual gross pay.\n\nThat estimate assumes the same schedule continues throughout the year. If hours change by season or you have unpaid weeks, use a realistic weekly average and paid-week count instead of the maximum possible schedule." },
      { question: "How do I calculate yearly salary from an hourly rate?", answer: "Multiply the hourly rate by the hours worked each week to find weekly pay, then multiply weekly pay by the number of paid weeks. A $20 hourly rate at 35 hours for 50 paid weeks produces an estimated yearly salary of $35,000.\n\nCalculate overtime, tips, commission, bonuses, and shift premiums separately because they may vary or use a different rate. The result should represent dependable base earnings rather than the best possible year." }
    ]
  },
  "hourly-to-salary": {
    title: "How to convert hourly pay to annual salary",
    paragraphs: [
      "An hourly-to-salary conversion annualizes regular pay using expected hours per week and paid weeks per year. The calculator also shows weekly and monthly equivalents for easier comparison.",
      "Enter realistic hours rather than the maximum possible schedule. Unpaid time off, seasonal reductions, variable shifts, and gaps between assignments can lower actual annual earnings.",
      "The estimate covers regular gross pay only. Add overtime, bonuses, commissions, tips, and allowances separately when they are not guaranteed at the same level throughout the year.",
      "Use the annualized amount for budgeting or comparing roles, then account for taxes, deductions, benefits, and work-related costs to understand likely take-home value."
    ],
    faqs: [
      { question: "How do I calculate yearly salary from an hourly rate?", answer: "Multiply your hourly rate by the hours you work each week, then multiply that weekly pay by the number of paid weeks in the year. For example, $25 an hour × 40 hours × 52 weeks gives estimated annual gross pay of $52,000.\n\nUse your normal schedule rather than your busiest week. If your shifts change, calculate a realistic weekly average or compare a conservative and higher-hours scenario before using the annual figure for budgeting." },
      { question: "How does an hourly-to-annual salary calculator work?", answer: "The calculator first multiplies hourly rate by weekly hours to find weekly gross pay. It then multiplies weekly pay by paid weeks for the annual estimate and divides that annual total by 12 for the monthly comparison.\n\nAll results update as you type, so you can compare schedules without repeating the formula. The calculation assumes the rate and hours remain consistent unless you change them." },
      { question: "What if I leave paid weeks blank?", answer: "The calculator uses 52 paid weeks by default, which suits a continuous year-round schedule where time off is paid. You can leave the field empty and still receive weekly, monthly, and annual results.\n\nEnter fewer weeks if you take unpaid leave, work seasonally, teach only part of the year, or expect gaps between contracts. This prevents the annual estimate from counting weeks in which no pay is earned." },
      { question: "Does the annual estimate include overtime or bonuses?", answer: "No. The estimate covers regular gross pay based on the hourly rate, weekly hours, and paid weeks entered. Keeping base pay separate makes the result easier to understand and reproduce.\n\nAdd overtime, bonuses, commission, tips, and shift premiums separately because they can change throughout the year or use a different pay rate. Do not treat variable earnings as guaranteed salary unless they are contractually fixed." },
      { question: "Why is monthly pay not weekly pay multiplied by four?", answer: "A year has 52 weeks, which averages about 4.33 weeks per month rather than exactly four. Multiplying weekly pay by four accounts for only 48 weeks and understates a full year of regular earnings.\n\nThe calculator first determines annual pay and divides it by 12. This produces a consistent monthly equivalent for comparison, even when actual paydays occur weekly or every two weeks." },
      { question: "Is this my take-home salary?", answer: "No. The result is gross pay before income tax, payroll deductions, insurance, retirement contributions, garnishments, or other withholdings. It describes earnings before money is removed from the paycheck.\n\nActual take-home pay depends on location, filing status, benefits, and employer deductions. Use the annual result as a gross-income baseline, then apply current tax and deduction information for a net-pay estimate." }
    ]
  },
  overtime: {
    title: "How to calculate overtime pay",
    paragraphs: [
      "Overtime pay is calculated by multiplying overtime hours by the regular hourly rate and the applicable overtime multiplier. This calculator combines regular and overtime earnings into one gross-pay estimate.",
      "Enter only regular hours in the regular-hours field and keep overtime hours separate. The threshold that determines when overtime begins depends on the employment agreement and applicable wage rules.",
      "A multiplier of 1.5 represents time-and-a-half, while 2 represents double time. Different rates may apply to weekends, holidays, consecutive days, or particular groups of workers.",
      "The result is gross pay before taxes and deductions. Compare it with the hours recorded on the timesheet and the rate shown on the payslip, especially when more than one overtime rule applies."
    ],
    faqs: [
      { question: "What does time-and-a-half mean?", answer: "It means each overtime hour is paid at 1.5 times the regular hourly rate." },
      { question: "When do overtime hours begin?", answer: "The threshold depends on local law, the pay period, and the employment agreement. Verify the rule that applies to the worker." },
      { question: "Does this result show take-home pay?", answer: "No. It estimates gross regular and overtime earnings before withholding and deductions." }
    ]
  },
  commission: {
    title: "How to calculate sales commission",
    paragraphs: [
      "Sales commission is commonly calculated as a percentage of eligible sales. This calculator applies the entered commission rate to the sale amount and multiplies it by the number of equivalent sales.",
      "Confirm which revenue is commissionable. Returns, discounts, tax, shipping, collected deposits, and unpaid transactions may be excluded under the compensation plan.",
      "Some plans use tiers, quotas, accelerators, caps, or different rates by product. For those arrangements, calculate each tier separately and compare the result with the written commission statement.",
      "Record the covered sales period, eligible sales volume, rate, and resulting commission. A transparent calculation helps salespeople and finance teams reconcile payments efficiently."
    ],
    faqs: [
      { question: "Is commission calculated on revenue or profit?", answer: "Either method is possible. Enter the amount defined as commissionable in the relevant compensation agreement." },
      { question: "How are tiered commissions calculated?", answer: "Calculate each tier at its own rate and add the results, unless the plan applies the achieved rate to all eligible sales." },
      { question: "Should returned sales reduce commission?", answer: "Many plans reverse commission on refunds or cancellations. Follow the written plan and the applicable payment period." }
    ]
  },
  "income-tax": {
    title: "Understanding an income tax estimate",
    paragraphs: [
      "This income tax calculator creates a transparent planning estimate from annual income, deductions, effective tax rates, and tax already paid. It shows taxable income, estimated tax components, and the remaining balance or possible refund.",
      "Deductions reduce the income used by this simplified model. Enter only deductions that apply to the period and are supported by the rules for your filing position; credits are different and generally reduce tax rather than taxable income.",
      "The federal and state or local fields use effective rates, not marginal tax brackets. An effective rate represents tax as a percentage of taxable income and should come from a current official estimate or recent comparable return.",
      "The balance compares estimated total tax with payments already made through withholding or installments. Use it for budgeting, then rely on official forms or professional advice for filing because brackets, allowances, credits, and special income are not modeled."
    ],
    faqs: [
      { question: "What is taxable income?", answer: "In this simplified estimate, taxable income is annual income minus the deductions entered, with the result not allowed to fall below zero." },
      { question: "What is the difference between marginal and effective tax rates?", answer: "A marginal rate applies to the next band of income, while an effective rate reflects total tax as a percentage of taxable income." },
      { question: "Why does the calculator show tax due or a refund?", answer: "It compares estimated total tax with the tax already paid. Paying less produces an estimated balance due; paying more produces an estimated refund." }
    ]
  }
};

export const focusedCalculatorSectionHeadings: Record<string, string[]> = {
  "invoice-due-date": ["What an invoice due date means", "Choose the correct starting date", "Present payment terms clearly", "Business days and special terms"],
  "late-fee": ["What a late payment fee represents", "Calculate from the unpaid balance", "Check the agreed fee policy", "Present the revised balance transparently"],
  deposit: ["What a project deposit is", "Choose an appropriate deposit", "Define the deposit terms", "Track the remaining project balance"],
  "partial-payment": ["How partial payments affect an invoice", "Record only cleared payments", "Update the original invoice record", "Handle later adjustments carefully"],
  "self-employment-tax": ["How this tax estimate works", "Use reliable revenue and expense records", "Understand the effective-rate limitation", "Plan reserves and estimated payments"],
  "freelancer-tax": ["What the freelancer tax estimate includes", "Separate revenue, expenses, and collected tax", "Understand simplified effective rates", "Keep the estimate current"],
  "hourly-rate": ["What a sustainable hourly rate covers", "Estimate realistic billable time", "Include the cost of running the business", "Use the result as a pricing baseline"],
  "project-rate": ["How a fixed project rate is built", "Estimate the complete scope of work", "Account for direct project expenses", "Use contingency with clear scope control"],
  "contractor-employee": ["Why salary and contractor revenue differ", "Compare employee benefits fairly", "Account for contractor business costs", "Consider factors beyond compensation"],
  "processing-fee": ["How processing fees are charged", "Use the correct processor rate", "Check surcharge requirements", "Record gross payments and fees separately"],
  "sales-tax": ["How sales tax is calculated", "Identify the taxable subtotal", "Confirm the applicable rate", "Show tax clearly on the invoice"],
  "salary-to-hourly": ["How salary converts to an hourly rate", "Use the actual paid schedule", "Understand what the result excludes", "Compare total compensation, not salary alone"],
  "hourly-to-salary": ["How hourly pay is annualized", "Use realistic weekly hours", "Account for variable earnings separately", "Move from gross pay to take-home planning"],
  overtime: ["How overtime pay is calculated", "Separate regular and overtime hours", "Choose the correct multiplier", "Compare the estimate with payroll records"],
  commission: ["How sales commission is calculated", "Confirm eligible commission revenue", "Handle tiers and special rules", "Create a transparent commission record"],
  "income-tax": ["How this income tax estimate works", "Enter deductions correctly", "Effective rates versus marginal rates", "Understand tax due and estimated refunds"]
};
