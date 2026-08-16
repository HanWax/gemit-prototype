"use client";

import { useMemo, useSyncExternalStore } from "react";
import {
  AUDIT_EVENTS,
  DOCUMENTS,
  TRANSACTIONS,
  type AuditEvent,
  type DocCategory,
  type DocStatus,
  type DocumentRecord,
  type TimelineEvent,
  type Transaction,
} from "./mock";

const KEY = "gemit.demo";
const EVENT = "gemit:demo";

export interface DemoState {
  /** Transactions created through the wizard. */
  transactions: Transaction[];
  /** Documents uploaded through the upload dialog. */
  uploads: DocumentRecord[];
  /** Status changes applied to any document, seed or uploaded. */
  docStatus: Record<string, DocStatus>;
  /** Extra timeline events, keyed by transaction id. */
  timeline: Record<string, TimelineEvent[]>;
  /** Extra audit events, newest first. */
  audit: AuditEvent[];
}

const EMPTY: DemoState = {
  transactions: [],
  uploads: [],
  docStatus: {},
  timeline: {},
  audit: [],
};

// getSnapshot must return a stable reference or React re-renders forever,
// so the parsed value is cached against the raw string it came from.
let cachedRaw: string | null = null;
let cachedVal: DemoState = EMPTY;

function read(): DemoState {
  const raw = window.localStorage.getItem(KEY) ?? "";
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    try {
      cachedVal = raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY;
    } catch {
      cachedVal = EMPTY;
    }
  }
  return cachedVal;
}

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function update(fn: (s: DemoState) => DemoState) {
  const next = fn(read());
  window.localStorage.setItem(KEY, JSON.stringify(next));
  window.dispatchEvent(new Event(EVENT));
}

