"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Company, SavedSearch } from "@/lib/types";
import { filterCompanies, paginateCompanies, sortCompanies, SortKey } from "@/lib/company-query";
import { writeSavedSearches, readSavedSearches } from "@/lib/storage";

const PAGE_SIZE = 5;

export function CompaniesView({
  companies,
  initialQuery,
  initialSector,
  initialStage,
  initialMinFunding
}: {
  companies: Company[];
  initialQuery: string;
  initialSector: string;
  initialStage: string;
  initialMinFunding: number;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [sector, setSector] = useState(initialSector);
  const [stage, setStage] = useState(initialStage);
  const [minFunding, setMinFunding] = useState(initialMinFunding);
  const [sortKey, setSortKey] = useState<SortKey>("fundingUsdM");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  const [savedMessage, setSavedMessage] = useState("");

  const sectors = useMemo(() => [...new Set(companies.map((c) => c.sector))], [companies]);
  const stages = useMemo(() => [...new Set(companies.map((c) => c.stage))], [companies]);

  const filtered = useMemo(
    () => filterCompanies(companies, { query, sector, stage, minFunding }),
    [companies, query, sector, stage, minFunding]
  );

  const sorted = useMemo(() => sortCompanies(filtered, sortKey, sortDirection), [filtered, sortKey, sortDirection]);

  const maxPage = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const paged = useMemo(() => paginateCompanies(sorted, page, PAGE_SIZE), [sorted, page]);

  useEffect(() => {
    if (page > maxPage) setPage(maxPage);
  }, [page, maxPage]);

  const toggleSort = (key: SortKey) => {
    if (key === sortKey) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
      return;
    }
    setSortKey(key);
    setSortDirection(key === "name" ? "asc" : "desc");
  };

  const resetPage = () => setPage(1);

  const saveCurrentSearch = () => {
    const existing = readSavedSearches();
    const now = new Date().toISOString();

    const item: SavedSearch = {
      id: crypto.randomUUID(),
      name: `${query || "All companies"} · ${new Date().toLocaleDateString()}`,
      query,
      sector,
      stage,
      minFunding,
      createdAt: now
    };

    writeSavedSearches([item, ...existing]);
    setSavedMessage("Search saved to /saved");
    setTimeout(() => setSavedMessage(""), 1400);
  };

  return (
    <div className="stack">
      <section className="card card-pad">
        <div className="filters">
          <input
            placeholder="Search company, sector, thesis tag"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              resetPage();
            }}
          />

          <select
            value={sector}
            onChange={(event) => {
              setSector(event.target.value);
              resetPage();
            }}
          >
            <option value="all">All sectors</option>
            {sectors.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <select
            value={stage}
            onChange={(event) => {
              setStage(event.target.value);
              resetPage();
            }}
          >
            <option value="all">All stages</option>
            {stages.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <input
            type="number"
            min={0}
            value={minFunding}
            onChange={(event) => {
              const value = Number(event.target.value || 0);
              setMinFunding(Number.isFinite(value) ? value : 0);
              resetPage();
            }}
            placeholder="Min funding ($M)"
          />
        </div>

        <div style={{ marginTop: 12, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div className="muted">{sorted.length} companies</div>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            {savedMessage && <span className="muted">{savedMessage}</span>}
            <button className="btn" onClick={saveCurrentSearch}>
              Save Search
            </button>
          </div>
        </div>
      </section>

      <section className="card card-pad table-wrap">
        <table>
          <thead>
            <tr>
              <th>
                <button onClick={() => toggleSort("name")}>Company</button>
              </th>
              <th>Sector</th>
              <th>Stage</th>
              <th>
                <button onClick={() => toggleSort("fundingUsdM")}>Funding ($M)</button>
              </th>
              <th>
                <button onClick={() => toggleSort("headcount")}>Headcount</button>
              </th>
              <th>
                <button onClick={() => toggleSort("founded")}>Founded</button>
              </th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {paged.map((company) => (
              <tr key={company.id}>
                <td>
                  <div style={{ fontWeight: 600 }}>{company.name}</div>
                  <div className="muted" style={{ fontSize: 12 }}>
                    {company.location}
                  </div>
                </td>
                <td>{company.sector}</td>
                <td>
                  <span className="badge">{company.stage}</span>
                </td>
                <td>{company.fundingUsdM}</td>
                <td>{company.headcount}</td>
                <td>{company.founded}</td>
                <td>
                  <Link href={`/companies/${company.id}`} className="btn" style={{ display: "inline-block" }}>
                    Open profile
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="pagination">
          <button className="btn" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>
            Prev
          </button>
          <div className="muted" style={{ alignSelf: "center" }}>
            Page {page} / {maxPage}
          </div>
          <button className="btn" onClick={() => setPage((p) => Math.min(maxPage, p + 1))} disabled={page === maxPage}>
            Next
          </button>
        </div>
      </section>
    </div>
  );
}
