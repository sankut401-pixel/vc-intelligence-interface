"use client";

import { useEffect, useMemo, useState } from "react";
import { Company, CompanyList } from "@/lib/types";
import { readLists, writeLists } from "@/lib/storage";

function downloadFile(filename: string, contents: string, type: string) {
  const blob = new Blob([contents], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function ListsView({ companies }: { companies: Company[] }) {
  const [lists, setLists] = useState<CompanyList[]>([]);
  const [newList, setNewList] = useState("");

  useEffect(() => {
    setLists(readLists());
  }, []);

  const companyMap = useMemo(() => Object.fromEntries(companies.map((company) => [company.id, company])), [companies]);

  const createList = () => {
    const name = newList.trim();
    if (!name) return;
    const item: CompanyList = {
      id: crypto.randomUUID(),
      name,
      companyIds: [],
      createdAt: new Date().toISOString()
    };
    const updated = [item, ...lists];
    setLists(updated);
    writeLists(updated);
    setNewList("");
  };

  const removeList = (listId: string) => {
    const updated = lists.filter((list) => list.id !== listId);
    setLists(updated);
    writeLists(updated);
  };

  const removeCompanyFromList = (listId: string, companyId: string) => {
    const updated = lists.map((list) =>
      list.id === listId ? { ...list, companyIds: list.companyIds.filter((id) => id !== companyId) } : list
    );
    setLists(updated);
    writeLists(updated);
  };

  const exportListJson = (list: CompanyList) => {
    const payload = {
      ...list,
      companies: list.companyIds.map((id) => companyMap[id]).filter(Boolean)
    };
    downloadFile(`${list.name.replace(/\s+/g, "-").toLowerCase()}.json`, JSON.stringify(payload, null, 2), "application/json");
  };

  const exportListCsv = (list: CompanyList) => {
    const headers = ["id", "name", "sector", "stage", "website", "fundingUsdM"];
    const rows = list.companyIds
      .map((id) => companyMap[id])
      .filter(Boolean)
      .map((company) => [company.id, company.name, company.sector, company.stage, company.website, String(company.fundingUsdM)]);

    const csv = [headers, ...rows].map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\n");

    downloadFile(`${list.name.replace(/\s+/g, "-").toLowerCase()}.csv`, csv, "text/csv");
  };

  return (
    <div className="stack">
      <section className="card card-pad" style={{ display: "flex", gap: 8 }}>
        <input
          placeholder="Create new list"
          value={newList}
          onChange={(event) => setNewList(event.target.value)}
          style={{ flex: 1 }}
        />
        <button className="btn primary" onClick={createList}>
          Create List
        </button>
      </section>

      {lists.length === 0 && (
        <section className="card card-pad muted">No lists yet. Create a list from here or from a company profile.</section>
      )}

      {lists.map((list) => (
        <section key={list.id} className="card card-pad stack">
          <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
            <div>
              <div style={{ fontWeight: 700 }}>{list.name}</div>
              <div className="muted" style={{ fontSize: 12 }}>
                {list.companyIds.length} companies
              </div>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button className="btn" onClick={() => exportListCsv(list)}>
                Export CSV
              </button>
              <button className="btn" onClick={() => exportListJson(list)}>
                Export JSON
              </button>
              <button className="btn" onClick={() => removeList(list.id)}>
                Delete list
              </button>
            </div>
          </div>

          <div className="stack">
            {list.companyIds.length === 0 && <div className="muted">No companies in this list.</div>}
            {list.companyIds.map((companyId) => {
              const company = companyMap[companyId];
              if (!company) return null;
              return (
                <div key={companyId} className="signal-item" style={{ display: "flex", justifyContent: "space-between" }}>
                  <div>
                    <div style={{ fontWeight: 600 }}>{company.name}</div>
                    <div className="muted" style={{ fontSize: 12 }}>
                      {company.sector} · {company.stage}
                    </div>
                  </div>
                  <button className="btn" onClick={() => removeCompanyFromList(list.id, company.id)}>
                    Remove
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
