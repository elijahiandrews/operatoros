import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "OperatorOS - History",
  description: "Terminal Case History",
};

async function getTerminalItems() {
  try {
    const res = await fetch("http://127.0.0.1:3001/work-items/active", { cache: "no-store" });
    if (!res.ok) return [];
    const items = await res.json();
    const terminalStatuses = ["COMPLETED", "FAILED", "CANCELLED", "EXCEPTION"];
    return items.filter((i: any) => terminalStatuses.includes(i.status));
  } catch (e) {
    return [];
  }
}

export default async function HistoryPage() {
  const cases = await getTerminalItems();

  return (
    <div style={{ padding: "2rem", maxWidth: "1200px", margin: "0 auto" }}>
      <header style={{ marginBottom: "2rem" }}>
        <h1 style={{ fontSize: "1.875rem", fontWeight: "bold", color: "#0f172a" }}>History</h1>
        <p style={{ color: "#64748b" }}>Audit trail of resolved and escalated cases.</p>
      </header>

      <section style={{ padding: "1.5rem", backgroundColor: "#fff", borderRadius: "12px", border: "1px solid #e2e8f0", boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.9rem" }}>
          <thead>
            <tr style={{ textAlign: "left", color: "#64748b", borderBottom: "1px solid #f1f5f9" }}>
              <th style={{ padding: "0.75rem", fontWeight: 500 }}>Case ID</th>
              <th style={{ padding: "0.75rem", fontWeight: 500 }}>Customer</th>
              <th style={{ padding: "0.75rem", fontWeight: 500 }}>Status</th>
              <th style={{ padding: "0.75rem", fontWeight: 500 }}>Outcome</th>
              <th style={{ padding: "0.75rem", fontWeight: 500 }}>Amount</th>
              <th style={{ padding: "0.75rem", fontWeight: 500 }}>Resolved At</th>
              <th style={{ padding: "0.75rem", fontWeight: 500 }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {cases.length === 0 ? (
              <tr><td colSpan={7} style={{ padding: "2rem", textAlign: "center", color: "gray" }}>No history found.</td></tr>
            ) : cases.map((item: any) => (
              <tr key={item.id} style={{ borderBottom: "1px solid #f8fafc" }}>
                <td style={{ padding: "0.75rem" }}>
                  <Link href={`/cases/${item.id}`} style={{ color: "#3b82f6", textDecoration: "none", fontWeight: 600 }}>
                    {item.intakePayload?.invoiceData?.id ?? item.id.slice(-6).toUpperCase()}
                  </Link>
                </td>
                <td style={{ padding: "0.75rem", color: "#475569" }}>{item.intakePayload?.invoiceData?.customerName ?? "Unknown"}</td>
                <td style={{ padding: "0.75rem" }}>
                  <span style={{ 
                    fontSize: "0.75rem", 
                    padding: "2px 6px", 
                    borderRadius: "4px", 
                    backgroundColor: item.status === "EXCEPTION" ? "#fee2e2" : "#f1f5f9",
                    color: item.status === "EXCEPTION" ? "#991b1b" : "#475569"
                  }}>
                    {item.status}
                  </span>
                </td>
                <td style={{ padding: "0.75rem", color: item.outcome === "RECOVERED" ? "#059669" : "inherit" }}>
                  {item.outcome ?? "ESCALATED"}
                </td>
                <td style={{ padding: "0.75rem" }}>${(item.amountAtRisk / 100).toFixed(2)}</td>
                <td style={{ padding: "0.75rem", color: "#64748b" }}>
                  {item.completedAt ? new Date(item.completedAt).toLocaleDateString() : "-"}
                </td>
                <td style={{ padding: "0.75rem" }}>
                  <Link href={`/cases/${item.id}`} style={{ color: "#64748b", textDecoration: "none", fontSize: "0.8rem" }}>Audit &rarr;</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
