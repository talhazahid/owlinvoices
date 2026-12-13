import type { CalculatorArticleSection } from "./calculatorContent";

export type ProfessionalCalculatorContent = {
  title: string;
  intro: string[];
  formula: string[];
  use: string[];
  example: string[];
  results: string[];
  matters: string[];
  mistakes: string[];
};

const moneyDecisionNote =
  "Use the result as a planning number first, then compare it with quotes, statements, tax rules, or professional advice before making a financial commitment.";

export const professionalCalculatorContent: Record<string, ProfessionalCalculatorContent> = {
  "mortgage-calculator": {
    title: "Mortgage Calculator",
    intro: [
      "Use this mortgage calculator to estimate the monthly cost of buying a home, not just the loan payment. It separates principal and interest from property tax, homeowners insurance, PMI, and HOA dues so the housing budget is easier to read.",
      "The chart shows how each monthly cost contributes to the total payment, while the amortization schedule shows how the loan balance changes over time. That makes it useful for comparing home prices, down payments, rates, and loan terms before you ask for a formal loan estimate."
    ],
    formula: [
      "The principal-and-interest payment uses the standard fixed-rate amortization formula: loan amount, monthly interest rate, and total number of monthly payments determine the scheduled loan payment.",
      "The full monthly housing cost is calculated by adding the recurring monthly items you enter: property tax, homeowners insurance, PMI, and HOA dues. Those costs are shown separately because they do not reduce the mortgage balance."
    ],
    use: [
      "Start with the home price, down payment, loan term, and interest rate. If you know the monthly tax, insurance, PMI, or HOA amount, open the recurring-cost section and enter those numbers.",
      "Change one assumption at a time when comparing scenarios. For example, test a 15-year term against a 30-year term, or raise the down payment to see how much principal and interest fall."
    ],
    example: [
      "For example, a $300,000.00 home with a $60,000.00 down payment creates a $240,000.00 loan. At 6.5% over 30 years, the calculator estimates the monthly principal-and-interest payment, then adds monthly tax, insurance, PMI, and HOA amounts if you include them.",
      "If the same buyer chooses a shorter term, the monthly payment usually rises but total interest usually falls. If the buyer lowers the down payment, the loan amount rises and PMI may also become part of the monthly cost."
    ],
    results: [
      "Read the donut chart as the monthly cash-flow breakdown. Principal and interest are the loan payment; taxes, insurance, PMI, and HOA dues are ownership costs that sit on top of the loan payment.",
      "Use the annual schedule for a quick year-by-year view of interest, principal, taxes and costs, and ending balance. Use the monthly schedule when you need payment-by-payment detail."
    ],
    matters: [
      "Mortgage estimates help buyers avoid comparing homes by principal and interest alone. A property with higher taxes, insurance, or HOA dues can have a meaningfully higher monthly cost even when the sale price is similar.",
      moneyDecisionNote
    ],
    mistakes: [
      "Judging affordability from principal and interest alone.",
      "Entering annual tax or insurance amounts into monthly fields.",
      "Leaving PMI or HOA dues out when they apply to the property.",
      "Comparing loan terms without checking total interest and payoff speed.",
      "Using a stale interest rate instead of a current quote for your credit profile and loan type."
    ]
  },
  "loan-calculator": {
    title: "Loan Calculator",
    intro: [
      "A loan calculation estimates how borrowed money is repaid over time. The main question is how much each payment will be and how much interest the borrower pays before the balance reaches zero.",
      "The result depends on the amount borrowed, interest rate, repayment term, payment timing, and any extra payments or fees."
    ],
    formula: [
      "Most installment loans use amortization: interest is calculated for each period, and the rest of the payment reduces principal.",
      "A longer term usually lowers the payment but increases total interest because the balance stays outstanding for more time."
    ],
    use: [
      "Enter the loan amount, interest rate, and repayment term. If the loan has fees or extra payments, include them only when they are part of the actual offer.",
      "Compare several terms side by side before choosing the lowest monthly payment."
    ],
    example: [
      "For example, a $20,000.00 loan over five years will have a very different total interest cost than the same loan over three years.",
      "Testing both terms shows whether the lower payment is worth the extra interest."
    ],
    results: [
      "The monthly payment tells you cash-flow impact. Total interest tells you the cost of borrowing.",
      "If two loans have similar payments, compare fees, payoff flexibility, and total repayment amount."
    ],
    matters: [
      "Loan estimates help borrowers compare offers, plan repayment, and understand the tradeoff between payment size and total cost.",
      moneyDecisionNote
    ],
    mistakes: [
      "Comparing loans by payment only.",
      "Ignoring origination fees or prepayment penalties.",
      "Using APR and interest rate interchangeably without checking what is included.",
      "Choosing a longer term without checking total interest.",
      "Assuming extra payments are automatically applied to principal."
    ]
  },
  "auto-loan-calculator": {
    title: "Auto Loan Calculator",
    intro: [
      "An auto loan estimate shows how vehicle price, down payment, trade-in value, tax, fees, interest rate, and term turn into a monthly car payment.",
      "The real cost of a car is more than the sticker price. Registration, dealer fees, insurance, maintenance, and loan interest all affect affordability."
    ],
    formula: [
      "The calculator first estimates the amount financed, then amortizes that balance over the loan term using the interest rate.",
      "Taxes, title fees, trade-ins, rebates, and down payments change the amount financed before the payment formula is applied."
    ],
    use: [
      "Enter the vehicle price, down payment, trade-in, rate, and term. Add taxes and fees if you want a more realistic out-the-door estimate.",
      "Compare a shorter term with a longer term to see the difference between monthly payment and total interest."
    ],
    example: [
      "For example, a $30,000.00 vehicle with a $5,000.00 down payment and a trade-in reduces the amount financed before interest is calculated.",
      "If the same vehicle is financed for 72 months instead of 48 months, the payment may fall but total interest usually rises."
    ],
    results: [
      "Look at monthly payment, amount financed, total interest, and total paid. A comfortable payment can still hide an expensive loan.",
      "If the payment is too high, test a lower vehicle price before simply stretching the term."
    ],
    matters: [
      "Auto loan estimates help buyers negotiate from the total cost, not only from the monthly payment.",
      moneyDecisionNote
    ],
    mistakes: [
      "Negotiating only by monthly payment.",
      "Forgetting taxes, title, registration, and dealer fees.",
      "Rolling negative equity into the new loan without noticing.",
      "Choosing a long term that outlasts the car's value.",
      "Ignoring insurance and maintenance in the car budget."
    ]
  },
  "interest-calculator": {
    title: "Interest Calculator",
    intro: [
      "Interest is the cost of borrowing money or the return earned on saved or invested money. The same rate can produce different results depending on time and compounding.",
      "A clear interest calculation shows how principal, rate, time, and compounding frequency work together."
    ],
    formula: [
      "Simple interest multiplies principal by rate and time. Compound interest adds earned interest back to the balance so future interest can grow on a larger amount.",
      "The more often interest compounds, the more the final balance can differ from a simple rate estimate."
    ],
    use: [
      "Enter the starting amount, rate, time period, and compounding assumption. Make sure the rate and time period use the same annual or monthly convention.",
      "Use simple interest for basic borrowing or short-term estimates. Use compound interest when interest is reinvested or added back to the balance."
    ],
    example: [
      "For example, $10,000.00 at 5% simple interest for one year earns $500.00. With compounding over multiple years, the interest can grow faster.",
      "Testing the same rate with different compounding frequencies shows how much compounding matters."
    ],
    results: [
      "The final balance shows the ending amount. The interest earned or paid shows the cost or gain created by the rate.",
      "If the result seems surprising, check whether the rate is annual and whether compounding is enabled."
    ],
    matters: [
      "Interest calculations are central to loans, savings, investments, credit cards, and long-term financial planning.",
      moneyDecisionNote
    ],
    mistakes: [
      "Mixing monthly and annual rates.",
      "Assuming simple and compound interest are the same.",
      "Ignoring fees, taxes, or inflation.",
      "Rounding the rate too early.",
      "Comparing two rates without checking compounding frequency."
    ]
  },
  "payment-calculator": {
    title: "Payment Calculator",
    intro: [
      "A payment calculation estimates the regular amount needed to repay a loan or reach a target balance over time.",
      "The payment depends on principal, interest rate, term, payment frequency, and whether extra charges or fees are included."
    ],
    formula: [
      "For amortized debt, the payment formula spreads the loan across equal payments while accounting for interest each period.",
      "When the rate or term changes, the payment changes because the same balance is being repaid under a different schedule."
    ],
    use: [
      "Enter the balance, interest rate, and repayment term. Use the same payment frequency that the lender or plan uses.",
      "Try a shorter and longer term to see how much payment relief costs in additional interest."
    ],
    example: [
      "For example, a loan repaid over 36 months has higher payments than the same balance repaid over 60 months.",
      "The longer term may fit monthly cash flow, but the total interest can be higher."
    ],
    results: [
      "The payment amount answers the cash-flow question. Total interest and total paid answer the cost question.",
      "A good payment is one that fits the budget without hiding unnecessary long-term cost."
    ],
    matters: [
      "Payment estimates help households and businesses plan cash flow before taking on a loan or repayment commitment.",
      moneyDecisionNote
    ],
    mistakes: [
      "Choosing a payment without reviewing total cost.",
      "Ignoring payment frequency.",
      "Leaving out fees or insurance.",
      "Using a promotional rate for the full term.",
      "Assuming every lender calculates payments the same way."
    ]
  }
};

