// Mock dataset for the GEMIT AI Compliance Intelligence Platform walkthrough.
// All organisations, people, certificates and reference numbers are fictional.

export type TxStatus =
  | "Draft"
  | "Submitted"
  | "Under Review"
  | "Pending Information"
  | "Compliance Ready"
  | "Closed"
  | "Archived";

export type LifecycleStage =
  | "Created"
  | "Participants Added"
  | "Documents Uploaded"
  | "Identity Verification"
  | "Business Verification"
  | "Asset Verification"
  | "Compliance Intelligence Organized"
  | "AI Analysis"
  | "Risk Assessment"
  | "Compliance Review"
  | "Passport Generated"
  | "Archived";

export const LIFECYCLE_STAGES: LifecycleStage[] = [
  "Created",
  "Participants Added",
  "Documents Uploaded",
  "Identity Verification",
  "Business Verification",
  "Asset Verification",
  "Compliance Intelligence Organized",
  "AI Analysis",
  "Risk Assessment",
  "Compliance Review",
  "Passport Generated",
  "Archived",
];

export const TX_STATUSES: TxStatus[] = [
  "Draft",
  "Submitted",
  "Under Review",
  "Pending Information",
  "Compliance Ready",
  "Closed",
  "Archived",
];

export type VerificationStatus =
  | "Not Submitted"
  | "Submitted"
  | "Pending Review"
  | "Verified"
  | "Rejected"
  | "Expired";

export type DocStatus =
  | "Not Reviewed"
  | "Pending Review"
  | "Verified"
  | "Rejected"
  | "Expired"
  | "Superseded";

export type DocCategory =
  | "Identity"
  | "Corporate"
  | "Asset"
  | "Trade"
  | "Insurance"
  | "Compliance";

export type ParticipantRole =
  | "Seller"
  | "Buyer"
  | "Intermediary"
  | "Financial Institution"
  | "Insurance Company"
  | "Logistics Provider"
  | "Laboratory";

export interface Participant {
  id: string;
  name: string;
  role: ParticipantRole;
  country: string;
  registration: string;
  kyc: VerificationStatus;
  kyb: VerificationStatus;
  ubo: VerificationStatus;
  identityScore: number | null;
}

export interface DocumentRecord {
  id: string;
  name: string;
  category: DocCategory;
  subcategory: string;
  transactionId: string;
  relatedParticipant?: string;
  relatedAsset?: string;
  uploadedBy: string;
  uploadedAt: string;
  version: number;
  status: DocStatus;
  expires?: string;
  sizeKb: number;
  aiSummary: string;
  aiFlags: string[];
  versions: { version: number; date: string; by: string; reason: string; status: DocStatus }[];
}

export interface TimelineEvent {
  id: string;
  at: string;
  label: string;
  actor: string;
  kind: "system" | "user" | "ai" | "verification" | "passport";
  detail?: string;
}

export interface AuditEvent {
  id: string;
  at: string;
  actor: string;
  role: string;
  action: string;
  entity: string;
  transactionId?: string;
  ip: string;
}

export interface Asset {
  id: string;
  type: string;
  description: string;
  quantity: number;
  weightCt: number;
  estimatedValue: number;
  currency: string;
  origin: string;
  destination: string;
  certificate?: string;
  certificateIssuer?: string;
  verification: VerificationStatus;
}

export interface Transaction {
  id: string;
  reference: string;
  counterparty: string;
  assetType: string;
  status: TxStatus;
  stage: LifecycleStage;
  riskScore: number | null;
  riskBand: "Low" | "Moderate" | "Elevated" | "High" | null;
  readiness: number;
  reviewer: string;
  value: number;
  currency: string;
  origin: string;
  destination: string;
  createdAt: string;
  updatedAt: string;
  aiRecommendation: string;
  aiConfidence: "Low" | "Moderate" | "High";
  participants: Participant[];
  assets: Asset[];
  timeline: TimelineEvent[];
  internalNotes: { by: string; at: string; text: string }[];
  bankingComments: { by: string; at: string; text: string }[];
  insuranceNotes: { by: string; at: string; text: string }[];
  riskFactors: { factor: string; contribution: number; direction: "raises" | "lowers"; evidence: string }[];
  missingItems: string[];
  passportIssued: boolean;
  passportVersion: number;
  /** Audit events generated at creation time — only set on wizard-created transactions. */
  auditSeed?: AuditEvent[];
}

const NOW = "2026-07-26";

