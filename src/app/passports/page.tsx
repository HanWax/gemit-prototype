"use client";

import Link from "next/link";
import { useTransactions } from "@/lib/store";
import { Panel, Pill, riskTone } from "@/components/ui";

export default function PassportsPage() {
  const transactions = useTransactions();
  const issued = transactions.filter((t) => t.passportIssued);
  const pending = transactions.filter((t) => !t.passportIssued && t.readiness >= 60);

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="eyebrow" style={{ marginBottom: 6 }}>
            Operations
          </div>
          <h1 className="display">Compliance Passports™</h1>
          <p className="lede" style={{ marginTop: 6, marginBottom: 0 }}>
            The Passport is the platform&apos;s business deliverable — a live view generated from the
            transaction, not a document that anyone edits. Change the transaction and the Passport
            changes with it.
          </p>
        </div>
      </div>

      <div className="stack" style={{ gap: 16 }}>
        <Panel title={`Issued (${issued.length})`} flush>
          {issued.map((t) => (
            <Link
              key={t.id}
              href={`/passports/${t.id}`}
              style={{
                display: "grid",
                gridTemplateColumns: "1fr auto",
                gap: 16,
                padding: "14px 16px",
                borderBottom: "1px solid var(--rule-soft)",
                alignItems: "center",
              }}
            >
              <div>
                <div className="row" style={{ gap: 9, marginBottom: 4 }}>
                  <span className="ref cell-strong">{t.reference}</span>
                  <Pill tone="accent">v{t.passportVersion}</Pill>
                  <Pill tone={riskTone(t.riskBand)}>{t.riskBand} risk</Pill>
                </div>
                <div style={{ fontSize: 12.5 }}>{t.counterparty}</div>
                <div className="tl-meta">
                  Last regenerated {t.updatedAt} · readiness {t.readiness}%
                </div>
              </div>
              <span style={{ color: "var(--accent)", fontSize: 12 }}>Open →</span>
            </Link>
          ))}
        </Panel>

        <Panel title={`Awaiting issuance (${pending.length})`} flush>
          {pending.length === 0 ? (
            <div className="empty">Nothing is close enough to issuance to list here.</div>
          ) : (
            pending.map((t) => (
              <Link
                key={t.id}
                href={`/passports/${t.id}`}
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr auto",
                  gap: 16,
                  padding: "14px 16px",
                  borderBottom: "1px solid var(--rule-soft)",
                  alignItems: "center",
                }}
              >
                <div>
                  <div className="row" style={{ gap: 9, marginBottom: 4 }}>
                    <span className="ref cell-strong">{t.reference}</span>
                    <Pill tone="attention">
                      {t.missingItems.length} outstanding
                    </Pill>
                  </div>
                  <div style={{ fontSize: 12.5 }}>{t.counterparty}</div>
                  <div className="tl-meta">
                    Readiness {t.readiness}% · {t.missingItems[0] ?? "No blocking items"}
                  </div>
                </div>
                <span style={{ color: "var(--accent)", fontSize: 12 }}>Preview →</span>
              </Link>
            ))
          )}
        </Panel>
      </div>
    </div>
  );
}
