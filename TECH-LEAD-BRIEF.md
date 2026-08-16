# GEMIT AI Compliance Intelligence Platform — Technical Lead Brief

**For:** Technical Lead, GEMIT Foundation
**Scope covered:** PRD Chapters 1–9 · Appendix D Builds 1–3 · Architecture Layer 1
**Date:** 27 July 2026

Sources: the GEMIT PRD (Google Doc, 20 chapters + Appendices A–E), and the clickable
prototype in this repository. Where this brief goes beyond the PRD it says so.

---

## 1. What the platform is, and the problem it solves

### The problem

A single high-value asset transaction — the first market is diamonds and coloured
gemstones — pulls in a set of organisations that do not share systems: buyer, seller,
intermediary, bank, insurer, logistics provider, inspection laboratory, plus each
party's own compliance team and internal audit.

Each of them holds a fragment of the picture, and each independently re-does the same
work. The PRD names six specific failures (Ch. 2.3): fragmented information, repeated
document requests, risk scores that arrive without explanation, inconsistent risk
methodology between firms, no safe way to collaborate without over-sharing commercial
detail, and an audit trail scattered across email, spreadsheets and shared drives.

The consequence is measured in weeks of transaction time and duplicated headcount, not
in missing features. **No participant can answer "is this transaction ready?" without
phoning the other six.**

### What GEMIT is

A **Compliance Intelligence Layer** that sits *between* participants. It collects
compliance information once, structures it, verifies it, and presents a
permission-filtered view of the same underlying record to every party.

Be precise about what it is **not** (Ch. 1.4) — this boundary is load-bearing and will
be challenged in every design conversation:

> Not a trading exchange. Not a payment platform. Not a financial institution. Not an
> insurer. Not a lender.

GEMIT never moves an asset or a payment. It organises the evidence on which other
organisations make their own decisions.

### The deliverable

The single named output is the **Compliance Passport™** (Ch. 1.7, Ch. 13) — a
standardised digital compliance profile, one per transaction, consolidating participant
verification, documentation, risk analysis, screening results, ownership verification,
completeness and audit references.

Two engineering consequences, both easy to get wrong:

- The Passport is **generated, never authored**. It is a live projection of the
  transaction record. Nobody edits one. If a developer builds a Passport table with
  editable fields, that is a design failure, not a shortcut.
- It is **versioned and role-filtered** (Ch. 13.6, 13.8). Two organisations opening the
  same Passport URL see different content and both views must be reproducible later for
  audit.

### Five principles → five hard constraints

The PRD's product philosophy (Ch. 1.6) translates directly into non-negotiable
engineering rules:

| Principle | What it forces in the code |
|---|---|
| Intelligence before documentation | Documents are inputs to structured records, never the record itself |
| AI assists, humans decide | No AI output may auto-transition a compliance state |
| Privacy by design | Filtering happens server-side, before data leaves the API |
| Explainability | Every score/recommendation carries its contributing evidence |
| Auditability | Every compliance event writes an immutable audit event |

---

## 2. Users, and the domain model they share

### The seven roles

Roles are defined by **access, not seniority or job title** (Ch. 6.1). Each user belongs
to an external organisation with genuinely conflicting interests, which is why the
permission model is a product feature rather than infrastructure.

| Role | Organisation type | Core job |
|---|---|---|
| Compliance Officer | Compliance firm / in-house team | Reviews evidence, approves or rejects, generates the Passport |
| Trader | Buyer or seller | Creates transactions, uploads documents, responds to requests |
| Bank Reviewer | Trade finance provider | Reads the Passport, judges funding readiness, records a funding decision |
| Insurance Reviewer | Underwriter | Reads asset and risk information, records an insurance decision |
| Laboratory Reviewer | Gemological lab | Uploads certificates, records verification results |
| Auditor | Internal audit | Reads the complete history; can modify nothing |
| System Administrator | Platform operations | Users, roles, configuration, integrations; performs no compliance review |

The product line is **"one platform, multiple perspectives."** Same transaction, same
URL, same underlying row — a Trader sees no internal compliance notes, no banking
comments and no risk score; a Laboratory sees the asset and nothing commercial. The
prototype demonstrates this by switching roles on a live transaction; it is worth
five minutes with the team because it makes the requirement concrete.

**Critical caveat:** the prototype does this in the browser. In the real build, every
one of these checks belongs in a single server-side authorisation gate, and redaction
must happen **before** data is serialised. A masked field that ships to the client and
is hidden with CSS is a data breach with extra steps.

### The core entity

Everything hangs off the **Transaction** (Ch. 5.1). Two fields are routinely collapsed
by developers and must not be:

- **Status** — the workflow state (7 values: Draft → Submitted → Under Review →
  Pending Information → Compliance Ready → Closed → Archived)
- **Lifecycle stage** — how far the compliance intelligence has progressed
  (12 values: Created → Participants Added → Documents Uploaded → Identity Verification
  → Business Verification → Asset Verification → Compliance Intelligence Organized →
  AI Analysis → Risk Assessment → Compliance Review → Passport Generated → Archived)

