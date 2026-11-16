import { describe, expect, it } from "vitest";
import meta from "../src/data/catalog-meta.json";
import type { CatalogMeta } from "../src/types/evaluation";

const catalogMeta = meta as CatalogMeta;

describe("catalog metadata", () => {
  it("provides counts required by the landing and application pages", () => {
    expect(catalogMeta.counts).toBeDefined();
    expect(catalogMeta.counts.total).toBeGreaterThan(0);
    expect(catalogMeta.counts.onet + catalogMeta.counts.esco).toBe(
      catalogMeta.counts.total,
    );
  });

  it("keeps both source descriptions and provenance files", () => {
    expect(catalogMeta.sources.map((source) => source.id)).toEqual([
      "ONET",
      "ESCO",
    ]);
    for (const source of catalogMeta.sources) {
      expect(source.version).toBeTruthy();
      expect(source.files.length).toBeGreaterThan(0);
      expect(source.files.every((file) => /^[a-f0-9]{64}$/.test(file.sha256))).toBe(
        true,
      );
    }
  });
});
