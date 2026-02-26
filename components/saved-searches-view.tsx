"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { SavedSearch } from "@/lib/types";
import { readSavedSearches, writeSavedSearches } from "@/lib/storage";

export function SavedSearchesView() {
  const [saved, setSaved] = useState<SavedSearch[]>([]);

  useEffect(() => {
    setSaved(readSavedSearches());
  }, []);

  const deleteItem = (id: string) => {
    const updated = saved.filter((item) => item.id !== id);
    setSaved(updated);
    writeSavedSearches(updated);
  };

  return (
    <div className="stack">
      {saved.length === 0 && <section className="card card-pad muted">No saved searches yet.</section>}

      {saved.map((item) => {
        const params = new URLSearchParams();
        if (item.query) params.set("q", item.query);
        if (item.sector && item.sector !== "all") params.set("sector", item.sector);
        if (item.stage && item.stage !== "all") params.set("stage", item.stage);
        if (item.minFunding > 0) params.set("minFunding", String(item.minFunding));
        return (
          <section key={item.id} className="card card-pad" style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
            <div>
              <div style={{ fontWeight: 700 }}>{item.name}</div>
              <div className="muted" style={{ fontSize: 13 }}>
                query={item.query || "*"}, sector={item.sector}, stage={item.stage}, minFunding={item.minFunding}
              </div>
              <div className="muted" style={{ fontSize: 12 }}>
                saved {new Date(item.createdAt).toLocaleString()}
              </div>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <Link href={`/companies?${params.toString()}`} className="btn">
                Run Search
              </Link>
              <button className="btn" onClick={() => deleteItem(item.id)}>
                Delete
              </button>
            </div>
          </section>
        );
      })}
    </div>
  );
}
