export type Company = {
  id: string;
  name: string;
  website: string;
  sector: string;
  location: string;
  stage: "Pre-Seed" | "Seed" | "Series A" | "Series B";
  headcount: number;
  founded: number;
  fundingUsdM: number;
  thesisTags: string[];
  blurb: string;
};

export type CompanySignal = {
  id: string;
  date: string;
  label: string;
  detail: string;
};

export type EnrichmentResult = {
  companyId: string;
  summary: string;
  whatTheyDo: string[];
  keywords: string[];
  derivedSignals: string[];
  sources: { url: string; scrapedAt: string }[];
};

export type CompanyList = {
  id: string;
  name: string;
  companyIds: string[];
  createdAt: string;
};

export type SavedSearch = {
  id: string;
  name: string;
  query: string;
  sector: string;
  stage: string;
  minFunding: number;
  createdAt: string;
};
