operatoros-invariants.md

# OperatorOS Invariants
1. No action with side effects may run without an idempotency key.

2. No work item may remain in EXECUTING without heartbeat updates.

3. No exception may exist without an owner or owning queue.

4. No completed item may be reopened without an audit event.

5. No human review request may be sent without context packet.

6. No agent may directly alter accounting-critical fields without policy approval.

7. No outbound communication may be sent without template, reason, and recipient validation.

8. No retry loop may be infinite.

9. No domain module may bypass the shared lifecycle.

10. No integration failure may be swallowed silently.

11. No model output is trusted without validation.

12. No production learning update may change behavior automatically without review.





