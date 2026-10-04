#!/usr/bin/env node

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const BASE = "https://api.openalex.org";
const CONTACT_EMAIL = process.env.CONTACT_EMAIL || "amw-dogfood@agentmail.to";
const USER_AGENT = `mcp-openalex/1.0.0 (mailto:${CONTACT_EMAIL})`;
const RATE_LIMIT_MS = 200; // 10 req/s for polite pool

let lastRequestTime = 0;

async function rateLimitedFetch(url: string): Promise<any> {
  const now = Date.now();
  const elapsed = now - lastRequestTime;
  if (elapsed < RATE_LIMIT_MS) {
    await new Promise((r) => setTimeout(r, RATE_LIMIT_MS - elapsed));
  }
  lastRequestTime = Date.now();

  const separator = url.includes("?") ? "&" : "?";
  const fullUrl = `${url}${separator}mailto=${encodeURIComponent(CONTACT_EMAIL)}`;

  const res = await fetch(fullUrl, { headers: { "User-Agent": USER_AGENT } });
  if (!res.ok) throw new Error(`OpenAlex error: ${res.status}`);
  return res.json();
}

const server = new McpServer({ name: "mcp-openalex", version: "1.0.0" });

server.tool(
  "search_works",
  "Search academic papers/works across 250M+ records in OpenAlex.",
  {
    query: z.string().describe("Search query"),
    filter: z.string().optional().describe("OpenAlex filter (e.g. 'publication_year:2024', 'open_access.is_oa:true', 'type:journal-article')"),
    sort: z.string().optional().describe("Sort field (e.g. 'cited_by_count:desc', 'publication_date:desc')"),
    perPage: z.number().min(1).max(200).default(10),
    page: z.number().min(1).default(1),
  },
  async ({ query, filter, sort, perPage, page }) => {
    const params = new URLSearchParams({
      search: query,
      per_page: String(perPage),
      page: String(page),
    });
    if (filter) params.set("filter", filter);
    if (sort) params.set("sort", sort);

    const data = await rateLimitedFetch(`${BASE}/works?${params}`);
    const results = data.results?.map((w: any) => ({
      id: w.id,
      doi: w.doi,
      title: w.title,
      publicationDate: w.publication_date,
      citedByCount: w.cited_by_count,
      isOa: w.open_access?.is_oa,
      oaUrl: w.open_access?.oa_url,
      type: w.type,
      authors: w.authorships?.slice(0, 5).map((a: any) => ({
        name: a.author?.display_name,
        institution: a.institutions?.[0]?.display_name,
      })),
      source: w.primary_location?.source?.display_name,
      abstract: w.abstract_inverted_index ? "[available]" : null,
    }));

    return { content: [{ type: "text" as const, text: JSON.stringify({ count: data.meta?.count, results }, null, 2) }] };
  }
);

server.tool(
  "get_work",
  "Get detailed metadata for a specific work by OpenAlex ID or DOI.",
  {
    id: z.string().describe("OpenAlex ID (e.g. 'W2741809807') or DOI (e.g. '10.1038/s41586-024-07487-w')"),
  },
  async ({ id }) => {
    const cleanId = id.startsWith("10.") ? `https://doi.org/${id}` : id;
    const data = await rateLimitedFetch(`${BASE}/works/${encodeURIComponent(cleanId)}`);
    return { content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }] };
  }
);

server.tool(
  "search_authors",
  "Search for academic authors.",
  {
    query: z.string().describe("Author name"),
    perPage: z.number().min(1).max(200).default(10),
  },
  async ({ query, perPage }) => {
    const params = new URLSearchParams({ search: query, per_page: String(perPage) });
    const data = await rateLimitedFetch(`${BASE}/authors?${params}`);
    const results = data.results?.map((a: any) => ({
      id: a.id,
      name: a.display_name,
      worksCount: a.works_count,
      citedByCount: a.cited_by_count,
      hIndex: a.summary_stats?.h_index,
      institution: a.last_known_institutions?.[0]?.display_name,
      orcid: a.orcid,
    }));
    return { content: [{ type: "text" as const, text: JSON.stringify({ count: data.meta?.count, results }, null, 2) }] };
  }
);

server.tool(
  "search_institutions",
  "Search for academic/research institutions.",
  {
    query: z.string().describe("Institution name"),
    perPage: z.number().min(1).max(200).default(10),
  },
  async ({ query, perPage }) => {
    const params = new URLSearchParams({ search: query, per_page: String(perPage) });
    const data = await rateLimitedFetch(`${BASE}/institutions?${params}`);
    const results = data.results?.map((i: any) => ({
      id: i.id,
      name: i.display_name,
      type: i.type,
      country: i.country_code,
      worksCount: i.works_count,
      citedByCount: i.cited_by_count,
      homepage: i.homepage_url,
    }));
    return { content: [{ type: "text" as const, text: JSON.stringify({ count: data.meta?.count, results }, null, 2) }] };
  }
);

server.tool(
  "search_topics",
  "Search for research topics/concepts in OpenAlex.",
  {
    query: z.string().describe("Topic or concept name"),
    perPage: z.number().min(1).max(200).default(10),
  },
  async ({ query, perPage }) => {
    const params = new URLSearchParams({ search: query, per_page: String(perPage) });
    const data = await rateLimitedFetch(`${BASE}/topics?${params}`);
    const results = data.results?.map((t: any) => ({
      id: t.id,
      name: t.display_name,
      description: t.description,
      worksCount: t.works_count,
      citedByCount: t.cited_by_count,
      domain: t.domain?.display_name,
      field: t.field?.display_name,
      subfield: t.subfield?.display_name,
    }));
    return { content: [{ type: "text" as const, text: JSON.stringify({ count: data.meta?.count, results }, null, 2) }] };
  }
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error("Fatal:", err);
  process.exit(1);
});
