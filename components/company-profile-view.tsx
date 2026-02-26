"use client";

import { useEffect, useMemo, useState } from "react";
import { Company, CompanySignal, CompanyList, EnrichmentResult } from "@/lib/types";
import { readLists, readNote, writeLists, writeNote } from "@/lib/storage";

type EnrichmentState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "done"; data: EnrichmentResult; cached: boolean };

export function CompanyProfileView({
  company,
  initialSignals
}: {
  company: Company;
  initialSignals: CompanySignal[];
}) {
  const [note, setNote] = useState("");
  const [lists, setLists] = useState<CompanyList[]>([]);
  const [selectedList, setSelectedList] = useState("");
  const [newListName, setNewListName] = useState("");
  const [listMessage, setListMessage] = useState("");
  const [enrichment, setEnrichment] = useState<EnrichmentState>({ status: "idle" });

  useEffect(() => {
    setNote(readNote(company.id));
    const existing = readLists();
    setLists(existing);
    if (existing.length > 0) setSelectedList(existing[0].id);
  }, [company.id]);

  const inLists = useMemo(
    () => lists.filter((list) => list.companyIds.includes(company.id)).map((list) => list.name),
    [lists, company.id]
  );

  const saveNote = () => {
    writeNote(company.id, note);
    setListMessage("Note saved");
    setTimeout(() => setListMessage(""), 1400);
  };

  const createList = () => {
    const cleanName = newListName.trim();
    if (!cleanName) return;
    const item: CompanyList = {
      id: crypto.randomUUID(),
      name: cleanName,
      companyIds: [company.id],
      createdAt: new Date().toISOString()
    };
    const updated = [item, ...lists];
    writeLists(updated);
    setLists(updated);
    setSelectedList(item.id);
    setNewListName("");
    setListMessage(`Created and added to ${cleanName}`);
  };

  const addToList = () => {
    if (!selectedList) return;
    const updated = lists.map((list) =>
      list.id === selectedList && !list.companyIds.includes(company.id)
        ? { ...list, companyIds: [...list.companyIds, company.id] }
        : list
    );
    writeLists(updated);
    setLists(updated);
    const name = updated.find((item) => item.id === selectedList)?.name;
    setListMessage(name ? `Added to ${name}` : "Added");
    setTimeout(() => setListMessage(""), 1400);
  };

  const runEnrichment = async () => {
    setEnrichment({ status: "loading" });
    try {
      const response = await fetch("/api/enrich", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ companyId: company.id, website: company.website })
      });

      const data = (await response.json()) as
        | { enrichment: EnrichmentResult; cached: boolean }
        | { error: string };

      if (!response.ok || "error" in data) {
        setEnrichment({ status: "error", message: "error" in data ? data.error : "Enrichment failed" });
        return;
      }

      setEnrichment({ status: "done", data: data.enrichment, cached: data.cached });
    } catch {
      setEnrichment({ status: "error", message: "Network error while enriching company." });
    }
  };

  return (
    <div className="stack">
      <section className="card card-pad">
        <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "center" }}>
          <div>
            <div style={{ fontFamily: "var(--font-display)", fontSize: 28 }}>{company.name}</div>
            <div className="muted">{company.blurb}</div>
            <div style={{ marginTop: 6 }}>
              <a href={company.website} target="_blank" rel="noreferrer" className="muted">
                {company.website}
              </a>
            </div>
          </div>
          <button className="btn primary" onClick={runEnrichment} disabled={enrichment.status === "loading"}>
            {enrichment.status === "loading" ? "Enriching..." : "Enrich"}
          </button>
        </div>
      </section>

      <div className="profile-grid">
        <div className="stack">
          <section className="card card-pad">
            <div className="kpi-grid">
              <div className="kpi">
                <div className="label">Stage</div>
                <div className="value">{company.stage}</div>
              </div>
              <div className="kpi">
                <div className="label">Funding</div>
                <div className="value">${company.fundingUsdM}M</div>
              </div>
              <div className="kpi">
                <div className="label">Headcount</div>
                <div className="value">{company.headcount}</div>
              </div>
              <div className="kpi">
                <div className="label">Founded</div>
                <div className="value">{company.founded}</div>
              </div>
            </div>
            <div style={{ marginTop: 12 }} className="chip-row">
              {company.thesisTags.map((tag) => (
                <span key={tag} className="badge">
                  {tag}
                </span>
              ))}
            </div>
          </section>

          <section className="card card-pad">
            <div style={{ fontWeight: 700, marginBottom: 10 }}>Signals Timeline</div>
            <div className="stack">
              {initialSignals.length === 0 && <div className="muted">No signals yet for this company.</div>}
              {initialSignals.map((signal) => (
                <div key={signal.id} className="signal-item">
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                    <strong>{signal.label}</strong>
                    <span className="muted">{signal.date}</span>
                  </div>
                  <div className="muted">{signal.detail}</div>
                </div>
              ))}
            </div>
          </section>

          <section className="card card-pad">
            <div style={{ fontWeight: 700, marginBottom: 8 }}>Live Enrichment</div>
            {enrichment.status === "idle" && <div className="muted">Run enrichment to pull live public page context.</div>}
            {enrichment.status === "error" && <div style={{ color: "var(--danger)" }}>{enrichment.message}</div>}
            {enrichment.status === "done" && (
              <div className="stack">
                <div className="muted">{enrichment.cached ? "Served from cache" : "Fresh pull"}</div>
                <div>
                  <strong>Summary</strong>
                  <div>{enrichment.data.summary}</div>
                </div>
                <div>
                  <strong>What they do</strong>
                  <ul>
                    {enrichment.data.whatTheyDo.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <strong>Keywords</strong>
                  <div className="chip-row">
                    {enrichment.data.keywords.map((keyword) => (
                      <span key={keyword} className="badge">
                        {keyword}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <strong>Derived signals</strong>
                  <ul>
                    {enrichment.data.derivedSignals.map((signal) => (
                      <li key={signal}>{signal}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <strong>Sources</strong>
                  <div className="source-list">
                    {enrichment.data.sources.map((source) => (
                      <div key={source.url} className="signal-item">
                        <a href={source.url} target="_blank" rel="noreferrer">
                          {source.url}
                        </a>
                        <div className="muted" style={{ fontSize: 12 }}>
                          scraped at {new Date(source.scrapedAt).toLocaleString()}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>

        <div className="stack">
          <section className="card card-pad">
            <div style={{ fontWeight: 700, marginBottom: 8 }}>Notes</div>
            <textarea
              placeholder="Add diligence notes, follow-up questions, and hypotheses."
              value={note}
              onChange={(event) => setNote(event.target.value)}
            />
            <div style={{ marginTop: 10 }}>
              <button className="btn" onClick={saveNote}>
                Save Note
              </button>
            </div>
          </section>

          <section className="card card-pad">
            <div style={{ fontWeight: 700, marginBottom: 8 }}>Save to List</div>
            <div style={{ display: "grid", gap: 8 }}>
              <select value={selectedList} onChange={(event) => setSelectedList(event.target.value)}>
                <option value="">Select list</option>
                {lists.map((list) => (
                  <option key={list.id} value={list.id}>
                    {list.name}
                  </option>
                ))}
              </select>
              <button className="btn" onClick={addToList} disabled={!selectedList}>
                Add to selected list
              </button>
              <input
                placeholder="Create new list"
                value={newListName}
                onChange={(event) => setNewListName(event.target.value)}
              />
              <button className="btn" onClick={createList}>
                Create list + add company
              </button>
              {inLists.length > 0 && (
                <div className="muted" style={{ fontSize: 13 }}>
                  In lists: {inLists.join(", ")}
                </div>
              )}
              {listMessage && <div className="muted">{listMessage}</div>}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