const page = (
  title: string,
  intro: string,
  formula: string,
  use: string,
  example: string,
  results: string,
  matters: string,
  mistakes: string[]
): ProfessionalCalculatorContent => ({
  title,
  intro: [
    intro,
    "Before entering numbers, it helps to know what the term means, which assumptions matter, and what the answer can and cannot tell you."
  ],
  formula: [
    formula,
    "The most reliable estimate comes from using current numbers, matching time periods, and keeping rates, fees, and cash flows in the right units."
  ],
  use: [
    use,
    "After the first result, change one assumption at a time so you can see which input is actually driving the answer."
  ],
  example: [
    example,
    "Replace the sample values with your own case, then run a conservative version to see whether the decision still makes sense."
  ],
  results: [
    results,
    "Do not read the headline number alone. Compare it with total cost, cash flow, risk, timing, and any official quote or statement you have."
  ],
  matters: [
    matters,
    moneyDecisionNote
  ],
  mistakes
});

Object.assign(professionalCalculatorContent, {
  "retirement-calculator": page(
    "Retirement Calculator",
    "A retirement calculation estimates whether savings, contributions, investment growth, and future income can support spending after work stops.",
    "The estimate projects current savings and future contributions, applies an assumed return, adjusts income needs over time, and compares the ending balance with the retirement target.",
    "Enter current age, retirement age, current savings, expected contributions, return assumptions, and retirement income needs.",
    "For example, increasing monthly contributions or delaying retirement by a few years can materially change the projected balance.",
    "The result shows a planning gap or surplus. A surplus is useful only if the return, inflation, tax, and spending assumptions are realistic.",
    "Retirement estimates help households set contribution targets, compare retirement ages, and prepare for advisor conversations.",
    ["Using an unrealistic return rate.", "Ignoring inflation.", "Forgetting taxes on withdrawals.", "Leaving out healthcare costs.", "Assuming spending will stay flat forever."]
  ),
  "amortization-calculator": page(
    "Amortization Calculator",
    "Amortization shows how each loan payment is split between interest and principal over time.",
    "Each period starts with interest on the remaining balance, then the rest of the payment reduces principal.",
    "Enter the loan amount, rate, term, and payment timing, then review the schedule rather than only the monthly payment.",
    "For example, early mortgage payments often go mostly toward interest, while later payments reduce principal faster.",
    "The schedule explains payoff progress, total interest, and the effect of extra principal payments.",
    "Amortization helps borrowers understand where their money goes and how payoff speed changes over time.",
    ["Looking only at the first payment.", "Ignoring total interest.", "Assuming extra payments have no timing effect.", "Forgetting escrow costs.", "Comparing schedules with different start dates."]
  ),
  "investment-calculator": page(
    "Investment Calculator",
    "An investment calculation estimates how money may grow over time from starting capital, contributions, returns, and compounding.",
    "The estimate compounds the starting balance and adds contributions according to the selected timing and return assumption.",
    "Enter the starting amount, contribution amount, timeline, expected return, and compounding frequency.",
    "For example, a monthly contribution made for 20 years can become more important than the initial balance.",
    "The future value is a scenario, not a guarantee. Compare optimistic, base, and conservative return assumptions.",
    "Investment estimates help with goal planning, contribution decisions, and long-term savings comparisons.",
    ["Using guaranteed language for market returns.", "Ignoring fees.", "Ignoring taxes.", "Forgetting inflation.", "Assuming the same return every year."]
  ),
  "stock-calculator": page(
    "Stock Calculator",
    "A stock calculation estimates profit, loss, return percentage, and break-even price for a share purchase or sale.",
    "The method compares purchase cost with sale proceeds after share count, prices, and commissions are included.",
    "Enter shares, buy price, sell price, and trading costs. Use actual filled prices when reviewing a real trade.",
    "For example, a stock can rise in price but still produce a smaller gain after commissions, spreads, or taxes.",
    "Read dollar profit and percentage return together. A large percentage on a tiny position may not matter much in dollars.",
    "Stock estimates help investors check trade outcomes and understand break-even levels before placing orders.",
    ["Ignoring commissions or spreads.", "Forgetting taxes.", "Mixing average cost with lot-specific cost.", "Using target price as guaranteed price.", "Ignoring position size."]
  ),
  "inflation-calculator": page(
    "Inflation Calculator",
    "Inflation measures how purchasing power changes when prices rise over time.",
    "The calculation adjusts an amount by an inflation rate or price index across a selected period.",
    "Enter the starting amount, inflation rate or index values, and the time period you want to compare.",
    "For example, $1,000.00 today will need a higher future amount to buy the same basket of goods if prices rise.",
    "The result shows purchasing-power change, not investment performance by itself.",
    "Inflation estimates help with retirement planning, wage comparisons, pricing, budgeting, and long-term contracts.",
    ["Using one inflation rate for every expense.", "Ignoring local price differences.", "Confusing nominal and real dollars.", "Forgetting compounding.", "Using outdated index data."]
  ),
  "finance-calculator": page(
    "Finance Calculator",
    "A finance calculation helps compare money decisions involving present value, future value, payments, rates, and time.",
    "The method links cash flows through time using a rate, term, and payment pattern.",
    "Enter the known values first, then solve for the unknown financial value.",
    "For example, you can compare a lump sum today with a series of future payments.",
    "The answer depends heavily on the discount rate or return assumption, so test more than one scenario.",
    "Finance estimates support planning, valuation, borrowing, saving, and investment comparison.",
    ["Using the wrong sign for cash flows.", "Mixing monthly and annual rates.", "Ignoring payment timing.", "Forgetting fees.", "Treating an estimate as an offer."]
  ),
  "mortgage-payoff-calculator": page(
    "Mortgage Payoff Calculator",
    "A mortgage payoff calculation estimates how extra payments can shorten a home loan and reduce interest.",
    "The calculator applies extra principal payments to the remaining balance and recalculates the payoff schedule.",
    "Enter the current balance, rate, remaining term, current payment, and extra payment amount.",
    "For example, adding a fixed extra amount each month can remove years from a long mortgage.",
    "The result shows time saved and interest saved. Check that your lender applies extra payments to principal.",
    "Payoff estimates help homeowners compare debt reduction with investing, emergency savings, or other goals.",
    ["Ignoring prepayment rules.", "Forgetting escrow is separate.", "Applying extra money to interest instead of principal.", "Draining emergency savings.", "Ignoring higher-interest debt."]
  ),
  "income-tax-calculator": page(
    "Income Tax Estimate Worksheet",
    "This worksheet estimates how much tax may be owed after income, deductions, credits, and filing details are considered, using the rates and assumptions you enter.",
    "The method does not run full IRS bracket logic. It applies the federal and state rates you enter to estimated taxable income, then adjusts for credits, withholding, and other assumptions.",
    "Enter income, filing status, deductions, credits, withholding details, and tax-rate assumptions as accurately as possible.",
    "For example, a raise can increase gross income while deductions and credits affect the final after-tax change.",
    "Read the estimated tax, entered rates, and after-tax effect separately. This page is a planning worksheet, not a filed-return preview.",
    "Income tax estimates help with paycheck planning, offers, bonuses, self-employment planning, and withholding checks when you need a rough model before reviewing current tax rules or official tools.",
    ["Using gross income as taxable income.", "Forgetting state or local taxes.", "Ignoring credits.", "Assuming the worksheet applies current IRS brackets automatically.", "Treating estimates as filed returns."]
  ),
  "compound-interest-calculator": page(
    "Compound Interest Calculator",
    "Compound interest shows how money grows when earned interest is added back to the balance.",
    "The formula applies interest repeatedly across compounding periods and may include ongoing contributions.",
    "Enter principal, rate, time, compounding frequency, and contributions if they apply.",
    "For example, compounding monthly over many years can create more growth than simple interest at the same rate.",
    "The final balance includes principal, contributions, and growth. Separate them to understand where the money came from.",
    "Compound interest estimates are useful for savings goals, investments, education planning, and long-term projections.",
    ["Confusing APR with APY.", "Ignoring contribution timing.", "Using a guaranteed return for risky assets.", "Forgetting taxes or fees.", "Rounding the rate too much."]
  ),
  "salary-calculator": page(
    "Salary Calculator",
    "A salary calculation converts pay across hourly, weekly, monthly, and annual views and can estimate take-home pay.",
    "The method annualizes pay based on schedule, then adjusts for deductions or taxes when those inputs are included.",
    "Enter wage or salary, hours, pay frequency, and deductions that apply to the job.",
    "For example, two jobs with the same annual salary can have different take-home pay because of benefits and deductions.",
    "Read gross pay separately from net pay. Gross salary is not the amount available to spend.",
    "Salary estimates help compare offers, plan budgets, and understand how schedule changes affect income.",
    ["Ignoring unpaid time off.", "Comparing gross pay with net pay.", "Forgetting benefits deductions.", "Ignoring overtime rules.", "Using monthly pay without checking pay periods."]
  ),
  "401k-calculator": page(
    "401K Calculator",
    "A 401(k) calculation estimates how workplace retirement contributions, employer match, returns, and time may build savings.",
    "The projection combines employee contributions, employer match, current balance, return assumptions, and years until retirement.",
    "Enter salary, contribution rate, employer match, current balance, expected return, and time horizon.",
    "For example, contributing enough to capture the full employer match can significantly change long-term savings.",
    "The result is a retirement account scenario. Taxes, vesting, fees, and market performance can change the real outcome.",
    "401(k) estimates help employees choose contribution rates and understand employer-match value.",
    ["Missing the employer match.", "Ignoring vesting.", "Using too high a return assumption.", "Forgetting contribution limits.", "Ignoring account fees."]
  ),
  "interest-rate-calculator": page(
    "Interest Rate Calculator",
    "An interest rate calculation estimates the rate needed to connect a starting amount, payment pattern, future value, and time period.",
    "The method rearranges standard finance formulas to solve for the rate that makes the cash flows work.",
    "Enter the balance, payment or future value, and time period. Keep payment timing consistent with the period used.",
    "For example, if you know the loan amount, term, and payment, the calculator can estimate the implied borrowing rate.",
    "The result is sensitive to fees and timing. A small rate difference can matter over a long term.",
    "Interest-rate estimates help compare loans, savings products, and investment assumptions.",
    ["Ignoring fees included in APR.", "Mixing monthly payments with annual periods.", "Using rounded payments.", "Forgetting compounding.", "Assuming the implied rate is the advertised rate."]
  )
});

