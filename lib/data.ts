import { Company, CompanySignal } from "@/lib/types";

export const COMPANIES: Company[] = [
  {
    id: "orbit-ai",
    name: "Orbit AI",
    website: "https://vercel.com",
    sector: "AI Infrastructure",
    location: "San Francisco, US",
    stage: "Series A",
    headcount: 86,
    founded: 2021,
    fundingUsdM: 24,
    thesisTags: ["agentic-ai", "developer-tools", "infrastructure"],
    blurb: "Builds observability and guardrails for enterprise AI agents in production."
  },
  {
    id: "lumen-bio",
    name: "Lumen Bio",
    website: "https://supabase.com",
    sector: "Biotech",
    location: "Boston, US",
    stage: "Seed",
    headcount: 34,
    founded: 2022,
    fundingUsdM: 9,
    thesisTags: ["drug-discovery", "ai-research", "platform"],
    blurb: "Accelerates protein design using simulation-first ML models."
  },
  {
    id: "stackfleet",
    name: "StackFleet",
    website: "https://stripe.com",
    sector: "Logistics SaaS",
    location: "Austin, US",
    stage: "Series A",
    headcount: 62,
    founded: 2020,
    fundingUsdM: 18,
    thesisTags: ["supply-chain", "b2b-saas", "ops"],
    blurb: "Control tower for mid-market freight teams with predictive planning."
  },
  {
    id: "finch-grid",
    name: "Finch Grid",
    website: "https://www.digitalocean.com",
    sector: "Climate Tech",
    location: "Denver, US",
    stage: "Seed",
    headcount: 27,
    founded: 2023,
    fundingUsdM: 7,
    thesisTags: ["energy", "marketplace", "automation"],
    blurb: "Automates distributed energy procurement for commercial real estate."
  },
  {
    id: "nova-trust",
    name: "Nova Trust",
    website: "https://www.cloudflare.com",
    sector: "Cybersecurity",
    location: "New York, US",
    stage: "Series B",
    headcount: 140,
    founded: 2019,
    fundingUsdM: 62,
    thesisTags: ["identity", "zero-trust", "enterprise"],
    blurb: "Identity graph and continuous auth platform for hybrid enterprises."
  },
  {
    id: "mentorloopx",
    name: "MentorLoopX",
    website: "https://www.twilio.com",
    sector: "Future of Work",
    location: "Remote, US",
    stage: "Pre-Seed",
    headcount: 11,
    founded: 2024,
    fundingUsdM: 1.8,
    thesisTags: ["hr-tech", "marketplace", "community"],
    blurb: "AI-guided mentorship matching for distributed teams and cohorts."
  },
  {
    id: "pulse-ops",
    name: "Pulse Ops",
    website: "https://www.mongodb.com",
    sector: "Healthcare IT",
    location: "Chicago, US",
    stage: "Series A",
    headcount: 73,
    founded: 2021,
    fundingUsdM: 21,
    thesisTags: ["healthcare", "automation", "rcm"],
    blurb: "Revenue-cycle intelligence for independent clinics and ambulatory groups."
  },
  {
    id: "atlas-quantum",
    name: "Atlas Quantum",
    website: "https://github.com",
    sector: "Developer Tools",
    location: "Seattle, US",
    stage: "Seed",
    headcount: 18,
    founded: 2022,
    fundingUsdM: 5.5,
    thesisTags: ["devtools", "testing", "ci-cd"],
    blurb: "Deterministic test infra for large-scale frontend and mobile apps."
  }
];

export const COMPANY_SIGNALS: Record<string, CompanySignal[]> = {
  "orbit-ai": [
    { id: "s1", date: "2026-01-18", label: "Hiring", detail: "Opened 5 roles in platform engineering." },
    { id: "s2", date: "2025-12-06", label: "Product", detail: "Launched policy engine for model actions." },
    { id: "s3", date: "2025-10-22", label: "Partnership", detail: "Announced cloud marketplace partnership." }
  ],
  "lumen-bio": [
    { id: "s4", date: "2026-02-01", label: "Publication", detail: "Preprint on inverse folding benchmark." },
    { id: "s5", date: "2025-11-12", label: "Hiring", detail: "New director of translational research." }
  ],
  stackfleet: [
    { id: "s6", date: "2026-01-09", label: "Expansion", detail: "Added 3PL analytics module." },
    { id: "s7", date: "2025-09-29", label: "Customer", detail: "Signed enterprise retail network." }
  ]
};

export function getCompanyById(id: string) {
  return COMPANIES.find((company) => company.id === id);
}
