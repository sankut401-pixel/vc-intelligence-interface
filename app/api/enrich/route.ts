import { NextRequest, NextResponse } from "next/server";
import { EnrichmentResult } from "@/lib/types";

type CachedItem = {
  expiresAt: number;
  result: EnrichmentResult;
};

const CACHE_TTL_MS = 1000 * 60 * 15;
const enrichmentCache = new Map<string, CachedItem>();

const STOPWORDS = new Set([
  "the",
  "and",
  "for",
  "that",
  "with",
  "this",
  "from",
  "have",
  "their",
  "your",
  "about",
  "into",
  "more",
  "will",
  "team",
  "company",
  "products",
  "platform",
  "solutions",
  "business"
]);

function normalizeWhitespace(text: string) {
  return text.replace(/\s+/g, " ").trim();
}

function stripHtml(html: string) {
  return normalizeWhitespace(html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " "));
}

function splitSentences(text: string) {
  return text
    .split(/(?<=[.?!])\s+/)
    .map((line) => line.trim())
    .filter((line) => line.length > 30 && line.length < 220);
}

function extractKeywords(text: string) {
  const tokens = text.toLowerCase().match(/[a-z][a-z-]{3,}/g) ?? [];
  const counts = new Map<string, number>();
  for (const token of tokens) {
    if (STOPWORDS.has(token)) continue;
    counts.set(token, (counts.get(token) ?? 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([word]) => word);
}

function deriveSignals(corpus: string) {
  const lc = corpus.toLowerCase();
  const signals: string[] = [];
  if (lc.includes("career") || lc.includes("join our team") || lc.includes("open role")) signals.push("Hiring signal detected (careers/open roles language found)");
  if (lc.includes("blog") || lc.includes("newsroom") || lc.includes("insights")) signals.push("Content motion present (blog/news section referenced)");
  if (lc.includes("changelog") || lc.includes("release note") || lc.includes("what's new")) signals.push("Product iteration signal (changelog/release updates detected)");
  if (lc.includes("api") || lc.includes("developer") || lc.includes("docs")) signals.push("Developer GTM signal (docs/API content present)");
  return signals.slice(0, 4);
}

function clampBullets(lines: string[]) {
  return lines.slice(0, 6).map((line) => line.replace(/^[-*]\s*/, ""));
}

async function fetchUrlText(url: string) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 9000);
  try {
    const direct = await fetch(url, {
      signal: controller.signal,
      headers: { "User-Agent": "VC-Intelligence-Enrichment/1.0 (+public-fetch)" },
      cache: "no-store"
    });

    if (!direct.ok) return "";
    const html = await direct.text();
    return stripHtml(html);
  } catch {
    return "";
  } finally {
    clearTimeout(timeout);
  }
}

async function tryOpenAIExtraction(corpus: string) {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return null;

  const prompt = `Extract structured company intelligence from this public website corpus. Respond strict JSON with keys: summary (string, 1-2 sentences), whatTheyDo (array of 3-6 strings), keywords (array of 5-10 strings), derivedSignals (array of 2-4 strings). Corpus:\n\n${corpus.slice(0, 20000)}`;

  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${key}`
    },
    body: JSON.stringify({
      model: process.env.ENRICH_MODEL || "gpt-4.1-mini",
      input: prompt,
      text: {
        format: {
          type: "json_schema",
          name: "enrichment",
          strict: true,
          schema: {
            type: "object",
            additionalProperties: false,
            required: ["summary", "whatTheyDo", "keywords", "derivedSignals"],
            properties: {
              summary: { type: "string" },
              whatTheyDo: { type: "array", minItems: 3, maxItems: 6, items: { type: "string" } },
              keywords: { type: "array", minItems: 5, maxItems: 10, items: { type: "string" } },
              derivedSignals: { type: "array", minItems: 2, maxItems: 4, items: { type: "string" } }
            }
          }
        }
      }
    })
  });

  if (!response.ok) return null;
  const json = (await response.json()) as { output_text?: string };
  if (!json.output_text) return null;

  try {
    return JSON.parse(json.output_text) as {
      summary: string;
      whatTheyDo: string[];
      keywords: string[];
      derivedSignals: string[];
    };
  } catch {
    return null;
  }
}

function buildCandidateUrls(website: string) {
  const base = new URL(website);
  const root = `${base.protocol}//${base.host}`;
  return [root, `${root}/about`, `${root}/blog`, `${root}/careers`, `${root}/changelog`];
}

export async function POST(request: NextRequest) {
  const body = (await request.json()) as { companyId?: string; website?: string };

  if (!body.companyId || !body.website) {
    return NextResponse.json({ error: "companyId and website are required" }, { status: 400 });
  }

  let website: URL;
  try {
    website = new URL(body.website);
  } catch {
    return NextResponse.json({ error: "Invalid website URL" }, { status: 400 });
  }

  if (!["http:", "https:"].includes(website.protocol)) {
    return NextResponse.json({ error: "Only public HTTP(S) URLs are supported" }, { status: 400 });
  }

  const cacheKey = `${body.companyId}::${website.origin}`;
  const cached = enrichmentCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return NextResponse.json({ enrichment: cached.result, cached: true });
  }

  const candidateUrls = buildCandidateUrls(website.toString());
  const texts = await Promise.all(candidateUrls.map((url) => fetchUrlText(url)));

  const availableSources = candidateUrls
    .map((url, idx) => ({ url, text: texts[idx] }))
    .filter((item) => item.text.length > 0);

  if (availableSources.length === 0) {
    return NextResponse.json({ error: "Could not scrape public pages. Try again with a reachable website." }, { status: 502 });
  }

  const scrapedAt = new Date().toISOString();
  const corpus = availableSources.map((item) => item.text).join("\n\n");
  const sentences = splitSentences(corpus);

  const ai = await tryOpenAIExtraction(corpus);

  const enrichment: EnrichmentResult = {
    companyId: body.companyId,
    summary:
      ai?.summary ||
      `${sentences[0] ?? "The company provides technology products and services."} ${sentences[1] ?? "Public content indicates active product development and market focus."}`,
    whatTheyDo: ai?.whatTheyDo?.slice(0, 6) || clampBullets(sentences.slice(0, 6)),
    keywords: ai?.keywords?.slice(0, 10) || extractKeywords(corpus).slice(0, 10),
    derivedSignals: ai?.derivedSignals?.slice(0, 4) || deriveSignals(corpus),
    sources: availableSources.map((item) => ({ url: item.url, scrapedAt }))
  };

  if (enrichment.whatTheyDo.length === 0) {
    enrichment.whatTheyDo = ["Public pages were fetched but detailed capability bullets were limited."];
  }
  if (enrichment.keywords.length === 0) {
    enrichment.keywords = ["software", "product", "team", "platform", "services"];
  }
  if (enrichment.derivedSignals.length === 0) {
    enrichment.derivedSignals = [
      "Public web presence confirmed",
      "Structured navigation suggests active product/company content"
    ];
  }

  enrichmentCache.set(cacheKey, {
    expiresAt: Date.now() + CACHE_TTL_MS,
    result: enrichment
  });

  return NextResponse.json({ enrichment, cached: false });
}
