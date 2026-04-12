import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "OperatorOS - Case Details",
  description: "Detailed drill-down of a specific recovery case.",
};

async function getWorkItemDetail(id: string) {
  try {
    const res = await fetch(`http://127.0.0.1:3001/work-items/${id}`, { cache: "no-store" });
    if (!res.ok) return null;
    return await res.json();
  } catch (e) {
    return null;
  }
}

export default async function CaseDetailPage({ params }: { params: { id: string } }) {
  const item = await getWorkItemDetail(params.id);

  if (!item) {
    return (
      <div style={{ padding: "4rem", textAlign: "center" }}>
        <h1>Case Not Found</h1>
        <p>The requested Work Item ID could not be retrieved.</p>
        <Link href="/dashboard" style={{ color: "#3b82f6" }}>Return to Dashboard</Link>
      </div>
    );
  }

  const invoice = item.intakePayload?.invoiceData;
  const temporalLink = `http://localhost:8233/namespaces/default/workflows/ar-recovery-${item.id}`;

  return (
    <div style={{ padding: "2rem", maxWidth: "1000px", margin: "0 auto" }}>
      <header style={{ marginBottom: "2rem", display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
        <div>
          <Link href="/dashboard" style={{ fontSize: "0.875rem", color: "#3b82f6", textDecoration: "none", marginBottom: "0.5rem", display: "inline-block" }}>
            &larr; Back to Overview
          </Link>
          <h1 style={{ margin: 0, fontSize: "2rem", color: "#0f172a" }}>Case: {invoice?.id ?? item.id.slice(-6).toUpperCase()}</h1>
        </div>
        <a 
          href={temporalLink} 
          target="_blank" 
          rel="noopener noreferrer"
          style={{ 
            padding: "0.75rem 1.25rem", 
            backgroundColor: "#0f172a", 
            color: "#fff", 
            textDecoration: "none", 
            borderRadius: "8px",
            fontSize: "0.875rem",
            fontWeight: 600
          }}
        >
          Open Workflow in Temporal
        </a>
      </header>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2rem", marginBottom: "3rem" }}>
        {/* State Information */}
        <section style={{ padding: "1.5rem", backgroundColor: "#fff", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
          <h3 style={{ margin: 0, fontSize: "1rem", color: "#64748b", textTransform: "uppercase", marginBottom: "1.5rem" }}>Process State</h3>
          <div style={{ display: "grid", gap: "1.25rem" }}>
            <div>
              <div style={{ fontSize: "0.75rem", color: "#64748b" }}>Current Status</div>
              <div style={{ fontSize: "1.25rem", fontWeight: "bold", color: item.status === "EXCEPTION" ? "#dc2626" : "#0f172a" }}>{item.status}</div>
            </div>
            <div>
              <div style={{ fontSize: "0.75rem", color: "#64748b" }}>Outcome</div>
              <div style={{ fontSize: "1.25rem", fontWeight: "bold" }}>{item.outcome ?? "In Progress"}</div>
            </div>
            <div>
              <div style={{ fontSize: "0.75rem", color: "#64748b" }}>Retry Attempt</div>
              <div style={{ fontSize: "1.25rem", fontWeight: "bold" }}>{item.retryCount} of 3</div>
            </div>
          </div>
        </section>

        {/* Invoice Information */}
        <section style={{ padding: "1.5rem", backgroundColor: "#fff", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
          <h3 style={{ margin: 0, fontSize: "1rem", color: "#64748b", textTransform: "uppercase", marginBottom: "1.5rem" }}>Invoice Details</h3>
          <div style={{ display: "grid", gap: "1.25rem" }}>
            <div>
              <div style={{ fontSize: "0.75rem", color: "#64748b" }}>Customer</div>
              <div style={{ fontSize: "1.125rem", fontWeight: "bold" }}>{invoice?.customerName ?? "Unknown"}</div>
              <div style={{ fontSize: "0.875rem", color: "#64748b" }}>{invoice?.customerEmail}</div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr" }}>
              <div>
                <div style={{ fontSize: "0.75rem", color: "#64748b" }}>Amount</div>
                <div style={{ fontSize: "1.125rem", fontWeight: "bold" }}>${(item.amountAtRisk / 100).toFixed(2)}</div>
              </div>
              <div>
                <div style={{ fontSize: "0.75rem", color: "#64748b" }}>Due Date</div>
                <div style={{ fontSize: "1.125rem", fontWeight: "bold" }}>{invoice?.dueDate ? new Date(invoice.dueDate).toLocaleDateString() : "-"}</div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Audit Log */}
      <section style={{ padding: "1.5rem", backgroundColor: "#fff", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
        <h3 style={{ margin: 0, fontSize: "1.125rem", marginBottom: "1.5rem", borderBottom: "1px solid #f1f5f9", paddingBottom: "1rem" }}>Audit Trail</h3>
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          {item.auditEvents?.map((event: any, idx: number) => (
            <div key={event.id} style={{ display: "flex", gap: "1.5rem", position: "relative" }}>
              {idx < item.auditEvents.length - 1 && (
                <div style={{ position: "absolute", left: "6px", top: "20px", bottom: "-20px", width: "2px", backgroundColor: "#f1f5f9" }}></div>
              )}
              <div style={{ width: "14px", height: "14px", borderRadius: "50%", backgroundColor: idx === 0 ? "#3b82f6" : "#cbd5e1", marginTop: "4px", zIndex: 1, border: "3px solid #fff" }}></div>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.25rem" }}>
                  <div style={{ fontWeight: 600, color: "#1e293b" }}>{event.type.replace(/_/g, " ")}</div>
                  <div style={{ fontSize: "0.75rem", color: "#94a3b8" }}>{new Date(event.occurredAt).toLocaleString()}</div>
                </div>
                <div style={{ fontSize: "0.875rem", color: "#475569" }}>
                  {event.type === "STATUS_CHANGED" && `Status transitioned to ${event.payload.newStatus}`}
                  {event.type === "WORK_ITEM_CREATED" && `Work item initialized from ${event.payload.sourceSystem}`}
                  {event.type === "EXCEPTION_RAISED" && `Exception detected: ${event.payload.reason}`}
                </div>
                {event.payload && Object.keys(event.payload).length > 2 && (
                  <pre style={{ margin: "0.5rem 0 0 0", padding: "0.5rem", backgroundColor: "#f8fafc", borderRadius: "4px", fontSize: "0.7rem", overflowX: "auto", color: "#64748b" }}>
                    {JSON.stringify(event.payload, null, 2)}
                  </pre>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
