export type VatCountry = {
  slug: string;
  name: string;
  region: "eu" | "non-eu";
  rate: number;
  currency: string;
};

export const vatCountries: VatCountry[] = [
  { slug: "belgium", name: "Belgium", region: "eu", rate: 21, currency: "EUR" },
  { slug: "france", name: "France", region: "eu", rate: 20, currency: "EUR" },
  { slug: "germany", name: "Germany", region: "eu", rate: 19, currency: "EUR" },
  { slug: "ireland", name: "Ireland", region: "eu", rate: 23, currency: "EUR" },
  { slug: "italy", name: "Italy", region: "eu", rate: 22, currency: "EUR" },
  { slug: "netherlands", name: "the Netherlands", region: "eu", rate: 21, currency: "EUR" },
  { slug: "spain", name: "Spain", region: "eu", rate: 21, currency: "EUR" },
  { slug: "sweden", name: "Sweden", region: "eu", rate: 25, currency: "EUR" },
  { slug: "australia", name: "Australia", region: "non-eu", rate: 10, currency: "AUD" },
  { slug: "canada", name: "Canada", region: "non-eu", rate: 5, currency: "CAD" },
  { slug: "china", name: "China", region: "non-eu", rate: 13, currency: "CNY" },
  { slug: "india", name: "India", region: "non-eu", rate: 18, currency: "INR" },
  { slug: "norway", name: "Norway", region: "non-eu", rate: 25, currency: "NOK" }
];

export const euVatCountries = vatCountries.filter((item) => item.region === "eu");
export const nonEuVatCountries = vatCountries.filter((item) => item.region === "non-eu");

