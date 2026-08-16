"use client";

import Link from "next/link";
import { notFound, useParams, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { useRole } from "@/components/role-context";
import { LIFECYCLE_STAGES, fmtMoney } from "@/lib/mock";
import { useAuditEvents, useDocumentsFor, useTransaction } from "@/lib/store";
import { UploadDialog } from "@/components/upload-dialog";
import {
  DlRow,
  Meter,
  Panel,
  Pill,
  Restricted,
  SparkIcon,
  Stepper,
  docTone,
  riskColor,
  riskTone,
  statusTone,
  verificationTone,
} from "@/components/ui";

const TABS = ["Overview", "Participants", "Documents", "Risk & Evidence", "Audit"] as const;
type Tab = (typeof TABS)[number];

export default function TransactionPage() {
  const params = useParams<{ id: string }>();
  const tx = useTransaction(params.id);
  const allAudit = useAuditEvents();
  const { role, can, canSee } = useRole();
  const [tab, setTab] = useState<Tab>("Overview");
  const [uploading, setUploading] = useState(false);
  const docs = useDocumentsFor(params.id);

  if (!tx) notFound();

  const audit = allAudit.filter((a) => a.transactionId === tx.id);

  // Timeline entries are masked by the same rule as the panels — a role that
  // cannot see risk analysis cannot see it narrated here either.
  const RISK_EVENT = /risk|recommendation|score/i;
  const visibleTimeline = canSee("risk_indicators")
    ? tx.timeline
    : tx.timeline.filter((e) => !RISK_EVENT.test(e.label));
  const hiddenEvents = tx.timeline.length - visibleTimeline.length;

  return (
    <div className="page">
      <div style={{ marginBottom: 14 }}>
        <Link href="/transactions" style={{ fontSize: 12, color: "var(--muted)" }}>
          ← Transactions
        </Link>
      </div>

      <Suspense fallback={null}>
        <CreatedBanner reference={tx.reference} readiness={tx.readiness} />
      </Suspense>

      <div className="page-head">
        <div style={{ minWidth: 0 }}>
          <div className="row" style={{ gap: 10, marginBottom: 6 }}>
            <span className="eyebrow">Transaction</span>
            <Pill tone={statusTone(tx.status)}>{tx.status}</Pill>
            {tx.passportIssued && <Pill tone="accent">Passport v{tx.passportVersion}</Pill>}
          </div>
          <h1 className="display">{tx.counterparty}</h1>
          <div className="row" style={{ gap: 14, marginTop: 7, flexWrap: "wrap" }}>
            <span className="ref">{tx.reference}</span>
            <span style={{ color: "var(--faint)", fontSize: 12 }}>
              {tx.assetType} · {tx.origin} → {tx.destination}
            </span>
            <span className="num" style={{ fontSize: 12 }}>
              {canSee("financial_information") ? (
                fmtMoney(tx.value, tx.currency)
              ) : (
                <span style={{ color: "var(--faint)" }}>Value restricted</span>
              )}
            </span>
          </div>
        </div>
        <div className="row" style={{ gap: 8 }}>
          <button
            className="btn"
            disabled={!can("document.upload")}
            onClick={() => setUploading(true)}
          >
            Upload document
          </button>
          <button className="btn" disabled={!can("compliance.escalate")}>
            Escalate
          </button>
          {tx.passportIssued ? (
            <Link href={`/passports/${tx.id}`} className="btn btn-primary">
              Open Passport
            </Link>
          ) : (
            <button
              className="btn btn-primary"
              disabled={!can("passport.generate") || tx.missingItems.length > 0}
              title={
                tx.missingItems.length > 0
                  ? "Minimum required information is not yet available"
                  : undefined
              }
            >
              Generate Passport
            </button>
          )}
        </div>
      </div>

      {/* Lifecycle stepper — PRD 5.2. Status and stage are separate fields. */}
      <div style={{ marginBottom: 18 }}>
        <div className="row" style={{ justifyContent: "space-between", marginBottom: 6 }}>
          <span className="eyebrow">Compliance intelligence lifecycle</span>
          <span className="eyebrow">
            Stage {LIFECYCLE_STAGES.indexOf(tx.stage) + 1} of {LIFECYCLE_STAGES.length} · {tx.stage}
          </span>
        </div>
        <Stepper stages={LIFECYCLE_STAGES} current={tx.stage} />
      </div>

      <div className="tx-layout">
        {/* ——— left: transaction overview ——— */}
        <div className="stack" style={{ gap: 16 }}>
          <Panel title="Transaction record">
            <DlRow k="Reference" v={<span className="ref">{tx.reference}</span>} />
            <DlRow k="Status" v={<Pill tone={statusTone(tx.status)}>{tx.status}</Pill>} />
            <DlRow k="Lifecycle stage" v={tx.stage} />
            <DlRow k="Created" v={<span className="num">{tx.createdAt}</span>} />
            <DlRow k="Last updated" v={<span className="num">{tx.updatedAt}</span>} />
            <DlRow k="Reviewer" v={tx.reviewer} />
            <DlRow k="Origin" v={tx.origin} />
            <DlRow k="Destination" v={tx.destination} />
            <DlRow
              k="Declared value"
              v={
                canSee("financial_information") ? (
                  <span className="num">{fmtMoney(tx.value, tx.currency)}</span>
                ) : (
                  <span style={{ color: "var(--faint)", fontSize: 11.5 }}>Restricted</span>
                )
              }
            />
          </Panel>

          <Panel title="Compliance intelligence scores">
            <div className="stack" style={{ gap: 13 }}>
              <ScoreLine
                label="Risk Score™"
                value={canSee("risk_indicators") ? tx.riskScore : null}
                band={tx.riskBand}
                restricted={!canSee("risk_indicators")}
              />
              <div>
                <div className="row" style={{ justifyContent: "space-between", marginBottom: 5 }}>
                  <span style={{ fontSize: 12 }}>Transaction Readiness Score™</span>
                  <span className="num" style={{ fontSize: 13 }}>
                    {tx.readiness}%
                  </span>
                </div>
                <Meter
                  value={tx.readiness}
                  color={
                    tx.readiness >= 90
                      ? "var(--good)"
                      : tx.readiness >= 60
                        ? "var(--review)"
                        : "var(--attention)"
                  }
                />
                <p style={{ fontSize: 11, color: "var(--muted)", margin: "7px 0 0", lineHeight: 1.45 }}>
                  Measures how complete the file is, not how risky it is. A low-risk transaction can
                  still be far from ready.
                </p>
              </div>
            </div>
          </Panel>

          <Panel title={`Outstanding items (${tx.missingItems.length})`} flush>
            {tx.missingItems.length === 0 ? (
              <div className="empty" style={{ padding: "24px 16px" }}>
                Nothing outstanding.
              </div>
            ) : (
              tx.missingItems.map((m) => (
                <div
                  key={m}
                  style={{
                    padding: "10px 14px",
                    borderBottom: "1px solid var(--rule-soft)",
                    fontSize: 12,
                    display: "flex",
                    gap: 8,
                    alignItems: "flex-start",
                  }}
                >
                  <span
                    style={{
                      width: 5,
                      height: 5,
                      borderRadius: "50%",
                      background: "var(--attention)",
                      marginTop: 6,
                      flex: "none",
                    }}
                  />
                  {m}
                </div>
              ))
            )}
          </Panel>
        </div>

        {/* ——— centre: tabbed working area ——— */}
        <div style={{ minWidth: 0 }}>
          <div className="tabs">
            {TABS.map((t) => (
              <button key={t} className="tab" data-active={tab === t} onClick={() => setTab(t)}>
                {t}
                {t === "Documents" && (
                  <span style={{ color: "var(--faint)", marginLeft: 5 }}>{docs.length}</span>
                )}
              </button>
            ))}
          </div>

          {tab === "Overview" && (
            <div className="stack" style={{ gap: 16 }}>
              <Panel
                title="Compliance intelligence timeline"
                action={
                  hiddenEvents > 0 ? (
                    <span className="eyebrow">
                      {hiddenEvents} event{hiddenEvents === 1 ? "" : "s"} hidden by your
                      permissions
                    </span>
                  ) : undefined
                }
              >
                {visibleTimeline
                  .slice()
                  .reverse()
                  .map((e) => (
                    <div className="tl-item" key={e.id}>
                      <div className="tl-rail">
                        <span className="tl-node" data-kind={e.kind} />
                      </div>
                      <div>
                        <div className="tl-label">{e.label}</div>
                        <div className="tl-meta">
                          {e.at} · {e.actor}
                        </div>
                        {e.detail && <div className="tl-detail">{e.detail}</div>}
                      </div>
                    </div>
                  ))}
              </Panel>

              <div className="grid-2">
                <Panel title="Internal compliance notes">
                  <Restricted field="internal_compliance_notes" label="Internal compliance notes">
                    {tx.internalNotes.length === 0 ? (
                      <div className="empty" style={{ padding: "18px 8px" }}>
                        No internal notes recorded.
                      </div>
                    ) : (
                      tx.internalNotes.map((n, i) => (
                        <div
                          key={i}
                          style={{
                            paddingBottom: 11,
                            marginBottom: 11,
                            borderBottom:
                              i === tx.internalNotes.length - 1 ? "none" : "1px solid var(--rule-soft)",
                          }}
                        >
                          <div className="tl-meta" style={{ marginBottom: 4 }}>
                            {n.by} · {n.at}
                          </div>
                          <div style={{ fontSize: 12, lineHeight: 1.5 }}>{n.text}</div>
                        </div>
                      ))
                    )}
                  </Restricted>
                </Panel>

                <Panel title="Counterparty comments">
                  <div className="stack" style={{ gap: 12 }}>
                    <div>
                      <div className="eyebrow" style={{ marginBottom: 6 }}>
                        Banking
                      </div>
                      <Restricted field="banking_comments" label="Banking comments">
                        {tx.bankingComments.length === 0 ? (
                          <div style={{ fontSize: 12, color: "var(--muted)" }}>
                            No banking comments recorded.
                          </div>
                        ) : (
                          tx.bankingComments.map((n, i) => (
                            <div key={i} style={{ fontSize: 12, lineHeight: 1.5 }}>
                              <div className="tl-meta" style={{ marginBottom: 3 }}>
                                {n.by} · {n.at}
                              </div>
                              {n.text}
                            </div>
                          ))
                        )}
                      </Restricted>
                    </div>
                    <div>
                      <div className="eyebrow" style={{ marginBottom: 6 }}>
                        Insurance
                      </div>
                      <Restricted field="insurance_notes" label="Insurance notes">
                        {tx.insuranceNotes.length === 0 ? (
                          <div style={{ fontSize: 12, color: "var(--muted)" }}>
                            No insurance notes recorded.
                          </div>
                        ) : (
                          tx.insuranceNotes.map((n, i) => (
                            <div key={i} style={{ fontSize: 12, lineHeight: 1.5 }}>
                              <div className="tl-meta" style={{ marginBottom: 3 }}>
                                {n.by} · {n.at}
                              </div>
                              {n.text}
                            </div>
                          ))
                        )}
                      </Restricted>
                    </div>
                  </div>
                </Panel>
              </div>
            </div>
          )}

          {tab === "Participants" && (
            <Panel title={`Participants (${tx.participants.length})`} flush>
              <div className="ledger-wrap">
                <table className="ledger" style={{ minWidth: 860 }}>
                  <thead>
                    <tr>
                      <th>Participant</th>
                      <th>Role</th>
                      <th>Country</th>
                      <th>Registration</th>
                      <th>KYC</th>
                      <th>KYB</th>
                      <th>Beneficial ownership</th>
                      <th>Identity score</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tx.participants.map((p) => (
                      <tr key={p.id} style={{ cursor: "default" }}>
                        <td className="cell-strong">{p.name}</td>
                        <td style={{ color: "var(--muted)" }}>{p.role}</td>
                        <td style={{ color: "var(--muted)" }}>{p.country}</td>
                        <td>
                          <span className="ref">{p.registration}</span>
                        </td>
                        <td>
                          <Pill tone={verificationTone(p.kyc)}>{p.kyc}</Pill>
                        </td>
                        <td>
                          <Pill tone={verificationTone(p.kyb)}>{p.kyb}</Pill>
                        </td>
                        <td>
                          <Pill tone={verificationTone(p.ubo)}>{p.ubo}</Pill>
                        </td>
                        <td className="num">
                          {p.identityScore === null ? (
                            <span style={{ color: "var(--faint)", fontSize: 11.5 }}>—</span>
                          ) : (
                            p.identityScore
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Panel>
          )}

          {tab === "Documents" && (
            <Panel
              title={`Documents (${docs.length})`}
              action={
                <button
                  className="btn"
                  disabled={!can("document.upload")}
                  onClick={() => setUploading(true)}
                >
                  Upload
                </button>
              }
              flush
            >
              {docs.length === 0 ? (
                <div className="empty">
                  No documents uploaded to this transaction yet.
                  <div style={{ marginTop: 12 }}>
                    <button
                      className="btn btn-primary"
                      disabled={!can("document.upload")}
                      onClick={() => setUploading(true)}
                    >
                      Upload the first document
                    </button>
                  </div>
                </div>
              ) : (
                docs.map((d) => (
                  <Link
                    key={d.id}
                    href={`/documents/${d.id}`}
                    style={{
                      display: "block",
                      padding: "12px 14px",
                      borderBottom: "1px solid var(--rule-soft)",
                    }}
                  >
                    <div className="row" style={{ gap: 9, marginBottom: 4, flexWrap: "wrap" }}>
                      <span className="cell-strong" style={{ fontSize: 12.5 }}>
                        {d.name}
                      </span>
                      <Pill tone={docTone(d.status)}>{d.status}</Pill>
                      {d.version > 1 && <Pill tone="inert">v{d.version}</Pill>}
                    </div>
                    <div className="tl-meta">
                      {d.id} · {d.category} / {d.subcategory} · uploaded {d.uploadedAt} by{" "}
                      {d.uploadedBy}
                    </div>
                    {d.aiFlags.length > 0 && (
                      <div
                        style={{
                          marginTop: 7,
                          fontSize: 11.5,
                          color: "var(--attention)",
                          display: "flex",
                          gap: 6,
                          alignItems: "flex-start",
                        }}
                      >
                        <SparkIcon />
                        <span>{d.aiFlags.join(" · ")}</span>
                      </div>
                    )}
                  </Link>
                ))
              )}
            </Panel>
          )}

          {tab === "Risk & Evidence" && (
            <Restricted field="risk_indicators" label="Risk analysis">
              <div className="stack" style={{ gap: 16 }}>
                <Panel title="Explainable risk assessment">
                  {tx.riskScore === null ? (
                    <div className="empty">
                      Risk analysis has not run yet — this transaction is still collecting
                      documentation.
                    </div>
                  ) : (
                    <>
                      <div
                        className="row"
                        style={{ gap: 16, paddingBottom: 14, marginBottom: 4 }}
                      >
                        <div>
                          <div
                            className="num"
                            style={{ fontSize: 40, lineHeight: 1, color: riskColor(tx.riskBand) }}
                          >
                            {tx.riskScore}
                          </div>
                          <div className="eyebrow" style={{ marginTop: 4 }}>
                            Risk Score™
                          </div>
                        </div>
                        <div style={{ flex: 1 }}>
                          <Pill tone={riskTone(tx.riskBand)}>{tx.riskBand} risk</Pill>
                          <p
                            style={{
                              fontSize: 12,
                              color: "var(--muted)",
                              margin: "8px 0 0",
                              lineHeight: 1.5,
                            }}
                          >
                            No single indicator produces this score. Each contributing factor below
                            carries the evidence it was derived from.
                          </p>
                        </div>
                      </div>
                      {tx.riskFactors.map((f) => (
                        <div className="factor" key={f.factor}>
                          <div>
                            <div style={{ fontSize: 12.5 }}>{f.factor}</div>
                            <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 3 }}>
                              {f.evidence}
                            </div>
                          </div>
                          <div>
                            <div className="factor-bar">
                              <span
                                style={{
                                  width: `${f.contribution * 3}%`,
                                  background:
                                    f.direction === "raises" ? "var(--critical)" : "var(--good)",
                                }}
                              />
                            </div>
                            <div
                              className="num"
                              style={{
                                fontSize: 10.5,
                                marginTop: 4,
                                color: f.direction === "raises" ? "var(--critical)" : "var(--good)",
                              }}
                            >
                              {f.direction === "raises" ? "+" : "−"}
                              {f.contribution}
                            </div>
                          </div>
                        </div>
                      ))}
                    </>
                  )}
                </Panel>
              </div>
            </Restricted>
          )}

          {tab === "Audit" && (
            <Panel title={`Audit events (${audit.length})`} flush>
              {audit.length === 0 ? (
                <div className="empty">No audit events recorded for this transaction.</div>
              ) : (
                <div className="ledger-wrap">
                  <table className="ledger" style={{ minWidth: 780 }}>
                    <thead>
                      <tr>
                        <th>Event</th>
                        <th>Timestamp</th>
                        <th>Actor</th>
                        <th>Role</th>
                        <th>Action</th>
                        <th>Entity</th>
                      </tr>
                    </thead>
                    <tbody>
                      {audit.map((a) => (
                        <tr key={a.id} style={{ cursor: "default" }}>
                          <td>
                            <span className="ref">{a.id}</span>
                          </td>
                          <td className="num" style={{ fontSize: 11.5 }}>
                            {a.at}
                          </td>
                          <td>{a.actor}</td>
                          <td style={{ color: "var(--muted)" }}>{a.role}</td>
                          <td>{a.action}</td>
                          <td style={{ color: "var(--muted)" }}>{a.entity}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Panel>
          )}
        </div>

        {/* ——— right: copilot ——— */}
        <div className="tx-aside stack" style={{ gap: 16 }}>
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
            <Restricted field="risk_indicators" label="Copilot analysis">
              <div className="ai-msg">
                <div className="ai-tag">
                  <SparkIcon /> Recommendation · {tx.aiConfidence} confidence
                </div>
                {tx.aiRecommendation}
              </div>

              <div style={{ marginTop: 12 }}>
                <div className="eyebrow" style={{ marginBottom: 7 }}>
                  Why this recommendation
                </div>
                <div className="stack" style={{ gap: 6 }}>
                  {tx.riskFactors.slice(0, 3).map((f) => (
                    <div
                      key={f.factor}
                      style={{
                        fontSize: 11.5,
                        color: "var(--muted)",
                        paddingLeft: 9,
                        borderLeft: `2px solid ${
                          f.direction === "raises" ? "var(--critical)" : "var(--good)"
                        }`,
                        lineHeight: 1.45,
                      }}
                    >
                      {f.evidence}
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ marginTop: 13 }}>
                <div className="eyebrow" style={{ marginBottom: 7 }}>
                  Ask the Copilot
                </div>
                <div className="stack" style={{ gap: 6 }}>
                  <button className="ai-suggest">What is blocking this transaction?</button>
                  <button className="ai-suggest">Summarise the ownership chain</button>
                  <button className="ai-suggest">Which documents expire soonest?</button>
                </div>
              </div>

              <p
                style={{
                  fontSize: 10.5,
                  color: "var(--faint)",
                  marginTop: 13,
                  marginBottom: 0,
                  lineHeight: 1.5,
                }}
              >
                The Copilot organises, explains and suggests. {role.label}s remain responsible for
                every decision.
              </p>
            </Restricted>
          </Panel>

          <Panel title="Assets">
            {tx.assets.map((a) => (
              <div key={a.id}>
                <DlRow k="Type" v={a.type} />
                <DlRow k="Description" v={a.description} />
                <DlRow k="Quantity" v={<span className="num">{a.quantity}</span>} />
                <DlRow k="Weight" v={<span className="num">{a.weightCt} ct</span>} />
                <DlRow
                  k="Certificate"
                  v={
                    a.certificate ? (
                      <span className="ref">{a.certificate}</span>
                    ) : (
                      <span style={{ color: "var(--faint)", fontSize: 11.5 }}>None on file</span>
                    )
                  }
                />
                <DlRow k="Issuer" v={a.certificateIssuer ?? "—"} />
                <DlRow
                  k="Verification"
                  v={<Pill tone={verificationTone(a.verification)}>{a.verification}</Pill>}
                />
              </div>
            ))}
          </Panel>
        </div>
      </div>

      {uploading && (
        <UploadDialog
          transactionId={tx.id}
          onClose={() => setUploading(false)}
          onUploaded={() => setTab("Documents")}
        />
      )}
    </div>
  );
}

function CreatedBanner({ reference, readiness }: { reference: string; readiness: number }) {
  const search = useSearchParams();
  if (search.get("created") !== "1") return null;
  return (
    <div className="banner" data-tone="accent" style={{ marginBottom: 16 }}>
      <span style={{ color: "var(--accent)", display: "flex", marginTop: 2 }}>
        <SparkIcon />
      </span>
      <span>
        <strong>{reference} created.</strong> Three audit events were written and the Readiness
        Score was calculated at {readiness}% from what is on file. It will rise as documents arrive
        and verifications complete. No risk score exists yet — there is nothing to assess.
      </span>
    </div>
  );
}

function ScoreLine({
  label,
  value,
  band,
  restricted,
}: {
  label: string;
  value: number | null;
  band: string | null;
  restricted: boolean;
}) {
  return (
    <div>
      <div className="row" style={{ justifyContent: "space-between", marginBottom: 5 }}>
        <span style={{ fontSize: 12 }}>{label}</span>
        {restricted ? (
          <span style={{ fontSize: 11.5, color: "var(--faint)" }}>Restricted</span>
        ) : value === null ? (
          <span style={{ fontSize: 11.5, color: "var(--faint)" }}>Not yet available</span>
        ) : (
          <span className="row" style={{ gap: 7 }}>
            <span className="num" style={{ fontSize: 13 }}>
              {value}
            </span>
            <Pill tone={riskTone(band)}>{band}</Pill>
          </span>
        )}
      </div>
      {!restricted && value !== null && (
        <Meter value={value} color={riskColor(band)} />
      )}
    </div>
  );
}
