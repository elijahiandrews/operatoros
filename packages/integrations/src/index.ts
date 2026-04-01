/**
 * packages/integrations — adapters for external systems
 *
 * Each adapter wraps one external system (ERP, TMS, CRM, etc.).
 * Adapters may throw IntegrationError; callers must handle and escalate.
 * No adapter may swallow errors silently (invariant #10).
 */

export { IntegrationError } from "./errors.js";