A transaction can sit at `Under Review` while its stage moves through three verification
steps. Rule 6 (Ch. 5.11): exactly one current lifecycle stage at any time.

Hanging off the transaction: **participants** (each carrying independent KYC / KYB /
UBO verification status), **assets**, **documents** (versioned, categorised, with their
own lifecycle), **timeline**, and **audit events**.

### The seven global business rules

From Ch. 5.11 — these are the invariants worth writing tests against on day one:

1. Every transaction has one Compliance Passport
2. Every Passport belongs to one transaction
3. Every AI recommendation references available evidence
4. No recommendation may exist without explanation
5. Every compliance event creates an audit event
6. Every transaction has only one current lifecycle stage
7. **Only verified information contributes fully to compliance intelligence**

Rule 7 is the one the team will fight. It means uploading a document is not the same as
satisfying a requirement. A document arrives `Pending Review`; it earns partial
readiness credit for existing, but the outstanding requirement stays open until someone
authorised verifies it. The prototype's upload flow exists specifically to make this
visible — watch readiness move on upload while the outstanding count does not.

### Three scores, three different builds

| Score | Answers | Build |
|---|---|---|
| Transaction Readiness Score™ | Is the file complete? | Foundation (Build 2/3) |
| Identity Intelligence Score™ | How well do we know these parties? | Build 4 |
| Compliance Risk Score™ | How risky is this transaction? | Build 5 |

Readiness measures **completeness, never risk** (Ch. 7.7). It is the only one Foundation
owns. Until Build 5 exists, the correct display for a risk score is *"Not yet
available"* — never a placeholder number, never zero.

---

## 3. What we are building, and what this repository is

### Scope

**The Foundation = Appendix D Builds 1–3** (PRD Chapters 1–9, architecture Layer 1):

- **Build 1 — Platform Foundation:** auth, users, organisations, RBAC, dashboard shell,
  navigation, settings, audit infrastructure, database
- **Build 2 — Transaction Workspace:** creation, lifecycle, participants, assets,
  notifications, timeline, workspace UI
- **Build 3 — Document Intelligence Center:** upload, version control, categories,
  metadata, secure storage, status, document timeline

Everything downstream — Identity Engine (4), Risk Engine (5), Copilot (6), Passport (7),
Workflow (8), Audit & Governance (9), Integrations (10) — is out of scope but must not be
architecturally excluded.

### Delivery shape

Six one-week sprints, six junior developers in three pairs, one tech lead reviewing.
Stack: Next.js App Router on Vercel, Postgres (Neon), Vercel Blob for documents.
Lovable has been dropped — this is hand-built, so the PRD's *"AI Implementation Notes
(For Lovable)"* sections are historical artefacts, not instructions.

### This repository

`practec` is a **throwaway prototype**, not the Sprint 1 codebase. No database, no auth,
no API; every screen renders fixed sample data, with two flows (create transaction,
upload/verify document) wired to `localStorage`.

**Take from it:** the domain vocabulary, the status/stage split, the role × permission
matrix, the readiness weighting as a starting proposal, the screen inventory, and the
demo script for aligning stakeholders.

**Throw away:** all of the code. Particularly the client-side RBAC.

---

## 4. Gaps, risks and decisions needed

### 4.1 Specification gaps — the PRD does not answer these

| # | Gap | Why it blocks Foundation |
|---|---|---|
| 1 | **Tenancy and organisation model.** Who *owns* a transaction? How is a counterparty invited? What does a bank see before it is formally a participant? | Build 1 RBAC cannot be designed without this. Highest priority. |
| 2 | **The Readiness formula.** Ch. 7.7 gives "illustrative factors" only, no weights. | It is a Foundation deliverable, it will be quoted to banks, and it needs a named owner. The prototype proposes 20/15/25/20/20 as a starting point — a proposal, not a specification. |
| 3 | **Non-functional requirements.** Ch. 8.10 says the workspace "should load efficiently." No latency target, no transaction volume, no concurrency, no file-size ceiling. | Nothing to test against; no basis for schema or index decisions. |
| 4 | **Auth provider and session model.** Unspecified. Multi-org users, MFA, SSO for enterprise counterparties all unaddressed. | Build 1, week 1. |
| 5 | **Retention vs. immutability.** Rule 5 requires an append-only audit trail; GDPR gives data subjects erasure rights over the PII inside those documents. | A genuine conflict needing a legal answer before the audit schema is written. |
| 6 | **Data residency.** Participants span EU, Middle East, Asia. Nothing in the PRD states where data lives. | Affects the Neon region choice — cheap now, expensive later. |
| 7 | **Document security.** Encryption at rest, malware scanning, signed-URL expiry, and who may download rather than merely view. | Build 3 ships PII-bearing files to third parties. |
| 8 | **Build Phase conflicts.** Chapter-level tags contradict Appendix D — e.g. Ch. 8 is tagged "Build 3" while Appendix D Build 3 is the Document Centre. | **Treat Appendix D as authoritative** and say so in writing to the team. |
| 9 | **Serial dependency rule.** Appendix D says no Build begins until its dependencies are approved. That cannot hold with three pairs working in parallel. | Needs an explicit contract-first strategy: agree schemas and API shapes up front, then let pairs work against them. |
| 10 | **Document classification.** The PRD assumes AI classification (Ch. 9.6) but places the Document Intelligence service outside Builds 1–3. | Build 3 needs a defined manual-classification path, not a stub. |

