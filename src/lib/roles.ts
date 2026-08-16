// Role & permission model — PRD Chapter 6 (User Roles, Responsibilities & Permission Model)
// Mock only: this mirrors the intended shape of the RBAC layer, it does not enforce anything.

export type RoleId =
  | "compliance_officer"
  | "trader"
  | "bank_reviewer"
  | "insurance_reviewer"
  | "laboratory"
  | "auditor"
  | "administrator";

export type Permission =
  // Transaction (PRD 6.3)
  | "transaction.create"
  | "transaction.read"
  | "transaction.update"
  | "transaction.archive"
  // Document
  | "document.upload"
  | "document.download"
  | "document.verify"
  | "document.reject"
  // Compliance
  | "compliance.review"
  | "compliance.approve"
  | "compliance.reject"
  | "compliance.escalate"
  // AI
  | "ai.request"
  | "ai.view_explanation"
  | "ai.view_confidence"
  | "ai.regenerate"
  // Passport
  | "passport.view"
  | "passport.generate"
  | "passport.export"
  | "passport.share"
  // Administration
  | "admin.users"
  | "admin.roles"
  | "admin.permissions"
  | "admin.configuration"
  // Audit
  | "audit.read"
  | "audit.export";

/** Field-level visibility keys — PRD 6.4 Information Visibility */
export type FieldKey =
  | "internal_compliance_notes"
  | "banking_comments"
  | "insurance_notes"
  | "financial_information"
  | "administrative_configuration"
  | "administrative_logs"
  | "counterparty_commercials"
  | "asset_details"
  | "risk_indicators";

export interface Role {
  id: RoleId;
  label: string;
  short: string;
  org: string;
  summary: string;
  permissions: Permission[];
  /** Fields this role may NOT see — drives the masking demo */
  denied: FieldKey[];
  /** Nav sections this role can reach */
  nav: string[];
}

