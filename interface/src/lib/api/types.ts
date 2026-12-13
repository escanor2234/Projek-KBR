// Tipe respons backend FastAPI (src/main.py + src/services). Dibuat agar cocok
// 1:1 dengan bentuk JSON yang dikembalikan endpoint, tanpa duplikasi logika
// skoring di sisi klien.

export interface OccupationSummary {
  code: string;
  label: string;
  description: string;
}

export interface KindMeta {
  key: string;
  label: string;
}

export interface OccupationMeta {
  onetRelease: string;
  source: string;
  occupationCount: number;
  competencyCount: number;
  taskCount: number;
  workStyleCount: number;
  workContextCount: number;
  softwareCount: number;
  kinds: KindMeta[];
}

export interface LevelAnchor {
  level: number;
  description: string;
}

export interface Competency {
  id: string;
  label: string;
  kind: string;
  kindLabel: string;
  importance: number | null;
  required_level: number | null;
  anchors?: LevelAnchor[];
}

export interface TaskFrequency {
  category: string;
  value: number;
}

export interface Task {
  id: string;
  label: string;
  importance: number | null;
  relevance: number | null;
  frequency: TaskFrequency[];
}

export interface Software {
  id: string;
  label: string;
  hot: boolean;
  inDemand: boolean;
}

export interface WorkStyle {
  id: string;
  label: string;
  dr: number | null;
  wi: number | null;
}

export interface WorkContext {
  id: string;
  label: string;
  cx: number | null;
}

export interface OccupationDetail {
  occupation: OccupationSummary;
  meta: OccupationMeta;
  competencies: Competency[];
  tasks: Task[];
  workstyles: WorkStyle[];
  workcontexts: WorkContext[];
  software: Software[];
}

export interface OccupationsResponse {
  meta: OccupationMeta;
  occupations: OccupationSummary[];
}

export interface SearchResponse<T> {
  occupation: string;
  results: T[];
}

export interface ToolInput {
  ontology_tool_id?: string | null;
  name?: string;
}

export interface TaskInput {
  text?: string;
  ontology_task_id?: string | null;
  level?: number;
  tools?: ToolInput[];
}

export interface ModuleInput {
  name?: string;
  tasks?: TaskInput[];
}

export interface EvaluationRequest {
  occupation: string;
  module: ModuleInput;
}

export interface Evidence {
  task: string;
  task_label: string;
  level: number | null;
  has_tool: boolean;
}

export interface Assessment {
  id: string;
  label: string;
  kind: string;
  kindLabel: string;
  importance: number | null;
  required_level: number | null;
  weight: number | null;
  weightBasis: string;
  coverage: number | null;
  status: string;
  rule: string;
  curriculum_level: number | null;
  evidence: Evidence[];
  reason: string;
  mappingValidation: string;
}

export interface Metrics {
  wcr: number | null;
  weightedCoverageSum: number;
  assessedWeight: number;
  totalWeight: number;
  coverageRate: number | null;
  coverageCount: number;
  assessedCount: number;
  requirementCount: number;
  evidenceCompleteness: number | null;
  confidence: number;
  criticalGaps: Assessment[];
  unassessable: Assessment[];
  missingWeight: Assessment[];
  rulesTriggered: Record<string, number>;
}

export interface ByKind {
  key: string;
  label: string;
  total: number;
  covered: number;
  weighted_coverage_percent: number;
}

export interface SupportRow {
  key: string;
  label: string;
  covered: number;
  total: number;
  percent: number;
}

export interface ResolvedTool {
  name: string;
  ontology_tool_id: string | null;
  tool_iri: string | null;
  label: string;
  match: "exact" | "lexical" | "custom";
}

export interface ResolvedTask {
  text: string;
  ontology_task_id: string | null;
  task_iri: string | null;
  label: string;
  match: "exact" | "lexical" | "custom";
  level: number | null;
  tools: ResolvedTool[];
}

export interface Recommendation {
  kind: string;
  title: string;
  detail: string;
  impact: "High" | "Medium" | "Low";
  competencyId?: string;
  taskId?: string;
}

export interface SwrlCounts {
  MeetsDepthRequirement: number;
  DepthGap: number;
  CriticalGap: number;
  AddressesCriticalCompetency: boolean;
  CriticalTask: number;
  RequiredHotTechnology: number;
}

export interface SwrlCompetencyDetail {
  id: string;
  label: string;
  kindLabel: string;
  importance: number | null;
  curriculum_level: number | null;
  required_level: number | null;
}

export interface SwrlCriticalTaskDetail {
  id: string;
  label: string;
  importance: number | null;
  relevance: number | null;
  covered: boolean;
}

export interface SwrlHotTechDetail {
  id: string;
  label: string;
  category: string;
  covered: boolean;
}

export interface SwrlDetails {
  MeetsDepthRequirement?: SwrlCompetencyDetail[];
  DepthGap?: SwrlCompetencyDetail[];
  CriticalGap?: SwrlCompetencyDetail[];
  AddressesCriticalCompetency?: SwrlCompetencyDetail[];
  CriticalTask: SwrlCriticalTaskDetail[];
  RequiredHotTechnology: SwrlHotTechDetail[];
}

export interface Swrl {
  engine: string;
  graph: string;
  counts: SwrlCounts;
  classes: Record<string, string[] | boolean>;
  details?: SwrlDetails;
}

export interface Provenance {
  generatedAt: string;
  mappingValidation: string;
  onetRelease?: string;
  scoring: string;
  reasoning: string;
}

export interface EvaluationResult {
  evaluationId: string;
  occupation: OccupationSummary;
  module: { name: string; tasks: ResolvedTask[] };
  assessments: Assessment[];
  metrics: Metrics;
  byKind: ByKind[];
  support: Record<string, SupportRow>;
  swrl: Swrl;
  recommendations: Recommendation[];
  provenance: Provenance;
}

export interface EvaluationsResponse {
  evaluations: EvaluationResult[];
}