export const TRANSACTIONS: Transaction[] = [
  {
    id: "tx-0847",
    reference: "GEM-2026-0847",
    counterparty: "Kestrel Stones N.V.",
    assetType: "Polished Diamond",
    status: "Under Review",
    stage: "Risk Assessment",
    riskScore: 62,
    riskBand: "Elevated",
    readiness: 78,
    reviewer: "D. Okonkwo",
    value: 2_480_000,
    currency: "USD",
    origin: "Botswana",
    destination: "Belgium",
    createdAt: "2026-07-11",
    updatedAt: "2026-07-25",
    aiRecommendation: "Request beneficial ownership declaration before approval",
    aiConfidence: "Moderate",
    passportIssued: false,
    passportVersion: 0,
    participants: [
      {
        id: "p-1",
        name: "Kestrel Stones N.V.",
        role: "Seller",
        country: "Belgium",
        registration: "BE-0447-199-2",
        kyc: "Verified",
        kyb: "Verified",
        ubo: "Pending Review",
        identityScore: 84,
      },
      {
        id: "p-2",
        name: "Halcyon Jewellery Group Ltd",
        role: "Buyer",
        country: "United Kingdom",
        registration: "UK-11249083",
        kyc: "Verified",
        kyb: "Verified",
        ubo: "Verified",
        identityScore: 92,
      },
      {
        id: "p-3",
        name: "Northbank Trade Finance",
        role: "Financial Institution",
        country: "Netherlands",
        registration: "NL-8823-114",
        kyc: "Verified",
        kyb: "Verified",
        ubo: "Verified",
        identityScore: 97,
      },
      {
        id: "p-4",
        name: "Antwerp Gemological Registry",
        role: "Laboratory",
        country: "Belgium",
        registration: "BE-LAB-0042",
        kyc: "Verified",
        kyb: "Verified",
        ubo: "Not Submitted",
        identityScore: 95,
      },
    ],
    assets: [
      {
        id: "a-1",
        type: "Polished Diamond",
        description: "Round brilliant, D colour, VVS1",
        quantity: 1,
        weightCt: 8.42,
        estimatedValue: 2_480_000,
        currency: "USD",
        origin: "Botswana",
        destination: "Belgium",
        certificate: "AGR-4471-88210",
        certificateIssuer: "Antwerp Gemological Registry",
        verification: "Verified",
      },
    ],
    riskFactors: [
      {
        factor: "Beneficial ownership incomplete",
        contribution: 18,
        direction: "raises",
        evidence: "UBO declaration for Kestrel Stones N.V. pending review since 18 Jul",
      },
      {
        factor: "Origin jurisdiction — enhanced due diligence",
        contribution: 12,
        direction: "raises",
        evidence: "Country of origin flagged for enhanced documentation requirements",
      },
      {
        factor: "Transaction value above threshold",
        contribution: 9,
        direction: "raises",
        evidence: "Declared value USD 2.48M exceeds the USD 1M enhanced-review threshold",
      },
      {
        factor: "Asset certificate verified by accredited laboratory",
        contribution: 14,
        direction: "lowers",
        evidence: "Certificate AGR-4471-88210 confirmed against issuing registry",
      },
      {
        factor: "Buyer verification complete",
        contribution: 11,
        direction: "lowers",
        evidence: "Halcyon Jewellery Group Ltd — KYC, KYB and UBO all verified",
      },
    ],
    missingItems: [
      "Beneficial Ownership Declaration — Kestrel Stones N.V.",
      "Export Licence — Botswana",
      "Insurance Certificate — in transit coverage",
    ],
    internalNotes: [
      {
        by: "D. Okonkwo",
        at: "2026-07-24",
        text: "Seller UBO chain resolves through two holding entities. Requested the full ownership declaration on 18 Jul; second reminder sent. Do not progress to Compliance Review until received.",
      },
      {
        by: "A. Ferreira",
        at: "2026-07-21",
        text: "Laboratory certificate matched against registry directly — no discrepancy. Asset verification can be treated as settled.",
      },
    ],
    bankingComments: [
      {
        by: "M. Lindqvist — Northbank",
        at: "2026-07-25",
        text: "Funding readiness contingent on Passport issuance. Facility provisionally reserved to 15 Aug.",
      },
    ],
    insuranceNotes: [
      {
        by: "S. Raymond — Ardent",
        at: "2026-07-23",
        text: "In-transit cover quotable once destination logistics provider is named on the transaction.",
      },
    ],
    timeline: [
      { id: "t1", at: "2026-07-11 09:14", label: "Transaction Created", actor: "R. Adeyemi", kind: "system" },
      { id: "t2", at: "2026-07-11 09:22", label: "Seller Added — Kestrel Stones N.V.", actor: "R. Adeyemi", kind: "user" },
      { id: "t3", at: "2026-07-11 09:24", label: "Buyer Added — Halcyon Jewellery Group Ltd", actor: "R. Adeyemi", kind: "user" },
      { id: "t4", at: "2026-07-12 14:03", label: "Commercial Invoice Uploaded", actor: "R. Adeyemi", kind: "user" },
      { id: "t5", at: "2026-07-14 11:47", label: "Gemological Certificate Uploaded", actor: "Antwerp Gemological Registry", kind: "user" },
      { id: "t6", at: "2026-07-14 11:52", label: "Document Intelligence — certificate parsed, 12 fields extracted", actor: "AI Service", kind: "ai", detail: "Carat, colour, clarity and cut matched against the declared asset record. No inconsistency detected." },
      { id: "t7", at: "2026-07-16 08:30", label: "Identity Verification Completed — Buyer", actor: "Identity Engine", kind: "verification" },
      { id: "t8", at: "2026-07-18 10:05", label: "Business Verification Completed — Seller", actor: "Identity Engine", kind: "verification" },
      { id: "t9", at: "2026-07-18 10:06", label: "Beneficial Ownership Declaration Requested", actor: "D. Okonkwo", kind: "user", detail: "Ownership chain resolves through two intermediate holding entities; full declaration required before compliance review." },
      { id: "t10", at: "2026-07-21 16:22", label: "Asset Verification Completed", actor: "Antwerp Gemological Registry", kind: "verification" },
      { id: "t11", at: "2026-07-25 07:41", label: "Risk Assessment Updated — 62 (Elevated)", actor: "Risk Engine", kind: "ai", detail: "Score raised from 54 following expiry of the seller's tax registration document." },
      { id: "t12", at: "2026-07-25 07:41", label: "AI Recommendation Generated", actor: "AI Service", kind: "ai", detail: "Request beneficial ownership declaration before approval. Confidence: Moderate." },
    ],
  },
  {
    id: "tx-0851",
    reference: "GEM-2026-0851",
    counterparty: "Solstice Gem Trading FZE",
    assetType: "Rough Diamond",
    status: "Pending Information",
    stage: "Documents Uploaded",
    riskScore: 74,
    riskBand: "High",
    readiness: 41,
    reviewer: "A. Ferreira",
    value: 5_120_000,
    currency: "USD",
    origin: "Angola",
    destination: "United Arab Emirates",
    createdAt: "2026-07-15",
    updatedAt: "2026-07-26",
    aiRecommendation: "Escalate — three mandatory documents missing and origin requires enhanced diligence",
    aiConfidence: "High",
    passportIssued: false,
    passportVersion: 0,
    participants: [
      { id: "p-5", name: "Solstice Gem Trading FZE", role: "Seller", country: "United Arab Emirates", registration: "AE-FZE-99210", kyc: "Pending Review", kyb: "Submitted", ubo: "Not Submitted", identityScore: 38 },
      { id: "p-6", name: "Verdant Holdings S.A.", role: "Buyer", country: "Switzerland", registration: "CH-4402-118", kyc: "Verified", kyb: "Verified", ubo: "Pending Review", identityScore: 71 },
    ],
    assets: [
      { id: "a-2", type: "Rough Diamond", description: "Parcel, mixed sizes, industrial and gem quality", quantity: 214, weightCt: 1840.5, estimatedValue: 5_120_000, currency: "USD", origin: "Angola", destination: "United Arab Emirates", verification: "Not Submitted" },
    ],
    riskFactors: [
      { factor: "Seller identity verification incomplete", contribution: 24, direction: "raises", evidence: "KYC pending review; UBO not submitted" },
      { factor: "No asset certificate on file", contribution: 19, direction: "raises", evidence: "Asset verification status: Not Submitted" },
      { factor: "Origin jurisdiction — enhanced due diligence", contribution: 16, direction: "raises", evidence: "Country of origin flagged for enhanced documentation requirements" },
      { factor: "Buyer entity fully verified", contribution: 8, direction: "lowers", evidence: "Verdant Holdings S.A. — KYC and KYB verified" },
    ],
    missingItems: [
      "Kimberley Process Certificate",
      "Beneficial Ownership Declaration — Solstice Gem Trading FZE",
      "Laboratory Report — parcel assay",
      "Export Licence — Angola",
    ],
    internalNotes: [
      { by: "A. Ferreira", at: "2026-07-26", text: "Recommending escalation. Seller has not responded to two document requests in eleven days. Do not progress until the Kimberley Process certificate is on file." },
    ],
    bankingComments: [],
    insuranceNotes: [
      { by: "S. Raymond — Ardent", at: "2026-07-24", text: "Cannot quote without an assay report. Holding." },
    ],
    timeline: [
      { id: "t1", at: "2026-07-15 13:02", label: "Transaction Created", actor: "T. Bakker", kind: "system" },
      { id: "t2", at: "2026-07-15 13:10", label: "Participants Added", actor: "T. Bakker", kind: "user" },
      { id: "t3", at: "2026-07-17 09:55", label: "Commercial Invoice Uploaded", actor: "T. Bakker", kind: "user" },
      { id: "t4", at: "2026-07-19 11:20", label: "Document Request Sent — Kimberley Process Certificate", actor: "A. Ferreira", kind: "user" },
      { id: "t5", at: "2026-07-24 08:15", label: "Document Request Reminder Sent", actor: "System", kind: "system" },
      { id: "t6", at: "2026-07-26 06:30", label: "Risk Assessment Updated — 74 (High)", actor: "Risk Engine", kind: "ai", detail: "Score raised on continued absence of mandatory origin documentation." },
    ],
  },
  {
    id: "tx-0839",
    reference: "GEM-2026-0839",
    counterparty: "Halcyon Jewellery Group Ltd",
    assetType: "Coloured Gemstone",
    status: "Compliance Ready",
    stage: "Passport Generated",
    riskScore: 22,
    riskBand: "Low",
    readiness: 100,
    reviewer: "D. Okonkwo",
    value: 860_000,
    currency: "GBP",
    origin: "Sri Lanka",
    destination: "United Kingdom",
    createdAt: "2026-06-28",
    updatedAt: "2026-07-22",
    aiRecommendation: "No outstanding compliance actions — Passport current",
    aiConfidence: "High",
    passportIssued: true,
    passportVersion: 3,
    participants: [
      { id: "p-7", name: "Ceylon Sapphire Exports (Pvt) Ltd", role: "Seller", country: "Sri Lanka", registration: "LK-PV-88231", kyc: "Verified", kyb: "Verified", ubo: "Verified", identityScore: 89 },
      { id: "p-8", name: "Halcyon Jewellery Group Ltd", role: "Buyer", country: "United Kingdom", registration: "UK-11249083", kyc: "Verified", kyb: "Verified", ubo: "Verified", identityScore: 92 },
      { id: "p-9", name: "Ardent Specialty Underwriting", role: "Insurance Company", country: "United Kingdom", registration: "UK-INS-3391", kyc: "Verified", kyb: "Verified", ubo: "Verified", identityScore: 96 },
      { id: "p-10", name: "Meridian Gem Laboratory", role: "Laboratory", country: "United Kingdom", registration: "UK-LAB-0771", kyc: "Verified", kyb: "Verified", ubo: "Verified", identityScore: 94 },
    ],
    assets: [
      { id: "a-3", type: "Coloured Gemstone", description: "Ceylon sapphire, cushion cut, unheated", quantity: 4, weightCt: 31.7, estimatedValue: 860_000, currency: "GBP", origin: "Sri Lanka", destination: "United Kingdom", certificate: "MGL-2026-11902", certificateIssuer: "Meridian Gem Laboratory", verification: "Verified" },
    ],
    riskFactors: [
      { factor: "All participants fully verified", contribution: 21, direction: "lowers", evidence: "KYC, KYB and UBO verified for all four participants" },
      { factor: "Asset certificate verified", contribution: 16, direction: "lowers", evidence: "Certificate MGL-2026-11902 confirmed with issuing laboratory" },
      { factor: "Insurance cover confirmed", contribution: 9, direction: "lowers", evidence: "Policy certificate on file, valid to 2027-03-31" },
      { factor: "Established counterparty relationship", contribution: 7, direction: "lowers", evidence: "Fourth completed transaction with this buyer in 18 months" },
    ],
    missingItems: [],
    internalNotes: [
      { by: "D. Okonkwo", at: "2026-07-22", text: "Clean file. Passport reissued at v3 after the insurance certificate was refreshed. Nothing outstanding." },
    ],
    bankingComments: [
      { by: "M. Lindqvist — Northbank", at: "2026-07-22", text: "Passport reviewed, funding released." },
    ],
    insuranceNotes: [
      { by: "S. Raymond — Ardent", at: "2026-07-20", text: "Cover bound. Certificate uploaded to the transaction." },
    ],
    timeline: [
      { id: "t1", at: "2026-06-28 10:00", label: "Transaction Created", actor: "R. Adeyemi", kind: "system" },
      { id: "t2", at: "2026-07-02 15:31", label: "All Participants Verified", actor: "Identity Engine", kind: "verification" },
      { id: "t3", at: "2026-07-09 09:12", label: "Asset Verification Completed", actor: "Meridian Gem Laboratory", kind: "verification" },
      { id: "t4", at: "2026-07-15 12:44", label: "Compliance Review Approved", actor: "D. Okonkwo", kind: "user" },
      { id: "t5", at: "2026-07-15 12:44", label: "Compliance Passport Generated — v1", actor: "System", kind: "passport" },
      { id: "t6", at: "2026-07-20 09:03", label: "Insurance Certificate Uploaded", actor: "Ardent Specialty Underwriting", kind: "user" },
      { id: "t7", at: "2026-07-22 08:15", label: "Compliance Passport Regenerated — v3", actor: "System", kind: "passport", detail: "Regenerated automatically following refresh of the insurance certificate." },
    ],
  },
  {
    id: "tx-0855",
    reference: "GEM-2026-0855",
    counterparty: "Aurora Minerals Pty",
    assetType: "Rough Diamond",
    status: "Submitted",
    stage: "Participants Added",
    riskScore: null,
    riskBand: null,
    readiness: 22,
    reviewer: "Unassigned",
    value: 1_140_000,
    currency: "AUD",
    origin: "Australia",
    destination: "India",
    createdAt: "2026-07-24",
    updatedAt: "2026-07-25",
    aiRecommendation: "Awaiting documentation — analysis not yet available",
    aiConfidence: "Low",
    passportIssued: false,
    passportVersion: 0,
    participants: [
      { id: "p-11", name: "Aurora Minerals Pty", role: "Seller", country: "Australia", registration: "AU-ACN-661209", kyc: "Submitted", kyb: "Not Submitted", ubo: "Not Submitted", identityScore: null },
      { id: "p-12", name: "Surat Polishing Works", role: "Buyer", country: "India", registration: "IN-GJ-448120", kyc: "Not Submitted", kyb: "Not Submitted", ubo: "Not Submitted", identityScore: null },
    ],
    assets: [
      { id: "a-4", type: "Rough Diamond", description: "Parcel, gem quality", quantity: 96, weightCt: 640.2, estimatedValue: 1_140_000, currency: "AUD", origin: "Australia", destination: "India", verification: "Not Submitted" },
    ],
    riskFactors: [],
    missingItems: [
      "Certificate of Incorporation — Aurora Minerals Pty",
      "Identity documents — both participants",
      "Commercial Invoice",
      "Kimberley Process Certificate",
    ],
    internalNotes: [],
    bankingComments: [],
    insuranceNotes: [],
    timeline: [
      { id: "t1", at: "2026-07-24 16:40", label: "Transaction Created", actor: "T. Bakker", kind: "system" },
      { id: "t2", at: "2026-07-25 09:02", label: "Participants Added", actor: "T. Bakker", kind: "user" },
    ],
  },
  {
    id: "tx-0842",
    reference: "GEM-2026-0842",
    counterparty: "Rheingold Edelstein GmbH",
    assetType: "Polished Diamond",
    status: "Under Review",
    stage: "Compliance Review",
    riskScore: 44,
    riskBand: "Moderate",
    readiness: 91,
    reviewer: "A. Ferreira",
    value: 3_310_000,
    currency: "EUR",
    origin: "South Africa",
    destination: "Germany",
    createdAt: "2026-07-04",
    updatedAt: "2026-07-24",
    aiRecommendation: "Ready for approval — one document expires within 14 days",
    aiConfidence: "High",
    passportIssued: false,
    passportVersion: 0,
    participants: [
      { id: "p-13", name: "Cape Reef Diamond Co.", role: "Seller", country: "South Africa", registration: "ZA-2019-448120", kyc: "Verified", kyb: "Verified", ubo: "Verified", identityScore: 88 },
      { id: "p-14", name: "Rheingold Edelstein GmbH", role: "Buyer", country: "Germany", registration: "DE-HRB-229041", kyc: "Verified", kyb: "Verified", ubo: "Verified", identityScore: 90 },
      { id: "p-15", name: "Continental Freight Secure", role: "Logistics Provider", country: "Germany", registration: "DE-HRB-771203", kyc: "Verified", kyb: "Verified", ubo: "Not Submitted", identityScore: 79 },
    ],
    assets: [
      { id: "a-5", type: "Polished Diamond", description: "Emerald cut, F colour, VS2", quantity: 3, weightCt: 14.9, estimatedValue: 3_310_000, currency: "EUR", origin: "South Africa", destination: "Germany", certificate: "AGR-4471-90118", certificateIssuer: "Antwerp Gemological Registry", verification: "Verified" },
    ],
    riskFactors: [
      { factor: "Logistics provider UBO not submitted", contribution: 11, direction: "raises", evidence: "Continental Freight Secure — beneficial ownership not on file" },
      { factor: "Export licence expires 2026-08-09", contribution: 8, direction: "raises", evidence: "Document DOC-9921 expires within 14 days" },
      { factor: "Buyer and seller fully verified", contribution: 15, direction: "lowers", evidence: "KYC, KYB and UBO verified for both principals" },
      { factor: "Asset certificate verified", contribution: 12, direction: "lowers", evidence: "Certificate AGR-4471-90118 confirmed with issuing registry" },
    ],
    missingItems: ["Beneficial Ownership Declaration — Continental Freight Secure"],
    internalNotes: [
      { by: "A. Ferreira", at: "2026-07-24", text: "Approvable. Logistics UBO is a nice-to-have, not blocking — provider is not a principal to the trade. Flagging the export licence expiry so the Passport is not issued against a stale document." },
    ],
    bankingComments: [],
    insuranceNotes: [],
    timeline: [
      { id: "t1", at: "2026-07-04 08:20", label: "Transaction Created", actor: "R. Adeyemi", kind: "system" },
      { id: "t2", at: "2026-07-10 14:00", label: "All Principal Participants Verified", actor: "Identity Engine", kind: "verification" },
      { id: "t3", at: "2026-07-18 10:30", label: "Asset Verification Completed", actor: "Antwerp Gemological Registry", kind: "verification" },
      { id: "t4", at: "2026-07-24 09:15", label: "Compliance Review Started", actor: "A. Ferreira", kind: "user" },
      { id: "t5", at: "2026-07-24 09:20", label: "AI Executive Summary Generated", actor: "AI Service", kind: "ai", detail: "All mandatory verifications complete. One document expires within 14 days." },
    ],
  },
  {
    id: "tx-0833",
    reference: "GEM-2026-0833",
    counterparty: "Tanzanite Reef Ltd",
    assetType: "Coloured Gemstone",
    status: "Closed",
    stage: "Archived",
    riskScore: 31,
    riskBand: "Low",
    readiness: 100,
    reviewer: "D. Okonkwo",
    value: 412_000,
    currency: "USD",
    origin: "Tanzania",
    destination: "United States",
    createdAt: "2026-05-19",
    updatedAt: "2026-06-30",
    aiRecommendation: "Transaction closed — Passport archived",
    aiConfidence: "High",
    passportIssued: true,
    passportVersion: 2,
    participants: [
      { id: "p-16", name: "Tanzanite Reef Ltd", role: "Seller", country: "Tanzania", registration: "TZ-1102-884", kyc: "Verified", kyb: "Verified", ubo: "Verified", identityScore: 86 },
      { id: "p-17", name: "Pacific Coast Gems Inc.", role: "Buyer", country: "United States", registration: "US-DE-7742019", kyc: "Verified", kyb: "Verified", ubo: "Verified", identityScore: 91 },
    ],
    assets: [
      { id: "a-6", type: "Coloured Gemstone", description: "Tanzanite, trilliant cut", quantity: 12, weightCt: 88.4, estimatedValue: 412_000, currency: "USD", origin: "Tanzania", destination: "United States", certificate: "MGL-2026-10044", certificateIssuer: "Meridian Gem Laboratory", verification: "Verified" },
    ],
    riskFactors: [
      { factor: "All verifications complete at close", contribution: 24, direction: "lowers", evidence: "Full verification set recorded prior to archive" },
    ],
    missingItems: [],
    internalNotes: [
      { by: "D. Okonkwo", at: "2026-06-30", text: "Closed and archived. Retained for audit." },
    ],
    bankingComments: [],
    insuranceNotes: [],
    timeline: [
      { id: "t1", at: "2026-05-19 11:00", label: "Transaction Created", actor: "R. Adeyemi", kind: "system" },
      { id: "t2", at: "2026-06-12 16:20", label: "Compliance Passport Generated — v1", actor: "System", kind: "passport" },
      { id: "t3", at: "2026-06-30 09:00", label: "Transaction Archived", actor: "D. Okonkwo", kind: "system" },
    ],
  },
];

