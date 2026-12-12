import type {
  EvaluationRequest,
  EvaluationResult,
  EvaluationsResponse,
  OccupationDetail,
  OccupationsResponse,
  SearchResponse,
  Software,
  Task,
} from "./types";

// Basis URL API FastAPI. Default ke localhost:8000 untuk pengembangan lokal;
// set VITE_API_BASE_URL untuk mengarahkan ke deployment lain. Backend sudah
// mengaktifkan CORS (allow_origins=["*"]) sehingga fetch lintas-asal aman.
const BASE =
  (import.meta.env.VITE_API_BASE_URL as string | undefined) ??
  "http://127.0.0.1:8000";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${BASE}${path}`, init);
  } catch {
    throw new Error(
      "Tidak dapat terhubung ke backend. Pastikan FastAPI berjalan di " + BASE,
    );
  }

  if (!response.ok) {
    let detail = `HTTP ${response.status}`;
    try {
      const body = (await response.json()) as { detail?: unknown };
      if (typeof body.detail === "string") detail = body.detail;
      else if (body.detail) detail = JSON.stringify(body.detail);
    } catch {
      // abaikan bila body bukan JSON
    }
    throw new Error(detail);
  }

  return (await response.json()) as T;
}

const qs = (params: Record<string, string>) =>
  new URLSearchParams(params).toString();

export const api = {
  occupations: () => request<OccupationsResponse>("/api/occupations"),

  occupation: (code: string) =>
    request<OccupationDetail>(`/api/occupations/${encodeURIComponent(code)}`),

  searchTasks: (occupation: string, q: string) =>
    request<SearchResponse<Task>>(`/api/search/tasks?${qs({ occupation, q })}`),

  searchTools: (occupation: string, q: string) =>
    request<SearchResponse<Software>>(
      `/api/search/tools?${qs({ occupation, q })}`,
    ),

  evaluate: (payload: EvaluationRequest) =>
    request<EvaluationResult>("/api/evaluate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),

  evaluation: (id: string) =>
    request<EvaluationResult>(`/api/evaluations/${encodeURIComponent(id)}`),

  evaluations: () => request<EvaluationsResponse>("/api/evaluations"),
};
