import type { RuleContext, RuleResult } from "./types.js";

const CONFIDENCE_AUTO_EXECUTE_THRESHOLD = 0.95;
const CONFIDENCE_LOW_RISK_THRESHOLD = 0.80;
const MAX_RETRY_COUNT = 5;

/**
 * Evaluates whether a work item may be automatically executed.
 *
 * Hierarchy (per core spec §6):
 *   1. Deterministic rules  ← this file
 *   2. Constrained agent decisioning
 *   3. Human review
 */
export function evaluateAutomationPolicy(ctx: RuleContext): RuleResult {
  if (ctx.retryCount >= MAX_RETRY_COUNT) {
    return {
      allowed: false,
      reason: `Retry limit of ${MAX_RETRY_COUNT} reached.`,
      requiredAction: "FAIL",
    };
  }

  if (ctx.confidenceScore === null) {
    return {
      allowed: false,
      reason: "No confidence score present; cannot auto-execute.",
      requiredAction: "HUMAN_REVIEW",
    };
  }

  if (ctx.confidenceScore >= CONFIDENCE_AUTO_EXECUTE_THRESHOLD) {
    return { allowed: true, reason: "Confidence meets auto-execute threshold." };
  }

  if (ctx.confidenceScore >= CONFIDENCE_LOW_RISK_THRESHOLD) {
    // Allowed only for low-risk actions; caller must verify risk level
    return {
      allowed: true,
      reason: "Confidence meets low-risk execution threshold. Verify action risk before proceeding.",
    };
  }

  return {
    allowed: false,
    reason: `Confidence score ${ctx.confidenceScore} is below human-review threshold of ${CONFIDENCE_LOW_RISK_THRESHOLD}.`,
    requiredAction: "HUMAN_REVIEW",
  };
}
