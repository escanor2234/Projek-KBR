import type {
  EvaluationRequest,
  EvaluationResponse,
  Occupation,
} from "../../types/evaluation";
import { evaluateViaApi, apiConfigured } from "./apiClient";
import { runLocalEvaluation } from "./localEngine";

const DEMO_DELAY_MS = 650;

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

export async function runEvaluation(
  request: EvaluationRequest,
  occupation: Occupation,
): Promise<EvaluationResponse> {
  if (apiConfigured) {
    return evaluateViaApi(request);
  }
  await delay(DEMO_DELAY_MS);
  return runLocalEvaluation(request, occupation);
}
