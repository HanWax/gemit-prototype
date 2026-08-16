"use client";

import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import { useRole } from "@/components/role-context";
import { fmtMoney } from "@/lib/mock";
import { useDocumentsFor, useTransaction } from "@/lib/store";
import { Pill, docTone, riskColor, riskTone, verificationTone } from "@/components/ui";

export default function PassportPage() {
  const params = useParams<{ id: string }>();
  const tx = useTransaction(params.id);
  const docs = useDocumentsFor(params.id);
  const { role, can, canSee } = useRole();

  if (!tx) notFound();
  const verifiedDocs = docs.filter((d) => d.status === "Verified").length;

  return (
    <div className="page" style={{ background: "var(--paper)" }}>
      <div
        className="row"
        style={{ marginBottom: 18, gap: 10, justifyContent: "space-between", flexWrap: "wrap" }}
      >
        <Link href={`/transactions/${tx.id}`} style={{ fontSize: 12, color: "var(--muted)" }}>
          ← {tx.reference}
        </Link>
        <div className="row" style={{ gap: 8 }}>
          <button className="btn" disabled={!can("passport.share")}>
            Share secure link
          </button>
          <button className="btn" disabled={!can("passport.export")}>
            Export PDF
          </button>
          <button className="btn btn-primary" disabled={!can("passport.generate")}>
            Regenerate
          </button>
        </div>
      </div>

      <div className="passport-sheet">
        {/* ——— head ——— */}
        <header className="passport-head">
          <div style={{ minWidth: 0 }}>
            <div className="eyebrow" style={{ marginBottom: 10 }}>
              GEMIT AI Compliance Intelligence Platform
            </div>
            <h1 className="display" style={{ fontSize: 34, marginBottom: 8 }}>
              Compliance Passport™
            </h1>
            <div className="row" style={{ gap: 12, flexWrap: "wrap" }}>
              <span className="ref" style={{ fontSize: 13 }}>
                {tx.reference}
              </span>
              <Pill tone="accent">Version {tx.passportVersion || 1}</Pill>
              <span style={{ fontSize: 12, color: "var(--muted)" }}>
                Generated {tx.updatedAt} · reflects the current state of the transaction
              </span>
            </div>
          </div>
          <div className="passport-seal">
            <span className="passport-seal-text">
              Compliance
              <br />
              Passport
              <br />
              {tx.passportIssued ? "Issued" : "Draft"}
            </span>
          </div>
        </header>

        {/* ——— executive summary ——— */}
        <section className="passport-section">
          <div className="passport-section-title">Executive summary</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 220px", gap: 26 }}>
            <div>
              <p style={{ fontSize: 13.5, lineHeight: 1.6, margin: 0 }}>
                {tx.passportIssued
                  ? `All mandatory verifications for ${tx.counterparty} are complete. Identity, business and beneficial ownership checks have been recorded for every principal participant, and the asset certificate has been confirmed with the issuing laboratory. No compliance actions are outstanding.`
                  : `This transaction has ${tx.missingItems.length} outstanding item${tx.missingItems.length === 1 ? "" : "s"}. A Compliance Passport cannot be issued until the minimum required information is available. The current state is shown below for review purposes.`}
              </p>
              <div style={{ marginTop: 16 }}>
                <div className="dl-row">
                  <span className="dl-key">Counterparty</span>
                  <span className="dl-val cell-strong">{tx.counterparty}</span>
                </div>
                <div className="dl-row">
                  <span className="dl-key">Asset</span>
                  <span className="dl-val">
                    {tx.assets[0]?.description} · {tx.assets[0]?.weightCt} ct
                  </span>
                </div>
                <div className="dl-row">
                  <span className="dl-key">Route</span>
                  <span className="dl-val">
                    {tx.origin} → {tx.destination}
                  </span>
                </div>
                <div className="dl-row">
                  <span className="dl-key">Declared value</span>
                  <span className="dl-val num">
                    {canSee("financial_information") ? (
                      fmtMoney(tx.value, tx.currency)
                    ) : (
                      <span style={{ color: "var(--faint)", fontSize: 11.5 }}>
                        Restricted for {role.label}
                      </span>
                    )}
                  </span>
                </div>
                <div className="dl-row">
                  <span className="dl-key">Transaction status</span>
                  <span className="dl-val">{tx.status}</span>
                </div>
              </div>
            </div>
            <div>
              <div className="eyebrow" style={{ marginBottom: 8 }}>
                Confidence
              </div>
              <div className="display" style={{ fontSize: 26, marginBottom: 4 }}>
                {tx.aiConfidence}
              </div>
              <p style={{ fontSize: 11.5, color: "var(--muted)", lineHeight: 1.5, margin: 0 }}>
                Derived from the completeness and recency of the underlying evidence, not from the
                risk level.
              </p>
            </div>
          </div>
        </section>

        {/* ——— scores ——— */}
        <section className="passport-section">
          <div className="passport-section-title">Compliance intelligence scores</div>
          {canSee("risk_indicators") ? (
            <div className="score-grid">
              <div className="score-cell">
                <div className="eyebrow" style={{ marginBottom: 8 }}>
                  Risk Score™
                </div>
                <div className="score-num" style={{ color: riskColor(tx.riskBand) }}>
                  {tx.riskScore ?? "—"}
                </div>
                <div style={{ marginTop: 8 }}>
                  <Pill tone={riskTone(tx.riskBand)}>{tx.riskBand ?? "Not assessed"}</Pill>
                </div>
              </div>
              <div className="score-cell">
                <div className="eyebrow" style={{ marginBottom: 8 }}>
                  Transaction Readiness Score™
                </div>
                <div className="score-num">{tx.readiness}%</div>
                <div style={{ fontSize: 11.5, color: "var(--muted)", marginTop: 8 }}>
                  {tx.missingItems.length} outstanding item
                  {tx.missingItems.length === 1 ? "" : "s"}
                </div>
              </div>
              <div className="score-cell">
                <div className="eyebrow" style={{ marginBottom: 8 }}>
                  Identity Intelligence Score™
                </div>
                <div className="score-num">
                  {Math.round(
                    tx.participants.reduce((a, p) => a + (p.identityScore ?? 0), 0) /
                      Math.max(1, tx.participants.filter((p) => p.identityScore !== null).length),
                  ) || "—"}
                </div>
                <div style={{ fontSize: 11.5, color: "var(--muted)", marginTop: 8 }}>
                  Mean across {tx.participants.length} participants
                </div>
              </div>
            </div>
          ) : (
            <div className="masked">
              <span>
                <span className="masked-title">Compliance intelligence scores — restricted</span>
                Score detail is not disclosed to {role.label}s. The verification summary below is
                available.
              </span>
            </div>
          )}
        </section>

        {/* ——— verification summary ——— */}
        <section className="passport-section">
          <div className="passport-section-title">Verification summary</div>
          <div className="ledger-wrap">
            <table className="ledger" style={{ minWidth: 620 }}>
              <thead>
                <tr>
                  <th>Participant</th>
                  <th>Role</th>
                  <th>Identity</th>
                  <th>Business</th>
                  <th>Beneficial ownership</th>
                </tr>
              </thead>
              <tbody>
                {tx.participants.map((p) => (
                  <tr key={p.id} style={{ cursor: "default" }}>
                    <td className="cell-strong">{p.name}</td>
                    <td style={{ color: "var(--muted)" }}>{p.role}</td>
                    <td>
                      <Pill tone={verificationTone(p.kyc)}>{p.kyc}</Pill>
                    </td>
                    <td>
                      <Pill tone={verificationTone(p.kyb)}>{p.kyb}</Pill>
                    </td>
                    <td>
                      <Pill tone={verificationTone(p.ubo)}>{p.ubo}</Pill>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* ——— evidence ——— */}
        <section className="passport-section">
          <div className="passport-section-title">
            Evidence summary — {verifiedDocs} of {docs.length} documents verified
          </div>
          {docs.length === 0 ? (
            <div style={{ fontSize: 12.5, color: "var(--muted)" }}>
              No documents have been uploaded to this transaction.
            </div>
          ) : (
            docs.map((d) => (
              <div
                key={d.id}
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr auto",
                  gap: 14,
                  padding: "9px 0",
                  borderBottom: "1px solid var(--rule-soft)",
                  alignItems: "center",
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 12.5 }}>{d.name}</div>
                  <div className="tl-meta">
                    {d.id} · {d.category} / {d.subcategory}
                    {d.expires ? ` · expires ${d.expires}` : ""}
                  </div>
                </div>
                <Pill tone={docTone(d.status)}>{d.status}</Pill>
              </div>
            ))
          )}
          <p style={{ fontSize: 11, color: "var(--faint)", marginTop: 12, marginBottom: 0, lineHeight: 1.5 }}>
            The Passport references document status dynamically. It never stores copies of the
            documents themselves.
          </p>
        </section>

        {/* ——— outstanding ——— */}
        {tx.missingItems.length > 0 && (
          <section className="passport-section">
            <div className="passport-section-title">Outstanding before issuance</div>
            {tx.missingItems.map((m) => (
              <div
                key={m}
                style={{
                  fontSize: 12.5,
                  padding: "7px 0",
                  borderBottom: "1px solid var(--rule-soft)",
                  display: "flex",
                  gap: 9,
                  alignItems: "center",
                }}
              >
                <span
                  style={{
                    width: 5,
                    height: 5,
                    borderRadius: "50%",
                    background: "var(--attention)",
                    flex: "none",
                  }}
                />
                {m}
              </div>
            ))}
          </section>
        )}

        {/* ——— footer ——— */}
        <footer
          className="passport-section"
          style={{ background: "var(--surface-2)", display: "flex", gap: 26, alignItems: "center" }}
        >
          <div
            style={{
              width: 62,
              height: 62,
              border: "1px solid var(--rule-strong)",
              display: "grid",
              gridTemplateColumns: "repeat(5, 1fr)",
              gridTemplateRows: "repeat(5, 1fr)",
              flex: "none",
              padding: 5,
              gap: 1,
            }}
            aria-hidden="true"
          >
            {Array.from({ length: 25 }).map((_, i) => (
              <span
                key={i}
                style={{
                  background: [0, 1, 2, 4, 5, 7, 9, 10, 12, 14, 16, 18, 20, 21, 22, 24].includes(i)
                    ? "var(--ink)"
                    : "transparent",
                }}
              />
            ))}
          </div>
          <div style={{ fontSize: 11.5, color: "var(--muted)", lineHeight: 1.6 }}>
            This Passport is a live representation generated from the current Compliance Intelligence
            Profile™. It is not an approval certificate and does not replace the internal approval
            process of any reviewing organisation. Every element above is traceable to a recorded
            audit event.
            <div className="ref" style={{ marginTop: 7 }}>
              {tx.reference}-P{tx.passportVersion || 1} · verified against GEMIT at {tx.updatedAt}
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
