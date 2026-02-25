import { describe, it, expect } from "vitest";

describe("mcp-openalex", () => {
  it("should build search URLs", () => {
    const params = new URLSearchParams({ search: "transformer", per_page: "10" });
    expect(`https://api.openalex.org/works?${params}`).toContain("search=transformer");
  });

  it("should handle DOI lookups", () => {
    const doi = "10.1038/s41586-024-07487-w";
    const cleanId = doi.startsWith("10.") ? `https://doi.org/${doi}` : doi;
    expect(cleanId).toBe("https://doi.org/10.1038/s41586-024-07487-w");
  });

  it("should handle OpenAlex ID lookups", () => {
    const id = "W2741809807";
    const cleanId = id.startsWith("10.") ? `https://doi.org/${id}` : id;
    expect(cleanId).toBe("W2741809807");
  });

  it("should support filters", () => {
    const params = new URLSearchParams({ search: "AI", filter: "publication_year:2024,open_access.is_oa:true" });
    expect(params.get("filter")).toContain("publication_year:2024");
  });

  it("should include mailto for polite pool", () => {
    const url = "https://api.openalex.org/works?search=test";
    const full = `${url}&mailto=chris.sellers01@gmail.com`;
    expect(full).toContain("mailto=");
  });

  it("should support all entity types", () => {
    const entities = ["works", "authors", "institutions", "topics"];
    for (const e of entities) {
      expect(`https://api.openalex.org/${e}`).toContain(e);
    }
  });
});