Object.assign(professionalCalculatorContent, {
  "sales-tax-calculator": page(
    "Sales Tax Calculator",
    "Sales tax is an added charge collected on many purchases and sent to a state, city, county, or other tax authority.",
    "The calculation multiplies the taxable price by the sales tax rate, then adds the tax to the original price when you need the final total.",
    "Enter the item price and the tax rate that applies where the sale takes place. Use the taxable subtotal, not a total that already includes tax.",
    "For example, a $250.00 purchase with an 8% sales tax adds $20.00 in tax, making the final price $270.00.",
    "The result separates the tax amount from the total price so you can see exactly what portion is tax.",
    "Sales tax estimates help with receipts, quotes, shopping budgets, invoices, and price comparisons across locations.",
    ["Using the wrong local tax rate.", "Applying tax to exempt items.", "Entering a total that already includes tax.", "Forgetting local add-on taxes.", "Rounding before the final step."]
  ),
  "house-affordability-calculator": page(
    "House Affordability Calculator",
    "House affordability estimates the home price that may fit your income, debts, down payment, and monthly housing budget.",
    "The estimate compares expected mortgage payment, property tax, insurance, debts, and income against affordability ratios.",
    "Enter income, monthly debts, down payment, interest rate, loan term, property tax, and insurance assumptions.",
    "For example, two buyers with the same income can afford different homes if one has more debt or a larger down payment.",
    "The result is a planning range, not a lender approval. Lenders also review credit, assets, documentation, and loan rules.",
    "Affordability estimates help buyers avoid shopping above their real monthly comfort zone.",
    ["Ignoring property taxes.", "Leaving out homeowners insurance.", "Forgetting community association fees.", "Using a best-case interest rate.", "Treating lender maximums as personal comfort limits."]
  ),
  "savings-calculator": page(
    "Savings Calculator",
    "A savings calculation estimates how deposits, interest, time, and compounding can build toward a financial goal.",
    "The method grows the starting balance and scheduled deposits using the selected rate and compounding frequency.",
    "Enter your current savings, regular deposit, interest rate, compounding frequency, and time horizon.",
    "For example, saving $300.00 per month for five years creates a different result depending on the interest rate and deposit timing.",
    "The result shows projected savings, but real accounts may differ because of fees, rate changes, and withdrawals.",
    "Savings estimates help set emergency fund targets, plan purchases, and compare deposit schedules.",
    ["Forgetting account fees.", "Using a promotional rate for the full period.", "Ignoring withdrawals.", "Confusing monthly deposits with annual deposits.", "Skipping inflation for long goals."]
  ),
  "rent-calculator": page(
    "Rent Calculator",
    "A rent calculation estimates what rental payment may fit within income, expenses, and household budget limits.",
    "The method compares monthly rent with income and other fixed costs, often using a rent-to-income guideline.",
    "Enter monthly income, expected rent, utilities, debts, and any recurring housing costs.",
    "For example, a lower rent may still feel expensive if utilities, parking, or commute costs are high.",
    "The result should be read as a budget check. It does not measure neighborhood quality, lease risk, or future rent increases.",
    "Rent estimates help renters compare apartments and avoid leases that strain monthly cash flow.",
    ["Ignoring utilities.", "Forgetting renter's insurance.", "Leaving out parking or pet fees.", "Using gross income only.", "Ignoring move-in costs."]
  ),
  "marriage-tax-calculator": page(
    "Marriage Tax Calculator",
    "A marriage tax calculation compares estimated tax before and after filing as a married couple.",
    "The estimate compares filing statuses, incomes, deductions, credits, and tax brackets to estimate a marriage bonus or penalty.",
    "Enter both incomes, filing details, deductions, credits, and other tax assumptions that apply.",
    "For example, two similar high incomes can sometimes create a different tax result than one high income and one lower income.",
    "The result is useful for planning, but it may change when state taxes, credits, dependents, and withholding are included.",
    "Marriage tax estimates help couples plan withholding, budgets, and major financial changes after marriage.",
    ["Ignoring state taxes.", "Leaving out credits.", "Comparing only federal brackets.", "Forgetting itemized deductions.", "Using old tax-year rules."]
  ),
  "estate-tax-calculator": page(
    "Estate Tax Calculator",
    "Estate tax estimates whether an estate may owe tax after exemptions, deductions, and taxable estate rules are considered.",
    "The method subtracts applicable exclusions and deductions from estate value, then applies the relevant estate tax rate schedule.",
    "Enter estate value, debts, deductions, exemption amounts, and any state estate tax assumptions.",
    "For example, a large estate may owe no federal estate tax if the taxable value remains below the exemption.",
    "The result is a planning estimate. Estate law is detailed, and state rules can matter as much as federal rules.",
    "Estate tax estimates help families prepare for attorney, tax, and inheritance planning conversations.",
    ["Ignoring state estate or inheritance taxes.", "Using market values that are out of date.", "Forgetting debts and expenses.", "Assuming gifts have no tax effect.", "Treating the estimate as legal advice."]
  ),
  "pension-calculator": page(
    "Pension Calculator",
    "A pension calculation estimates retirement income from an employer pension based on service, salary, age, and plan rules.",
    "The formula often uses years of service, a benefit multiplier, and final or average salary, but each plan defines these terms differently.",
    "Enter service years, salary details, retirement age, and any survivor or lump-sum options shown in your plan.",
    "For example, retiring earlier may reduce the monthly pension even if years of service are high.",
    "The result should be compared with the official plan statement because pension rules can include reductions, caps, and vesting requirements.",
    "Pension estimates help workers decide when to retire and how pension income fits with savings and Social Security.",
    ["Ignoring early-retirement reductions.", "Forgetting vesting rules.", "Using current salary instead of plan-defined salary.", "Ignoring survivor benefits.", "Comparing monthly income without inflation."]
  ),
  "social-security-calculator": page(
    "Social Security Calculator",
    "A Social Security calculation estimates retirement benefits based on earnings history, claiming age, and program rules.",
    "The estimate applies benefit rules to covered earnings and adjusts the monthly amount for early, full, or delayed claiming.",
    "Enter expected benefit details, age, claiming age, and income assumptions if the calculator includes them.",
    "For example, claiming before full retirement age usually lowers the monthly benefit, while delaying can raise it.",
    "The result is an estimate and should be checked against your official Social Security statement.",
    "Social Security estimates help retirees coordinate claiming age, spouse benefits, savings withdrawals, and work plans.",
    ["Ignoring full retirement age.", "Forgetting spousal benefits.", "Using incomplete earnings history.", "Ignoring taxes on benefits.", "Assuming rules never change."]
  ),
  "annuity-calculator": page(
    "Annuity Calculator",
    "An annuity calculation estimates income or value from a contract that pays money over time.",
    "The method connects present value, payment amount, interest rate, and payment duration using time-value-of-money formulas.",
    "Enter the deposit or value, expected rate, payment schedule, and term or lifetime assumptions.",
    "For example, a fixed annuity may exchange a lump sum for predictable monthly income.",
    "The result should be read alongside fees, surrender charges, guarantees, and insurer terms.",
    "Annuity estimates help compare retirement income options and understand the tradeoff between liquidity and guaranteed payments.",
    ["Ignoring surrender charges.", "Forgetting fees.", "Comparing nominal payments only.", "Ignoring inflation.", "Treating illustrations as guarantees."]
  ),
  "annuity-payout-calculator": page(
    "Annuity Payout Calculator",
    "An annuity payout calculation estimates the payment that can be made from a balance over a chosen period.",
    "The formula spreads the present value over future payments while applying the selected interest or discount rate.",
    "Enter the annuity value, payout term, rate, and payment frequency.",
    "For example, a retirement balance can produce different monthly payouts depending on whether the payout lasts 10 years or 25 years.",
    "A higher payout may exhaust the balance faster unless the contract guarantees lifetime income.",
    "Payout estimates help retirees compare withdrawal plans, annuity quotes, and income timing.",
    ["Ignoring payment frequency.", "Assuming lifetime payments from a fixed-term estimate.", "Forgetting fees.", "Ignoring inflation.", "Using the same rate for every market condition."]
  ),
  "credit-card-calculator": page(
    "Credit Card Calculator",
    "A credit card calculation estimates payoff time, interest cost, or required payment for a revolving card balance.",
    "The method applies the card APR to the balance, subtracts payments, and repeats until the balance is paid off.",
    "Enter the balance, APR, monthly payment, and any new charges if the calculator supports them.",
    "For example, paying only the minimum can keep a balance active for years and add significant interest.",
    "The result shows how payment size affects payoff time and total interest.",
    "Credit card estimates help borrowers choose a payment plan and understand the cost of carrying a balance.",
    ["Making new purchases during payoff.", "Ignoring promotional APR end dates.", "Using minimum payments as a plan.", "Forgetting fees.", "Mixing several card balances without separate APRs."]
  ),
  "credit-cards-payoff-calculator": page(
    "Credit Cards Payoff Calculator",
    "A credit cards payoff calculation compares how multiple card balances can be paid down over time.",
    "The method applies payments across balances by APR, minimum payment, or a selected payoff strategy.",
    "Enter each card balance, APR, minimum payment, and any extra payment you can afford.",
    "For example, directing extra money to the highest APR card can reduce total interest compared with spreading payments evenly.",
    "The result should show both payoff time and interest saved, not just the first card eliminated.",
    "Multi-card payoff estimates help choose between avalanche, snowball, and consolidation strategies.",
    ["Leaving out one card.", "Ignoring minimum payments.", "Adding new charges.", "Forgetting balance transfer fees.", "Using the same APR for every card."]
  ),
  "debt-payoff-calculator": page(
    "Debt Payoff Calculator",
    "A debt payoff calculation estimates how long it will take to become debt-free and how much interest will be paid.",
    "The method applies payments to balances over time and recalculates interest as balances fall.",
    "Enter debt balances, interest rates, minimum payments, and any extra amount available for payoff.",
    "For example, adding $100.00 per month can shorten payoff time more than expected on high-interest debt.",
    "The result highlights payoff date, total interest, and how extra payments change the plan.",
    "Debt payoff estimates help households build a realistic repayment strategy before changing budgets or refinancing.",
    ["Ignoring interest rates.", "Skipping minimum payments.", "Adding new debt.", "Forgetting fees.", "Choosing a strategy without checking cash flow."]
  ),
  "debt-consolidation-calculator": page(
    "Debt Consolidation Calculator",
    "Debt consolidation compares replacing multiple debts with one new loan or payment plan.",
    "The calculation compares current balances, rates, payments, fees, and payoff time against the proposed consolidated option.",
    "Enter existing debts, current payments, new loan rate, term, fees, and monthly payment.",
    "For example, a lower monthly payment may cost more overall if the new term is much longer.",
    "The result should separate payment relief from total savings because those are different outcomes.",
    "Consolidation estimates help borrowers decide whether a new loan improves cost, simplicity, or cash flow.",
    ["Ignoring origination fees.", "Comparing only monthly payments.", "Extending the term too far.", "Continuing to use old credit lines.", "Assuming approval for the advertised rate."]
  ),
  "repayment-calculator": page(
    "Repayment Calculator",
    "A repayment calculation estimates payment size, payoff time, or interest cost for paying back borrowed money.",
    "The method applies the interest rate to the remaining balance and reduces the balance by scheduled payments.",
    "Enter the amount owed, rate, repayment term, and payment frequency.",
    "For example, increasing payment frequency or payment amount can reduce interest and shorten the schedule.",
    "The result explains whether the repayment plan is affordable and how much interest it may add.",
    "Repayment estimates help compare loan options, hardship plans, and faster payoff strategies.",
    ["Mixing monthly and annual rates.", "Ignoring fees.", "Using a payment below accrued interest.", "Forgetting due dates.", "Assuming all lenders allow the same repayment options."]
  ),
  "student-loan-calculator": page(
    "Student Loan Calculator",
    "A student loan calculation estimates monthly payments, total interest, and payoff time for education debt.",
    "The formula applies the loan rate to the balance and amortizes payments over the selected repayment term.",
    "Enter loan balance, interest rate, repayment term, payment plan, and any extra payment.",
    "For example, choosing a longer repayment term can lower the monthly payment but increase total interest.",
    "The result should be compared with official servicer details, especially for federal plans or forgiveness programs.",
    "Student loan estimates help borrowers compare standard repayment, extra payments, refinancing, and income-based options.",
    ["Ignoring subsidized versus unsubsidized interest.", "Forgetting capitalization.", "Comparing private refinancing without benefits lost.", "Ignoring forgiveness rules.", "Using old servicer data."]
  ),
  "college-cost-calculator": page(
    "College Cost Calculator",
    "A college cost calculation estimates the total cost of attending school after tuition, fees, housing, aid, and savings are considered.",
    "The method adds school costs, subtracts grants or scholarships, and projects remaining cost over the selected years.",
    "Enter tuition, fees, housing, books, savings, grants, scholarships, and expected annual increases.",
    "For example, a school with higher tuition may be cheaper after scholarships than a lower-price school with less aid.",
    "The result should separate sticker price, net cost, and borrowing need.",
    "College cost estimates help families compare schools and plan savings or student borrowing before enrollment.",
    ["Using sticker price only.", "Forgetting housing and food.", "Ignoring annual tuition increases.", "Treating loans as discounts.", "Leaving out books, travel, and fees."]
  ),
  "simple-interest-calculator": page(
    "Simple Interest Calculator",
    "Simple interest is interest calculated only on the original principal, not on accumulated interest.",
    "The common formula is interest equals principal times rate times time.",
    "Enter principal, annual rate, and time period. Make sure the time period matches the rate.",
    "For example, $5,000.00 at 6% simple interest for three years earns $900.00 in interest.",
    "The result is easier to read than compound interest, but it may not match accounts or loans that compound.",
    "Simple interest estimates help explain straightforward loans, notes, and classroom finance examples.",
    ["Using compound interest by mistake.", "Mixing months with annual rates.", "Rounding the rate incorrectly.", "Forgetting fees.", "Assuming every loan uses simple interest."]
  ),
  "cd-calculator": page(
    "CD Calculator",
    "A CD calculation estimates how a certificate of deposit may grow over a fixed term at a stated rate.",
    "The method compounds the deposit at the CD rate according to the account's compounding schedule.",
    "Enter deposit amount, APY or rate, term length, and compounding details if available.",
    "For example, a 12-month CD and a 36-month CD can have different earnings even with similar rates.",
    "The result shows expected interest and maturity value before taxes or early withdrawal penalties.",
    "CD estimates help savers compare terms, rates, and maturity dates for low-risk savings.",
    ["Confusing APR and APY.", "Ignoring early withdrawal penalties.", "Forgetting taxes on interest.", "Assuming rates change after opening.", "Comparing terms without checking maturity dates."]
  ),
  "bond-calculator": page(
    "Bond Calculator",
    "A bond calculation estimates price, yield, coupon income, or maturity value for a debt security.",
    "The method discounts coupon payments and principal repayment using yield, maturity, and coupon details.",
    "Enter face value, coupon rate, market price, maturity date, and payment frequency.",
    "For example, a bond bought below face value may have a yield higher than its coupon rate.",
    "The result should distinguish coupon rate, current yield, and yield to maturity because they answer different questions.",
    "Bond estimates help investors compare income, price risk, and maturity outcomes.",
    ["Confusing coupon rate with yield.", "Ignoring accrued interest.", "Forgetting call features.", "Ignoring credit risk.", "Comparing bonds with different maturities directly."]
  ),
  "mutual-fund-calculator": page(
    "Mutual Fund Calculator",
    "A mutual fund calculation estimates how a fund investment may grow after contributions, returns, and fees.",
    "The estimate compounds invested money over time and may adjust for regular contributions or expense ratios.",
    "Enter starting investment, contributions, expected return, time horizon, and fund fees if included.",
    "For example, two funds with similar returns can produce different balances when expense ratios differ.",
    "The result is a projection, not a promise of fund performance.",
    "Mutual fund estimates help investors compare contribution levels, long-term goals, and fee impact.",
    ["Ignoring expense ratios.", "Assuming past returns continue.", "Forgetting taxes.", "Ignoring sales loads.", "Using one return for every year."]
  ),
  "roth-ira-calculator": page(
    "Roth IRA Calculator",
    "A Roth IRA calculation estimates how after-tax retirement contributions may grow and potentially be withdrawn tax-free under Roth rules.",
    "The projection compounds contributions and current balance over time using the selected return assumption.",
    "Enter age, contribution amount, current balance, expected return, and retirement timeline.",
    "For example, contributing early can give Roth IRA money more years to compound.",
    "The result depends on eligibility, contribution limits, investment returns, and withdrawal rules.",
    "Roth IRA estimates help compare retirement savings strategies and the value of tax-free growth.",
    ["Ignoring income eligibility.", "Forgetting contribution limits.", "Treating all withdrawals as penalty-free.", "Using unrealistic returns.", "Ignoring investment fees."]
  ),
  "ira-calculator": page(
    "IRA Calculator",
    "An IRA calculation estimates retirement savings growth inside an individual retirement account.",
    "The method projects current balance and future contributions using return, time, and tax assumptions where relevant.",
    "Enter current balance, contributions, age, expected return, and retirement age.",
    "For example, increasing annual IRA contributions can meaningfully change retirement savings over decades.",
    "The result should be read with IRA type, deduction rules, limits, and withdrawal timing in mind.",
    "IRA estimates help compare traditional and Roth planning, contribution levels, and retirement timelines.",
    ["Ignoring annual contribution limits.", "Forgetting deduction rules.", "Ignoring early withdrawal penalties.", "Using the wrong IRA type.", "Ignoring fees and investment risk."]
  ),
  "rmd-calculator": page(
    "RMD Calculator",
    "An RMD calculation estimates the required minimum distribution from certain retirement accounts.",
    "The method divides the account balance by the life-expectancy factor required for the account holder's situation.",
    "Enter age, account balance, beneficiary details if needed, and the applicable year.",
    "For example, a higher year-end balance usually increases the required distribution for the next year.",
    "The result is a tax-planning estimate and should be checked against current retirement distribution rules or a tax professional.",
    "RMD estimates help retirees plan withdrawals, taxes, and cash flow from tax-deferred accounts.",
    ["Using the wrong balance date.", "Ignoring inherited-account rules.", "Using outdated life-expectancy tables.", "Forgetting multiple accounts.", "Missing the withdrawal deadline."]
  ),
  "vat-calculator": page(
    "VAT Calculator",
    "VAT is a value-added tax charged at stages of production or sale and often shown as either included in or added to a price.",
    "To add VAT, multiply the net price by the VAT rate and add it to the net price. To remove VAT, divide the gross price by one plus the VAT rate.",
    "Enter the price, VAT rate, and whether the price is before or after VAT.",
    "For example, a net price of 100 with 20% VAT becomes 120 including VAT.",
    "The result should show net price, VAT amount, and gross price separately.",
    "VAT estimates help with invoices, quotes, ecommerce pricing, receipts, and tax-inclusive price checks.",
    ["Adding VAT to a price that already includes it.", "Using the wrong country rate.", "Ignoring reduced-rate items.", "Rounding each line too early.", "Confusing VAT with sales tax."]
  ),
  "cash-back-or-low-interest-calculator": page(
    "Cash Back or Low Interest Calculator",
    "A cash back or low interest comparison estimates whether an upfront rebate or a lower financing rate saves more money.",
    "The calculation compares total loan cost under the rebate option against total loan cost under the low-rate option.",
    "Enter vehicle price, cash back amount, loan term, standard rate, low promotional rate, and down payment.",
    "For example, a large rebate can beat a lower rate on a short loan, while a very low rate can win on a longer loan.",
    "The result should compare total cost, monthly payment, and savings difference.",
    "This estimate helps car buyers compare dealer incentives without relying only on the advertised monthly payment.",
    ["Comparing only monthly payments.", "Ignoring loan term.", "Forgetting taxes and fees.", "Assuming everyone qualifies for promotional rates.", "Ignoring down payment differences."]
  ),
  "auto-lease-calculator": page(
    "Auto Lease Calculator",
    "An auto lease calculation estimates the monthly cost of leasing a vehicle based on depreciation, finance charge, taxes, and fees.",
    "The method combines capitalized cost, residual value, money factor, lease term, and taxes.",
    "Enter vehicle price, negotiated price, residual value, money factor or APR, term, down payment, and fees.",
    "For example, two leases with the same monthly payment can differ because one requires more money due at signing.",
    "The result should be checked against total lease cost, mileage limits, and due-at-signing cash.",
    "Lease estimates help drivers compare offers and understand whether a lease is attractive beyond the monthly payment.",
    ["Ignoring money due at signing.", "Forgetting mileage penalties.", "Confusing money factor with APR.", "Ignoring acquisition fees.", "Making a large down payment without considering lease risk."]
  ),
  "depreciation-calculator": page(
    "Depreciation Calculator",
    "Depreciation estimates how an asset loses value over time or how its cost is allocated across useful life.",
    "The method may use straight-line, declining balance, or another depreciation approach depending on the selected inputs.",
    "Enter asset cost, salvage value, useful life, and depreciation method.",
    "For example, equipment bought for 10,000 with a 1,000 salvage value over five years has different yearly expense depending on the method.",
    "The result shows book-value changes or depreciation expense, not necessarily real market resale value.",
    "Depreciation estimates help with accounting, asset planning, tax discussions, and replacement decisions.",
    ["Confusing book value with market value.", "Ignoring salvage value.", "Using the wrong useful life.", "Mixing tax and accounting methods.", "Forgetting partial-year rules."]
  ),
  "average-return-calculator": page(
    "Average Return Calculator",
    "Average return estimates the typical return over a period, but different average methods can tell different stories.",
    "Arithmetic average adds returns and divides by count, while geometric average reflects compounded growth over time.",
    "Enter each period's return or starting and ending values, depending on the calculator inputs.",
    "For example, a 50% gain followed by a 50% loss has an arithmetic average of zero but leaves the investor below the starting value.",
    "The result should be read with volatility in mind because average return can hide large swings.",
    "Average return estimates help compare investments, track performance, and explain long-term results.",
    ["Using arithmetic average for compounded performance.", "Ignoring negative years.", "Forgetting fees.", "Comparing periods with different lengths.", "Treating average return as a forecast."]
  ),
  "margin-calculator": {
    title: "Margin Calculator",
    intro: [
      "Profit margin shows what percentage of selling revenue remains after the costs included in the calculation are deducted. It turns the difference between price and cost into a comparable percentage, making products, services, customers, and sales channels easier to evaluate.",
      "This calculator can solve from cost and selling price or help test a target margin. Use values from the same unit and period, and decide whether you are measuring contribution margin, gross margin, or a broader net margin before interpreting the percentage."
    ],
    formula: [
      "Profit equals selling price minus cost. Margin percentage equals profit divided by selling price, multiplied by 100. Because selling price is the denominator, margin is not the same as markup, which divides profit by cost.",
      "To calculate a selling price from a target margin, divide cost by one minus the target margin expressed as a decimal. A target margin must stay below 100%, and the cost input should include every expense the intended margin is expected to cover."
    ],
    use: [
      "Enter the cost and selling price for one unit, one project, or one consistent reporting period. Include variable costs such as materials, subcontractors, marketplace commission, fulfillment, and payment fees when they are part of the profitability question.",
      "For target pricing, start with the complete relevant cost and enter the margin required by the business. Review the calculated selling price against customer value, competitor positioning, tax treatment, and any discounts likely to be offered."
    ],
    example: [
      "A product sold for $125 with an $80 cost creates $45 profit. Dividing $45 by the $125 selling price produces a 36% margin, while dividing the same profit by $80 produces a 56.25% markup.",
      "If the $80 product needs a target margin of 40%, the required selling price is $80 divided by 0.60, or $133.33 before tax. Selling it for $128 after a promotion would reduce the achieved margin to 37.5%."
    ],
    results: [
      "Read profit amount and margin percentage together. Profit shows currency contribution per unit or period, while margin shows how efficiently revenue converts into profit; a high percentage on very low sales may still produce insufficient total profit.",
      "If the result looks unexpectedly strong, check whether costs, returns, discounts, transaction fees, shipping, and allocated overhead were omitted. If it looks weak, compare price and cost assumptions separately before deciding that a product or customer is unprofitable."
    ],
    matters: [
      "Consistent margin measurement supports pricing, purchasing, sales commissions, promotion design, budgeting, and product-mix decisions. It also helps explain why revenue growth does not always produce the same rate of profit growth.",
      "Track margin over time using a consistent cost definition. Compare actual achieved margin with quoted or target margin after discounts and costs are finalized, then investigate meaningful variance rather than relying only on list-price calculations."
    ],
    mistakes: [
      "Confusing margin with markup or applying one percentage as though it were the other.",
      "Leaving out variable costs, payment fees, commissions, fulfillment, returns, or discounts.",
      "Mixing unit cost with total revenue or comparing values from different reporting periods.",
      "Treating gross margin as net margin without including operating expenses and tax.",
      "Rounding the target selling price too early or forgetting that tax may sit outside revenue.",
      "Using a historical cost that no longer represents current supplier or labor pricing."
    ]
  },
  "discount-calculator": page(
    "Discount Calculator",
    "A discount calculation estimates the reduced price after a percentage or fixed amount is taken off.",
    "The method subtracts the discount from the original price and can also calculate final price after tax if included.",
    "Enter the original price and discount percent or amount. Add tax only if you want the final checkout price.",
    "For example, 25% off a 80 item saves 20 and leaves a discounted price of 60 before tax.",
    "The result should separate savings from final price so the deal is easy to compare.",
    "Discount estimates help shoppers, retailers, and sales teams check promotions and markdowns quickly.",
    ["Applying discounts after tax when the store applies them before tax.", "Confusing percent off with dollars off.", "Ignoring exclusions.", "Stacking discounts in the wrong order.", "Rounding too early."]
  ),
  "business-loan-calculator": page(
    "Business Loan Calculator",
    "A business loan calculation estimates payments, interest, and total cost for financing used by a company.",
    "The method amortizes the borrowed amount using rate, term, payment frequency, and fees.",
    "Enter loan amount, interest rate, term, payment frequency, fees, and any balloon payment if relevant.",
    "For example, a loan with a lower rate but high fees can cost more than a slightly higher-rate offer.",
    "The result should be reviewed with cash flow, debt service coverage, and lender terms.",
    "Business loan estimates help owners compare financing offers and plan repayment without stressing operations.",
    ["Ignoring origination fees.", "Forgetting seasonal cash flow.", "Comparing APR with simple interest incorrectly.", "Ignoring prepayment penalties.", "Borrowing without checking repayment capacity."]
  ),
  "debt-to-income-ratio-calculator": page(
    "Debt To Income Ratio Calculator",
    "Debt-to-income ratio compares monthly debt payments with monthly income.",
    "The formula divides total monthly debt payments by gross monthly income and shows the result as a percentage.",
    "Enter monthly income and recurring debt payments such as mortgage, rent, car loans, student loans, and credit card minimums.",
    "For example, 2,000 in monthly debt payments and 6,000 in gross monthly income gives a 33.3% debt-to-income ratio.",
    "A lower ratio usually gives more room in the budget, while a higher ratio can limit borrowing options.",
    "Debt-to-income estimates help borrowers prepare for mortgage, auto loan, personal loan, and budgeting decisions.",
    ["Using annual income without converting to monthly.", "Leaving out minimum card payments.", "Including optional spending as debt.", "Using net income when a lender asks for gross income.", "Ignoring new loan payments."]
  )
});

