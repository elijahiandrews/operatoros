export class IntegrationError extends Error {
  constructor(
    public readonly system: string,
    public readonly operation: string,
    message: string,
    public override readonly cause?: unknown,
  ) {
    super(`[${system}] ${operation}: ${message}`, { cause });
    this.name = "IntegrationError";
  }
}
