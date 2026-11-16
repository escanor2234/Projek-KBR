import type {
  EvaluationRequest,
  EvaluationResponse,
} from "../../types/evaluation";

const baseUrl = (import.meta.env.VITE_API_BASE_URL ?? "").trim();
const evaluatePath =
  (import.meta.env.VITE_API_EVALUATE_PATH ?? "/evaluate").trim() || "/evaluate";
const REQUEST_TIMEOUT_MS = 60_000;

export const apiConfigured = baseUrl.length > 0;

export function apiOriginLabel(): string {
  return baseUrl;
}

export async function evaluateViaApi(
  request: EvaluationRequest,
): Promise<EvaluationResponse> {
  if (!apiConfigured) {
    throw new Error(
      "API belum dikonfigurasi. Set VITE_API_BASE_URL untuk memakai backend.",
    );
  }

  const controller = new AbortController();
  const timeout = window.setTimeout(
    () => controller.abort(),
    REQUEST_TIMEOUT_MS,
  );
  const url = `${baseUrl.replace(/\/$/, "")}${
    evaluatePath.startsWith("/") ? evaluatePath : `/${evaluatePath}`
  }`;

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(
        `API mengembalikan status ${response.status} ${response.statusText}.`,
      );
    }
    const payload: unknown = await response.json();
    if (
      typeof payload !== "object" ||
      payload === null ||
      typeof (payload as { reportMarkdown?: unknown }).reportMarkdown !==
        "string" ||
      !(payload as { reportMarkdown: string }).reportMarkdown.trim()
    ) {
      throw new Error(
        "Respons API tidak memuat reportMarkdown yang valid sesuai struktur laporan.",
      );
    }
    const record = payload as {
      reportMarkdown: string;
      meta?: {
        generatedAt?: unknown;
        warnings?: unknown;
      };
    };
    const warnings = Array.isArray(record.meta?.warnings)
      ? record.meta.warnings.filter(
          (item): item is string => typeof item === "string",
        )
      : [];
    return {
      reportMarkdown: record.reportMarkdown,
      meta: {
        engine: "api",
        generatedAt:
          typeof record.meta?.generatedAt === "string"
            ? record.meta.generatedAt
            : new Date().toISOString(),
        warnings,
      },
    };
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new Error(
        "Permintaan ke API melebihi batas waktu 60 detik. Silakan coba lagi.",
        { cause: error },
      );
    }
    throw error;
  } finally {
    window.clearTimeout(timeout);
  }
}