export const DOCUMENTS: DocumentRecord[] = [
  {
    id: "DOC-9901",
    name: "Gemological Certificate — AGR-4471-88210.pdf",
    category: "Asset",
    subcategory: "Gemological Certificate",
    transactionId: "tx-0847",
    relatedAsset: "a-1",
    uploadedBy: "Antwerp Gemological Registry",
    uploadedAt: "2026-07-14",
    version: 1,
    status: "Verified",
    sizeKb: 842,
    aiSummary:
      "Certificate for a single round brilliant diamond, 8.42 ct, D colour, VVS1 clarity, issued 2026-06-30. All twelve declared attributes match the asset record on this transaction.",
    aiFlags: [],
    versions: [{ version: 1, date: "2026-07-14", by: "Antwerp Gemological Registry", reason: "Initial upload", status: "Verified" }],
  },
  {
    id: "DOC-9902",
    name: "Commercial Invoice — KS-2026-1188.pdf",
    category: "Trade",
    subcategory: "Commercial Invoice",
    transactionId: "tx-0847",
    relatedParticipant: "p-1",
    uploadedBy: "R. Adeyemi",
    uploadedAt: "2026-07-12",
    version: 2,
    status: "Verified",
    sizeKb: 214,
    aiSummary:
      "Commercial invoice for USD 2,480,000 covering one polished diamond. Invoice value matches the declared transaction value. Incoterms stated as CIF Antwerp.",
    aiFlags: ["Version 1 stated a value of USD 2,430,000 — superseded by version 2"],
    versions: [
      { version: 1, date: "2026-07-12", by: "R. Adeyemi", reason: "Initial upload", status: "Superseded" },
      { version: 2, date: "2026-07-19", by: "R. Adeyemi", reason: "Corrected declared value", status: "Verified" },
    ],
  },
  {
    id: "DOC-9903",
    name: "Passport — Director, Kestrel Stones N.V..pdf",
    category: "Identity",
    subcategory: "Passport",
    transactionId: "tx-0847",
    relatedParticipant: "p-1",
    uploadedBy: "Kestrel Stones N.V.",
    uploadedAt: "2026-07-13",
    version: 1,
    status: "Verified",
    expires: "2029-04-11",
    sizeKb: 1204,
    aiSummary:
      "Machine-readable travel document. Holder name and date of birth match the director listed on the corporate registration. Document valid to 2029-04-11.",
    aiFlags: [],
    versions: [{ version: 1, date: "2026-07-13", by: "Kestrel Stones N.V.", reason: "Initial upload", status: "Verified" }],
  },
  {
    id: "DOC-9904",
    name: "Certificate of Incorporation — Kestrel Stones N.V..pdf",
    category: "Corporate",
    subcategory: "Certificate of Incorporation",
    transactionId: "tx-0847",
    relatedParticipant: "p-1",
    uploadedBy: "Kestrel Stones N.V.",
    uploadedAt: "2026-07-13",
    version: 1,
    status: "Verified",
    sizeKb: 388,
    aiSummary:
      "Belgian certificate of incorporation. Registration number matches the participant record. Company status active at time of issue.",
    aiFlags: [],
    versions: [{ version: 1, date: "2026-07-13", by: "Kestrel Stones N.V.", reason: "Initial upload", status: "Verified" }],
  },
  {
    id: "DOC-9905",
    name: "Tax Registration — Kestrel Stones N.V..pdf",
    category: "Corporate",
    subcategory: "Tax Registration",
    transactionId: "tx-0847",
    relatedParticipant: "p-1",
    uploadedBy: "Kestrel Stones N.V.",
    uploadedAt: "2025-07-20",
    version: 1,
    status: "Expired",
    expires: "2026-07-20",
    sizeKb: 156,
    aiSummary:
      "Tax registration certificate. Expired on 2026-07-20. A current certificate is required before the Compliance Passport can be issued.",
    aiFlags: ["Expired 6 days ago", "Contributed to the risk score increase on 2026-07-25"],
    versions: [{ version: 1, date: "2025-07-20", by: "Kestrel Stones N.V.", reason: "Initial upload", status: "Expired" }],
  },
  {
    id: "DOC-9906",
    name: "Beneficial Ownership Declaration — Kestrel Stones N.V..pdf",
    category: "Corporate",
    subcategory: "Beneficial Ownership Declaration",
    transactionId: "tx-0847",
    relatedParticipant: "p-1",
    uploadedBy: "Kestrel Stones N.V.",
    uploadedAt: "2026-07-23",
    version: 1,
    status: "Pending Review",
    sizeKb: 502,
    aiSummary:
      "Ownership declaration naming two intermediate holding entities. Ultimate beneficial owners are not stated at the natural-person level — this may not satisfy the declaration requirement.",
    aiFlags: [
      "Ownership chain does not resolve to natural persons",
      "Blocking item for Compliance Review",
    ],
    versions: [{ version: 1, date: "2026-07-23", by: "Kestrel Stones N.V.", reason: "Initial upload", status: "Pending Review" }],
  },
  {
    id: "DOC-9907",
    name: "Commercial Invoice — SGT-4471.pdf",
    category: "Trade",
    subcategory: "Commercial Invoice",
    transactionId: "tx-0851",
    uploadedBy: "T. Bakker",
    uploadedAt: "2026-07-17",
    version: 1,
    status: "Pending Review",
    sizeKb: 190,
    aiSummary:
      "Invoice for USD 5,120,000 covering a rough diamond parcel of 214 stones. No accompanying assay or origin documentation is present on this transaction.",
    aiFlags: ["No Kimberley Process certificate on file for a rough diamond parcel"],
    versions: [{ version: 1, date: "2026-07-17", by: "T. Bakker", reason: "Initial upload", status: "Pending Review" }],
  },
  {
    id: "DOC-9908",
    name: "Insurance Certificate — Ardent 2026-1190.pdf",
    category: "Insurance",
    subcategory: "Insurance Certificate",
    transactionId: "tx-0839",
    uploadedBy: "Ardent Specialty Underwriting",
    uploadedAt: "2026-07-20",
    version: 2,
    status: "Verified",
    expires: "2027-03-31",
    sizeKb: 322,
    aiSummary:
      "All-risk in-transit cover for GBP 860,000, valid to 2027-03-31. Insured value matches the declared transaction value.",
    aiFlags: [],
    versions: [
      { version: 1, date: "2026-07-11", by: "Ardent Specialty Underwriting", reason: "Initial upload", status: "Superseded" },
      { version: 2, date: "2026-07-20", by: "Ardent Specialty Underwriting", reason: "Cover extended to 2027-03-31", status: "Verified" },
    ],
  },
  {
    id: "DOC-9909",
    name: "Gemological Certificate — MGL-2026-11902.pdf",
    category: "Asset",
    subcategory: "Laboratory Report",
    transactionId: "tx-0839",
    relatedAsset: "a-3",
    uploadedBy: "Meridian Gem Laboratory",
    uploadedAt: "2026-07-09",
    version: 1,
    status: "Verified",
    sizeKb: 968,
    aiSummary:
      "Laboratory report for four unheated Ceylon sapphires totalling 31.7 ct. Origin determination stated as Sri Lanka with high confidence.",
    aiFlags: [],
    versions: [{ version: 1, date: "2026-07-09", by: "Meridian Gem Laboratory", reason: "Initial upload", status: "Verified" }],
  },
  {
    id: "DOC-9921",
    name: "Export Licence — ZA-EXP-77120.pdf",
    category: "Trade",
    subcategory: "Export Licence",
    transactionId: "tx-0842",
    uploadedBy: "Cape Reef Diamond Co.",
    uploadedAt: "2026-07-06",
    version: 1,
    status: "Verified",
    expires: "2026-08-09",
    sizeKb: 244,
    aiSummary:
      "Export licence covering the declared parcel. Valid to 2026-08-09 — expires within 14 days of the current date.",
    aiFlags: ["Expires in 14 days — Passport should not be issued against a stale licence"],
    versions: [{ version: 1, date: "2026-07-06", by: "Cape Reef Diamond Co.", reason: "Initial upload", status: "Verified" }],
  },
  {
    id: "DOC-9922",
    name: "Gemological Certificate — AGR-4471-90118.pdf",
    category: "Asset",
    subcategory: "Gemological Certificate",
    transactionId: "tx-0842",
    relatedAsset: "a-5",
    uploadedBy: "Antwerp Gemological Registry",
    uploadedAt: "2026-07-18",
    version: 1,
    status: "Verified",
    sizeKb: 912,
    aiSummary:
      "Certificate covering three emerald-cut diamonds totalling 14.9 ct, F colour, VS2 clarity. Attributes match the asset record.",
    aiFlags: [],
    versions: [{ version: 1, date: "2026-07-18", by: "Antwerp Gemological Registry", reason: "Initial upload", status: "Verified" }],
  },
  {
    id: "DOC-9930",
    name: "Rejected — Proof of Address (illegible).jpg",
    category: "Identity",
    subcategory: "Proof of Address",
    transactionId: "tx-0851",
    relatedParticipant: "p-5",
    uploadedBy: "Solstice Gem Trading FZE",
    uploadedAt: "2026-07-18",
    version: 1,
    status: "Rejected",
    sizeKb: 88,
    aiSummary:
      "Image quality insufficient for extraction. Address block is not legible. A re-upload was requested on 2026-07-19.",
    aiFlags: ["Rejected — illegible", "Re-upload requested, not yet received"],
    versions: [{ version: 1, date: "2026-07-18", by: "Solstice Gem Trading FZE", reason: "Initial upload", status: "Rejected" }],
  },
];

