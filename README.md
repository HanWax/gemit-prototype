# GEMIT — AI Compliance Intelligence Platform (prototype)

An interactive, non-functional mockup of the platform described in the GEMIT PRD.
Its only job is to make the product tangible: click through it, argue with it, and
use it to align the team before Sprint 1 starts.

**Almost nothing works.** There is no database, no authentication and no API. Every
screen renders fixed sample data from `src/lib/mock.ts`.

Two paths are wired end to end and write to `localStorage`:

- **Creating a transaction** — the wizard validates, writes a record, generates audit
  events and computes a Readiness Score.
- **Uploading and verifying documents** — real file picker and drag-and-drop, filename
  classification, version supersede, and a Readiness Score that moves as you go.

Everything else is static.

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:3000 (it will pick another port if 3000 is taken).

## What is covered

This prototype covers **Appendix D Builds 1–3** — PRD Chapters 1–9, the Foundation layer.

| Screen | PRD reference |
|---|---|
| Compliance Intelligence Workspace | Chapter 8 |
| New transaction wizard (live) | Chapters 7.2, 7.4, 7.9 |
| Transaction ledger + filters | Chapters 7, 8.5 |
| Transaction workspace (3-column) | Chapter 7.5 |
| Lifecycle stepper (status vs stage) | Chapters 5.2, 7.3 |
| Document Intelligence Centre (live upload) | Chapters 9.3–9.11 |
| Document viewer + version history | Chapters 9.9, 9.10 |
| Compliance Passport™ | Chapter 13 (previewed) |
| Audit trail | Chapter 15 (previewed) |
| Role × permission matrix | Chapter 6.3 |

Layer 2 capabilities — the Risk Engine, Identity Engine and Copilot — are represented
by their **interfaces only**. Where a real score would appear, the prototype shows the
value from sample data or the words "Not yet available". It never invents a number.

## The demo script

Five minutes, in this order:

1. **Workspace.** Eight KPIs, a priority queue, the ledger. Every KPI is clickable —
   this is an operations console, not a reporting dashboard.
2. **Open GEM-2026-0847** (Kestrel Stones). Note the lifecycle stepper: `status` and
   `lifecycle stage` are two separate fields, which is the distinction developers
   most often collapse.
3. **Risk & Evidence tab.** No black-box score. Every contributing factor carries the
   evidence it came from, and both directions are shown.
4. **Switch role to Trader** (top right). Same transaction, same URL, same underlying
   data — internal notes, banking comments and the risk score are now redacted, and
   Escalate is disabled while Upload document stays enabled. This is
   "One Platform, Multiple Perspectives" made visible.
5. **Switch to Auditor, open the Audit Trail.** Append-only. Then switch to Trader and
   watch the page refuse.
6. **Open the Passport** for GEM-2026-0839. It is a live view generated from the
   transaction — not a document anyone edits.
7. **Create a transaction.** Skip the Buyer on step 2 and press Continue — the flow
   refuses and explains why (PRD 7.9: mandatory participants). Fill it in and create:
   the record lands as a Draft at stage 02, with three audit events, a computed
   Readiness Score and no risk score at all. It then persists across reloads and shows
   up in the ledger, KPIs and audit trail.

8. **Upload a document to GEM-2026-0847.** Watch Readiness go 78% → 82% while the
   outstanding-items count stays at 3. Then open the document and press Verify:
   Readiness goes to 87% *and* the outstanding count finally drops to 2. That gap is
   the whole point — see below.

Use **Reset demo** at the bottom of the rail to clear anything you created.

## The upload flow

Also wired end to end, and it encodes one rule that is easy to get wrong:

- **Uploading is not verifying.** A document arrives as `Pending Review`. It earns some
  Readiness credit for existing, but it does **not** clear the outstanding requirement
  it corresponds to. Only a verified document does. (PRD 5.11 Rule 7: only verified
  information contributes fully to compliance intelligence.)
