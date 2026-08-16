"use client";

import Link from "next/link";
import { useState } from "react";
import { useRole } from "@/components/role-context";
import { useRouter } from "next/navigation";
import { type DocCategory } from "@/lib/mock";
import { useDocuments, useTransactions } from "@/lib/store";
import { UploadDialog } from "@/components/upload-dialog";
import { Panel, Pill, SparkIcon, docTone } from "@/components/ui";

const CATEGORIES: (DocCategory | "All")[] = [
  "All",
  "Identity",
  "Corporate",
  "Asset",
  "Trade",
  "Insurance",
  "Compliance",
];

export default function DocumentsPage() {
  const { can } = useRole();
  const router = useRouter();
  const documents = useDocuments();
  const transactions = useTransactions();
  const [cat, setCat] = useState<DocCategory | "All">("All");
  const [uploading, setUploading] = useState(false);

  const rows = documents.filter((d) => cat === "All" || d.category === cat);

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="eyebrow" style={{ marginBottom: 6 }}>
            Operations
          </div>
          <h1 className="display">Document Intelligence Centre</h1>
          <p className="lede" style={{ marginTop: 6, marginBottom: 0 }}>
            Documents are stored once and referenced everywhere. A passport can support both
            identity verification and beneficial ownership without being uploaded twice.
          </p>
        </div>
        <button
          className="btn btn-primary"
          disabled={!can("document.upload")}
          onClick={() => setUploading(true)}
        >
          Upload document
        </button>
      </div>

      <div className="tabs">
        {CATEGORIES.map((c) => (
          <button key={c} className="tab" data-active={cat === c} onClick={() => setCat(c)}>
            {c}
            <span style={{ color: "var(--faint)", marginLeft: 5 }}>
              {c === "All" ? documents.length : documents.filter((d) => d.category === c).length}
            </span>
          </button>
        ))}
      </div>

      <Panel title={`Documents (${rows.length})`} flush>
        <div className="ledger-wrap">
          <table className="ledger">
            <thead>
              <tr>
                <th>Document</th>
                <th>Category</th>
                <th>Transaction</th>
                <th>Version</th>
                <th>Status</th>
                <th>Uploaded</th>
                <th>Expires</th>
                <th>AI observations</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((d) => {
                const tx = transactions.find((t) => t.id === d.transactionId);
                return (
                  <tr
                    key={d.id}
                    data-tone={docTone(d.status)}
                    onClick={() => router.push(`/documents/${d.id}`)}
                  >
                    <td>
                      <div className="cell-strong">{d.name}</div>
                      <div className="ref" style={{ fontSize: 10.5, color: "var(--faint)" }}>
                        {d.id}
                      </div>
                    </td>
                    <td style={{ color: "var(--muted)" }}>
                      {d.category}
                      <div style={{ fontSize: 10.5, color: "var(--faint)" }}>{d.subcategory}</div>
                    </td>
                    <td>
                      <span className="ref">{tx?.reference}</span>
                    </td>
                    <td className="num">v{d.version}</td>
                    <td>
                      <Pill tone={docTone(d.status)}>{d.status}</Pill>
                    </td>
                    <td className="num" style={{ fontSize: 11.5, color: "var(--muted)" }}>
                      {d.uploadedAt}
                    </td>
                    <td className="num" style={{ fontSize: 11.5, color: "var(--muted)" }}>
                      {d.expires ?? "—"}
                    </td>
                    <td style={{ maxWidth: 260 }}>
                      {d.aiFlags.length === 0 ? (
                        <span style={{ color: "var(--faint)", fontSize: 11.5 }}>None</span>
                      ) : (
                        <span
                          style={{
                            fontSize: 11,
                            color: "var(--attention)",
                            display: "flex",
                            gap: 5,
                            alignItems: "flex-start",
                          }}
                        >
                          <SparkIcon />
                          {d.aiFlags[0]}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Panel>

      <p style={{ fontSize: 11.5, color: "var(--faint)", marginTop: 14 }}>
        Deleting a verified document is not permitted. Replaced documents remain available in
        version history — see any document detail page.{" "}
        <Link href="/documents/DOC-9902" style={{ color: "var(--accent)" }}>
          Example: a superseded invoice →
        </Link>
      </p>

      {uploading && <UploadDialog onClose={() => setUploading(false)} />}
    </div>
  );
}