export const AUDIT_EVENTS: AuditEvent[] = [
  { id: "AE-40192", at: "2026-07-26 06:30:12", actor: "Risk Engine", role: "Service", action: "Risk assessment recalculated — 68 → 74", entity: "Transaction", transactionId: "tx-0851", ip: "10.4.2.19" },
  { id: "AE-40191", at: "2026-07-25 14:22:07", actor: "M. Lindqvist", role: "Bank Reviewer", action: "Banking comment recorded", entity: "Transaction", transactionId: "tx-0847", ip: "94.12.8.140" },
  { id: "AE-40190", at: "2026-07-25 09:02:44", actor: "T. Bakker", role: "Trader", action: "Participants added (2)", entity: "Transaction", transactionId: "tx-0855", ip: "77.109.4.2" },
  { id: "AE-40189", at: "2026-07-25 07:41:55", actor: "AI Service", role: "Service", action: "AI recommendation generated — confidence Moderate", entity: "Transaction", transactionId: "tx-0847", ip: "10.4.2.31" },
  { id: "AE-40188", at: "2026-07-25 07:41:02", actor: "Risk Engine", role: "Service", action: "Risk assessment recalculated — 54 → 62", entity: "Transaction", transactionId: "tx-0847", ip: "10.4.2.19" },
  { id: "AE-40187", at: "2026-07-25 07:40:58", actor: "System", role: "Service", action: "Document status changed to Expired — DOC-9905", entity: "Document", transactionId: "tx-0847", ip: "10.4.2.4" },
  { id: "AE-40186", at: "2026-07-24 16:40:11", actor: "T. Bakker", role: "Trader", action: "Transaction created", entity: "Transaction", transactionId: "tx-0855", ip: "77.109.4.2" },
  { id: "AE-40185", at: "2026-07-24 09:20:33", actor: "AI Service", role: "Service", action: "Executive summary generated", entity: "Transaction", transactionId: "tx-0842", ip: "10.4.2.31" },
  { id: "AE-40184", at: "2026-07-24 09:15:20", actor: "A. Ferreira", role: "Compliance Officer", action: "Compliance review started", entity: "Transaction", transactionId: "tx-0842", ip: "94.12.8.77" },
  { id: "AE-40183", at: "2026-07-24 08:15:00", actor: "System", role: "Service", action: "Document request reminder sent", entity: "Notification", transactionId: "tx-0851", ip: "10.4.2.4" },
  { id: "AE-40182", at: "2026-07-23 11:04:19", actor: "Kestrel Stones N.V.", role: "Trader", action: "Document uploaded — DOC-9906", entity: "Document", transactionId: "tx-0847", ip: "81.244.19.6" },
  { id: "AE-40181", at: "2026-07-22 08:15:41", actor: "System", role: "Service", action: "Compliance Passport regenerated — v2 → v3", entity: "Passport", transactionId: "tx-0839", ip: "10.4.2.4" },
  { id: "AE-40180", at: "2026-07-22 08:15:02", actor: "Ardent Specialty Underwriting", role: "Insurance Reviewer", action: "Document verified — DOC-9908 v2", entity: "Document", transactionId: "tx-0839", ip: "51.140.22.8" },
  { id: "AE-40179", at: "2026-07-21 16:22:30", actor: "Antwerp Gemological Registry", role: "Laboratory Reviewer", action: "Asset verification recorded", entity: "Verification", transactionId: "tx-0847", ip: "81.244.19.90" },
  { id: "AE-40178", at: "2026-07-19 11:20:14", actor: "A. Ferreira", role: "Compliance Officer", action: "Document request sent — Kimberley Process Certificate", entity: "Notification", transactionId: "tx-0851", ip: "94.12.8.77" },
  { id: "AE-40177", at: "2026-07-18 10:06:03", actor: "D. Okonkwo", role: "Compliance Officer", action: "Beneficial ownership declaration requested", entity: "Transaction", transactionId: "tx-0847", ip: "94.12.8.51" },
  { id: "AE-40176", at: "2026-07-18 10:05:12", actor: "Identity Engine", role: "Service", action: "Business verification completed — Seller", entity: "Verification", transactionId: "tx-0847", ip: "10.4.2.22" },
  { id: "AE-40175", at: "2026-07-16 08:30:44", actor: "Identity Engine", role: "Service", action: "Identity verification completed — Buyer", entity: "Verification", transactionId: "tx-0847", ip: "10.4.2.22" },
];