const cloneSections = (sections: CalculatorArticleSection[]) =>
  sections.map((section) => ({
    ...section,
    paragraphs: section.paragraphs ? [...section.paragraphs] : undefined,
    bullets: section.bullets ? [...section.bullets] : undefined,
    links: section.links ? section.links.map((link) => ({ ...link })) : undefined,
    subSections: section.subSections
      ? section.subSections.map((subSection) => ({
          ...subSection,
          paragraphs: subSection.paragraphs ? [...subSection.paragraphs] : undefined,
          bullets: subSection.bullets ? [...subSection.bullets] : undefined
        }))
      : undefined
  }));

export const buildProfessionalSections = (
  slug: string,
  related: { name: string; slug: string; href?: string }[]
): CalculatorArticleSection[] | undefined => {
  const content = professionalCalculatorContent[slug];
  if (!content) return undefined;

  return cloneSections([
    { heading: `What Is ${content.title.replace(/\s+Calculator$/i, "")}?`, paragraphs: content.intro },
    { heading: `${content.title.replace(/\s+Calculator$/i, "")} Formula and Calculation Method`, paragraphs: content.formula },
    { heading: `How to Use the ${content.title}`, paragraphs: content.use },
    { heading: "Example Calculation", paragraphs: content.example },
    { heading: "Understanding Your Results", paragraphs: content.results },
    {
      heading: `How ${content.title.replace(/\s+Calculator$/i, "")} Inputs Work Together`,
      paragraphs: [
        "The inputs should describe one consistent scenario. A monthly amount, annual rate, quoted fee, and time period all need to be talking about the same case.",
        "If the result feels surprising, change one assumption at a time and watch which number moves the answer the most."
      ]
    },
    { heading: "Why This Calculator Matters", paragraphs: content.matters },
    { heading: `Common Mistakes When Using the ${content.title}`, bullets: content.mistakes },
    {
      heading: "Important Limitations",
      paragraphs: [
        "This is a planning estimate, not a contract, approval, tax filing, investment recommendation, or professional advice.",
        "Before making a major money decision, compare the estimate with official documents, current rules, and the terms from the lender, employer, tax authority, school, or financial provider involved."
      ]
    },
    {
      heading: `Related ${content.title}s`,
      paragraphs: ["These related tools help check the same decision from another angle, such as affordability, repayment speed, tax impact, or total cost."],
      bullets: related.map((item) => `${item.name}: compare another part of the same financial decision.`),
      links: related.map((item) => ({
        label: item.name,
        href: item.href || `/calculator/${item.slug}`,
        description: `Use the ${item.name.toLowerCase()} to review a connected planning question.`
      }))
    }
  ]);
};
