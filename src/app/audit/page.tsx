"use client";

import Link from "next/link";
import { useState } from "react";
import { useRole } from "@/components/role-context";
import { useAuditEvents, useTransactions } from "@/lib/store";
import { LockIcon, Panel } from "@/components/ui";

export default function AuditPage() {
  const { role, can } = useRole();
  const events = useAuditEvents();
  const transactions = useTransactions();
  const [q, setQ] = useState("");

  if (!can("audit.read")) {
    return (
      <div className="page">
        <div className="page-head">
          <div>
            <div className="eyebrow" style={{ marginBottom: 6 }}>
              Governance
            </div>
            <h1 className="display">Audit trail</h1>
          </div>
        </div>
        <div className="masked" style={{ maxWidth: 620 }}>
          <LockIcon />
          <span>
            <span className="masked-title">Audit trail — restricted</span>
            The {role.label} role does not carry the <code>audit.read</code> permission. Switch to
            Auditor, Compliance Officer or System Administrator to view this page.
          </span>
        </div>
      </div>
    );
  }

  const rows = events.filter(
    (a) =>
      !q ||
      `${a.actor} ${a.action} ${a.entity} ${a.id}`.toLowerCase().includes(q.toLowerCase()),
  );

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="eyebrow" style={{ marginBottom: 6 }}>
            Governance
          </div>
          <h1 className="display">Audit trail</h1>
          <p className="lede" style={{ marginTop: 6, marginBottom: 0 }}>
            Every compliance event creates an audit event. Records are append-only — nothing on this
            page can be edited or removed, by anyone, including an administrator.
          </p>
        </div>
        <div className="row" style={{ gap: 8 }}>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Filter events…"
            style={{
              background: "var(--surface)",
              border: "1px solid var(--rule-strong)",
              borderRadius: 3,
              padding: "6px 9px",
              fontSize: 12.5,
              minWidth: 200,
            }}
          />
          <button className="btn" disabled={!can("audit.export")}>
            Export
          </button>
        </div>
      </div>

      <Panel title={`Events (${rows.length})`} flush>
        <div className="ledger-wrap">
          <table className="ledger">
            <thead>
              <tr>
                <th>Event ID</th>
                <th>Timestamp</th>
                <th>Actor</th>
                <th>Role</th>
                <th>Action</th>
                <th>Entity</th>
                <th>Transaction</th>
                <th>Source</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((a) => {
                const tx = transactions.find((t) => t.id === a.transactionId);
                return (
                  <tr key={a.id} style={{ cursor: "default" }}>
                    <td>
                      <span className="ref cell-strong">{a.id}</span>
                    </td>
                    <td className="num" style={{ fontSize: 11.5 }}>
                      {a.at}
                    </td>
                    <td>{a.actor}</td>
                    <td style={{ color: "var(--muted)" }}>{a.role}</td>
                    <td>{a.action}</td>
                    <td style={{ color: "var(--muted)" }}>{a.entity}</td>
                    <td>
                      {tx ? (
                        <Link href={`/transactions/${tx.id}`} style={{ color: "var(--accent)" }}>
                          <span className="ref">{tx.reference}</span>
                        </Link>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="ref" style={{ fontSize: 11, color: "var(--faint)" }}>
                      {a.ip}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
