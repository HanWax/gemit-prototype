"use client";

import type { ReactNode } from "react";
import { useRole } from "./role-context";
import type { FieldKey } from "@/lib/roles";
import type { DocStatus, TxStatus, VerificationStatus } from "@/lib/mock";

export type Tone = "good" | "review" | "attention" | "critical" | "inert" | "accent";

export function Pill({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <span className="pill" data-tone={tone}>
      {children}
    </span>
  );
}

export function statusTone(s: TxStatus): Tone {
  switch (s) {
    case "Compliance Ready":
      return "good";
    case "Under Review":
      return "review";
    case "Pending Information":
      return "attention";
    case "Draft":
    case "Submitted":
      return "inert";
    case "Closed":
    case "Archived":
      return "inert";
    default:
      return "inert";
  }
}

export function verificationTone(s: VerificationStatus): Tone {
  switch (s) {
    case "Verified":
      return "good";
    case "Pending Review":
    case "Submitted":
      return "review";
    case "Expired":
      return "attention";
    case "Rejected":
      return "critical";
    default:
      return "inert";
  }
}

export function docTone(s: DocStatus): Tone {
  switch (s) {
    case "Verified":
      return "good";
    case "Pending Review":
      return "review";
    case "Expired":
      return "attention";
    case "Rejected":
      return "critical";
    default:
      return "inert";
  }
}

export function riskTone(band: string | null): Tone {
  switch (band) {
    case "Low":
      return "good";
    case "Moderate":
      return "review";
    case "Elevated":
      return "attention";
    case "High":
      return "critical";
    default:
      return "inert";
  }
}

export function riskColor(band: string | null) {
  switch (band) {
    case "Low":
      return "var(--good)";
    case "Moderate":
      return "var(--review)";
    case "Elevated":
      return "var(--attention)";
    case "High":
      return "var(--critical)";
    default:
      return "var(--rule-strong)";
  }
}

export function Meter({ value, color }: { value: number; color: string }) {
  return (
    <span className="meter">
      <span className="meter-track">
        <span
          className="meter-fill"
          style={{ width: `${Math.max(2, value)}%`, background: color }}
        />
      </span>
      <span className="meter-val">{value}%</span>
    </span>
  );
}

export function Panel({
  title,
  action,
  children,
  flush,
}: {
  title: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  flush?: boolean;
}) {
  return (
    <section className="panel">
      <header className="panel-head">
        <span className="panel-title">{title}</span>
        {action}
      </header>
      <div className={flush ? "panel-body flush" : "panel-body"}>{children}</div>
    </section>
  );
}

export function DlRow({ k, v }: { k: string; v: ReactNode }) {
  return (
    <div className="dl-row">
      <span className="dl-key">{k}</span>
      <span className="dl-val">{v}</span>
    </div>
  );
}

/**
 * Renders children only when the active role may see the field.
 * Otherwise renders the redaction block — this is the visible
 * expression of PRD 6.4 Information Visibility / Chapter 19.
 */
export function Restricted({
  field,
  label,
  children,
}: {
  field: FieldKey;
  label: string;
  children: ReactNode;
}) {
  const { canSee, role } = useRole();
  if (canSee(field)) return <>{children}</>;
  return (
    <div className="masked">
      <LockIcon />
      <span>
        <span className="masked-title">{label} — restricted</span>
        Not visible to {role.label}. Access is governed by role, not by screen.
      </span>
    </div>
  );
}

export function LockIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" style={{ flex: "none", marginTop: 1 }}>
      <rect x="3.5" y="7" width="9" height="6.5" rx="1" stroke="currentColor" strokeWidth="1.2" />
      <path d="M5.5 7V5a2.5 2.5 0 015 0v2" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

export function SearchIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
      <circle cx="7" cy="7" r="4.4" stroke="currentColor" strokeWidth="1.3" />
      <path d="M10.4 10.4L14 14" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

export function SparkIcon() {
  return (
    <svg width="11" height="11" viewBox="0 0 16 16" fill="none">
      <path
        d="M8 1.5l1.6 4.3 4.4 1.6-4.4 1.6L8 13.3 6.4 9 2 7.4l4.4-1.6L8 1.5z"
        fill="currentColor"
      />
    </svg>
  );
}

export function Stepper({
  stages,
  current,
}: {
  stages: readonly string[];
  current: string;
}) {
  const idx = stages.indexOf(current);
  return (
    <div className="stepper">
      {stages.map((s, i) => (
        <div
          key={s}
          className="step"
          data-state={i < idx ? "done" : i === idx ? "current" : "todo"}
          title={s}
        >
          <span className="step-idx">{String(i + 1).padStart(2, "0")}</span>
          <span className="step-label">{s}</span>
        </div>
      ))}
    </div>
  );
}

export function MockNote({ children }: { children: ReactNode }) {
  return (
    <div className="banner" data-tone="accent" style={{ marginBottom: 16 }}>
      <SparkIcon />
      <span>{children}</span>
    </div>
  );
}
