import type {
  CompetencyRequirement,
  OccupationSource,
  WeightedRequirement,
} from "../../types/evaluation";

export const ESCO_RELATION_POLICY = {
  essential: 1,
  optional: 0.6,
} as const;

export function buildWeights(
  requirements: CompetencyRequirement[],
  source: OccupationSource,
): WeightedRequirement[] {
  const basis = source === "ONET" ? "IMPORTANCE" : "ESCO_POLICY";
  const weighted: WeightedRequirement[] = requirements.map((requirement) => {
    let baseValue: number | null;
    if (source === "ONET") {
      baseValue =
        requirement.importance !== null && requirement.importance > 0
          ? requirement.importance
          : null;
    } else {
      baseValue =
        ESCO_RELATION_POLICY[requirement.relation ?? "optional"];
    }
    return {
      requirement,
      baseValue,
      weight: null,
      basis: baseValue === null ? "MISSING" : basis,
    };
  });

  const total = weighted.reduce(
    (sum, item) => sum + (item.baseValue ?? 0),
    0,
  );
  if (total <= 0) {
    return weighted;
  }

  for (const item of weighted) {
    if (item.baseValue !== null) {
      item.weight = item.baseValue / total;
    }
  }
  return weighted;
}

export function sumWeights(weighted: WeightedRequirement[]): number {
  return weighted.reduce((sum, item) => sum + (item.weight ?? 0), 0);
}