export const NOTIFICATIONS = [
  { id: "n1", at: "06:30", text: "Risk raised to High on GEM-2026-0851", tx: "tx-0851", severity: "critical" as const },
  { id: "n2", at: "Yesterday", text: "Tax registration expired on GEM-2026-0847", tx: "tx-0847", severity: "attention" as const },
  { id: "n3", at: "Yesterday", text: "Banking comment added to GEM-2026-0847", tx: "tx-0847", severity: "info" as const },
  { id: "n4", at: "2 days ago", text: "Passport regenerated for GEM-2026-0839", tx: "tx-0839", severity: "good" as const },
];

export const PLATFORM_USERS = [
  { name: "D. Okonkwo", email: "d.okonkwo@meridian-compliance.example", role: "Compliance Officer", org: "Meridian Trade Compliance", status: "Active", lastSeen: "2026-07-26 07:12" },
  { name: "A. Ferreira", email: "a.ferreira@meridian-compliance.example", role: "Compliance Officer", org: "Meridian Trade Compliance", status: "Active", lastSeen: "2026-07-26 06:58" },
  { name: "R. Adeyemi", email: "r.adeyemi@kestrelstones.example", role: "Trader", org: "Kestrel Stones N.V.", status: "Active", lastSeen: "2026-07-25 17:40" },
  { name: "T. Bakker", email: "t.bakker@kestrelstones.example", role: "Trader", org: "Kestrel Stones N.V.", status: "Active", lastSeen: "2026-07-25 09:05" },
  { name: "M. Lindqvist", email: "m.lindqvist@northbank.example", role: "Bank Reviewer", org: "Northbank Trade Finance", status: "Active", lastSeen: "2026-07-25 14:25" },
  { name: "S. Raymond", email: "s.raymond@ardent.example", role: "Insurance Reviewer", org: "Ardent Specialty Underwriting", status: "Active", lastSeen: "2026-07-24 11:02" },
  { name: "J. Weyts", email: "j.weyts@agr-lab.example", role: "Laboratory Reviewer", org: "Antwerp Gemological Registry", status: "Active", lastSeen: "2026-07-21 16:30" },
  { name: "P. Nyström", email: "p.nystrom@meridian-audit.example", role: "Auditor", org: "Internal Audit — Meridian", status: "Active", lastSeen: "2026-07-20 08:44" },
  { name: "K. Salim", email: "k.salim@gemit.example", role: "System Administrator", org: "GEMIT Platform Operations", status: "Active", lastSeen: "2026-07-26 05:30" },
  { name: "L. Moreau", email: "l.moreau@northbank.example", role: "Bank Reviewer", org: "Northbank Trade Finance", status: "Suspended", lastSeen: "2026-06-02 13:19" },
];

