import { describe, expect, it } from "vitest";
import type { CompetencyRequirement } from "../src/types/evaluation";
import { buildWeights, sumWeights } from "../src/lib/evaluation/weights";

function requirement(
  overrides: Partial<CompetencyRequirement> = {},
): CompetencyRequirement {
  return {
    id: overrides.id ?? "req",
    label: overrides.label ?? "Programming",
    type: overrides.type ?? "skill",
    importance: overrides.importance ?? null,
    level: overrides.level ?? null,
    relation: overrides.relation,
  };
}

describe("buildWeights", () => {
  it("normalizes O*NET importance so weights sum to 1", () => {
    const weighted = buildWeights(
      [
        requirement({ id: "a", importance: 4 }),
        requirement({ id: "b", importance: 3 }),
        requirement({ id: "c", importance: 1 }),
      ],
      "ONET",
    );
    expect(sumWeights(weighted)).toBeCloseTo(1, 10);
    expect(weighted[0].weight).toBeCloseTo(0.5, 10);
    expect(weighted[1].weight).toBeCloseTo(0.375, 10);
    expect(weighted[2].weight).toBeCloseTo(0.125, 10);
    expect(weighted.every((item) => item.basis === "IMPORTANCE")).toBe(true);
  });

  it("keeps missing importance as missing instead of assigning zero", () => {
    const weighted = buildWeights(
      [
        requirement({ id: "a", importance: 4 }),
        requirement({ id: "b", importance: null }),
      ],
      "ONET",
    );
    const missing = weighted.find((item) => item.requirement.id === "b");
    expect(missing?.weight).toBeNull();
    expect(missing?.basis).toBe("MISSING");
    expect(sumWeights(weighted)).toBeCloseTo(1, 10);
  });

  it("applies the documented ESCO policy before normalization", () => {
    const weighted = buildWeights(
      [
        requirement({ id: "a", relation: "essential" }),
        requirement({ id: "b", relation: "optional" }),
      ],
      "ESCO",
    );
    expect(weighted[0].weight).toBeCloseTo(1 / 1.6, 10);
    expect(weighted[1].weight).toBeCloseTo(0.6 / 1.6, 10);
    expect(sumWeights(weighted)).toBeCloseTo(1, 10);
    expect(weighted.every((item) => item.basis === "ESCO_POLICY")).toBe(true);
  });
});
