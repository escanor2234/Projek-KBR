import type {
  Occupation,
  OccupationSource,
} from "../types/evaluation";

export function occupationKey(occupation: Occupation): string {
  return `${occupation.source}|${occupation.id}`;
}

export function parseOccupationKey(
  key: string,
): { source: OccupationSource; id: string } | null {
  const [source, ...rest] = key.split("|");
  const id = rest.join("|");
  if ((source !== "ONET" && source !== "ESCO") || !id) return null;
  return { source, id };
}
