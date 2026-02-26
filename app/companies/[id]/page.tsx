import { notFound } from "next/navigation";
import { COMPANY_SIGNALS, getCompanyById } from "@/lib/data";
import { CompanyProfileView } from "@/components/company-profile-view";

export default async function CompanyProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const company = getCompanyById(id);
  if (!company) notFound();

  const signals = COMPANY_SIGNALS[id] ?? [];

  return <CompanyProfileView company={company} initialSignals={signals} />;
}
