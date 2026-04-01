import type { WorkItemStatus } from "@operatoros/types";


const STATUS_STYLES: Record<WorkItemStatus, { label: string; color: string }> = {
  RECEIVED:     { label: "Received",     color: "#6b7280" },
  NORMALIZED:   { label: "Normalized",   color: "#3b82f6" },
  CLASSIFIED:   { label: "Classified",   color: "#8b5cf6" },
  ENRICHED:     { label: "Enriched",     color: "#06b6d4" },
  PLANNED:      { label: "Planned",      color: "#f59e0b" },
  EXECUTING:    { label: "Executing",    color: "#f97316" },
  WAITING:      { label: "Waiting",      color: "#a3a3a3" },
  BLOCKED:      { label: "Blocked",      color: "#ef4444" },
  EXCEPTION:    { label: "Exception",    color: "#dc2626" },
  HUMAN_REVIEW: { label: "Human Review", color: "#d97706" },
  APPROVED:     { label: "Approved",     color: "#10b981" },
  REJECTED:     { label: "Rejected",     color: "#ef4444" },
  COMPLETED:    { label: "Completed",    color: "#22c55e" },
  FAILED:       { label: "Failed",       color: "#b91c1c" },
  CANCELLED:    { label: "Cancelled",    color: "#71717a" },
};

interface StatusBadgeProps {
  status: WorkItemStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const { label, color } = STATUS_STYLES[status]!;
  return (
    <span
      style={{
        display: "inline-block",
        padding: "2px 8px",
        borderRadius: "9999px",
        fontSize: "0.75rem",
        fontWeight: 600,
        backgroundColor: `${color}22`,
        color,
        border: `1px solid ${color}44`,
      }}
    >
      {label}
    </span>
  );
}