export const INTEGRATIONS = [
  { name: "Identity Verification Providers", status: "Connected", detail: "Document and biometric identity verification", build: "Build 10" },
  { name: "Corporate Registries", status: "Connected", detail: "Company registration and directorship lookup", build: "Build 10" },
  { name: "Sanctions Providers", status: "Planned", detail: "Sanctions and watchlist screening", build: "Build 10" },
  { name: "PEP Databases", status: "Planned", detail: "Politically exposed person screening", build: "Build 10" },
  { name: "Gemological Intelligence Providers", status: "Connected", detail: "Certificate verification, optical analysis, digital fingerprint", build: "Build 10" },
  { name: "Banking Systems", status: "Planned", detail: "Funding readiness and facility status", build: "Build 10" },
  { name: "Insurance Platforms", status: "Planned", detail: "Cover confirmation and quotation", build: "Build 10" },
  { name: "Logistics Systems", status: "Planned", detail: "Chain of custody and shipment tracking", build: "Build 10" },
];

// ——— derived helpers ———

export function getTransaction(id: string) {
  return TRANSACTIONS.find((t) => t.id === id);
}

export function documentsFor(txId: string) {
  return DOCUMENTS.filter((d) => d.transactionId === txId);
}

export function auditFor(txId: string) {
  return AUDIT_EVENTS.filter((a) => a.transactionId === txId);
}

export const KPIS = [
  { key: "active", label: "Active Transactions", value: 5, delta: "+1 this week", tone: "neutral" as const },
  { key: "review", label: "Requiring Review", value: 3, delta: "2 overdue", tone: "attention" as const },
  { key: "risk", label: "High Risk", value: 1, delta: "raised today", tone: "critical" as const },
  { key: "ready", label: "Compliance Ready", value: 1, delta: "Passport current", tone: "good" as const },
  { key: "avgrisk", label: "Average Risk Score", value: 47, delta: "+6 vs last week", tone: "attention" as const, suffix: "" },
  { key: "avgready", label: "Average Readiness", value: 72, delta: "−4 vs last week", tone: "neutral" as const, suffix: "%" },
  { key: "docs", label: "Pending Documents", value: 4, delta: "1 expired", tone: "attention" as const },
  { key: "airecs", label: "Pending AI Recommendations", value: 2, delta: "awaiting action", tone: "neutral" as const },
];

export function fmtMoney(v: number, currency: string) {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(v);
}

export const TODAY = NOW;