export function useDemoState(): DemoState {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

// ————————————————————————————————————————————————
// Readiness — PRD 7.7
// ————————————————————————————————————————————————

/**
 * Transaction Readiness Score™ weights.
 * Deliberately Foundation-only: this measures how complete the file is, never how
 * risky it is. The Risk Engine (Build 5) enriches it later; it does not replace it.
 *
 * These weights are a proposal, not something the PRD specifies. They are the one
 * genuinely open product decision in this prototype.
 */
export const READINESS_WEIGHTS = {
  participants: 20,
  asset: 15,
  documents: 25,
  identity: 20,
  assetVerification: 20,
} as const;

export function computeReadiness(tx: Transaction, docs: DocumentRecord[]): number {
  let score = 0;

  const hasSeller = tx.participants.some((p) => p.role === "Seller");
  const hasBuyer = tx.participants.some((p) => p.role === "Buyer");
  if (hasSeller && hasBuyer) score += READINESS_WEIGHTS.participants;

  if (tx.assets.length > 0) score += READINESS_WEIGHTS.asset;

  // Documents earn credit for being present, and more for being verified.
  const present = docs.filter((d) => d.status !== "Rejected" && d.status !== "Superseded");
  const verified = present.filter((d) => d.status === "Verified");
  if (present.length > 0) {
    const presence = Math.min(READINESS_WEIGHTS.documents * 0.6, present.length * 5);
    const confirmed = Math.min(READINESS_WEIGHTS.documents * 0.4, verified.length * 4);
    score += Math.round(presence + confirmed);
  }

  const principals = tx.participants.filter((p) => p.role === "Seller" || p.role === "Buyer");
  if (principals.length > 0) {
    const ok = principals.filter((p) => p.kyc === "Verified" && p.kyb === "Verified");
    score += Math.round((ok.length / principals.length) * READINESS_WEIGHTS.identity);
  }

  if (tx.assets.some((a) => a.verification === "Verified")) {
    score += READINESS_WEIGHTS.assetVerification;
  }

  return Math.min(100, score);
}

/**
 * Seed transactions keep their authored baseline so the sample narratives stay
 * coherent (GEM-2026-0847 is a 78% story, not a formula output). Transactions
 * created in this browser are computed from scratch. Either way, uploading and
 * verifying documents moves the number.
 */
function liveReadiness(tx: Transaction, docs: DocumentRecord[], uploads: DocumentRecord[]): number {
  const mine = uploads.filter((d) => d.transactionId === tx.id);
  if (tx.auditSeed) return computeReadiness(tx, docs);

  const added = mine.filter((d) => d.status !== "Rejected" && d.status !== "Superseded");
  const verifiedNow = docs.filter((d) => d.status === "Verified").length;
  const verifiedAtSeed = DOCUMENTS.filter(
    (d) => d.transactionId === tx.id && d.status === "Verified",
  ).length;

  const uploadBonus = Math.min(12, added.length * 4);
  const verifyBonus = Math.min(10, Math.max(0, verifiedNow - verifiedAtSeed) * 5);
  return Math.min(100, tx.readiness + uploadBonus + verifyBonus);
}

/**
 * An outstanding item is cleared only by a *verified* document of that kind.
 * Uploading is not satisfying the requirement — PRD 5.11 Rule 7: only verified
 * information contributes fully to compliance intelligence.
 */
function remainingMissing(tx: Transaction, docs: DocumentRecord[]): string[] {
  const verified = docs.filter((d) => d.status === "Verified");
  return tx.missingItems.filter(
    (item) => !verified.some((d) => item.toLowerCase().includes(d.subcategory.toLowerCase())),
  );
}

// ————————————————————————————————————————————————
// Selectors
// ————————————————————————————————————————————————

function applyStatus(doc: DocumentRecord, overrides: Record<string, DocStatus>): DocumentRecord {
  const status = overrides[doc.id];
  return status && status !== doc.status ? { ...doc, status } : doc;
}

export function useDocuments(): DocumentRecord[] {
  const state = useDemoState();
  return useMemo(
    () =>
      [...state.uploads, ...DOCUMENTS].map((d) => applyStatus(d, state.docStatus)),
    [state.uploads, state.docStatus],
  );
}

export function useDocumentsFor(txId: string): DocumentRecord[] {
  const docs = useDocuments();
  return useMemo(() => docs.filter((d) => d.transactionId === txId), [docs, txId]);
}

export function useDocument(id: string): DocumentRecord | undefined {
  return useDocuments().find((d) => d.id === id);
}

/** Seed data plus anything created here, with live readiness and timelines. */
export function useTransactions(): Transaction[] {
  const state = useDemoState();
  const docs = useDocuments();

  return useMemo(() => {
    const all = [...state.transactions, ...TRANSACTIONS];
    return all.map((tx) => {
      const txDocs = docs.filter((d) => d.transactionId === tx.id);
      const extra = state.timeline[tx.id] ?? [];
      return {
        ...tx,
        readiness: liveReadiness(tx, txDocs, state.uploads),
        missingItems: remainingMissing(tx, txDocs),
        timeline: [...tx.timeline, ...extra],
      };
    });
  }, [state.transactions, state.timeline, state.uploads, docs]);
}

export function useTransaction(id: string): Transaction | undefined {
  return useTransactions().find((t) => t.id === id);
}

export function useAuditEvents(): AuditEvent[] {
  const state = useDemoState();
  return useMemo(() => {
    const seeded = state.transactions.flatMap((t) => t.auditSeed ?? []);
    return [...state.audit, ...seeded, ...AUDIT_EVENTS];
  }, [state.audit, state.transactions]);
}

// ————————————————————————————————————————————————
// Mutations — every one writes an audit event (PRD 5.11 Rule 5)
// ————————————————————————————————————————————————

export function addTransaction(tx: Transaction) {
  update((s) => ({ ...s, transactions: [tx, ...s.transactions] }));
}

export interface UploadInput {
  transactionId: string;
  name: string;
  sizeKb: number;
  category: DocCategory;
  subcategory: string;
  relatedParticipant?: string;
  actor: string;
  role: string;
}

export function uploadDocument(input: UploadInput): DocumentRecord {
  const stamp = nowStamp();
  const state = read();

  // Re-uploading the same kind of document for the same participant supersedes
  // the previous version rather than creating a duplicate — PRD 9.10.
  const existing = [...state.uploads, ...DOCUMENTS].find(
    (d) =>
      d.transactionId === input.transactionId &&
      d.subcategory === input.subcategory &&
      d.relatedParticipant === input.relatedParticipant &&
      (state.docStatus[d.id] ?? d.status) !== "Superseded",
  );

  const version = existing ? existing.version + 1 : 1;
  const id = `DOC-U${String(Date.now()).slice(-6)}`;

  const doc: DocumentRecord = {
    id,
    name: input.name,
    category: input.category,
    subcategory: input.subcategory,
    transactionId: input.transactionId,
    relatedParticipant: input.relatedParticipant,
    uploadedBy: input.actor,
    uploadedAt: today(),
    version,
    status: "Pending Review",
    sizeKb: input.sizeKb,
    aiSummary: "",
    aiFlags: [],
    versions: [
      ...(existing?.versions ?? []),
      {
        version,
        date: today(),
        by: input.actor,
        reason: existing ? "Replacement uploaded" : "Initial upload",
        status: "Pending Review",
      },
    ],
  };

  update((s) => ({
    ...s,
    uploads: [doc, ...s.uploads],
    docStatus: existing ? { ...s.docStatus, [existing.id]: "Superseded" } : s.docStatus,
    timeline: {
      ...s.timeline,
      [input.transactionId]: [
        ...(s.timeline[input.transactionId] ?? []),
        {
          id: `tl-${id}`,
          at: stamp,
          label: `${input.subcategory} Uploaded${version > 1 ? ` — v${version}` : ""}`,
          actor: input.actor,
          kind: "user",
          detail:
            version > 1
              ? `Supersedes version ${version - 1}. The previous version stays in history and cannot be deleted.`
              : "Awaiting review. An uploaded document is not verified information until an authorised user confirms it.",
        },
      ],
    },
    audit: [
      {
        id: `AE-${id}`,
        at: stamp,
        actor: input.actor,
        role: input.role,
        action: `Document uploaded — ${id}${version > 1 ? ` (v${version})` : ""}`,
        entity: "Document",
        transactionId: input.transactionId,
        ip: "127.0.0.1",
      },
      ...s.audit,
    ],
  }));

  return doc;
}

export function setDocumentStatus(
  doc: DocumentRecord,
  status: DocStatus,
  actor: string,
  role: string,
) {
  const stamp = nowStamp();
  update((s) => ({
    ...s,
    docStatus: { ...s.docStatus, [doc.id]: status },
    timeline: {
      ...s.timeline,
      [doc.transactionId]: [
        ...(s.timeline[doc.transactionId] ?? []),
        {
          id: `tl-${doc.id}-${status}-${stamp}`,
          at: stamp,
          label: `${doc.subcategory} ${status}`,
          actor,
          kind: "verification",
        },
      ],
    },
    audit: [
      {
        id: `AE-${doc.id}-${Date.now().toString().slice(-5)}`,
        at: stamp,
        actor,
        role,
        action: `Document ${status.toLowerCase()} — ${doc.id}`,
        entity: "Document",
        transactionId: doc.transactionId,
        ip: "127.0.0.1",
      },
      ...s.audit,
    ],
  }));
}

export function resetDemo() {
  window.localStorage.removeItem(KEY);
  cachedRaw = null;
  cachedVal = EMPTY;
  window.dispatchEvent(new Event(EVENT));
}

// ————————————————————————————————————————————————
// Helpers
// ————————————————————————————————————————————————

export function nextReference(existing: Transaction[]) {
  const year = new Date().getFullYear();
  const nums = existing
    .map((t) => Number(t.reference.split("-").pop()))
    .filter((n) => Number.isFinite(n));
  const next = (nums.length ? Math.max(...nums) : 800) + 1;
  return {
    reference: `GEM-${year}-${String(next).padStart(4, "0")}`,
    id: `tx-${String(next).padStart(4, "0")}`,
  };
}

export function today() {
  return new Date().toISOString().slice(0, 10);
}

export function nowStamp() {
  const d = new Date();
  return `${d.toISOString().slice(0, 10)} ${d.toTimeString().slice(0, 8)}`;
}

/**
 * Filename-based category suggestion. This is a deliberate placeholder for the
 * Document Intelligence service — a keyword match, not a classifier. It is
 * labelled as such wherever it appears.
 */
const CLASSIFIERS: [RegExp, DocCategory, string][] = [
  [/kimberley/i, "Trade", "Kimberley Process Certificate"],
  [/passport/i, "Identity", "Passport"],
  [/beneficial|ubo|ownership/i, "Corporate", "Beneficial Ownership Declaration"],
  [/incorporat/i, "Corporate", "Certificate of Incorporation"],
  [/tax/i, "Corporate", "Tax Registration"],
  [/articles/i, "Corporate", "Articles of Association"],
  [/registration|registry/i, "Corporate", "Company Registration"],
  [/export/i, "Trade", "Export Licence"],
  [/import/i, "Trade", "Import Licence"],
  [/lading|bol\b/i, "Trade", "Bill of Lading"],
  [/packing/i, "Trade", "Packing List"],
  [/invoice/i, "Trade", "Commercial Invoice"],
  [/agreement|contract/i, "Trade", "Purchase Agreement"],
  [/appraisal|valuation/i, "Asset", "Appraisal Report"],
  [/lab|report|grading/i, "Asset", "Laboratory Report"],
  [/cert/i, "Asset", "Gemological Certificate"],
  [/policy|insur|cover/i, "Insurance", "Insurance Certificate"],
  [/licen[cs]e/i, "Trade", "Export Licence"],
  [/national|driver/i, "Identity", "National ID"],
];

export function suggestClassification(filename: string): {
  category: DocCategory;
  subcategory: string;
  matched: boolean;
} {
  for (const [re, category, subcategory] of CLASSIFIERS) {
    if (re.test(filename)) return { category, subcategory, matched: true };
  }
  return { category: "Compliance", subcategory: "Internal Review Notes", matched: false };
}

export const DOC_TAXONOMY: Record<DocCategory, string[]> = {
  Identity: ["Passport", "National ID", "Driver Licence", "Proof of Address"],
  Corporate: [
    "Certificate of Incorporation",
    "Company Registration",
    "Articles of Association",
    "Beneficial Ownership Declaration",
    "Tax Registration",
  ],
  Asset: [
    "Gemological Certificate",
    "Laboratory Report",
    "Asset Photos",
    "Asset Ownership Declaration",
    "Appraisal Report",
  ],
  Trade: [
    "Commercial Invoice",
    "Purchase Agreement",
    "Bill of Lading",
    "Packing List",
    "Export Licence",
    "Import Licence",
    "Kimberley Process Certificate",
  ],
  Insurance: ["Insurance Policy", "Insurance Certificate", "Coverage Confirmation"],
  Compliance: ["KYC Forms", "KYB Forms", "Risk Assessments", "Internal Review Notes"],
};
