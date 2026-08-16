"use client";

import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import { useRole } from "@/components/role-context";
import { setDocumentStatus, useDocument, useTransactions } from "@/lib/store";
import { DlRow, Panel, Pill, SparkIcon, docTone } from "@/components/ui";

export default function DocumentPage() {
  const params = useParams<{ id: string }>();
  const doc = useDocument(params.id);
  const transactions = useTransactions();
  const { role, can } = useRole();

  if (!doc) notFound();

  const tx = transactions.find((t) => t.id === doc.transactionId);
  const participant = tx?.participants.find((p) => p.id === doc.relatedParticipant);
  const asset = tx?.assets.find((a) => a.id === doc.relatedAsset);

  return (
    <div className="page">
      <div style={{ marginBottom: 14 }}>
        <Link href="/documents" style={{ fontSize: 12, color: "var(--muted)" }}>
          ← Document Intelligence Centre
        </Link>
      </div>

      <div className="page-head">
        <div style={{ minWidth: 0 }}>
          <div className="row" style={{ gap: 10, marginBottom: 6 }}>
            <span className="eyebrow">{doc.category} document</span>
            <Pill tone={docTone(doc.status)}>{doc.status}</Pill>
          </div>
          <h1 className="display">{doc.name}</h1>
          <div className="row" style={{ gap: 14, marginTop: 7 }}>
            <span className="ref">{doc.id}</span>
            <span style={{ fontSize: 12, color: "var(--faint)" }}>
              Version {doc.version} · {doc.sizeKb} KB
            </span>
          </div>
        </div>
        <div className="row" style={{ gap: 8 }}>
          <button
            className="btn"
            disabled={doc.status === "Verified"}
            title={
              doc.status === "Verified"
                ? "Deleting a verified document is not permitted."
                : undefined
            }
          >
            Delete
          </button>
          <button className="btn" disabled={!can("document.download")}>
            Download
          </button>
          <button
            className="btn"
            disabled={!can("document.reject") || doc.status === "Rejected"}
            onClick={() => setDocumentStatus(doc, "Rejected", role.label, role.label)}
          >
            Reject
          </button>
          <button
            className="btn btn-primary"
            disabled={!can("document.verify") || doc.status === "Verified"}
            onClick={() => setDocumentStatus(doc, "Verified", role.label, role.label)}
          >
            {doc.status === "Verified" ? "Verified" : "Verify"}
          </button>
        </div>
      </div>

      {doc.status === "Verified" && (
        <div className="banner" data-tone="accent" style={{ marginBottom: 16 }}>
          <span style={{ color: "var(--accent)", display: "flex", marginTop: 2 }}>
            <SparkIcon />
          </span>
          <span>
            Verified by an authorised user. This document now contributes to the transaction&apos;s
            Readiness Score, and it can no longer be deleted — only superseded by a new version.
          </span>
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) 340px", gap: 16 }}>
        {/* Integrated viewer — PRD 9.9 */}
        <Panel title="Document viewer" flush>
          <div
            style={{
              background: "var(--surface-3)",
              minHeight: 460,
              display: "grid",
              placeItems: "center",
              padding: 30,
              borderBottom: "1px solid var(--rule)",
            }}
          >
            <div
              style={{
                background: "var(--surface)",
                border: "1px solid var(--rule-strong)",
                width: "100%",
                maxWidth: 460,
                aspectRatio: "1 / 1.414",
                padding: "36px 34px",
                position: "relative",
              }}
            >
              <div className="eyebrow" style={{ marginBottom: 18 }}>
                {doc.subcategory}
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
                {[92, 78, 85, 60, 88, 45, 74, 82, 55].map((w, i) => (
                  <div
                    key={i}
                    style={{
                      height: i === 0 ? 11 : 6,
                      width: `${w}%`,
                      background: i === 0 ? "var(--rule-strong)" : "var(--rule)",
                      borderRadius: 1,
                    }}
                  />
                ))}
              </div>
              <div
                style={{
                  position: "absolute",
                  right: 30,
                  bottom: 34,
                  width: 62,
                  height: 62,
                  border: "1.5px solid var(--rule-strong)",
                  borderRadius: "50%",
                  display: "grid",
                  placeItems: "center",
                  color: "var(--faint)",
                  fontSize: 8,
                  fontFamily: "var(--font-mono)",
                  letterSpacing: "0.1em",
                  textAlign: "center",
                  lineHeight: 1.4,
                }}
              >
                PREVIEW
                <br />
                ONLY
              </div>
            </div>
          </div>
          <div className="row" style={{ padding: "9px 14px", gap: 8 }}>
            <button className="btn btn-ghost">Zoom</button>
            <button className="btn btn-ghost">Rotate</button>
            <button className="btn btn-ghost">Fit width</button>
            <div className="spacer" />
            <span style={{ fontSize: 11.5, color: "var(--faint)" }}>
              Page 1 of 1 · no need to leave the workspace
            </span>
          </div>
        </Panel>

        <div className="stack" style={{ gap: 16 }}>
          <Panel
            title={
              <span className="row" style={{ gap: 6 }}>
                <span style={{ color: "var(--accent)", display: "flex" }}>
                  <SparkIcon />
                </span>
                AI document intelligence
              </span>
            }
          >
            {doc.aiSummary ? (
              <div className="ai-msg">
                <div className="ai-tag">
                  <SparkIcon /> Extracted summary
                </div>
                {doc.aiSummary}
              </div>
            ) : (
              <div className="masked">
                <span>
                  <span className="masked-title">Analysis not available</span>
                  This document was uploaded into the prototype, which has no Document
                  Intelligence service behind it. In the real platform, extraction and
                  inconsistency detection would run here on upload.
                </span>
              </div>
            )}
            {doc.aiFlags.length > 0 && (
              <div style={{ marginTop: 11 }}>
                <div className="eyebrow" style={{ marginBottom: 7 }}>
                  Observations
                </div>
                {doc.aiFlags.map((f) => (
                  <div
                    key={f}
                    style={{
                      fontSize: 11.5,
                      color: "var(--attention)",
                      paddingLeft: 9,
                      borderLeft: "2px solid var(--attention)",
                      marginBottom: 7,
                      lineHeight: 1.45,
                    }}
                  >
                    {f}
                  </div>
                ))}
              </div>
            )}
            <p style={{ fontSize: 10.5, color: "var(--faint)", margin: "11px 0 0", lineHeight: 1.5 }}>
              The AI extracts and observes. Verification remains the responsibility of an authorised
              user.
            </p>
          </Panel>

          <Panel title="Metadata">
            <DlRow k="Document ID" v={<span className="ref">{doc.id}</span>} />
            <DlRow k="Category" v={doc.category} />
            <DlRow k="Subcategory" v={doc.subcategory} />
            <DlRow
              k="Transaction"
              v={
                <Link href={`/transactions/${doc.transactionId}`} style={{ color: "var(--accent)" }}>
                  <span className="ref">{tx?.reference}</span>
                </Link>
              }
            />
            <DlRow k="Participant" v={participant?.name ?? "—"} />
            <DlRow k="Asset" v={asset?.description ?? "—"} />
            <DlRow k="Uploaded by" v={doc.uploadedBy} />
            <DlRow k="Uploaded" v={<span className="num">{doc.uploadedAt}</span>} />
            <DlRow k="Expires" v={<span className="num">{doc.expires ?? "—"}</span>} />
            <DlRow k="Status" v={<Pill tone={docTone(doc.status)}>{doc.status}</Pill>} />
          </Panel>

          <Panel title={`Version history (${doc.versions.length})`} flush>
            {doc.versions
              .slice()
              .reverse()
              .map((v) => (
                <div
                  key={v.version}
                  style={{ padding: "11px 14px", borderBottom: "1px solid var(--rule-soft)" }}
                >
                  <div className="row" style={{ gap: 8, marginBottom: 3 }}>
                    <span className="num cell-strong">v{v.version}</span>
                    <Pill tone={docTone(v.status)}>{v.status}</Pill>
                  </div>
                  <div style={{ fontSize: 12 }}>{v.reason}</div>
                  <div className="tl-meta">
                    {v.date} · {v.by}
                  </div>
                </div>
              ))}
            <div style={{ padding: "10px 14px", fontSize: 11, color: "var(--faint)", lineHeight: 1.5 }}>
              Verification history is never deleted. Superseded versions stay accessible to
              authorised users.
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
