import { Company } from "@/lib/types";

export type CompanyFilters = {
  query: string;
  sector: string;
  stage: string;
  minFunding: number;
};

export type SortKey = "name" | "fundingUsdM" | "founded" | "headcount";

export function filterCompanies(companies: Company[], filters: CompanyFilters) {
  const q = filters.query.trim().toLowerCase();

  return companies.filter((company) => {
    const matchesQuery =
      q.length === 0 ||
      company.name.toLowerCase().includes(q) ||
      company.sector.toLowerCase().includes(q) ||
      company.thesisTags.join(" ").toLowerCase().includes(q);

    const matchesSector = filters.sector === "all" || company.sector === filters.sector;
    const matchesStage = filters.stage === "all" || company.stage === filters.stage;
    const matchesFunding = company.fundingUsdM >= filters.minFunding;

    return matchesQuery && matchesSector && matchesStage && matchesFunding;
  });
}

export function sortCompanies(companies: Company[], key: SortKey, direction: "asc" | "desc") {
  const modifier = direction === "asc" ? 1 : -1;

  return [...companies].sort((a, b) => {
    if (key === "name") return a.name.localeCompare(b.name) * modifier;
    return (a[key] - b[key]) * modifier;
  });
}

export function paginateCompanies(companies: Company[], page: number, pageSize: number) {
  const start = (page - 1) * pageSize;
  return companies.slice(start, start + pageSize);
}
