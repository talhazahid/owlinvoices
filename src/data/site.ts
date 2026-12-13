export const siteIdentity = Object.freeze({
  name: "Owl Invoices",
  origin: "https://owlinvoices.com",
  supportEmail: "help@owlinvoices.com",
  logoPath: "/logo.svg",
  socialImagePath: "/images/og/owl-invoices-og-20261212.png"
});

export const siteMeta = {
  name: siteIdentity.name,
  title: `Create Professional Invoices in Seconds | ${siteIdentity.name}`,
  description:
    `Create free invoices online with ${siteIdentity.name}. Simple invoice templates, instant PDF downloads, and modern invoicing built for creators and freelancers.`
};

export const featureCards = [
  {
    title: "Free Online Invoice Generator",
    body: "Create and download professional invoices instantly with our free online invoice generator."
  },
  {
    title: "Best Free Invoice Generator",
    body: "Experience why we are the best free invoice generator with simple, clean, and modern templates."
  },
  {
    title: "Online Bill Maker",
    body: "Fast and reliable online bill maker for freelancers and small business owners."
  },
  {
    title: "Invoice Creator App",
    body: "Use our invoice creator app to manage your billing from any device with ease."
  },
  {
    title: "Free Receipt Maker",
    body: "More than just invoices, use Owl Invoices as a free receipt maker for all your transaction needs."
  },
  {
    title: "Online Receipt Maker",
    body: "Generate professional receipts in seconds with our integrated online receipt maker."
  }
];

export const templateCards = [
  {
    name: "Standard",
    accent: "var(--accent-blue)",
    note: "Balanced and client-safe."
  },
  {
    name: "Spreadsheet",
    accent: "var(--accent-black)",
    note: "Table-forward for many line items."
  },
  {
    name: "Compact",
    accent: "var(--accent-orange)",
    note: "Dense, print-efficient layout."
  },
  {
    name: "Modern",
    accent: "var(--accent-emerald)",
    note: "Bolder hierarchy and stronger highlights."
  }
];

export const pricingPlans = [
  {
    name: "Free",
    price: "$0",
    note: "For trying the workflow",
    featured: false,
    items: [
      "10 invoices per month",
      "PDF downloads",
      "Basic templates",
      "Guest access"
    ]
  },
  {
    name: "Pro",
    price: "$16",
    note: "For serious client work",
    featured: true,
    items: [
      "Unlimited invoices",
      "Hosted invoice links",
      "Payment collection",
      "Premium templates",
      "Saved invoices",
      "Logo uploads",
      "Client dashboard"
    ]
  }
];

