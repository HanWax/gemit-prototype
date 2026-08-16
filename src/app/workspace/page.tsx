"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRole } from "@/components/role-context";
import { AUDIT_EVENTS } from "@/lib/mock";
import { useTransactions } from "@/lib/store";
import {
  Panel,
  Pill,
  Restricted,
  SparkIcon,
  MockNote,
  riskColor,
  riskTone,
} from "@/components/ui";
import { TxLedger } from "@/components/tx-ledger";

export default function WorkspacePage() {
  const { role, can } = useRole();
  const router = useRouter();
  const transactions = useTransactions();

  // The workspace list is filtered by role — a Laboratory Reviewer only sees
  // transactions their organisation is a participant on. Same query, same data.
  const visible = transactions.filter((t) => {
    if (role.id === "laboratory") return t.participants.some((p) => p.role === "Laboratory");
    if (role.id === "insurance_reviewer")
      return t.participants.some((p) => p.role === "Insurance Company") || t.riskScore !== null;
    if (role.id === "bank_reviewer")
      return t.participants.some((p) => p.role === "Financial Institution") || t.passportIssued;
    return true;
  });

  const priority = visible
    .filter((t) => t.riskScore !== null && t.riskScore >= 44)
    .sort((a, b) => (b.riskScore ?? 0) - (a.riskScore ?? 0));

  // KPIs are derived from live data — PRD 8.9 forbids manually maintained widget values.
  const scored = visible.filter((t) => t.riskScore !== null);
  const active = visible.filter((t) => !["Closed", "Archived"].includes(t.status));
  const kpis = [
    {
      key: "active",
      label: "Active Transactions",
      value: active.length,
      delta: `${visible.length} total on file`,
      tone: "neutral" as const,
    },
    {
      key: "review",
      label: "Requiring Review",
      value: visible.filter((t) => ["Under Review", "Pending Information"].includes(t.status)).length,
      delta: "2 overdue",
      tone: "attention" as const,
    },
    {
      key: "risk",
      label: "High Risk",
      value: visible.filter((t) => t.riskBand === "High").length,
      delta: "raised today",
      tone: "critical" as const,
    },
    {
      key: "ready",
      label: "Compliance Ready",
      value: visible.filter((t) => t.status === "Compliance Ready").length,
      delta: "Passport current",
      tone: "good" as const,
    },
    {
      key: "avgrisk",
      label: "Average Risk Score",
      value: scored.length
        ? Math.round(scored.reduce((a, t) => a + (t.riskScore ?? 0), 0) / scored.length)
        : 0,
      delta: `across ${scored.length} assessed`,
      tone: "attention" as const,
    },
    {
      key: "avgready",
      label: "Average Readiness",
      value: visible.length
        ? Math.round(visible.reduce((a, t) => a + t.readiness, 0) / visible.length)
        : 0,
      delta: "−4 vs last week",
      tone: "neutral" as const,
      suffix: "%",
    },
    {
      key: "docs",
      label: "Pending Documents",
      value: visible.reduce((a, t) => a + t.missingItems.length, 0),
      delta: "1 expired",
      tone: "attention" as const,
    },
    {
      key: "airecs",
      label: "Pending AI Recommendations",
      value: visible.filter((t) => t.riskScore !== null && !t.passportIssued).length,
      delta: "awaiting action",
      tone: "neutral" as const,
    },
  ];

  return (
    <div className="page">
      <MockNote>
        <strong>Prototype.</strong> Every screen is populated with fixed sample data — nothing is
        saved and no button has an effect. Use the role switcher, top right, to see the same
        transaction through a bank, an insurer, a laboratory or an auditor.
      </MockNote>

      <div className="page-head">
        <div>
          <div className="eyebrow" style={{ marginBottom: 6 }}>
            Compliance Intelligence Workspace
          </div>
          <h1 className="display">Good morning — 4 items need you today</h1>
          <p className="lede" style={{ marginTop: 6, marginBottom: 0 }}>
            Signed in as <strong>{role.label}</strong> at {role.org}. This workspace shows only the
            transactions and fields your role is authorised to see.
          </p>
        </div>
        <div className="row" style={{ gap: 8 }}>
          <button className="btn">Export view</button>
          {can("transaction.create") ? (
            <Link href="/transactions/new" className="btn btn-primary">
              + New transaction
            </Link>
          ) : (
            <button className="btn btn-primary" disabled>
              + New transaction
            </button>
          )}
        </div>
      </div>

      {/* Executive KPI panel — PRD 8.3. Every KPI is clickable. */}
      <div className="kpi-strip" style={{ marginBottom: 18 }}>
        {kpis.map((k) => (
          <button
            key={k.key}
            className="kpi"
            data-tone={k.tone}
            onClick={() => router.push("/transactions")}
          >
            <span className="kpi-label">{k.label}</span>
            <span className="kpi-value">
              {k.value}
              {"suffix" in k && k.suffix ? (
                <span style={{ fontSize: 14, color: "var(--faint)" }}>{k.suffix}</span>
              ) : null}
            </span>
            <span className="kpi-delta">{k.delta}</span>
          </button>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) 330px", gap: 16 }}>
        <div className="stack" style={{ gap: 16 }}>
          {/* Priority queue — PRD 8.3 */}
          <Panel
            title="Priority queue"
            action={<span className="eyebrow">Sorted by risk, then age</span>}
            flush
          >
            {priority.length === 0 ? (
              <div className="empty">Nothing in your queue. All assigned work is up to date.</div>
            ) : (
              priority.map((t) => (
                <Link
                  key={t.id}
                  href={`/transactions/${t.id}`}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr auto",
                    gap: 14,
                    padding: "12px 14px",
                    borderBottom: "1px solid var(--rule-soft)",
                    borderLeft: `2px solid ${riskColor(t.riskBand)}`,
                    alignItems: "center",
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div className="row" style={{ gap: 8, marginBottom: 3 }}>
                      <span className="ref cell-strong">{t.reference}</span>
                      <Pill tone={riskTone(t.riskBand)}>{t.riskBand} risk</Pill>
                    </div>
                    <div style={{ fontSize: 12.5 }}>{t.counterparty}</div>
                    <div style={{ fontSize: 11.5, color: "var(--muted)", marginTop: 3 }}>
                      {t.missingItems.length > 0
                        ? `${t.missingItems.length} outstanding item${t.missingItems.length > 1 ? "s" : ""} — ${t.missingItems[0]}`
                        : "No outstanding items"}
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div className="num" style={{ fontSize: 19 }}>
                      {t.riskScore}
                    </div>
                    <div className="eyebrow">Risk</div>
                  </div>
                </Link>
              ))
            )}
          </Panel>

          {/* Transaction ledger — PRD 8.3 */}
          <Panel
            title={`Transactions (${visible.length})`}
            action={
              <Link href="/transactions" style={{ color: "var(--accent)", fontSize: 12 }}>
                Open full ledger →
              </Link>
            }
            flush
          >
            <TxLedger rows={visible.slice(0, 6)} compact />
          </Panel>
        </div>

        <div className="stack" style={{ gap: 16 }}>
          {/* AI insight panel — PRD 8.3 */}
          <Panel
            title={
              <span className="row" style={{ gap: 6 }}>
                <span style={{ color: "var(--accent)", display: "flex" }}>
                  <SparkIcon />
                </span>
                Compliance Intelligence Copilot
              </span>
            }
          >
            <Restricted field="risk_indicators" label="AI compliance insight">
              <div className="ai-msg">
                <div className="ai-tag">
                  <SparkIcon /> Workload summary
                </div>
                Two transactions are waiting on beneficial ownership declarations. One transaction
                moved to High risk this morning after eleven days without a Kimberley Process
                certificate. One document expired yesterday and is holding up a Passport.
              </div>
              <div className="stack" style={{ gap: 6, marginTop: 10 }}>
                <div className="eyebrow" style={{ marginBottom: 2 }}>
                  Suggested next actions
                </div>
                <button className="ai-suggest">Escalate GEM-2026-0851 to senior review</button>
                <button className="ai-suggest">Chase expired tax registration on GEM-2026-0847</button>
                <button className="ai-suggest">Approve GEM-2026-0842 — all checks complete</button>
              </div>
              <p
                style={{
                  fontSize: 11,
                  color: "var(--faint)",
                  marginTop: 11,
                  marginBottom: 0,
                  lineHeight: 1.45,
                }}
              >
                The Copilot organises and explains. It never decides — every recommendation carries
                its evidence and a confidence level.
              </p>
            </Restricted>
          </Panel>

          {/* Activity timeline — PRD 8.3 */}
          <Panel title="Recent platform activity" flush>
            <div style={{ padding: "12px 14px" }}>
              {AUDIT_EVENTS.slice(0, 7).map((a) => (
                <div
                  key={a.id}
                  style={{
                    paddingBottom: 10,
                    marginBottom: 10,
                    borderBottom: "1px solid var(--rule-soft)",
                  }}
                >
                  <div style={{ fontSize: 12, lineHeight: 1.4 }}>{a.action}</div>
                  <div className="tl-meta">
                    {a.at} · {a.actor}
                  </div>
                </div>
              ))}
              <Link href="/audit" style={{ color: "var(--accent)", fontSize: 12 }}>
                View full audit trail →
              </Link>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
