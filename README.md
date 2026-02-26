# VC Intelligence Interface + Live Enrichment

A Next.js app for VC discovery workflows with a production-safe, server-side enrichment endpoint.

## Features

- App shell with sidebar navigation and global search
- `/companies`: search, filters, sortable results table, pagination, save search
- `/companies/[id]`: company profile, signals timeline, notes, save-to-list, live enrichment
- `/lists`: create/remove lists, remove companies, export CSV/JSON
- `/saved`: run/delete saved searches
- Local persistence via `localStorage` for notes, lists, and saved searches
- Live enrichment via `POST /api/enrich` (server-side only, no client-exposed API keys)

## Live enrichment behavior

When the **Enrich** button is clicked on a company profile:

1. Server fetches public pages from the target domain (`/`, `/about`, `/blog`, `/careers`, `/changelog`)
2. Extracts and returns:
   - Summary (1-2 sentences)
   - What they do (3-6 bullets)
   - Keywords (5-10)
   - Derived signals (2-4)
   - Sources (exact URLs + scrape timestamp)
3. Results are cached in-memory for 15 minutes per company/domain

If `OPENAI_API_KEY` is configured, extraction uses OpenAI Responses API with JSON schema output.
If not configured, a heuristic fallback still returns required fields.

## Tech

- Next.js 15 (App Router)
- TypeScript
- CSS (custom design system)

## Local setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment variables

- `OPENAI_API_KEY` (optional): enables LLM-backed extraction
- `ENRICH_MODEL` (optional): default `gpt-4.1-mini`

## Deployment (Vercel preferred)

1. Push repo to GitHub
2. Import project in Vercel
3. Add environment variables in Vercel project settings
4. Deploy

## Notes on safety

- API keys are never sent to the browser
- Enrichment runs server-side via `/api/enrich`
- Public pages only (`http/https`); no evasion or protected-resource access

## Suggested demo flow

1. Open `/companies`, apply filters and sort
2. Save a search
3. Open a company profile and add notes
4. Create list + add company
5. Run **Enrich** and review extracted fields + sources
6. Export list from `/lists`
