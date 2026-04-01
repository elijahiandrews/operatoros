/**
 * packages/types — shared domain contracts
 *
 * All enums and interfaces used across apps, services, and packages
 * live here. No runtime dependencies; this is pure TypeScript.
 */

// ── Work Item lifecycle ──────────────────────────────────────────────────────

export enum WorkItemStatus {
  RECEIVED = "RECEIVED",
  NORMALIZED = "NORMALIZED",
  CLASSIFIED = "CLASSIFIED",
  ENRICHED = "ENRICHED",
  PLANNED = "PLANNED",
  EXECUTING = "EXECUTING",
  WAITING = "WAITING",
  BLOCKED = "BLOCKED",
  EXCEPTION = "EXCEPTION",
  HUMAN_REVIEW = "HUMAN_REVIEW",
  APPROVED = "APPROVED",
  REJECTED = "REJECTED",
  COMPLETED = "COMPLETED",
  FAILED = "FAILED",
  CANCELLED = "CANCELLED",
}

export enum WorkItemPriority {
  LOW = "LOW",
  NORMAL = "NORMAL",
  HIGH = "HIGH",
  CRITICAL = "CRITICAL",
}

export enum WorkItemSeverity {
  LOW = "LOW",
  MEDIUM = "MEDIUM",
  HIGH = "HIGH",
  CRITICAL = "CRITICAL",
}

// ── Domain ───────────────────────────────────────────────────────────────────

export enum Domain {
  ACCOUNTS_RECEIVABLE = "ACCOUNTS_RECEIVABLE",
  FREIGHT_OPS = "FREIGHT_OPS",
  AP_EXCEPTIONS = "AP_EXCEPTIONS",
  INSURANCE_INTAKE = "INSURANCE_INTAKE",
  ECOMMERCE_OPS = "ECOMMERCE_OPS",
}

// ── Exception ────────────────────────────────────────────────────────────────

export enum ExceptionType {
  MISSING_DATA = "MISSING_DATA",
  CONFLICTING_DATA = "CONFLICTING_DATA",
  EXTERNAL_DEPENDENCY_UNAVAILABLE = "EXTERNAL_DEPENDENCY_UNAVAILABLE",
  INTEGRATION_FAILURE = "INTEGRATION_FAILURE",
  LOW_CONFIDENCE = "LOW_CONFIDENCE",
  POLICY_CONFLICT = "POLICY_CONFLICT",
  SLA_BREACH_RISK = "SLA_BREACH_RISK",
  DUPLICATE_RECORD_RISK = "DUPLICATE_RECORD_RISK",
  UNCLEAR_OWNERSHIP = "UNCLEAR_OWNERSHIP",
  COMMUNICATION_FAILURE = "COMMUNICATION_FAILURE",
  FINANCIAL_DISCREPANCY = "FINANCIAL_DISCREPANCY",
}

// ── Audit ────────────────────────────────────────────────────────────────────

export enum AuditEventType {
  WORK_ITEM_CREATED = "WORK_ITEM_CREATED",
  STATUS_CHANGED = "STATUS_CHANGED",
  ACTION_PROPOSED = "ACTION_PROPOSED",
  ACTION_EXECUTED = "ACTION_EXECUTED",
  HUMAN_DECISION = "HUMAN_DECISION",
  EXCEPTION_RAISED = "EXCEPTION_RAISED",
  RETRY_ATTEMPTED = "RETRY_ATTEMPTED",
  ESCALATED = "ESCALATED",
  INTEGRATION_CALLED = "INTEGRATION_CALLED",
  AGENT_INVOKED = "AGENT_INVOKED",
}

// ── Confidence ───────────────────────────────────────────────────────────────

export interface ConfidenceResult {
  score: number; // 0.00 – 1.00
  reason: string;
  evidenceSources: string[];
  blockingUnknowns: string[];
}

// ── Work Item ────────────────────────────────────────────────────────────────

export interface WorkItem {
  id: string;
  domain: Domain;
  workflowType: string;
  sourceSystem: string;
  sourceReferenceId: string;
  status: WorkItemStatus;
  priority: WorkItemPriority;
  severity: WorkItemSeverity;
  customerAccountId: string | null;
  counterpartyId: string | null;
  relatedDocumentIds: string[];
  assignedQueue: string | null;
  assignedHumanId: string | null;
  assignedAgentId: string | null;
  intakePayload: Record<string, unknown>;
  normalizedPayload: Record<string, unknown> | null;
  extractedFields: Record<string, unknown> | null;
  enrichmentData: Record<string, unknown> | null;
  proposedAction: Record<string, unknown> | null;
  approvedAction: Record<string, unknown> | null;
  executionResult: Record<string, unknown> | null;
  confidenceScore: number | null;
  slaDeadlineAt: Date | null;
  nextActionAt: Date | null;
  retryCount: number;
  parentWorkItemId: string | null;
  rootCaseId: string | null;
  createdAt: Date;
  updatedAt: Date;
  completedAt: Date | null;
  auditTraceId: string;
}

// ── API response helpers ─────────────────────────────────────────────────────

export interface ApiSuccess<T> {
  ok: true;
  data: T;
}

export interface ApiError {
  ok: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;
