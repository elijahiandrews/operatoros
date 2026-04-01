import type { ConfidenceResult } from "@operatoros/types";

export interface AgentInput {
  workItemId: string;
  task: string;
  context: Record<string, unknown>;
  allowedTools: string[];
  maxOutputTokens?: number;
}

export interface AgentOutput {
  workItemId: string;
  result: Record<string, unknown>;
  confidence: ConfidenceResult;
  rawResponse?: string;
  tokensUsed?: number;
}
