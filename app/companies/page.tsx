import { COMPANIES } from "@/lib/data";
import { CompaniesView } from "@/components/companies-view";

export default async function CompaniesPage({
  searchParams
}: {
  searchParams: Promise<{ q?: string; sector?: string; stage?: string; minFunding?: string }>;
}) {
  const params = await searchParams;
  const minFunding = Number(params.minFunding ?? "0");

  return (
    <CompaniesView
      companies={COMPANIES}
      initialQuery={params.q ?? ""}
      initialSector={params.sector ?? "all"}
      initialStage={params.stage ?? "all"}
      initialMinFunding={Number.isFinite(minFunding) ? minFunding : 0}
    />
  );
}
