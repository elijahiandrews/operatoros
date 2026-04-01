import type { WorkItemStatus, WorkItemPriority, Domain } from "@operatoros/types";

export interface RuleContext {
  workItemId: string;
  domain: Domain;
  status: WorkItemStatus;
  priority: WorkItemPriority;
  confidenceScore: number | null;
  retryCount: number;
  metadata: Record<string, unknown>;
}

export interface RuleResult {
  allowed: boolean;
  reason: string;
  requiredAction?: "HUMAN_REVIEW" | "ESCALATE" | "RETRY" | "FAIL";
}
