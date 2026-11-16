import metaJson from "../data/catalog-meta.json";
import type { CatalogMeta } from "../types/evaluation";

export const catalogMeta = metaJson as CatalogMeta;

export function catalogStats() {
  return catalogMeta.counts;
}
