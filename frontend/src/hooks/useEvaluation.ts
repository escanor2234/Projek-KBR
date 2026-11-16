import { useCallback, useState } from "react";
import type {
  EvaluationRequest,
  EvaluationResponse,
  Occupation,
} from "../types/evaluation";
import { runEvaluation } from "../lib/evaluation";

type EvaluationStatus = "idle" | "loading" | "success" | "error";

interface EvaluationState {
  status: EvaluationStatus;
  response: EvaluationResponse | null;
  error: string | null;
}

function toMessage(error: unknown): string {
  if (error instanceof TypeError) {
    return "Tidak dapat menghubungi API. Periksa koneksi dan konfigurasi VITE_API_BASE_URL.";
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return "Terjadi kesalahan yang tidak diketahui saat memproses evaluasi.";
}

export function useEvaluation() {
  const [state, setState] = useState<EvaluationState>({
    status: "idle",
    response: null,
    error: null,
  });

  const generate = useCallback(
    async (
      request: EvaluationRequest,
      occupation: Occupation,
    ): Promise<EvaluationResponse | null> => {
      setState({ status: "loading", response: null, error: null });
      try {
        const response = await runEvaluation(request, occupation);
        setState({ status: "success", response, error: null });
        return response;
      } catch (error) {
        setState({
          status: "error",
          response: null,
          error: toMessage(error),
        });
        return null;
      }
    },
    [],
  );

  const clear = useCallback(() => {
    setState({ status: "idle", response: null, error: null });
  }, []);

  return { ...state, generate, clear };
}
