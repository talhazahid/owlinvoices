const positive = (value) => Math.max(Number(value) || 0, 0);

export function calculatePaycheck(values) {
  const periods = positive(values.periods) || 26;
  const hourlyRate = positive(values.hourlyRate);
  let gross = values.payType === "hourly"
    ? hourlyRate * positive(values.hours) + hourlyRate * positive(values.overtimeHours) * Math.max(positive(values.overtimeMultiplier), 1)
    : positive(values.annualSalary) / periods;
  gross += positive(values.bonus) + positive(values.commission);

  const pretax = Math.min(positive(values.pretax), gross);
  const taxable = Math.max(gross - pretax - positive(values.allowance), 0);
  const incomeTax = taxable * positive(values.incomeTaxRate) / 100;
  const regionalTax = taxable * positive(values.regionalTaxRate) / 100;
  const socialTax = gross * positive(values.socialTaxRate) / 100;
  const healthTax = gross * positive(values.healthTaxRate) / 100;
  const deductions = pretax + positive(values.posttax) + positive(values.additionalWithholding);
  const totalTax = incomeTax + regionalTax + socialTax + healthTax;
  const net = Math.max(gross - totalTax - deductions, 0);
  const annualNet = net * periods;

  return { periods, gross, taxable, incomeTax, regionalTax, socialTax, healthTax, totalTax, deductions, net, monthlyNet: annualNet / 12, annualNet, netPercent: gross ? net / gross * 100 : 0, taxPercent: gross ? totalTax / gross * 100 : 0, deductionPercent: gross ? deductions / gross * 100 : 0 };
}
