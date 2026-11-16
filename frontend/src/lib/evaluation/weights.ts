import type {
  CompetencyRequirement,
  WeightedRequirement,
} from "../../types/evaluation";

export function buildWeights(
  requirements: CompetencyRequirement[],
): WeightedRequirement[] {
  const weighted: WeightedRequirement[] = requirements.map((requirement) => {
    const baseValue =
      requirement.importance !== null && requirement.importance > 0
        ? requirement.importance
        : null;
    return {
      requirement,
      baseValue,
      weight: null,
      basis: baseValue === null ? "MISSING" : "IMPORTANCE",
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