- **Store once, reference everywhere.** Re-uploading the same document type for the same
  participant creates version 2 and marks version 1 `Superseded` — it never creates a
  duplicate record. (PRD 9.10)
- **Verified documents cannot be deleted.** The Delete control disables itself once a
  document is verified, and says why. (PRD 9.11)
- **Classification is labelled as a stub.** The filename suggestion is a keyword match,
  and the UI says so. Uploaded documents show "Analysis not available" rather than a
  fabricated extraction summary — the Document Intelligence service is not in this
  prototype.

Upload and verification each write an audit event and a timeline entry.

## The creation flow

The only wired-up path, and the one worth arguing with, because it encodes four rules
the team will otherwise get wrong:

- **Validation explains itself.** Every message says what is wrong and what to do —
  "A Buyer is a mandatory participant. Add one before continuing." (PRD 7.9)
- **Nothing is verified by default.** Every participant is written as `Not Submitted`
  across KYC, KYB and beneficial ownership. A certificate number typed into the form is
  recorded but *not* verified — the asset stays unverified until an issuer confirms it.
  (PRD 5.7)
- **Readiness is computed, never entered.** `computeReadiness()` in `src/lib/store.ts`
  is the deterministic Foundation-layer formula: participants 20, asset 15, documents 25
  (split between present and verified), identity 20, asset verification 20. A new
  transaction scores 35 — it has participants and an asset and nothing else.
  (PRD 7.7, 8.9)
- **No risk score is invented.** The Risk Engine is Build 5. A new transaction shows
  "Not yet available", never a placeholder number.

Creation also writes three audit events, because PRD 5.11 Rule 5 requires every
compliance event to produce one.

## Shareable perspectives

Any URL accepts overrides, so a specific view can be sent to a stakeholder:

```
/transactions/tx-0847?as=bank_reviewer
/workspace?as=auditor&theme=dark
```

Valid `as` values: `compliance_officer`, `trader`, `bank_reviewer`, `insurance_reviewer`,
`laboratory`, `auditor`, `administrator`.

## Structure

```
src/
  app/
    workspace/            Compliance Intelligence Workspace
    transactions/         Ledger + transaction workspace
    transactions/new/     The one live flow: create a transaction
    documents/            Document Intelligence Centre + viewer
    passports/            Passport list + the Passport itself
    audit/                Audit trail
    admin/                Users, permission matrix, integrations
    globals.css           Design tokens + component language
  components/
    role-context.tsx      Active role & theme (localStorage + URL)
    app-shell.tsx         Top bar, rail, role switcher
    ui.tsx                Pills, meters, panels, the redaction block
    tx-ledger.tsx         The transaction table
    upload-dialog.tsx     File picker, classification, taxonomy
  lib/
    roles.ts              Roles, permissions, field visibility
    mock.ts               All sample data
    store.ts              Demo state, readiness formula, classification
```

Seed transactions keep their hand-authored Readiness scores so the sample narratives
stay coherent (GEM-2026-0847 is a 78% story, not a formula output). Transactions you
create are computed from scratch. Either way, your uploads and verifications move the
number — see `liveReadiness()`.

## Design notes

The visual direction is an **assay office**: a certification-laboratory instrument
rather than a consumer dashboard. Ruled hairlines instead of floating cards, reference
numbers set as typography, status carried on a row's edge stripe, tabular figures
throughout. One accent (verdigris teal) carries interaction; status hues (green /
slate / amber / red) are reserved and never reused for emphasis. Light and dark are
both designed, not inverted.

All organisations, people, laboratories and certificate numbers in the sample data are
fictional.

## What this prototype is not

It is not the Sprint 1 codebase. The RBAC here is a client-side rendering convenience —
in the real build, every one of these checks belongs in a single server-side
authorisation gate, and redaction must happen before data leaves the server, not in
the browser.
# gemit-prototype
