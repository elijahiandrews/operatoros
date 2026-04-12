import "./globals.css";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "OperatorOS - Control Panel",
  description: "Unified interface for monitoring and executing background business operations.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: "system-ui, sans-serif", backgroundColor: "#fff", color: "#1e293b" }}>
        <div style={{ display: "flex", minHeight: "100vh" }}>
          {/* Sidebar */}
          <nav style={{ 
            width: "240px", 
            backgroundColor: "#0f172a", 
            color: "#fff", 
            padding: "2rem 1rem",
            display: "flex",
            flexDirection: "column",
            gap: "2rem",
            position: "sticky",
            top: 0,
            height: "100vh"
          }}>
            <div style={{ padding: "0 1rem", marginBottom: "1rem" }}>
              <div style={{ fontSize: "1.25rem", fontWeight: "bold", letterSpacing: "-0.025em" }}>OPERATOR<span style={{ color: "#3b82f6" }}>OS</span></div>
              <div style={{ fontSize: "0.75rem", color: "#94a3b8", marginTop: "4px" }}>Control Panel (Alpha)</div>
              
              <div style={{ 
                marginTop: "1rem", 
                backgroundColor: "#d1fae5", 
                color: "#065f46", 
                fontSize: "0.65rem", 
                fontWeight: "bold", 
                padding: "4px 8px", 
                borderRadius: "99px",
                display: "inline-block",
                border: "1px solid #059669"
              }}>
                DEMO MODE ACTIVE
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              <Link href="/dashboard" style={{ 
                color: "#e2e8f0", 
                textDecoration: "none", 
                padding: "0.75rem 1rem", 
                borderRadius: "8px",
                display: "block",
                backgroundColor: "rgba(255,255,255,0.05)"
              }}>
                Overview
              </Link>
              <Link href="/history" style={{ 
                color: "#94a3b8", 
                textDecoration: "none", 
                padding: "0.75rem 1rem", 
                borderRadius: "8px",
                display: "block"
              }}>
                History
              </Link>
              <Link href="/ops" style={{ 
                color: "#94a3b8", 
                textDecoration: "none", 
                padding: "0.75rem 1rem", 
                borderRadius: "8px", 
                display: "block"
              }}>
                Operations
              </Link>
            </div>

            <div style={{ marginTop: "2rem", padding: "1rem", backgroundColor: "rgba(59, 130, 246, 0.1)", borderRadius: "8px", border: "1px solid rgba(59, 130, 246, 0.2)" }}>
              <div style={{ fontSize: "0.7rem", color: "#94a3b8", textTransform: "uppercase", fontWeight: "bold", marginBottom: "4px" }}>Efficiency</div>
              <div style={{ fontSize: "1.125rem", fontWeight: "bold", color: "#3b82f6" }}>84.2%</div>
              <div style={{ fontSize: "0.6rem", color: "#64748b" }}>Automated vs Manual</div>
            </div>

            <div style={{ marginTop: "auto", padding: "1rem", borderTop: "1px solid #1e293b", fontSize: "0.8rem", color: "#64748b" }}>
              System Status: <span style={{ color: "#10b981" }}>Live</span>
            </div>
          </nav>

          {/* Main Content */}
          <main style={{ flex: 1, backgroundColor: "#f8fafc", overflowY: "auto" }}>
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
