export type OccupationSource = "ONET" | "ESCO";

export type CompetencyType = "knowledge" | "skill";

export type RequirementRelation = "essential" | "optional";

export interface CompetencyRequirement {
  id: string;
  label: string;
  type: CompetencyType;
  importance: number | null;
  level: number | null;
  relation?: RequirementRelation;
}

export interface Technology {
  name: string;
  category: string;
  hot: boolean;
  inDemand: boolean;
}

export interface Occupation {
  id: string;
  source: OccupationSource;
  title: string;
  description: string;
  groupCode: string;
  jobZone: string | null;
  requirements: CompetencyRequirement[];
  technologies: Technology[];
}

export interface CatalogSourceFile {
  name: string;
  sha256: string;
}

export interface CatalogSourceMeta {
  id: OccupationSource;
  label: string;
  version: string;
  url: string;
  extractionScope: string;
  excludedOccupations?: { id: string; title: string }[];
  licenses: string[];
  files: CatalogSourceFile[];
}

export interface CatalogMeta {
  generatedAt: string;
  notes: string[];
  sources: CatalogSourceMeta[];
  counts: {
    total: number;
    onet: number;
    esco: number;
  };
}

export interface OccupationCatalog {
  meta: CatalogMeta;
  occupations: Occupation[];
}

export interface CourseInput {
  id: string;
  name: string;
  sks: string;
  cpl: string;
  cpmk: string;
  rps: string;
  materials: string;
  assessment: string;
}

export interface CurriculumInput {
  programName: string;
  courses: CourseInput[];
}

export interface EvaluationRequest {
  occupationId: string;
  occupationSource: OccupationSource;
  curriculum: CurriculumInput;
}

export type CoverageStatus =
  | "NOT_COVERED"
  | "PARTIAL"
  | "COVERED"
  | "INSUFFICIENT_EVIDENCE"
  | "NEEDS_REVIEW";

export type InferenceRule = "R1" | "R2" | "R3" | "R4" | "R5";

export type EvidenceField =
  | "cpl"
  | "cpmk"
  | "rps"
  | "materials"
  | "assessment";

export type MatchStrength = "full" | "partial" | "negated";

export interface EvidenceMatch {
  courseId: string;
  courseName: string;
  field: EvidenceField;
  excerpt: string;
  strength: MatchStrength;
}

export type WeightBasis = "IMPORTANCE" | "ESCO_POLICY" | "MISSING";

export interface WeightedRequirement {
  requirement: CompetencyRequirement;
  baseValue: number | null;
  weight: number | null;
  basis: WeightBasis;
}

export interface CompetencyAssessment {
  requirement: CompetencyRequirement;
  weight: number | null;
  weightBasis: WeightBasis;
  coverage: number | null;
  status: CoverageStatus;
  rule: InferenceRule;
  evidence: EvidenceMatch[];
  reason: string;
  mappingValidation: "UNVERIFIED" | "VALIDATED";
}

export interface EvaluationMetrics {
  wcr: number | null;
  weightedCoverageSum: number;
  assessedWeight: number;
  totalWeight: number;
  coverageRate: number | null;
  coverageCount: number;
  assessedCount: number;
  requirementCount: number;
  evidenceCompleteness: number | null;
  confidence: number | null;
  criticalGaps: CompetencyAssessment[];
  unassessable: CompetencyAssessment[];
  missingWeight: CompetencyAssessment[];
  rulesTriggered: Record<InferenceRule, number>;
}

export interface Recommendation {
  competencyId: string;
  competencyLabel: string;
  priority: number;
  text: string;
}

export interface EvaluationResult {
  occupation: Occupation;
  curriculum: CurriculumInput;
  assessments: CompetencyAssessment[];
  metrics: EvaluationMetrics;
  recommendations: Recommendation[];
  warnings: string[];
  engine: "demo" | "api";
  generatedAt: string;
  mappingValidation: "UNVERIFIED" | "VALIDATED";
}

export interface EvaluationResponse {
  reportMarkdown: string;
  meta: {
    engine: "demo" | "api";
    generatedAt: string;
    warnings: string[];
    result?: EvaluationResult;
  };
}

export interface ValidationErrors {
  occupation?: string;
  programName?: string;
  courses?: string;
  courseErrors: Record<string, { name?: string; sks?: string }>;
}

export interface ValidationOutcome {
  errors: ValidationErrors;
  warnings: string[];
  valid: boolean;
}
