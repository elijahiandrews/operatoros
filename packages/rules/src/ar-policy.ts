/**
 * AR Overdue Recovery — deterministic policy rules.
 * No side effects. Pure functions only.
 */

export const AR_MAX_RETRY_COUNT = 3;

/**
 * Returns true when a work item has exhausted automated retries
 * and must be escalated to a human queue.
 */
export function shouldEscalate(retryCount: number): boolean {
  return retryCount >= AR_MAX_RETRY_COUNT;
}

/**
 * Returns true when a work item may be automatically retried.
 */
export function shouldAutoRetry(retryCount: number): boolean {
  return retryCount < AR_MAX_RETRY_COUNT;
}
