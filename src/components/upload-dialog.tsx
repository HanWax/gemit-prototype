"use client";

import { useEffect, useRef, useState } from "react";
import { useRole } from "./role-context";
import { SparkIcon } from "./ui";
import {
  DOC_TAXONOMY,
  suggestClassification,
  uploadDocument,
  useTransactions,
} from "@/lib/store";
import type { DocCategory } from "@/lib/mock";

const CATEGORIES = Object.keys(DOC_TAXONOMY) as DocCategory[];

export function UploadDialog({
  transactionId,
  onClose,
  onUploaded,
}: {
  transactionId?: string;
  onClose: () => void;
  onUploaded?: (docId: string) => void;
}) {
  const { role } = useRole();
  const transactions = useTransactions();
  const inputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<{ name: string; sizeKb: number } | null>(null);
  const [txId, setTxId] = useState(transactionId ?? transactions[0]?.id ?? "");
  const [category, setCategory] = useState<DocCategory>("Identity");
  const [subcategory, setSubcategory] = useState(DOC_TAXONOMY.Identity[0]);
  const [participant, setParticipant] = useState("");
  const [autoMatched, setAutoMatched] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const tx = transactions.find((t) => t.id === txId);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  function accept(f: File) {
    if (f.size > 25 * 1024 * 1024) {
      setError("That file is larger than the 25 MB limit. Upload a smaller file.");
      return;
    }
    setError(null);
    setFile({ name: f.name, sizeKb: Math.max(1, Math.round(f.size / 1024)) });
    const guess = suggestClassification(f.name);
    setCategory(guess.category);
    setSubcategory(guess.subcategory);
    setAutoMatched(guess.matched);
  }

  function submit() {
    if (!file) {
      setError("Choose a file to upload.");
      return;
    }
    if (!txId) {
      setError("Select the transaction this document belongs to.");
      return;
    }
    const doc = uploadDocument({
      transactionId: txId,
      name: file.name,
      sizeKb: file.sizeKb,
      category,
      subcategory,
      relatedParticipant: participant || undefined,
      actor: role.label,
      role: role.label,
    });
    onUploaded?.(doc.id);
    onClose();
  }

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label="Upload document"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <header className="panel-head">
          <span className="panel-title">Upload document</span>
          <button className="btn btn-ghost" onClick={onClose}>
            Close
          </button>
        </header>

        <div className="panel-body stack" style={{ gap: 15 }}>
          {/* drop zone */}
          <div
            className="dropzone"
            data-dragging={dragging}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              const f = e.dataTransfer.files[0];
              if (f) accept(f);
            }}
            onClick={() => inputRef.current?.click()}
          >
            <input
              ref={inputRef}
              type="file"
              hidden
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) accept(f);
              }}
            />
            {file ? (
              <div>
                <div className="cell-strong" style={{ fontSize: 13 }}>
                  {file.name}
                </div>
                <div className="tl-meta">
                  {file.sizeKb.toLocaleString()} KB · click to choose a different file
                </div>
              </div>
            ) : (
              <div>
                <div style={{ fontSize: 13, marginBottom: 3 }}>
                  Drop a file here, or click to browse
                </div>
                <div className="field-hint">
                  Any file type. The prototype records the name, size and classification —
                  it does not store the file itself.
                </div>
              </div>
            )}
          </div>

          {autoMatched && file && (
            <div className="ai-msg">
              <div className="ai-tag">
                <SparkIcon /> Classification suggested
              </div>
              Matched <strong>{subcategory}</strong> from the filename. This is a keyword
              match standing in for the Document Intelligence service — always confirm it
              before saving.
            </div>
          )}

          <div className="field-row" style={{ gridTemplateColumns: "1fr 1fr" }}>
            <label className="field">
              <span className="field-label">
                Transaction<span className="req">*</span>
              </span>
              <select value={txId} onChange={(e) => setTxId(e.target.value)}>
                {transactions.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.reference} — {t.counterparty}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span className="field-label">Related participant</span>
              <select value={participant} onChange={(e) => setParticipant(e.target.value)}>
                <option value="">Not participant-specific</option>
                {tx?.participants.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.role})
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span className="field-label">
                Category<span className="req">*</span>
              </span>
              <select
                value={category}
                onChange={(e) => {
                  const c = e.target.value as DocCategory;
                  setCategory(c);
                  setSubcategory(DOC_TAXONOMY[c][0]);
                  setAutoMatched(false);
                }}
              >
                {CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>

            <label className="field">
              <span className="field-label">
                Document type<span className="req">*</span>
              </span>
              <select value={subcategory} onChange={(e) => setSubcategory(e.target.value)}>
                {DOC_TAXONOMY[category].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
          </div>

          {error && <span className="field-error">{error}</span>}

          <p className="field-hint" style={{ marginTop: -3 }}>
            The document is stored once and referenced everywhere it is needed. It arrives
            as <strong>Pending Review</strong> — uploading is not verifying.
          </p>
        </div>

        <footer
          className="row"
          style={{ gap: 9, padding: "12px 14px", borderTop: "1px solid var(--rule)" }}
        >
          <div className="spacer" />
          <button className="btn" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary" onClick={submit} disabled={!file}>
            Upload document
          </button>
        </footer>
      </div>
    </div>
  );
}