export const ROLES: Record<RoleId, Role> = {
  compliance_officer: {
    id: "compliance_officer",
    label: "Compliance Officer",
    short: "CO",
    org: "Meridian Trade Compliance",
    summary:
      "Reviews transactions, examines evidence, approves or rejects compliance reviews, generates the Compliance Passport.",
    permissions: [
      "transaction.create",
      "transaction.read",
      "transaction.update",
      "transaction.archive",
      "document.upload",
      "document.download",
      "document.verify",
      "document.reject",
      "compliance.review",
      "compliance.approve",
      "compliance.reject",
      "compliance.escalate",
      "ai.request",
      "ai.view_explanation",
      "ai.view_confidence",
      "ai.regenerate",
      "passport.view",
      "passport.generate",
      "passport.export",
      "passport.share",
      "audit.read",
    ],
    denied: ["administrative_configuration"],
    nav: ["workspace", "transactions", "documents", "passports", "audit"],
  },
  trader: {
    id: "trader",
    label: "Trader",
    short: "TR",
    org: "Kestrel Stones N.V.",
    summary:
      "Creates transactions, uploads documents, responds to compliance requests. Cannot modify compliance decisions.",
    permissions: [
      "transaction.create",
      "transaction.read",
      "transaction.update",
      "document.upload",
      "document.download",
      "passport.view",
    ],
    denied: [
      "internal_compliance_notes",
      "banking_comments",
      "insurance_notes",
      "administrative_configuration",
      "administrative_logs",
      "risk_indicators",
    ],
    nav: ["workspace", "transactions", "documents"],
  },
  bank_reviewer: {
    id: "bank_reviewer",
    label: "Bank Reviewer",
    short: "BR",
    org: "Northbank Trade Finance",
    summary:
      "Reviews the Compliance Passport and funding readiness. Records funding decisions. Does not modify compliance data.",
    permissions: [
      "transaction.read",
      "document.download",
      "ai.view_explanation",
      "passport.view",
      "passport.export",
    ],
    denied: [
      "internal_compliance_notes",
      "insurance_notes",
      "administrative_configuration",
      "administrative_logs",
    ],
    nav: ["workspace", "transactions", "passports"],
  },
  insurance_reviewer: {
    id: "insurance_reviewer",
    label: "Insurance Reviewer",
    short: "IR",
    org: "Ardent Specialty Underwriting",
    summary:
      "Reviews asset information and risk indicators relevant to underwriting. Records insurance decisions.",
    permissions: [
      "transaction.read",
      "document.download",
      "ai.view_explanation",
      "passport.view",
    ],
    denied: [
      "banking_comments",
      "internal_compliance_notes",
      "administrative_logs",
      "administrative_configuration",
      "financial_information",
    ],
    nav: ["workspace", "transactions", "passports"],
  },
  laboratory: {
    id: "laboratory",
    label: "Laboratory Reviewer",
    short: "LB",
    org: "Antwerp Gemological Registry",
    summary:
      "Uploads inspection certificates and records verification results. Does not participate in compliance approval.",
    permissions: ["transaction.read", "document.upload", "document.download"],
    // PRD 6.4 gives laboratories a narrow "may view" list: asset details, uploaded
    // certificates and verification requests. Risk analysis is not on it.
    denied: [
      "financial_information",
      "banking_comments",
      "internal_compliance_notes",
      "insurance_notes",
      "administrative_logs",
      "administrative_configuration",
      "counterparty_commercials",
      "risk_indicators",
    ],
    nav: ["workspace", "transactions", "documents"],
  },
  auditor: {
    id: "auditor",
    label: "Auditor",
    short: "AU",
    org: "Internal Audit — Meridian",
    summary:
      "Reviews the complete audit history, historical Passports and AI explanations. Cannot modify transaction data.",
    permissions: [
      "transaction.read",
      "document.download",
      "ai.view_explanation",
      "ai.view_confidence",
      "passport.view",
      "passport.export",
      "audit.read",
      "audit.export",
    ],
    denied: ["administrative_configuration"],
    nav: ["workspace", "transactions", "documents", "passports", "audit"],
  },
  administrator: {
    id: "administrator",
    label: "System Administrator",
    short: "SA",
    org: "GEMIT Platform Operations",
    summary:
      "Manages users, permissions, configuration and integrations. Does not perform compliance reviews by default.",
    permissions: [
      "transaction.read",
      "admin.users",
      "admin.roles",
      "admin.permissions",
      "admin.configuration",
      "audit.read",
    ],
    denied: ["internal_compliance_notes", "banking_comments", "insurance_notes"],
    nav: ["workspace", "transactions", "audit", "admin"],
  },
};

export const ROLE_ORDER: RoleId[] = [
  "compliance_officer",
  "trader",
  "bank_reviewer",
  "insurance_reviewer",
  "laboratory",
  "auditor",
  "administrator",
];

export function can(role: Role, permission: Permission): boolean {
  return role.permissions.includes(permission);
}

export function canSee(role: Role, field: FieldKey): boolean {
  return !role.denied.includes(field);
}

/** Permission categories for the admin matrix view (PRD 6.3) */
export const PERMISSION_GROUPS: { label: string; items: Permission[] }[] = [
  {
    label: "Transaction",
    items: [
      "transaction.create",
      "transaction.read",
      "transaction.update",
      "transaction.archive",
    ],
  },
  {
    label: "Document",
    items: [
      "document.upload",
      "document.download",
      "document.verify",
      "document.reject",
    ],
  },
  {
    label: "Compliance",
    items: [
      "compliance.review",
      "compliance.approve",
      "compliance.reject",
      "compliance.escalate",
    ],
  },
  {
    label: "AI",
    items: ["ai.request", "ai.view_explanation", "ai.view_confidence", "ai.regenerate"],
  },
  {
    label: "Passport",
    items: ["passport.view", "passport.generate", "passport.export", "passport.share"],
  },
  {
    label: "Administration",
    items: ["admin.users", "admin.roles", "admin.permissions", "admin.configuration"],
  },
];
