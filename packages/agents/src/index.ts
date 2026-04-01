/**
 * packages/agents — prompt templates, tool contracts, output schemas,
 * confidence handling, and validators.
 *
 * Agents are bounded tools inside Temporal workflows.
 * They do not have unrestricted authority over production actions.
 * All outputs must be schema-validated and confidence-scored.
 */

export type { AgentInput, AgentOutput } from "./types.js";