### 4.2 Integration gaps — external data systems

The PRD places all external providers in **Build 10** and names them by *capability, not
vendor* (Ch. 17.5) — a good decision worth preserving. But the integration surface is
much larger than Build 10's list, and several items have procurement lead times longer
than the entire six-sprint build.

| Category | What it supplies | PRD status | Candidate providers *(illustrative — none selected)* |
|---|---|---|---|
| Identity verification (KYC) | Passport/ID validation, biometrics, liveness | Build 10 | Onfido, Persona, Sumsub, Veriff |
| Corporate registries (KYB) | Registration, status, directorships | Build 10 | Companies House, KvK, BE CBE, OpenCorporates, D&B |
| Sanctions & watchlists | OFAC / EU / UN / UK consolidated lists | Build 10 | ComplyAdvantage, Dow Jones R&C, LSEG World-Check |
| PEP screening | Politically exposed persons, adverse media | Build 10 | Same vendors as above |
| Beneficial ownership | UBO structure and percentages | Build 10 | **Weak spot** — several EU UBO registers closed to public access since the 2022 CJEU ruling; likely commercial data + attestation, not lookup |
| Gemological intelligence | Certificate authenticity, optical analysis, digital fingerprint | Build 10 | GIA Report Check, IGI, HRD Antwerp, Gübelin; provenance via Tracr / Kimberley Process |
| Banking / trade finance | Funding readiness, facility status | Build 10 | Bank APIs, ISO 20022 messaging |
| Insurance | Cover confirmation, quotation | Build 10 | Underwriter APIs / broker platforms |
| Logistics & customs | Chain of custody, shipment tracking | Build 10 | Brink's, Malca-Amit, customs systems |
| Enterprise systems | ERP, CRM, DMS, BI | Ch. 17.5 | Client-side, per-deployment |
| **Document OCR / extraction** | Text and field extraction from uploads | **Unassigned** | Needed for Ch. 9.6; no build owns it |
| **Email / notification** | Invitations, alerts, requests | **Unassigned** | Build 2 needs it and no build owns it |
| **e-Signature** | Attestations, declarations | **Not in PRD** | Likely required for UBO declarations |

**The three unassigned rows are the real finding.** Notification delivery is needed in
Build 2 and document extraction in Build 3 — both inside our scope, neither assigned to
a build. Decide now whether they are Foundation scope or explicitly deferred.

**What Foundation must build now so Build 10 lands cleanly.** None of these integrations
are in scope, but four things must exist in the Layer 1 schema from Sprint 1, or every
later integration will invent its own version:

1. **A provider-agnostic verification-evidence envelope.** Every external result needs a
   uniform shape: source, provider reference, timestamp, raw payload, derived
   conclusion, confidence, expiry. Ch. 5.8 requires evidence-based compliance and
   Ch. 11.7 requires every risk factor to cite its evidence — that citation has to point
   at a stable record.
2. **Outbound-call audit events.** Rule 5 covers every compliance event; a sanctions
   screen is one. Log the call, not just the answer.
3. **Verification expiry and re-verification.** A KYC check verified nine months ago is
   not verified today. The `VerificationStatus` enum already has `Expired` — the schema
   needs the dates and the re-check trigger.
4. **Degraded-mode semantics.** Every provider will be down at some point. Define now
   what the UI shows when a registry times out mid-review — "unavailable" is a distinct
   state from "not submitted" and from "failed", and conflating them will produce false
   compliance conclusions.

**Procurement, not engineering, is the schedule risk.** Sanctions-data licences,
registry API agreements and laboratory partnerships take months to negotiate. If Build
10 is to start on time, commercial conversations should begin during Foundation.

### 4.3 Recommended first moves

1. **Resolve the tenancy model before Sprint 1 planning.** Nothing else in Build 1 can be
   designed around it.
2. **Publish the schema and API contracts in Sprint 1**, then let the three pairs work
   against them in parallel. This replaces Appendix D's serial dependency rule.
3. **Write the seven business rules as tests.** They are the specification's actual
   invariants and they will not survive six weeks of junior implementation otherwise.
4. **One server-side authorisation gate, built by the strongest pair, reviewed by you.**
   Every other feature calls into it. The prototype shows what it must produce; it is
   not a model for how.
5. **Circulate the prototype with the demo script** before Sprint 1 so scope arguments
   happen against something clickable.
