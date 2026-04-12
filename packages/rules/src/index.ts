/**
 * packages/rules — deterministic business rule engine
 *
 * Rules live here, not in the API or worker.
 * Agents may only act within the bounds rules define.
 * No rule here may trigger side effects directly.
 */

export type { RuleContext, RuleResult } from "./types.js";
export { evaluateAutomationPolicy } from "./automation-policy.js";
export { shouldEscalate, shouldAutoRetry, AR_MAX_RETRY_COUNT } from "./ar-policy.js";
