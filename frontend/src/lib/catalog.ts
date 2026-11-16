import catalogJson from "../data/occupations.json";
import type {
  CatalogSourceMeta,
  Occupation,
  OccupationCatalog,
  OccupationSource,
} from "../types/evaluation";
import { catalogMeta } from "./catalogSummary";

export const catalog = catalogJson as OccupationCatalog;

export const occupations = catalog.occupations;

export { catalogMeta };
export { catalogStats } from "./catalogSummary";

export function getSourceMeta(source: OccupationSource): CatalogSourceMeta {
  const meta = catalog.meta.sources.find((item) => item.id === source);
  if (!meta) {
    throw new Error(`Metadata sumber tidak ditemukan: ${source}`);
  }
  return meta;
}

export function findOccupation(
  id: string,
  source: OccupationSource,
): Occupation | undefined {
  return occupations.find(
    (occupation) => occupation.id === id && occupation.source === source,
  );
}

export function occupationsBySource(source: OccupationSource): Occupation[] {
  return occupations.filter((occupation) => occupation.source === source);
}


