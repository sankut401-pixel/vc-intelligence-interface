"use client";

import Link from "next/link";
import type { Route } from "next";
import { usePathname, useRouter } from "next/navigation";
import { useMemo, useState } from "react";

const NAV_LINKS: { href: Route; label: string }[] = [
  { href: "/companies", label: "Companies" },
  { href: "/lists", label: "Lists" },
  { href: "/saved", label: "Saved Searches" }
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [globalSearch, setGlobalSearch] = useState("");

  const currentPage = useMemo(() => {
    if (pathname.startsWith("/companies")) return "Company Discovery";
    if (pathname.startsWith("/lists")) return "Lists";
    if (pathname.startsWith("/saved")) return "Saved Searches";
    return "Workspace";
  }, [pathname]);

  const submitGlobalSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    router.push(`/companies?q=${encodeURIComponent(globalSearch.trim())}`);
  };

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="brand">VC Intelligence</div>
        <nav className="nav">
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link key={item.href} href={item.href} className={active ? "active" : ""}>
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="sidebar-footer">
          <div>Workflow</div>
          <div>Discover {"->"} Enrich {"->"} Decide</div>
        </div>
      </aside>

      <main className="main">
        <div className="topbar">
          <div>
            <div className="muted" style={{ fontSize: 12 }}>
              VC Platform
            </div>
            <div style={{ fontFamily: "var(--font-display)", fontSize: 24 }}>{currentPage}</div>
          </div>
          <form className="searchbox" onSubmit={submitGlobalSearch}>
            <input
              aria-label="Global search companies"
              placeholder="Global search companies, sectors, tags..."
              value={globalSearch}
              onChange={(event) => setGlobalSearch(event.target.value)}
            />
          </form>
        </div>

        {children}
      </main>
    </div>
  );
}
