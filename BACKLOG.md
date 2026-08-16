
# GEMIT AI Compliance Intelligence Platform — Implementation Backlog

Derived from **GEMIT-Compliance-PRD-EN.md** (20 chapters + Appendices A–E) and
**TECH-LEAD-BRIEF.md**. Covers Appendix D Builds 1–14 in full.

---

## How to read this document

Every task follows the same three-part shape:

- **User story** — who wants it and why, in role language from PRD Ch. 6.
- **Description** — what to build, with the PRD clauses it implements.
- **Acceptance criteria** — testable statements. A task is done when every box is true,
  not when the code compiles.

Each task also carries:

- **ID** — `B<build>-<nn>`. Stable; quote it in commits and PRs.
- **PRD** — the source clauses. If a criterion is not traceable to a clause or to a
  recorded decision, it does not belong in the task.
- **Depends on** — hard prerequisites only. Anything not listed can run in parallel.
- **Size** — S (≤1 day), M (2–3 days), L (4–5 days), XL (split before starting).

### Conventions used throughout

- **`⚠ ASSUMPTION`** marks a criterion the PRD does not specify, where a decision was
  made so the task remains implementable. Every one of these needs a named owner to
  confirm or overturn. They are listed together in Build 0.
- **`⚑ DECISION NEEDED`** marks a task that cannot start until a question outside
  engineering is answered.
- Roles are the seven from Ch. 6.2. "Authorised user" means the permission check
  passes, never "any logged-in user".

### Two conflicts in the source, resolved

1. **Build numbering.** Chapter-level *Implementation Package* tags contradict
   Appendix D — Ch. 6 is tagged Build 2, Ch. 7 and Ch. 8 Build 3, Ch. 9 Build 4, while
   Appendix D puts RBAC in Build 1, the workspace in Build 2 and documents in Build 3.
   **Appendix D is authoritative here**, per the tech-lead brief §4.1 gap 8. All IDs in
   this backlog use Appendix D numbering.
2. **Serial dependencies.** Appendix D forbids starting a Build before its predecessor
   is approved. That cannot hold with three pairs in parallel. The `Depends on` fields
   below are task-level and are the real constraint; the Build-level serial rule is
   replaced by contract-first working (B0-02).

### Terminology

Four core concepts only, per the PRD's own refactoring decision (Ch. 5 note,
Appendix A):

| Term | Meaning |
|---|---|
| Compliance Intelligence | The structured knowledge, evidence and analysis the platform organises |
| Compliance Intelligence Lifecycle | How that knowledge evolves across the transaction |
| Compliance Intelligence Profile™ | The live compliance state of one transaction at a moment in time |
| Compliance Passport™ | The official business output generated from the Profile |

`Transaction Trust Profile™` was eliminated in that same refactoring and must not
appear in code, schema or UI. `Executive Compliance Brief™` is an output of the
Profile, not a core concept.

---
## Build 0 — Decisions and Contracts

*Not a PRD build.* These come from TECH-LEAD-BRIEF §4.1–4.3. They are listed first
because each one blocks work in Builds 1–3, and because a junior pair guessing at any of
them will produce something that has to be rewritten. Timebox: the week before Sprint 1.

---

### B0-01 — Decide the tenancy and organisation model
⚑ **DECISION NEEDED** · Size: M · Depends on: none

**User story**
As the technical lead, I want the ownership and invitation model for transactions
settled in writing, so that Build 1's authorisation gate is designed once rather than
retrofitted.

**Description**
The PRD names seven roles (Ch. 6.2) and asserts "one platform, multiple perspectives"
(Ch. 6 note) but never says who *owns* a transaction, how a counterparty organisation
joins one, or what a bank may see before it is formally a participant. Every RBAC
decision in B1-07 depends on this. Produce a one-page decision record answering the
questions below and circulate before Sprint 1 planning.

**Acceptance criteria**
- [ ] A written decision record states which organisation owns a transaction and whether
      ownership can transfer.
- [ ] The counterparty invitation flow is specified: who may invite, what the invitee
      sees before accepting, and how an invitation is revoked.
- [ ] Pre-participation visibility is defined — what, if anything, a bank or insurer sees
      about a transaction before being added as a participant.
- [ ] The record states whether a user may belong to more than one organisation, and if
      so how the active organisation is selected.
- [ ] The record is referenced by ID from B1-02 and B1-07.

---

### B0-02 — Publish schema and API contracts for parallel work
Size: L · Depends on: B0-01

**User story**
As a developer in one of three pairs, I want agreed schemas and endpoint shapes before
Sprint 1 ends, so that I can build against a stable interface instead of waiting for
another pair to finish.

**Description**
Replaces Appendix D's serial "no Build begins until its dependency is approved" rule,
which cannot hold with three pairs working simultaneously. Publish the Layer 1 database
schema and the REST contract for transactions, participants, assets and documents as
reviewable artefacts. Contracts change only by agreement, not unilaterally.

**Acceptance criteria**
- [ ] Layer 1 schema is committed as migration files covering organisations, users,
      roles, permissions, transactions, participants, assets, documents, verifications,
      evidence and audit events.
- [ ] An OpenAPI (or equivalent typed) description exists for every endpoint the three
      pairs will consume in Sprints 1–3.
- [ ] Each of the three pairs has reviewed and signed off on the contracts covering their
      area.
- [ ] A change process is documented: contract changes require the tech lead's approval
      and a note to the other pairs.
- [ ] Contracts are versioned in the repository, not in a chat thread or document.

---

### B0-03 — Own the Transaction Readiness Score™ formula
⚑ **DECISION NEEDED** · Size: S · Depends on: none

**User story**
As the product owner, I want the readiness weighting fixed and attributed, so that a
number quoted to a bank has an owner who can defend it.

**Description**
Ch. 7.7 lists "illustrative factors" with no weights. The prototype proposes
20/15/25/20/20 across participants, documents, identity verification, business
verification and asset verification — a starting proposal, not a specification. Readiness
measures completeness, never risk (Ch. 7.7). It is a Foundation deliverable and it will
appear in the Compliance Passport.

**Acceptance criteria**
- [ ] Factors and weights are stated explicitly and sum to 100.
- [ ] A named person owns the formula and is recorded in the decision.
- [ ] The decision states how a factor with no applicable data is treated — excluded and
      reweighted, or scored zero.
- [ ] The decision confirms readiness carries no risk semantics and may not be presented
      as a risk indicator.
- [ ] The formula is expressed in a form B2-11 can implement without further
      interpretation.

---

### B0-04 — Set non-functional targets
⚑ **DECISION NEEDED** · Size: S · Depends on: none

**User story**
As a developer, I want concrete latency, volume and size targets, so that I have
something to test against and a basis for index and schema decisions.

**Description**
Ch. 8.10 says only that the workspace "should load efficiently". That is untestable.
Set numbers now; they can be revised, but a blank is worse than a wrong number.

**Acceptance criteria**
- [ ] Page-load and API latency targets are stated with a percentile (e.g. p95).
- [ ] Expected transaction volume per organisation at 12 months is stated.
- [ ] Expected concurrent user count is stated.
- [ ] Maximum upload file size and permitted MIME types are stated.
- [ ] Targets are encoded as assertions in the test suite, not only in prose.

---

### B0-05 — Choose the authentication provider and session model
⚑ **DECISION NEEDED** · Size: M · Depends on: B0-01

**User story**
As the technical lead, I want the auth provider chosen before Sprint 1 week 1, so that
B1-03 is not blocked and enterprise SSO is not designed in later at cost.

**Description**
Unspecified in the PRD. Must cover multi-organisation users, MFA, and SSO for enterprise
counterparties — banks and insurers will require the latter.

**Acceptance criteria**
- [ ] Provider is selected and the decision records why, including the SSO story.
- [ ] Session lifetime, refresh and revocation behaviour are specified.
- [ ] MFA requirement is stated per role (at minimum, mandatory for Compliance Officer
      and System Administrator).
- [ ] The multi-organisation case is addressed: how a user's active organisation is
      established and switched.
- [ ] Cost and lead time are confirmed to fit the six-sprint schedule.

---

### B0-06 — Resolve audit immutability against the right to erasure
⚑ **DECISION NEEDED** · Size: M · Depends on: none

**User story**
As the technical lead, I want a legal answer on retention before the audit schema is
written, so that we do not build an append-only store that we are then required to
delete from.

**Description**
Ch. 5.11 Rule 5 and Ch. 15 require an immutable audit trail. GDPR gives data subjects
erasure rights over the personal data inside the documents that trail references. This is
a genuine conflict, not an engineering preference, and it determines whether audit rows
store values or references.

**Acceptance criteria**
- [ ] A legal position is recorded on which lawful basis retains audit data against an
      erasure request.
- [ ] The decision states whether audit events may contain personal data directly or must
      reference it indirectly.
- [ ] A crypto-erasure or tombstone approach is either adopted or explicitly rejected,
      with reasons.
- [ ] Retention periods are stated per entity type.
- [ ] B1-09 references this decision before the audit schema is finalised.

---

### B0-07 — Decide data residency
⚑ **DECISION NEEDED** · Size: S · Depends on: none

**User story**
As the technical lead, I want the hosting region decided before the database is
provisioned, so that we do not pay to migrate later.

**Description**
Participants span EU, Middle East and Asia. The PRD is silent. The choice is cheap now
and expensive after Sprint 1 — it constrains the Neon region and the Blob store region.

**Acceptance criteria**
- [ ] Primary data region is chosen and recorded.
- [ ] The decision states whether per-tenant residency will ever be required, and if so
      whether the schema must support it from the start.
- [ ] Document storage region matches or is explicitly justified as differing.
- [ ] Any regulatory constraint driving the choice is cited.

---

### B0-08 — Specify document security requirements
⚑ **DECISION NEEDED** · Size: M · Depends on: B0-07

**User story**
As a compliance officer, I want documents containing personal data protected to a stated
standard, so that sharing evidence with a bank does not become a breach.

**Description**
Build 3 ships PII-bearing files to third-party organisations. Ch. 9 does not address
encryption at rest, malware scanning, signed-URL lifetime, or the distinction between
viewing and downloading.

**Acceptance criteria**
- [ ] Encryption-at-rest requirement is stated for the document store.
- [ ] Malware scanning is either required with a named approach or explicitly deferred
      with the risk accepted in writing.
- [ ] Signed-URL expiry is specified as a duration.
- [ ] The view-versus-download distinction is decided per role, and feeds B1-06.
- [ ] Whether documents may be watermarked per viewer is decided.

---

### B0-09 — Assign the three unowned integrations
⚑ **DECISION NEEDED** · Size: S · Depends on: none

**User story**
As the technical lead, I want notification delivery, document extraction and e-signature
each assigned to a build or explicitly deferred, so that no Foundation task silently
depends on something nobody owns.

**Description**
TECH-LEAD-BRIEF §4.2 identifies three capabilities with no owning build: email/
notification delivery (needed by Build 2), document OCR/extraction (needed by Ch. 9.6 in
Build 3), and e-signature (not in the PRD at all, likely required for UBO declarations in
Build 4).

**Acceptance criteria**
- [ ] Notification delivery is assigned to a build, with a provider decision or an
      explicit in-app-only scope for Foundation.
- [ ] Document extraction is assigned, or Build 3 is confirmed as manual-classification
      only and B3-06 is scoped accordingly.
- [ ] e-Signature is assigned to a build or deferred with the UBO consequence noted.
- [ ] Each decision names the build and the sprint.

---

### B0-10 — Start procurement conversations for Build 10 providers
Size: M · Depends on: none

**User story**
As the product owner, I want commercial conversations with data providers opened during
Foundation, so that Build 10 is not blocked by contracts that take months to sign.

**Description**
Sanctions-data licences, corporate-registry API agreements and laboratory partnerships
have lead times longer than the entire six-sprint build. This is a schedule risk owned by
procurement, not engineering. Providers are named by capability, never by vendor, in the
PRD (Ch. 17.5) — preserve that.

**Acceptance criteria**
- [ ] A provider shortlist exists for each of: identity verification, corporate
      registries, sanctions and watchlists, PEP and adverse media, gemological
      intelligence.
- [ ] Indicative pricing and contract lead time are captured for each shortlist.
- [ ] The beneficial-ownership gap is investigated specifically — several EU UBO
      registers closed to public access after the 2022 CJEU ruling, so the likely answer
      is commercial data plus attestation rather than lookup.
- [ ] A target date for first signed agreement is set against the Build 10 start.

---
## Build 1 — Platform Foundation

**PRD:** Ch. 1–6 · Appendix B Layer 1 · Appendix C · Appendix D Build 1
**Objective:** establish the technical infrastructure — auth, users, organisations, RBAC,
audit infrastructure, navigation shell, settings, database.
**Dependencies:** none (Build 0 decisions feed individual tasks).

This build produces no compliance functionality. Its entire value is that every later
build calls into the authorisation gate (B1-07) and the audit writer (B1-09) instead of
inventing its own. Both are named in the tech-lead brief as work for the strongest pair.

---

### B1-01 — Initialise the database and migration tooling
Size: M · Depends on: B0-02, B0-07

**User story**
As a developer, I want a versioned schema with a repeatable migration path, so that six
people can change the database without overwriting each other.

**Description**
Stand up Postgres (Neon) in the region chosen in B0-07 and establish the migration
workflow. Create the Layer 1 core entities from Appendix C: Organization, User, Role,
Permission, Transaction, Participant, Asset, Document, Verification, Evidence, Audit
Event. Later builds extend this schema; none replace it.

**Acceptance criteria**
- [ ] Migrations run forward from empty to current state in one command, on a clean
      database.
- [ ] Every migration is reversible, or is documented as irreversible with the reason.
- [ ] Core entity tables exist with primary keys, foreign keys and NOT NULL constraints
      matching Appendix C.
- [ ] A seeded development database can be created by a new developer in under ten
      minutes from a fresh checkout.
- [ ] Preview and production environments run the same migration set with no manual
      steps.

---

### B1-02 — Model organisations and tenancy
Size: M · Depends on: B0-01, B1-01

**User story**
As a system administrator, I want every user and every record to belong to an
organisation, so that data from two competing firms can never be co-mingled.

**Description**
Implements the decision from B0-01. Organisations have a type (compliance firm, trader,
bank, insurer, laboratory, audit, platform operator) which constrains the roles their
users may hold. Ch. 6.2 defines roles by access, not seniority, and each role belongs to
an organisation with genuinely conflicting interests — the boundary is a product feature,
not infrastructure.

**Acceptance criteria**
- [ ] An organisation record carries type, legal name, jurisdiction and status.
- [ ] Every user belongs to at least one organisation.
- [ ] Every tenant-scoped table carries an organisation reference, enforced by a foreign
      key.
- [ ] A query without an organisation filter cannot return cross-tenant rows — enforced
      at the data-access layer, with a test that proves it.
- [ ] Organisation type constrains assignable roles per the B0-01 decision record.
- [ ] Creating, suspending or reactivating an organisation writes an audit event.

---

### B1-03 — Authenticate users
Size: M · Depends on: B0-05, B1-02

**User story**
As any user, I want to sign in securely and be recognised as a member of my organisation,
so that the platform can apply my permissions.

**Description**
Implements the provider chosen in B0-05. Ch. 6.7 Rule 1: every action requires an
authenticated user — there is no anonymous path to any compliance data.

**Acceptance criteria**
- [ ] A user can sign in, sign out, and reset a password (or the provider equivalent).
- [ ] MFA is enforced for the roles named in B0-05.
- [ ] Sessions expire per the B0-05 lifetime and can be revoked server-side.
- [ ] Every authenticated request resolves to a user, an organisation and a role set
      before any handler executes.
- [ ] Unauthenticated requests to any data endpoint return 401, never a partial payload.
- [ ] Sign-in, sign-out, failed sign-in and MFA challenge each write an audit event.

---

### B1-04 — Manage user accounts
Size: M · Depends on: B1-03

**User story**
As a system administrator, I want to create, edit, deactivate and reactivate users within
my organisation, so that access reflects who actually works here.

**Description**
Ch. 6.2 places user management with the System Administrator, who performs no compliance
review. Deactivation must not delete: audit history references users permanently
(Ch. 15).

**Acceptance criteria**
- [ ] An administrator can invite a user, who completes their own account setup.
- [ ] An administrator can edit a user's name, contact details and role assignments.
- [ ] Deactivating a user immediately ends their sessions and blocks new sign-ins.
- [ ] A deactivated user's historical audit events and authored records remain intact and
      attributable.
- [ ] A user cannot be hard-deleted while any audit event references them.
- [ ] An administrator can act only on users within their own organisation.
- [ ] Every user-management action writes an audit event naming the actor and the target.

---

### B1-05 — Define roles and assign them
Size: M · Depends on: B1-02

**User story**
As a system administrator, I want to assign one or more of the seven platform roles to a
user, so that their access matches their responsibilities.

**Description**
The seven roles from Ch. 6.2: Compliance Officer, Trader, Bank Reviewer, Insurance
Reviewer, Laboratory Reviewer, Auditor, System Administrator. Ch. 6.5: permissions follow
roles, not organisational status; multiple roles may be held by one person when
explicitly authorised; every role change is audited.

**Acceptance criteria**
- [ ] All seven roles exist as first-class records with stable identifiers.
- [ ] A user may hold more than one role, and the effective permission set is the union.
- [ ] Role assignment respects the organisation-type constraint from B1-02 — a trader
      organisation cannot mint a Bank Reviewer.
- [ ] Separation of duties is enforced per Ch. 6.1: the combinations prohibited in the
      B0-01 decision record are rejected with a clear message.
- [ ] Every role grant and revocation writes an audit event, per Ch. 6.7.
- [ ] Adding a new role type requires no schema change (Ch. 6.6 future roles).

---

### B1-06 — Build the permission catalogue
Size: M · Depends on: B1-05

**User story**
As a developer, I want a single enumerated list of permissions, so that a feature checks
a named permission rather than testing for a role.

**Description**
Ch. 6.3 groups permissions into six categories: Transaction (create, read, update,
archive), Document (upload, download, verify, reject), Compliance (review, approve,
reject, escalate), AI (request analysis, view explanations, view confidence, regenerate
summary), Passport (view, generate, export PDF, share secure link), Administration (user,
role, permission, system configuration). The download-versus-view split resolved in B0-08
lands here.

**Acceptance criteria**
- [ ] Every permission in Ch. 6.3 exists as an enumerated constant, not a string literal
      at call sites.
- [ ] A role-to-permission matrix is defined in one place and is the only source consulted
      at runtime.
- [ ] The matrix reproduces Ch. 6.4 exactly: a Bank Reviewer cannot read internal
      compliance notes, insurance internal notes or administrative configuration; an
      Insurance Reviewer cannot read banking comments, internal compliance notes or
      administrative logs; a Laboratory Reviewer cannot read financial information,
      banking decisions or internal audit.
- [ ] An Auditor holds read permissions across the full history and holds no write
      permission of any kind (Ch. 6.2).
- [ ] A test asserts the full matrix, so a change to it is visible in review as a diff.
- [ ] Permission changes write audit events.

---

### B1-07 — Build the single server-side authorisation gate
Size: L · Depends on: B1-06

**User story**
As a compliance officer at one firm, I want to be certain a counterparty cannot reach my
internal notes by any route, so that I can use a shared platform without exposing my own
organisation.

**Description**
The load-bearing task of the whole Foundation. One gate, called by every read and write
path. The prototype demonstrates role filtering in the browser; that is a demonstration
of the requirement, not a model for the implementation. Ch. 6 note: one platform,
multiple perspectives — one application, one data model, visibility controlled by
permission.

**Acceptance criteria**
- [ ] Exactly one authorisation entry point exists; a lint or architecture test fails the
      build if a data endpoint bypasses it.
- [ ] The gate takes actor, permission and target resource, and returns allow or deny with
      a reason code.
- [ ] Denials are indistinguishable from absence where disclosure itself is sensitive —
      the response does not confirm that a hidden record exists.
- [ ] No authorisation decision is made in client code, and no client-supplied role or
      permission value is ever trusted.
- [ ] Every denial writes an audit event.
- [ ] Test coverage exercises all seven roles against every permission, and the suite
      fails if a new endpoint is added without a corresponding authorisation test.

---

### B1-08 — Redact server-side before serialisation
Size: L · Depends on: B1-07

**User story**
As a trader, I want to be certain the compliance officer's internal notes on my
transaction are never sent to my browser, so that the confidentiality claim is real
rather than cosmetic.

**Description**
Ch. 6.4 and Ch. 19 require need-to-know visibility at field level. The tech-lead brief is
explicit: a masked field that ships to the client and is hidden with CSS is a data breach
with extra steps. Redaction happens while building the response, not after.

**Acceptance criteria**
- [ ] Response construction filters fields by the viewer's permissions before
      serialisation.
- [ ] A test inspects raw HTTP response bodies — not rendered UI — and asserts that
      forbidden fields are absent, not merely null or masked.
- [ ] Where a field's existence may be disclosed but not its value, the API returns an
      explicit "restricted" marker so the UI can explain the gap rather than show a blank.
- [ ] The same underlying record serialises differently for two roles, and both
      serialisations are reproducible later from the audit record (needed by Ch. 13.8).
- [ ] Redaction rules are declared alongside the field definitions, so adding a field
      forces a visibility decision.

---

### B1-09 — Build the append-only audit event store
Size: L · Depends on: B0-06, B1-01

**User story**
As an auditor, I want an immutable record of every compliance-relevant action, so that a
review performed six months ago can be reconstructed exactly.

**Description**
Ch. 5.11 Rule 5 — every compliance event creates an audit event — and Ch. 15. The
retention position from B0-06 determines whether events embed personal data or reference
it. Ch. 7.9 forbids deletion of completed audit events.

**Acceptance criteria**
- [ ] An audit event records actor, actor's organisation, role in effect, action, target
      entity and identifier, timestamp, and before/after state where applicable.
- [ ] The store rejects UPDATE and DELETE at the database level, not only in application
      code.
- [ ] Personal data handling follows the B0-06 decision; the implementation cites it.
- [ ] Audit writes participate in the same transaction as the action they record — an
      action cannot commit without its event.
- [ ] Events are queryable by actor, target, action type and time range within the B0-04
      latency target.
- [ ] Clock source is the database, not the application server.

---

### B1-10 — Guarantee audit coverage
Size: M · Depends on: B1-09

**User story**
As the technical lead, I want audit emission to be structurally difficult to omit, so
that Rule 5 survives six weeks of junior implementation.

**Description**
Rule 5 is an invariant, and invariants that depend on developers remembering do not hold.
Make the write path emit events by construction rather than by convention.

**Acceptance criteria**
- [ ] Compliance-relevant writes emit audit events through a shared mechanism rather than
      per-call-site code.
- [ ] A test enumerates every state-changing endpoint and asserts each produces at least
      one audit event.
- [ ] That test fails when a new state-changing endpoint is added without audit coverage.
- [ ] An audit event that fails to persist rolls back the action that triggered it.
- [ ] The list of event types is enumerated in one place and documented.

---

### B1-11 — Write the seven business rules as executable tests
Size: M · Depends on: B1-09

**User story**
As the technical lead, I want the PRD's global invariants encoded as tests on day one, so
that a later build cannot quietly break one.

**Description**
Ch. 5.11 states seven rules. They are the specification's actual invariants. Rules 1, 2
and 6 become enforceable as their entities arrive; Rule 5 is enforceable now; Rules 3, 4
and 7 activate in Builds 5–6. Create the harness now with every rule represented, marking
the not-yet-applicable ones as pending rather than absent.

**Acceptance criteria**
- [ ] A dedicated test suite contains one clearly named case per rule:
      1 transaction ↔ 1 Passport; Passport belongs to one transaction; AI recommendations
      reference evidence; no recommendation without explanation; every compliance event
      creates an audit event; exactly one current lifecycle stage; only verified
      information contributes fully.
- [ ] Rules not yet implementable are present and explicitly pending, not omitted.
- [ ] The suite runs in CI on every pull request.
- [ ] Each test names the PRD clause it enforces.
- [ ] A pending rule cannot be closed without its test becoming active.

---

### B1-12 — Build the application shell and navigation
Size: M · Depends on: B1-03, B1-06

**User story**
As any user, I want a consistent frame with navigation limited to what I may actually
use, so that I am not presented with actions that will be refused.

**Description**
Ch. 8.3 top navigation: global search, notifications, user profile, organisation selector
(future), quick actions. Navigation is derived from permissions, never hard-coded per
role — Ch. 6 forbids per-role screen duplication.

**Acceptance criteria**
- [ ] One application shell serves all seven roles.
- [ ] Navigation items render from the permission catalogue; an item the user lacks
      permission for is absent, and the corresponding route also refuses server-side.
- [ ] Hiding a nav item is never the only protection for the route behind it.
- [ ] The shell includes placeholders for search, notifications and the organisation
      selector, wired in Build 2.
- [ ] Keyboard navigation reaches every interactive element, and focus is visible.
- [ ] The shell renders correctly at tablet and desktop widths.

---

### B1-13 — Provide settings and user preferences
Size: S · Depends on: B1-12

**User story**
As a user, I want my display preferences stored against my account, so that the platform
does not reset every time I sign in.

**Description**
Ch. 8.7 requires per-user personalisation — visible widgets, table columns, default
filters, sort order, saved views. Build the storage and the profile/security settings
here; the workspace consumes it in B2-14.

**Acceptance criteria**
- [ ] A user can view and edit their own profile details.
- [ ] A user can change their password or manage MFA, per the B0-05 model.
- [ ] Preferences persist per user and survive sign-out, stored server-side rather than
      only in the browser.
- [ ] The preference store accepts new keys without a schema migration.
- [ ] A user cannot read or write another user's preferences.

---

### B1-14 — Build the administration console
Size: M · Depends on: B1-04, B1-05

**User story**
As a system administrator, I want one place to manage users, roles and organisation
settings, so that access administration does not require developer involvement.

**Description**
Ch. 6.2: System Administrators manage users, permissions, system settings, integrations
and platform health, and perform no compliance review by default. Integration
configuration is a Build 10 concern; leave the section present and empty.

**Acceptance criteria**
- [ ] Administrators can list, search and filter users in their organisation.
- [ ] Role assignment and revocation are available from the console and write audit
      events.
- [ ] The console surfaces the role-to-permission matrix read-only, so an administrator
      can see what a role grants before assigning it.
- [ ] A non-administrator receives a server-side refusal on every console route, not a
      hidden link.
- [ ] The console shows recent administrative audit events for the organisation.

---

### B1-15 — Establish reference data
Size: S · Depends on: B1-01

**User story**
As a developer, I want statuses, countries and document types held as reference data, so
that two modules cannot disagree about the spelling of a status.

**Description**
Appendix C names the reference sets: statuses, risk levels, verification types, roles,
countries, document types. Ch. 5.7 fixes the verification status values: Not Submitted,
Submitted, Pending Review, Verified, Rejected, Expired.

**Acceptance criteria**
- [ ] Transaction status (7 values) and lifecycle stage (12 values) are defined once, per
      Ch. 7.3 and Ch. 5.2.
- [ ] Verification status uses exactly the six Ch. 5.7 values.
- [ ] Document status uses exactly the six Ch. 9.8 values: Not Reviewed, Pending Review,
      Verified, Rejected, Expired, Superseded.
- [ ] Countries use ISO 3166-1 codes, stored as codes and rendered as names.
- [ ] Document categories match Ch. 9.3, and adding a category requires no code change.
- [ ] No module defines its own copy of any of these sets.

---

### B1-16 — Stand up environments and CI
Size: M · Depends on: B1-01

**User story**
As a developer, I want every pull request built, tested and previewed automatically, so
that three pairs can integrate continuously instead of at the end of the sprint.

**Description**
Foundation hygiene. The tech-lead brief's parallel-pairs model depends on fast, honest
feedback on every branch.

**Acceptance criteria**
- [ ] Every pull request runs type checks, lint, unit tests and the invariant suite from
      B1-11.
- [ ] Every pull request produces a preview deployment against an isolated database
      branch.
- [ ] Migrations run automatically on preview and production deploys.
- [ ] Secrets are managed through environment configuration and never committed.
- [ ] A failing invariant test blocks merge.

---
## Build 2 — Transaction Workspace

**PRD:** Ch. 5, Ch. 7, Ch. 8 · Appendix D Build 2
**Objective:** create the operational transaction environment — creation, lifecycle,
participants, assets, notifications, timeline, workspace UI.
**Dependencies:** Build 1.

The central rule of this build is Ch. 5.3: the Transaction is the single source of truth
and no module creates its own transaction object. Everything downstream — documents,
verification, risk, Passport — hangs off the record built here.

---

### B2-01 — Create transactions
Size: M · Depends on: B1-07, B1-15

**User story**
As a trader, I want to create a transaction with its identifying details, so that
compliance work on my deal has somewhere to live.

**Description**
Ch. 7.4 defines the minimum record: transaction ID, reference number, creation date, last
updated, current status, current lifecycle stage. Ch. 7.1: no compliance workflow may
exist independently of a transaction.

**Acceptance criteria**
- [ ] An authorised user can create a transaction, which starts at status `Draft` and
      lifecycle stage `Created`.
- [ ] Each transaction receives a system-generated unique identifier and a
      human-readable reference number.
- [ ] Duplicate transaction identifiers are impossible, enforced by a database constraint
      (Ch. 7.9).
- [ ] Creation is refused for any user without the transaction-create permission.
- [ ] Creation writes an audit event and the first timeline entry.
- [ ] The creating organisation is recorded as owner per the B0-01 decision.

---

### B2-02 — Implement the transaction status machine
Size: M · Depends on: B2-01

**User story**
As a compliance officer, I want transaction status to follow defined transitions, so that
a transaction cannot appear ready without having been reviewed.

**Description**
Ch. 7.3 defines seven statuses: Draft, Submitted, Under Review, Pending Information,
Compliance Ready, Closed, Archived. This is the *workflow state*, distinct from lifecycle
stage (B2-03) — the tech-lead brief flags that developers routinely collapse the two.
Ch. 7.9 forbids invalid lifecycle transitions; Ch. 7.10 forbids archiving before a
terminal state.

**Acceptance criteria**
- [ ] All seven statuses exist and a transaction always holds exactly one.
- [ ] Permitted transitions are declared in one place; an attempt at any other transition
      is refused with an explanation naming the current and attempted status (Ch. 7.9).
- [ ] Status changes are permission-checked — a Trader cannot move a transaction to
      `Compliance Ready`.
- [ ] A transaction cannot reach `Archived` except from a terminal state.
- [ ] Every status change writes an audit event and a timeline entry.
- [ ] Status and lifecycle stage are stored as separate fields and neither derives from
      the other.

---

### B2-03 — Track the compliance intelligence lifecycle stage
Size: M · Depends on: B2-01

**User story**
As a compliance officer, I want to see how far the compliance intelligence on a
transaction has progressed, independently of its workflow status, so that I know what
work remains.

**Description**
Ch. 5.2 defines twelve stages: Created, Participants Added, Documents Uploaded, Identity
Verification, Business Verification, Asset Verification, Compliance Intelligence
Organized, AI Analysis, Risk Assessment, Compliance Review, Passport Generated, Archived.
Ch. 5.11 Rule 6: exactly one current stage at any time. A transaction can sit at
`Under Review` while its stage moves through three verification steps.

**Acceptance criteria**
- [ ] All twelve stages exist and a transaction always holds exactly one current stage.
- [ ] Stage advances as a consequence of work completing, not by manual selection.
- [ ] Stage and status can differ, and a test asserts a transaction at `Under Review`
      progressing through three stages without a status change.
- [ ] Rule 6 is enforced by the B1-11 invariant suite, not only by convention.
- [ ] Every stage change writes an audit event and a timeline entry.
- [ ] Stage history is retrievable — the current stage is not the only record.

---

### B2-04 — Manage transaction participants
Size: L · Depends on: B2-01, B1-02

**User story**
As a trader, I want to add the counterparties and service providers involved in my deal,
so that each can contribute the evidence only they hold.

**Description**
Ch. 7.4 names seven participant roles: Seller, Buyer, Intermediary, Financial
Institution, Insurance Company, Logistics Provider, Laboratory — the last five optional.
Each participant carries independent KYC/KYB/UBO verification status (populated in
Build 4; the fields exist now). Invitation behaviour follows the B0-01 decision.

**Acceptance criteria**
- [ ] An authorised user can add, edit and remove participants, each with a participant
      role from the Ch. 7.4 list.
- [ ] Seller and Buyer are mandatory before a transaction may leave `Draft` (Ch. 7.9).
- [ ] A participant links to an organisation record where one exists, rather than
      duplicating organisation details on the transaction (Ch. 10.13).
- [ ] Each participant carries verification status fields that default to `Not Submitted`
      (Ch. 5.7) — nothing is verified by default (Ch. 5.7).
- [ ] Adding a participant grants that organisation's users the access defined in B0-01,
      and no more.
- [ ] Removing a participant is prevented once they have contributed verified evidence;
      the participant is marked withdrawn instead.
- [ ] Every participant change writes an audit event and a timeline entry.

---

### B2-05 — Register assets
Size: M · Depends on: B2-01

**User story**
As a trader, I want to describe the asset being transacted, so that the laboratory and
the insurer are reviewing the same item I am selling.

**Description**
Ch. 7.4 asset information: type, description, quantity, weight, estimated value,
currency, country of origin, destination country. Ch. 7.8 and Ch. 7.11 require multi-asset
support to be possible later without redesign — model the relationship as one-to-many now
even if the UI supports one.

**Acceptance criteria**
- [ ] An authorised user can register an asset against a transaction with all Ch. 7.4
      fields.
- [ ] The schema supports many assets per transaction from the outset (Ch. 7.8).
- [ ] Value and currency are stored as separate fields, with currency from a reference
      list, so multi-currency (Ch. 7.11) needs no migration.
- [ ] Countries use the B1-15 reference data.
- [ ] Asset verification status defaults to `Not Submitted`.
- [ ] Every asset change writes an audit event and a timeline entry.

---

### B2-06 — Enforce transaction validation rules
Size: M · Depends on: B2-02, B2-04, B2-05

**User story**
As a trader, I want to be told exactly what is missing when an action is refused, so that
I can fix it without contacting support.

**Description**
Ch. 7.9 requires the platform to prevent duplicate transaction IDs, missing mandatory
participants, missing mandatory fields, invalid lifecycle transitions and deletion of
completed audit events — and requires every validation error to carry a clear
explanation. Ch. 7.10: a Passport cannot be generated before minimum information exists.

**Acceptance criteria**
- [ ] Each of the five Ch. 7.9 conditions is prevented, with a test per condition.
- [ ] Every refusal returns a message naming the specific field or rule, never a generic
      failure.
- [ ] Validation runs server-side; client-side validation is an additive convenience
      only.
- [ ] Mandatory-field rules are declared per lifecycle stage, so requirements can tighten
      as a transaction progresses.
- [ ] The rules are declared in one place shared by API and UI, so the two cannot drift.

---

### B2-07 — Build the immutable transaction timeline
Size: M · Depends on: B1-09, B2-01

**User story**
As an auditor, I want a chronological record of everything that happened to a
transaction, so that I can reconstruct the review without interviewing the reviewers.

**Description**
Ch. 7.6 and Ch. 5.10. Timeline events are immutable (Ch. 7.6). The timeline is the
user-facing projection of the audit trail — it must be derived from audit events rather
than maintained as a parallel list that can drift.

**Acceptance criteria**
- [ ] The timeline renders events in chronological order with actor, action and
      timestamp.
- [ ] Timeline entries cannot be edited or deleted by any role, including System
      Administrator.
- [ ] Timeline content is derived from the B1-09 audit store, not separately written.
- [ ] The timeline is permission-filtered — a Trader does not see entries describing
      internal compliance activity (Ch. 6.4).
- [ ] The filtered view is reproducible later for audit, per Ch. 13.8.
- [ ] Timeline queries meet the B0-04 latency target on a transaction with 500 events.

---

### B2-08 — Build the transaction workspace page
Size: L · Depends on: B2-03, B2-04, B2-05, B2-07

**User story**
As a compliance officer, I want one page from which I can see and act on everything about
a transaction, so that I am not reconstructing context across six screens.

**Description**
Ch. 7.5 recommends the layout: transaction overview left, Compliance Intelligence
Timeline centre, AI assistant right, recent activity and audit timeline bottom. Ch. 7
implementation note: this is the user's primary working environment throughout the
compliance lifecycle, and all components update when transaction data changes. Panels for
Build 4–7 capabilities are present but empty at this stage.

**Acceptance criteria**
- [ ] One page presents overview, participants, assets, documents, timeline and current
      stage.
- [ ] Every section is permission-filtered through B1-08 — a Laboratory Reviewer sees the
      asset and nothing commercial (Ch. 6.4).
- [ ] Changing data anywhere on the page refreshes the derived values on it without a
      full reload.
- [ ] Panels for capabilities not yet built display "Not yet available", never a
      placeholder number or a zero (tech-lead brief §2).
- [ ] The current lifecycle stage is visible at all times (Ch. 4 implementation note:
      every screen shows the lifecycle stage).
- [ ] The same URL serves every role; only content differs (Ch. 6 note).

---

### B2-09 — Calculate the Transaction Readiness Score™
Size: M · Depends on: B0-03, B2-04, B2-05

**User story**
As a compliance officer, I want a single number for how complete a transaction file is,
so that I can tell "nearly ready" from "barely started" at a glance.

**Description**
Ch. 7.7. Implements the formula owned in B0-03. Readiness measures operational
completeness, never regulatory approval and never risk. It complements the Risk Score™
(Build 5) and does not replace it. Ch. 5.11 Rule 7 governs how much credit unverified
evidence earns.

**Acceptance criteria**
- [ ] The score implements the B0-03 formula exactly, with weights held in configuration
      rather than inline constants.
- [ ] The score recalculates automatically whenever a contributing factor changes
      (Ch. 8.9).
- [ ] The breakdown is inspectable — a user can see which factors contributed what, per
      the explainability principle (Ch. 3.4 Principle 3).
- [ ] Uploading an unverified document moves readiness but does not close the outstanding
      requirement, per Rule 7 — asserted by test.
- [ ] The score is never presented as, or alongside, a risk judgement.
- [ ] Recalculation writes an audit event recording the old and new values.

---

### B2-10 — Deliver notifications
Size: M · Depends on: B0-09, B2-02

**User story**
As a compliance officer, I want to be told when a transaction I am responsible for
changes, so that I do not have to poll the workspace.

**Description**
Appendix D Build 2 lists notifications. TECH-LEAD-BRIEF §4.2 flags that no build owns
delivery — B0-09 decides whether Foundation ships in-app only or includes email. Build
the notification model and in-app delivery regardless; treat transport as pluggable.

**Acceptance criteria**
- [ ] A notification record carries recipient, transaction reference, type, body,
      created-at and read state.
- [ ] Notifications are generated for status change, information requested, document
      uploaded, and participant added.
- [ ] Delivery transport is abstracted so email or another channel can be added without
      touching generation logic.
- [ ] A user sees only notifications for transactions they may access — permission is
      re-checked at read time, not only at generation.
- [ ] Unread count appears in the B1-12 shell and clears on read.
- [ ] Notification content respects redaction — a notification cannot leak a field the
      recipient may not see.

---

### B2-11 — Build the executive KPI panel
Size: M · Depends on: B2-09

**User story**
As a compliance officer opening the platform, I want to see immediately what needs my
attention, so that I start with the most important transaction rather than the most
recent.

**Description**
Ch. 8.3 lists the KPIs: active transactions, transactions requiring review, high-risk
transactions, compliance-ready transactions, average risk score, average readiness score,
pending documents, pending AI recommendations. Ch. 8.9: every widget references live
data, none displays a manually maintained value. Ch. 8 implementation note: every KPI is
clickable.

**Acceptance criteria**
- [ ] Each KPI is computed from live data on request; none is stored or hand-maintained.
- [ ] Every KPI navigates to the filtered transaction list it represents.
- [ ] Risk-dependent KPIs display "Not yet available" until Build 5 exists — never zero
      and never a placeholder.
- [ ] Every KPI is scoped to what the viewer may see, so two roles legitimately see
      different counts.
- [ ] The panel meets the B0-04 load target at the B0-04 transaction volume.

---

### B2-12 — Build the priority queue
Size: M · Depends on: B2-09, B2-11

**User story**
As a compliance officer, I want the transactions needing action surfaced automatically,
so that prioritisation is not my manual job every morning.

**Description**
Ch. 8.3 priority queue, sorted by criteria including critical risk, missing mandatory
documents, compliance review deadline, pending approval, expiring verification. Ch. 8.2:
the workspace is an operational environment, not a reporting dashboard — every widget
supports a decision or an action. Ch. 8 implementation note: generated dynamically.

**Acceptance criteria**
- [ ] The queue is computed on demand from live data, never from a stored ranking.
- [ ] Ranking criteria are declared in one place and documented.
- [ ] Criteria depending on Build 4–5 data are inactive rather than defaulted — the queue
      does not silently rank on missing inputs.
- [ ] Each entry states why it is in the queue and offers a direct action.
- [ ] The queue respects permissions; a transaction the user cannot open never appears.

---

### B2-13 — Build the transaction list with filters
Size: L · Depends on: B2-08

**User story**
As a compliance officer, I want to filter and sort the transactions I can see, so that I
can work a subset without leaving the workspace.

**Description**
Ch. 8.3 lists suggested columns: transaction ID, counterparty, asset type, current stage,
risk score, readiness score, assigned reviewer, last updated, AI recommendation.
Ch. 8.5 lists filters: status, risk level, readiness level, country, asset type, assigned
reviewer, counterparty, date range. Ch. 8.10 requires pagination, filtering and search
without leaving the view.

**Acceptance criteria**
- [ ] All Ch. 8.5 filters are available, and filters compose.
- [ ] Filtering and pagination happen server-side, so a filtered result is not a client
      subset of a larger payload the user should not have received.
- [ ] Column set matches Ch. 8.3, with unavailable scores rendered as "Not yet
      available".
- [ ] Filter state is reflected in the URL so a view can be shared with a colleague who
      holds the same permissions.
- [ ] Sorting is available on every displayed column.
- [ ] The list meets the B0-04 latency target at the B0-04 volume.

---

### B2-14 — Support personalisation and saved views
Size: M · Depends on: B1-13, B2-13

**User story**
As a compliance officer, I want my filters and columns remembered, so that I do not
rebuild my working view every morning.

**Description**
Ch. 8.7: each user may customise visible widgets, table columns, default filters, sort
order and saved views, stored per user.

**Acceptance criteria**
- [ ] A user can save a named view capturing filters, columns and sort order.
- [ ] A user can set one saved view as their default.
- [ ] Column visibility and order are adjustable and persist.
- [ ] Preferences are stored per user via B1-13 and never shared between users.
- [ ] A saved view referencing a filter the user has since lost permission for degrades
      safely rather than erroring.

---

### B2-15 — Provide global search
Size: M · Depends on: B2-13

**User story**
As a compliance officer, I want to find a transaction from any screen by any identifier I
happen to have, so that I can respond to a phone call without navigating.

**Description**
Ch. 8.6 requires search across transaction ID, company name, individual name, certificate
number, asset identifier and Compliance Passport reference, with results offering direct
navigation.

**Acceptance criteria**
- [ ] All six Ch. 8.6 search targets are supported.
- [ ] Results are permission-filtered before leaving the server — a user cannot infer the
      existence of a record they may not see by observing result counts.
- [ ] Results indicate what matched and navigate directly to the record.
- [ ] Search is reachable from every screen via the B1-12 shell.
- [ ] Search meets the B0-04 latency target at the B0-04 volume.
- [ ] Certificate and Passport searches are wired but return no results until Builds 3
      and 7; they do not error.

---

### B2-16 — Surface actionable alerts
Size: M · Depends on: B2-09, B2-12

**User story**
As a compliance officer, I want alerts that tell me what to do, not just what is wrong,
so that each one closes rather than accumulating.

**Description**
Ch. 8.8 lists alert types — missing document, verification expired, high risk detected,
readiness below threshold, Passport requires regeneration — and requires each alert to
carry an explanation, a recommended action and direct navigation.

**Acceptance criteria**
- [ ] Every alert carries all three of explanation, recommended action and a link.
- [ ] Alert types dependent on later builds are defined now and inactive, not faked.
- [ ] Alerts clear automatically when their underlying condition resolves.
- [ ] Alerts are permission-scoped.
- [ ] An alert never states a value the recipient is not permitted to see.

---

### B2-17 — Wire quick actions
Size: S · Depends on: B2-08, B2-13

**User story**
As a compliance officer, I want to start common tasks from the workspace, so that routine
work does not require navigating into a transaction first.

**Description**
Ch. 8.4 lists: create transaction, open Compliance Passport, request AI review, upload
documents, assign reviewer, generate report, export Compliance Passport.

**Acceptance criteria**
- [ ] Actions available in Foundation — create transaction, upload documents, assign
      reviewer — are wired end to end.
- [ ] Actions belonging to later builds are absent rather than present-and-broken.
- [ ] Each action is permission-gated and hidden when unavailable, with the server also
      refusing.
- [ ] Each action returns the user to a sensible place on completion.

---
## Build 3 — Document Intelligence Center

**PRD:** Ch. 9 · Appendix D Build 3
**Objective:** centralised document management — upload, version control, categories,
metadata, secure storage, status, document timeline.
**Dependencies:** Builds 1–2.

Ch. 9.2 sets the standard: documents are not merely uploaded, they become structured
compliance evidence, each with its own lifecycle, metadata, verification status and audit
history. Ch. 9 implementation note: one document store used by every module — no separate
upload area for KYC, KYB, Risk or Passport.

The last four tasks (B3-12 to B3-15) build no user-facing feature. They exist because
TECH-LEAD-BRIEF §4.2 identifies four structures that must be in the Layer 1 schema from
Sprint 1, or every Build 4–10 integration will invent its own incompatible version.

---

### B3-01 — Upload documents to secure storage
Size: L · Depends on: B0-08, B2-08

**User story**
As a trader, I want to upload the documents a compliance officer has asked for, so that
the review can proceed without an email thread.

**Description**
Ch. 9.1 centralises all transaction-related documents. Storage is Vercel Blob per the
tech-lead brief. B0-08 sets encryption, scanning, size and type constraints.

**Acceptance criteria**
- [ ] An authorised user can upload one or more files against a transaction.
- [ ] File size and MIME type are validated server-side against the B0-04 and B0-08
      limits, and a rejected upload explains which limit it breached.
- [ ] Files are stored privately; no document is reachable by an unauthenticated URL.
- [ ] Access is granted through short-lived signed URLs whose lifetime matches B0-08.
- [ ] Malware scanning behaves as decided in B0-08 — implemented, or absent with the
      accepted risk recorded in the task.
- [ ] Every upload writes an audit event and a transaction timeline entry.
- [ ] An interrupted upload leaves no partial document record.

---

### B3-02 — Model document metadata
Size: M · Depends on: B3-01

**User story**
As a compliance officer, I want every document to carry structured metadata, so that I
can find the passport for one specific participant without opening twelve files.

**Description**
Ch. 9.4 lists the metadata: document ID, transaction ID, category, subcategory, owner,
related participant, related asset, upload date, uploaded by, current version,
verification status, expiration date. Metadata must be searchable and filterable.

**Acceptance criteria**
- [ ] Every Ch. 9.4 field exists on the document record.
- [ ] Every document receives a unique document identifier (Ch. 9.11).
- [ ] Metadata is filterable and searchable, and feeds B2-15 global search.
- [ ] Expiration date is optional but, when present, drives the expiry behaviour in
      B3-14.
- [ ] Uploaded-by and upload-date are set by the server, never accepted from the client.

---

### B3-03 — Categorise documents
Size: M · Depends on: B0-09, B3-02

**User story**
As a compliance officer, I want every document filed under a known category, so that I
can tell at a glance whether the corporate documents for a participant are complete.

**Description**
Ch. 9.3 defines six category groups: Identity, Corporate, Asset, Trade, Insurance and
Compliance documents, each with named subcategories. Ch. 9.6 assumes AI classification,
but Appendix D places Document Intelligence outside Builds 1–3 — TECH-LEAD-BRIEF §4.1
gap 10 requires a defined manual path, not a stub. B0-09 confirms which applies.

**Acceptance criteria**
- [ ] All Ch. 9.3 categories and subcategories exist as reference data from B1-15.
- [ ] The uploader selects a category at upload time, and it is mandatory.
- [ ] An authorised reviewer can reclassify a document, and the change is audited.
- [ ] Adding a category requires no code change.
- [ ] Where AI classification is deferred, the UI presents manual selection as the primary
      path rather than an AI feature that does nothing.
- [ ] Category drives which requirements a document can satisfy in B2-09 readiness.

---

### B3-04 — Link documents into the compliance evidence graph
Size: L · Depends on: B3-02, B2-04, B2-05

**User story**
As a compliance officer, I want one uploaded passport to satisfy both the KYC requirement
and the beneficial-ownership requirement, so that the same file is not requested twice.

**Description**
Ch. 9.7: a document may link to one transaction, one or more participants, one asset, one
compliance review and one Compliance Passport. Ch. 9 strategic decision defines the
Compliance Evidence Graph — a document is stored once and contributes evidence to
multiple compliance processes. Ch. 9.11: every document belongs to at least one
transaction.

**Acceptance criteria**
- [ ] A document can be linked to multiple participants and to an asset, in addition to
      its transaction.
- [ ] A document with no transaction link cannot exist (Ch. 9.11).
- [ ] The same stored file supports multiple compliance requirements without duplication
      (Ch. 9.7).
- [ ] Links are navigable in both directions — from document to participant and from
      participant to documents.
- [ ] Removing a link is audited and is refused where the document is the sole evidence
      for a completed verification.
- [ ] Link changes trigger recalculation of B2-09 readiness.

---

### B3-05 — Run the document verification lifecycle
Size: L · Depends on: B3-04, B1-07

**User story**
As a compliance officer, I want to verify or reject each document, so that the file
distinguishes evidence I have checked from paper someone uploaded.

**Description**
Ch. 9.5 lifecycle: Uploaded → Classified → Linked → AI Analysis → Verification →
Approved/Rejected → Archived. Ch. 9.8 statuses: Not Reviewed, Pending Review, Verified,
Rejected, Expired, Superseded. This is where Ch. 5.11 Rule 7 becomes visible — only
verified information contributes fully.

**Acceptance criteria**
- [ ] All six Ch. 9.8 statuses are implemented, with permitted transitions declared in one
      place.
- [ ] Only a user holding the document-verify permission can move a document to `Verified`
      or `Rejected` (Ch. 6.3).
- [ ] A Trader can upload but cannot verify their own document — asserted by test.
- [ ] Rejection requires a reason, which is shown to the uploader.
- [ ] Verification history is never deleted (Ch. 9.8) and each transition is audited.
- [ ] Verifying a document closes the outstanding requirement it satisfies; uploading it
      does not (Rule 7) — asserted by test.

---

### B3-06 — Version documents
Size: L · Depends on: B3-05

**User story**
As a compliance officer, I want a replaced document to remain retrievable, so that I can
show what evidence a past decision actually rested on.

**Description**
Ch. 9.10: every version records upload date, uploaded by, version number, reason for
update and verification status; historical versions remain accessible to authorised
users. Ch. 9.11: replaced documents remain in version history and deletion of verified
documents is prohibited.

**Acceptance criteria**
- [ ] Uploading a replacement creates a new version rather than overwriting.
- [ ] The superseded version moves to status `Superseded` and remains retrievable.
- [ ] A reason for update is required on every replacement.
- [ ] A verified document cannot be deleted by any role (Ch. 9.11).
- [ ] Each version carries its own verification status; verifying v2 does not
      retroactively verify v1.
- [ ] A new version resets the requirement it satisfies to unverified, so a replacement
      cannot inherit approval.
- [ ] Version changes are audited and appear on the document timeline.

---

### B3-07 — Build the integrated document viewer
Size: L · Depends on: B3-06

**User story**
As a compliance officer, I want to read a document without leaving the transaction, so
that I keep the context I am judging it against.

**Description**
Ch. 9.9 requires preview, zoom, download, version history, related transaction, related
participant, AI summary and verification history — and states users shall not need to
leave the transaction workspace. The view-versus-download split from B0-08 is enforced
here.

**Acceptance criteria**
- [ ] Preview renders inline within the transaction workspace for the supported types
      from B0-04.
- [ ] Version history, related records and verification history are visible alongside the
      document.
- [ ] Download is a separately permissioned action from view, per B0-08 and B1-06.
- [ ] A user without download permission cannot obtain the file by any route, including
      the preview's underlying request.
- [ ] The AI summary area is present and states that analysis is not yet available, rather
      than being hidden or faked.
- [ ] Every view and every download writes an audit event naming the actor.

---

### B3-08 — Build the document timeline
Size: M · Depends on: B3-06, B2-07

**User story**
As an auditor, I want the full history of one document, so that I can see who uploaded,
replaced, verified or rejected it and when.

**Description**
Appendix D Build 3 lists the document timeline. Ch. 9.5 requires every lifecycle stage to
be recorded in the audit trail. Same construction rule as B2-07 — derived from audit
events, never separately maintained.

**Acceptance criteria**
- [ ] Every lifecycle transition from Ch. 9.5 appears on the document's timeline.
- [ ] Entries are immutable and derived from the B1-09 audit store.
- [ ] Document timeline events also surface on the parent transaction timeline.
- [ ] The timeline is permission-filtered per B1-08.
- [ ] An Auditor can read the complete unfiltered document history (Ch. 6.2).

---

### B3-09 — Detect and prevent duplicate documents
Size: M · Depends on: B3-04

**User story**
As a trader, I want to be told when I am uploading something the platform already holds,
so that I do not create a second copy that then diverges.

**Description**
Ch. 9.7: the same document shall not be uploaded multiple times if it can be referenced.
Ch. 9.1: eliminate duplicate document management. Ch. 9.6 lists duplicate identification
as an AI capability, but content hashing gives exact-match detection without AI.

**Acceptance criteria**
- [ ] A content hash is computed and stored on upload.
- [ ] An exact-duplicate upload within the same transaction is detected and the user is
      offered a link to the existing document instead.
- [ ] A duplicate across transactions is surfaced to authorised users only, and only where
      permissions allow the other transaction's existence to be disclosed.
- [ ] The user may override and upload anyway, with the override audited.
- [ ] Near-duplicate detection is explicitly out of scope and deferred to Build 6.

---

### B3-10 — Build the evidence envelope
Size: L · Depends on: B1-01, B3-04

**User story**
As a developer building a Build 10 integration, I want a single shape for storing an
external verification result, so that I do not invent a fifth incompatible format.

**Description**
TECH-LEAD-BRIEF §4.2, item 1. Ch. 5.8 requires evidence-based compliance and Ch. 11.7
requires every risk factor to cite its evidence — that citation must point at a stable
record. Every verification result, internal or external, lands in this envelope: source,
provider reference, timestamp, raw payload, derived conclusion, confidence, expiry. Built
now, populated from Build 4 onward.

**Acceptance criteria**
- [ ] An evidence record stores source, provider reference, retrieval timestamp, raw
      payload, derived conclusion, confidence and expiry.
- [ ] Raw payload is retained unmodified, so a conclusion can be re-derived later.
- [ ] Evidence links to the document, participant, asset or transaction it concerns.
- [ ] Evidence is immutable once written; corrections create a new record superseding the
      old.
- [ ] Documents uploaded in B3-01 produce evidence records of source type `internal`, so
      the shape is exercised before any external provider exists.
- [ ] The envelope accommodates a provider not yet chosen, with no vendor-specific fields.

---

### B3-11 — Track verification expiry and re-verification
Size: M · Depends on: B3-10, B3-02

**User story**
As a compliance officer, I want evidence that has aged out to stop counting as verified,
so that a nine-month-old identity check is not presented as current.

**Description**
TECH-LEAD-BRIEF §4.2, item 3. The `Expired` status already exists in Ch. 5.7 and Ch. 9.8;
what is missing is the dates and the trigger. Ch. 10.14 requires expiration to trigger
re-evaluation automatically where applicable.

**Acceptance criteria**
- [ ] Documents and evidence records carry a validity period where the type has one.
- [ ] Expiry transitions status to `Expired` automatically, without a user acting.
- [ ] Expiry recalculates B2-09 readiness and raises the Ch. 8.8 "verification expired"
      alert.
- [ ] Expiry policy is configurable per document type rather than hard-coded.
- [ ] An expired item retains its history and is not deleted.
- [ ] Expiry writes an audit event attributed to the system, not to a user.

---

### B3-12 — Define degraded-mode states
Size: M · Depends on: B3-10

**User story**
As a compliance officer, I want to know the difference between evidence that was never
provided and evidence we could not retrieve, so that I do not read an outage as a
compliance finding.

**Description**
TECH-LEAD-BRIEF §4.2, item 4. Every provider will be down at some point. "Unavailable" is
a distinct state from "not submitted" and from "failed", and conflating them produces
false compliance conclusions. Define the semantics now, before any provider exists to be
unavailable.

**Acceptance criteria**
- [ ] `Unavailable`, `Not Submitted` and `Failed` are distinct, documented states.
- [ ] The UI renders each differently, with text explaining what the user should do.
- [ ] An `Unavailable` result never contributes to a score as though it were a negative
      finding.
- [ ] Retry behaviour and its limits are specified per verification type.
- [ ] A transition into `Unavailable` is audited with the reason.

---

### B3-13 — Audit outbound calls
Size: S · Depends on: B1-10, B3-10

**User story**
As an auditor, I want the fact that we asked an external provider recorded, not only what
it answered, so that an unanswered query is still visible in the record.

**Description**
TECH-LEAD-BRIEF §4.2, item 2. Rule 5 covers every compliance event, and a sanctions screen
is one. Build the outbound-call audit event type now so Build 10 integrations inherit it
rather than adding it later.

**Acceptance criteria**
- [ ] An outbound-call audit event type exists recording provider, purpose, request
      reference, timestamp, outcome and duration.
- [ ] The event is written whether the call succeeds, fails or times out.
- [ ] Credentials and personal data are excluded from the audit payload.
- [ ] The event links to the resulting evidence record when one is produced.
- [ ] The mechanism is exercised by a test double, so it is proven before Build 10.

---
## Build 4 — Identity & Verification Intelligence Engine

**PRD:** Ch. 10 · Appendix D Build 4
**Objective:** reusable verification services — KYC, KYB, beneficial ownership, the
Verification Intelligence Framework, verification lifecycle, Identity Intelligence Score™,
verification dashboard.
**Dependencies:** Builds 1–3.

Ch. 10.9 is the architectural instruction for the whole build: rather than each module
implementing its own verification logic, every verification activity runs through one
common framework producing standardised, reusable, auditable results. Ch. 10.16: do not
create independent verification mechanisms for individual modules.

Ch. 10.3 is the commercial idea: identity is a reusable compliance asset, not a
transaction-specific record. Verify a company once, reuse it across transactions subject
to document validity and policy.

---

### B4-01 — Build the Verification Intelligence Framework
Size: XL — split before starting · Depends on: B3-10, B3-12

**User story**
As a developer, I want one service that runs every verification the platform performs, so
that KYC, KYB, document and asset checks produce results in the same shape.

**Description**
Ch. 10.9. The framework accepts a verification request of any type, orchestrates
collection and validation, writes an evidence record via B3-10, and publishes a
standardised result. It supplies the Risk Engine, the Compliance Intelligence Profile™,
the Passport, the Copilot and the Executive Compliance Brief™ (Ch. 10.9).

**Split guidance:** separate the request/result contract and lifecycle from the
type-specific handlers. Land the contract first; B4-03 to B4-09 then add handlers against
a stable interface.

**Acceptance criteria**
- [ ] One service handles verification requests of every type in Ch. 10.10.
- [ ] Every verification receives a unique verification identifier (Ch. 10.14).
- [ ] Results share one standardised shape regardless of type or source.
- [ ] Results are versioned; a re-verification supersedes rather than overwrites
      (Ch. 10.14).
- [ ] Verification history is immutable (Ch. 10.14).
- [ ] Every verification event writes an audit event (Ch. 10.14).
- [ ] No module can record a verification result except through this framework —
      enforced by an architecture test.

---

### B4-02 — Implement the verification lifecycle
Size: M · Depends on: B4-01

**User story**
As a compliance officer, I want each verification to move through defined stages, so that
I can see whether a check is waiting on evidence, on an external provider, or on me.

**Description**
Ch. 10.11: Verification Requested → Evidence Collected → Internal Validation → External
Verification (if applicable) → Verification Completed → Verification Stored → Compliance
Intelligence Updated → Periodic Revalidation. Verification history is never deleted.

**Acceptance criteria**
- [ ] All eight Ch. 10.11 stages exist, with permitted transitions declared once.
- [ ] The external-verification stage is skippable when no provider applies, without
      leaving a gap in the record.
- [ ] Completion updates the Compliance Intelligence Profile automatically (Ch. 10.11).
- [ ] Each stage transition writes an audit event and appears on the transaction timeline.
- [ ] A verification cannot skip from Requested to Completed — asserted by test.
- [ ] Stage is distinct from result; a completed verification may have concluded
      negatively.

---

### B4-03 — Build individual Identity Profiles (KYC)
Size: L · Depends on: B4-01, B2-04

**User story**
As a compliance officer, I want a structured profile for each individual participant, so
that identity evidence is assessed once and held in one place.

**Description**
Ch. 10.4: personal information (full name, date of birth, nationality, country of
residence, residential address, contact details), identification documents (passport,
national ID, driver licence, residence permit), and compliance indicators (PEP status,
sanctions screening, verification status, document validity, identity confidence level).

**Acceptance criteria**
- [ ] An Identity Profile stores every Ch. 10.4 field, with mandatory fields declared.
- [ ] Every individual receives a unique identity identifier (Ch. 10.14).
- [ ] Identity documents link to Build 3 documents rather than being uploaded separately
      (Ch. 9 implementation note).
- [ ] PEP and sanctions indicator fields exist and read `Not Screened` until Build 10 —
      never `Clear`, which would assert an unperformed check.
- [ ] Profiles are permission-filtered — a Laboratory Reviewer cannot read participant
      identity data (Ch. 6.4).
- [ ] Profile creation and every field change are audited.

---

### B4-04 — Build Organization Profiles (KYB)
Size: L · Depends on: B4-01, B1-02

**User story**
As a compliance officer, I want a reusable profile for each organisation, so that
verifying a counterparty once serves every future transaction with them.

**Description**
Ch. 10.5: organisation information (legal name, registration number, jurisdiction, legal
form, incorporation date, registered address, tax registration), corporate governance
(directors, authorised representatives, shareholders, beneficial owners) and corporate
documents.

**Acceptance criteria**
- [ ] An Organization Profile stores every Ch. 10.5 field.
- [ ] Every organisation receives a unique organisation identifier (Ch. 10.14).
- [ ] Directors, authorised representatives and shareholders are modelled as related
      records, each linkable to an Identity Profile from B4-03.
- [ ] Corporate documents link to Build 3 documents rather than duplicating storage.
- [ ] The profile is distinct from the tenant organisation record in B1-02 — a
      counterparty can be profiled without being a platform tenant.
- [ ] Profile changes are audited and versioned.

---

### B4-05 — Model beneficial ownership
Size: XL — split before starting · Depends on: B4-04

**User story**
As a compliance officer, I want the ownership chain above a counterparty represented
structurally, so that I can see who ultimately controls it rather than reading a PDF.

**Description**
Ch. 10.6: ownership hierarchy, ownership percentages, indirect ownership structures,
authorised representatives, historical ownership changes and verification status. The
platform must distinguish declared ownership from verified ownership. The tech-lead brief
flags this as the weakest external-data area — several EU UBO registers closed to public
access after the 2022 CJEU ruling, so verification will likely rest on commercial data
plus attestation rather than lookup.

**Split guidance:** separate the ownership graph model from indirect/percentage
calculation and from the verification workflow over it.

**Acceptance criteria**
- [ ] Ownership is modelled as a graph supporting indirect chains, not a flat list.
- [ ] Effective ownership percentage through indirect chains is calculated and shown with
      the path that produced it.
- [ ] Declared and verified ownership are separately recorded and separately displayed
      (Ch. 10.6) — never merged into one status.
- [ ] Historical ownership changes are retained; the current structure is a view over
      history.
- [ ] A cyclical ownership structure is detected and reported rather than causing a
      non-terminating calculation.
- [ ] UBO completeness is expressed as a percentage of ownership accounted for, so an
      incomplete chain is visible.
- [ ] Every ownership change is audited.

---

### B4-06 — Reuse verified identities across transactions
Size: L · Depends on: B4-03, B4-04, B3-11

**User story**
As a trader, I want a counterparty verified last month to count on this month's
transaction, so that I am not asked for the same documents again.

**Description**
Ch. 10.3: once verified, identity intelligence may be reused across transactions, subject
to document validity, organisational policy and regulatory requirements. Ch. 10.13:
identity information shall not be duplicated across transactions. This is the reuse claim
the product's value rests on, and it is also the place where a stale verification does
the most damage.

**Acceptance criteria**
- [ ] A transaction references existing Identity and Organization Profiles rather than
      copying them.
- [ ] Reuse is refused when the underlying evidence has expired per B3-11.
- [ ] Reuse is governed by a configurable policy — maximum age, required verification
      types — rather than being unconditional.
- [ ] The transaction shows when the reused verification was performed, not merely that
      it passed.
- [ ] A profile update propagates to every transaction referencing it, and each affected
      transaction's readiness recalculates.
- [ ] Cross-organisation reuse respects permissions: reuse never discloses to one tenant
      that another tenant verified the same party.
- [ ] Every reuse decision is audited.

---

### B4-07 — Verify documents through the framework
Size: M · Depends on: B4-01, B3-05

**User story**
As a compliance officer, I want document verification to produce the same kind of result
as every other check, so that the Risk Engine can consume it without special cases.

**Description**
Ch. 10.10 Document Verification covers authenticity, completeness, validity, expiration
and consistency. Build 3 already implements the reviewer's approve/reject action; this
task routes that action through the framework so it emits a standardised result and
evidence record.

**Acceptance criteria**
- [ ] The B3-05 verification action creates a framework verification and an evidence
      record.
- [ ] Consistency checks across documents — name and date agreement between an ID and a
      corporate record — are recorded as findings, not silently dropped.
- [ ] Expiry from B3-11 flows through as a verification result change.
- [ ] Document verification results are consumable by the Risk Engine without
      type-specific handling.
- [ ] No regression: the Build 3 reviewer experience is unchanged.

---

### B4-08 — Verify assets
Size: L · Depends on: B4-01, B2-05

**User story**
As a laboratory reviewer, I want to record my inspection result against the asset, so
that the transaction reflects an authenticated stone rather than a claimed one.

**Description**
Ch. 10.10 Asset Verification: laboratory certificates, certificate authenticity, asset
characteristics, digital asset identity, gemological verification. Ch. 6.2: laboratories
upload certificates and record verification results but do not participate in compliance
approval.

**Acceptance criteria**
- [ ] A Laboratory Reviewer can record a verification result against an asset and attach
      its certificate.
- [ ] A Laboratory Reviewer cannot approve, reject or influence the compliance review
      (Ch. 6.2) — asserted by test.
- [ ] The laboratory sees the asset and its own submissions, and nothing commercial
      (Ch. 6.4).
- [ ] Certificate authenticity is recorded as a field with source, ready for the Build 10
      provider check, and reads `Not Verified` until then.
- [ ] Asset characteristics recorded by the laboratory are compared against those declared
      in B2-05, and divergences are surfaced as findings.
- [ ] Asset verification advances the B2-03 lifecycle stage and recalculates readiness.

---

### B4-09 — Verify transaction behaviour (KYT)
Size: L · Depends on: B4-01, B2-01

**User story**
As a compliance officer, I want to see whether this transaction fits the pattern of the
parties' previous activity, so that an unusual deal is visible before it completes.

**Description**
Ch. 10.10 Transaction Verification (KYT): transaction patterns, consistency, historical
behaviour, geographic patterns, anomalies, repeated behaviour. The PRD's own note treats
KYT as a sub-engine feeding the Risk Engine rather than a standalone module — the analysis
lands in Build 5, the verification type and its evidence shape land here.

**Acceptance criteria**
- [ ] A KYT verification type exists and produces standardised results and evidence.
- [ ] Value-versus-asset consistency is checked — declared transaction value against
      declared asset value — and divergence beyond a configurable threshold is a finding.
- [ ] Geographic pattern data is captured from origin and destination countries.
- [ ] Historical behaviour queries respect tenancy: a KYT check never surfaces another
      tenant's transactions.
- [ ] Findings carry evidence references so the Risk Engine can cite them (Ch. 11.7).
- [ ] Pattern thresholds are configuration, not code.

---

### B4-10 — Define the external verification adapter interface
Size: M · Depends on: B4-01, B3-13

**User story**
As a developer, I want the external-provider boundary defined before any provider is
chosen, so that Build 10 adds adapters instead of restructuring the engine.

**Description**
Ch. 10.10 External Verification names the categories: identity providers, corporate
registries, sanctions providers, gemological intelligence providers, government
registries. Ch. 17.5 names providers by capability, never by vendor — preserve that. No
real provider is integrated in this build.

**Acceptance criteria**
- [ ] An adapter interface exists covering request, response, error and timeout.
- [ ] The interface is expressed in capability terms, with no vendor-specific
      vocabulary.
- [ ] Adapter results populate the B3-10 evidence envelope, preserving origin information
      (Ch. 10.14).
- [ ] Every adapter call emits the B3-13 outbound-call audit event.
- [ ] Failures and timeouts map to the B3-12 degraded-mode states.
- [ ] A test-double adapter proves the path end to end without an external dependency.

---

### B4-11 — Calculate the Identity Intelligence Score™
Size: M · Depends on: B4-03, B4-04, B4-05

**User story**
As a compliance officer, I want a single measure of how well we know the parties, so that
I can distinguish a thoroughly documented counterparty from a thinly evidenced one.

**Description**
Ch. 10.8: represents completeness, reliability and quality of identity information.
Illustrative factors: document validity, verification completion, beneficial ownership
completeness, document currency, address verification, organisational verification,
external verification confidence. It complements the Risk Score™ and does not replace it.

**Acceptance criteria**
- [ ] Factors and weights are declared in configuration and documented, as for B0-03.
- [ ] The score recalculates automatically when any contributing verification changes.
- [ ] The breakdown is inspectable, showing each factor's contribution and the evidence
      behind it.
- [ ] Unverified declarations contribute less than verified evidence, per Rule 7.
- [ ] Factors depending on external verification are excluded and the exclusion is stated,
      rather than scored as zero, until Build 10.
- [ ] The score is never presented as a risk judgement (Ch. 10.8).
- [ ] Recalculation is audited with old and new values.

---

### B4-12 — Build the verification dashboard
Size: L · Depends on: B4-02, B4-11

**User story**
As a compliance officer, I want one view of every outstanding verification, so that I can
chase the specific missing check rather than re-reading the whole file.

**Description**
Appendix D Build 4 deliverable. Presents verification state across participants,
organisations, documents and assets for a transaction, and across transactions for a
reviewer's queue.

**Acceptance criteria**
- [ ] Per transaction, every required verification is listed with its current lifecycle
      stage and result.
- [ ] Outstanding, expired and failed verifications are visually distinct from each other
      and from unavailable (B3-12).
- [ ] Each row offers the action that would advance it.
- [ ] The dashboard is permission-filtered; a Trader sees what is outstanding from them
      and not internal review state.
- [ ] Across transactions, a reviewer can filter by verification type and status.
- [ ] The view meets the B0-04 latency target.

---

### B4-13 — Trigger periodic revalidation
Size: M · Depends on: B4-02, B3-11

**User story**
As a compliance officer, I want verifications to come back to me when they age out, so
that a long-running transaction does not rest on year-old checks.

**Description**
Ch. 10.11's final stage and Ch. 10.14: verification expiration automatically triggers
re-evaluation where applicable.

**Acceptance criteria**
- [ ] Revalidation intervals are configurable per verification type.
- [ ] Expiry automatically creates a revalidation request rather than only changing a
      status.
- [ ] Affected transactions recalculate readiness and Identity Intelligence Score, and
      raise the Ch. 8.8 alert.
- [ ] Revalidation preserves the prior verification in history rather than replacing it.
- [ ] A transaction already closed or archived does not generate revalidation work.
- [ ] Revalidation events are audited and attributed to the system.

---
## Build 5 — Explainable Compliance Intelligence Risk Engine

**PRD:** Ch. 11 · Appendix D Build 5
**Objective:** turn verification into explainable compliance intelligence — Risk Score™,
Readiness Score™, Identity Intelligence Score™, evidence-based assessment, confidence
level, recommended actions, and the Compliance Intelligence Profile™.
**Dependencies:** Builds 1–4.

Ch. 11.3 is the constraint the whole build turns on: the platform shall never produce an
unexplained Risk Score™. Every assessment answers why the score was assigned, which
evidence supports it, what is missing, what raised risk, what lowered it, and what would
improve the posture.

Ch. 11.14 makes the architectural point: the Risk Engine is not the product. The
Compliance Intelligence Profile™ is, and the Risk Engine is one of the services that
produces it.

---

### B5-01 — Build the Risk Engine as a centralised service
Size: L · Depends on: B4-01

**User story**
As a developer, I want risk computed in exactly one place, so that the workspace, the
Passport and analytics can never disagree about a transaction's score.

**Description**
Ch. 11.13: do not calculate risk independently within UI components or individual
modules. The engine consumes standardised outputs from the Verification Intelligence
Framework and the document, transaction, asset and external intelligence sources
(Ch. 11.4).

**Acceptance criteria**
- [ ] One service computes all three indicators; no other module performs risk
      arithmetic, enforced by an architecture test.
- [ ] Inputs arrive as standardised verification results from B4-01, not by reaching into
      other modules' tables.
- [ ] The engine is callable synchronously for a single transaction and in bulk for
      recalculation.
- [ ] Adding a new input source requires no change to the scoring interface (Ch. 11.12).
- [ ] Every calculation run is audited with its inputs' versions.

---

### B5-02 — Wire the risk intelligence inputs
Size: L · Depends on: B5-01

**User story**
As a compliance officer, I want the score to reflect everything the platform knows, so
that a verified laboratory certificate actually changes the assessment.

**Description**
Ch. 11.4 lists five input families: Identity & Verification Intelligence, Document
Intelligence, Transaction Intelligence (KYT), Asset Intelligence and External
Intelligence. External Intelligence has no provider until Build 10.

**Acceptance criteria**
- [ ] Each of the five Ch. 11.4 families is represented as a named input with a defined
      contract.
- [ ] An input family with no data available is excluded from the calculation and the
      exclusion is reported, rather than contributing zero.
- [ ] External Intelligence is present and inactive until Build 10, and the Profile states
      that it is unavailable rather than clear (B3-12).
- [ ] Every input carries the evidence references that produced it.
- [ ] Input availability is visible to the user, so a low confidence level is
      self-explanatory.

---

### B5-03 — Calculate the Risk Score™
Size: L · Depends on: B5-02

**User story**
As a compliance officer, I want a risk measure for the transaction, so that I can
prioritise the deals that need the most scrutiny.

**Description**
Ch. 11.5 lists illustrative factors: jurisdiction risk, sanctions exposure, PEP exposure,
verification quality, transaction behaviour, asset verification, document quality. As
with readiness, the PRD gives factors without weights — this needs the same treatment as
B0-03 and the same named owner.

⚠ **ASSUMPTION** — weights are not specified in the PRD. Ship configurable weights with a
documented default set, and require sign-off before any score is shown outside the
platform.

**Acceptance criteria**
- [ ] All seven Ch. 11.5 factors are implemented, with weights in configuration.
- [ ] The weighting default set is documented and signed off by a named owner before
      release.
- [ ] Factors that depend on Build 10 external data are excluded and reported as
      unavailable, never defaulted to a favourable value.
- [ ] Risk and readiness are separately computed and never derived from one another
      (Ch. 11.5: a transaction may have low risk and low readiness).
- [ ] Score changes are versioned, with prior values retained (Ch. 11.11).
- [ ] The score is refused rather than estimated when insufficient inputs exist; the UI
      shows "Not yet available".

---

### B5-04 — Cite evidence for every risk factor
Size: L · Depends on: B5-03, B3-10

**User story**
As a bank reviewer, I want to click from a risk factor to the evidence behind it, so that
I can judge the underlying document rather than trusting the number.

**Description**
Ch. 11.7: every risk conclusion shall reference supporting evidence, and evidence shall
be linked rather than duplicated. This is why B3-10 built a stable evidence record — the
citation has to point somewhere durable.

**Acceptance criteria**
- [ ] Every contributing factor carries at least one evidence reference, or is explicitly
      marked as derived from absence of evidence.
- [ ] Evidence is referenced by identifier, never copied into the assessment.
- [ ] Following a citation opens the underlying document, verification or external result,
      subject to the viewer's permissions.
- [ ] A factor with no evidence and no absence-justification fails validation — the
      assessment cannot be stored.
- [ ] Citations survive document versioning: an assessment cites the version that was
      current when it ran (Ch. 13.8).

---

### B5-05 — Distinguish verified evidence from declared information
Size: M · Depends on: B5-04

**User story**
As a compliance officer, I want to see which parts of the assessment rest on checked
evidence and which on what a party told us, so that I know how much weight to give it.

**Description**
Ch. 11.11: verified evidence shall be distinguished from user-declared information.
Ch. 5.11 Rule 7: only verified information contributes fully. Ch. 5.8 requires the
platform to always distinguish verified from unverified.

**Acceptance criteria**
- [ ] Every input carries a provenance marker: verified, declared, or externally sourced.
- [ ] Declared information contributes at a reduced weight defined in configuration, and
      the reduction is visible in the breakdown.
- [ ] The UI visually distinguishes the two everywhere a score or factor appears.
- [ ] Rule 7 is asserted by the B1-11 invariant suite with a test that verifying
      previously declared information changes the score.
- [ ] The distinction propagates to the Profile, Passport and Copilot without
      recomputation.

---

### B5-06 — Generate structural explanations
Size: L · Depends on: B5-04, B5-05

**User story**
As a compliance officer, I want every score accompanied by the reasoning behind it, so
that I can defend the assessment to a counterparty without reverse-engineering it.

**Description**
Ch. 11.3 requires six questions answered for every assessment. These explanations are
*structural* — derived deterministically from the factor breakdown, not generated by a
language model. The Copilot in Build 6 renders them into prose; it does not invent them.
This ordering matters: an explanation that only exists when the model is available is not
an explanation.

**Acceptance criteria**
- [ ] Every assessment answers all six Ch. 11.3 questions from structured data.
- [ ] Explanations are deterministic — the same inputs produce the same explanation.
- [ ] Risk-increasing and risk-reducing factors are separately identified.
- [ ] Missing information is listed specifically, naming the participant, document or
      check.
- [ ] Explanations exist and are complete with the Copilot disabled.
- [ ] Ch. 5.11 Rule 4 — no recommendation without explanation — is asserted by the B1-11
      suite.

---

### B5-07 — Calculate the Confidence Level
Size: M · Depends on: B5-02

**User story**
As a bank reviewer, I want to know how reliable the assessment is, so that I can tell a
confident low-risk verdict from one based on thin information.

**Description**
Ch. 11.8: influenced by verification completeness, evidence quality, availability of
external verification, information consistency and outstanding verification activities.
Critically, confidence is not a measure of risk — it reflects the reliability of available
information.

**Acceptance criteria**
- [ ] Confidence renders as High, Medium or Low, per Ch. 11.8.
- [ ] All five Ch. 11.8 influences are implemented.
- [ ] Confidence is capped below High while any Ch. 11.4 input family is unavailable —
      including External Intelligence before Build 10.
- [ ] The UI never presents confidence adjacent to risk in a way that could be read as a
      combined verdict.
- [ ] The factors driving the current confidence level are inspectable.
- [ ] A test asserts that low risk with low confidence is presented distinctly from low
      risk with high confidence.

---

### B5-08 — Generate recommended actions
Size: M · Depends on: B5-06

**User story**
As a compliance officer, I want to be told the specific next step that would most improve
this transaction, so that I am not deciding where to start from a list of gaps.

**Description**
Ch. 11.9 examples: complete missing verification, upload required documents, perform
enhanced KYT analysis, request additional ownership information, escalate for manual
review, refresh expired verification. Recommendations are advisory; final decisions
remain with humans (Ch. 11.9, Ch. 12.10).

**Acceptance criteria**
- [ ] Recommendations are generated from the structural gap analysis in B5-06, not from a
      language model.
- [ ] Each recommendation names the specific target — which participant, which document,
      which verification.
- [ ] Each recommendation states its expected effect on readiness or confidence.
- [ ] Recommendations are ordered by impact.
- [ ] No recommendation can transition a compliance state automatically — asserted by
      test (tech-lead brief §1: no AI output may auto-transition a compliance state).
- [ ] Ch. 5.11 Rule 3 — every recommendation references evidence — is asserted by the
      B1-11 suite.

---

### B5-09 — Assemble the Compliance Intelligence Profile™
Size: L · Depends on: B5-03, B5-07, B5-08, B4-11, B2-09

**User story**
As a developer of any downstream module, I want one object describing a transaction's
compliance state, so that the Passport, the Copilot and analytics all read the same
thing.

**Description**
Ch. 11.6: the three indicators consolidate into a single Profile containing Risk Score™,
Transaction Readiness Score™, Identity Intelligence Score™, evidence summary, missing
information, verification summary, AI executive summary, confidence level and recommended
actions. Ch. 11.14 makes it the single source of truth for compliance intelligence.

**Acceptance criteria**
- [ ] The Profile contains all nine Ch. 11.6 elements.
- [ ] Exactly one current Profile exists per transaction.
- [ ] The AI executive summary field is present and empty until Build 6, and its absence
      is stated rather than hidden.
- [ ] Downstream modules read the Profile and never recompute its contents — enforced by
      architecture test.
- [ ] The Profile always reflects the latest validated assessment (Ch. 11.11).
- [ ] Profile assembly is atomic — a partially updated Profile is never observable.

---

### B5-10 — Recalculate continuously on relevant events
Size: L · Depends on: B5-09

**User story**
As a compliance officer, I want the assessment to update the moment new evidence lands,
so that I am never acting on a stale picture.

**Description**
Ch. 11.10 and Ch. 5.4: compliance intelligence is built progressively, not calculated at
one point in time. Ch. 11.11: assessments recalculate automatically after relevant
events. Ch. 5 implementation note lists the cascade — recalculate risk, refresh
explanations, update verification status, regenerate the Passport, record the audit
event.

**Acceptance criteria**
- [ ] Verification changes, document changes, participant changes and asset changes each
      trigger recalculation.
- [ ] Recalculation is idempotent; a duplicated trigger produces one new version, not two.
- [ ] Recalculation completes within the B0-04 latency target or is asynchronous with
      visible in-progress state — never silently stale.
- [ ] A failed recalculation leaves the previous Profile intact and raises an alert
      rather than publishing a partial result.
- [ ] The cascade to the Passport (B7-01) is triggered by Profile change, not by a
      user action.
- [ ] Each recalculation writes an audit event naming the triggering event.

---

### B5-11 — Version and retain Profile history
Size: M · Depends on: B5-09

**User story**
As an auditor, I want to see what the compliance picture looked like when a decision was
taken, so that I can assess the decision against what was known at the time.

**Description**
Ch. 11.11: historical assessments shall remain available for audit. Build 7 depends on
this — Ch. 13.8 requires every Passport version to preserve the Profile version it was
generated from.

**Acceptance criteria**
- [ ] Every recalculation creates a new immutable Profile version.
- [ ] Versions carry a timestamp, the triggering event and the evidence versions used.
- [ ] A historical Profile can be retrieved and rendered exactly as it stood.
- [ ] Version history is retained per the B0-06 retention decision.
- [ ] No process can modify a stored Profile version.
- [ ] Retrieval of a historical Profile is permission-filtered like the current one.

---

### B5-12 — Publish Profile changes to downstream services
Size: M · Depends on: B5-10

**User story**
As a developer of the Passport, I want to be notified when a Profile changes, so that the
Passport is current without polling.

**Description**
Ch. 11.13: automatically notify downstream services whenever the Profile changes, and
ensure the Passport, Copilot, Executive Compliance Brief™ and Enterprise Analytics all
consume the same Profile.

**Acceptance criteria**
- [ ] A Profile change emits an event carrying the transaction and new version
      identifiers, not the Profile contents.
- [ ] Consumers subscribe without the engine knowing who they are.
- [ ] Delivery is at-least-once and consumers are idempotent.
- [ ] A slow or failing consumer does not delay or fail the recalculation.
- [ ] Event emission is audited.

---

### B5-13 — Surface risk intelligence in the workspace
Size: M · Depends on: B5-09, B2-08

**User story**
As a compliance officer, I want the three scores and their explanations in the
transaction workspace, so that I can act on them where I am already working.

**Description**
Fills the panels left empty in B2-08 and activates the risk-dependent KPIs, queue
criteria and alerts deferred in B2-11, B2-12 and B2-16. Ch. 8.9: scores refresh
automatically when relevant data changes.

**Acceptance criteria**
- [ ] All three scores display with value, status indicator and plain-language
      explanation (Ch. 13.4 structure applies here too).
- [ ] Each score expands to its factor breakdown with evidence links.
- [ ] Scores refresh without a page reload when the Profile changes.
- [ ] Score visibility follows permissions — a Trader sees no risk score (tech-lead brief
      §2).
- [ ] The Ch. 8.8 "high risk detected" and "readiness below threshold" alerts activate.
- [ ] The B2-11 average-risk KPI and B2-12 critical-risk queue criterion activate.

---
## Build 6 — Compliance Intelligence Copilot™

**PRD:** Ch. 12 · also delivers the AI capabilities deferred from Ch. 9.6 and Ch. 10.12 ·
Appendix D Build 6
**Objective:** AI-assisted compliance guidance — explanations, executive summaries,
missing-information detection, evidence navigation, recommendations, chat, audit logging.
**Dependencies:** Builds 1–5.

Ch. 12.3 is the hard boundary: the Copilot is an assistant, not an autonomous
decision-maker, and the platform shall never permit it to approve, reject or authorise a
transaction. Ch. 12.14 sets the ambition: it is the primary interface through which users
interact with compliance intelligence, not a chat window bolted on.

Ch. 12.13 warns explicitly against building a generic chatbot. Everything the Copilot says
originates in the Compliance Intelligence Profile™ from Build 5.

---

### B6-01 — Stand up the Copilot service
Size: L · Depends on: B5-09

**User story**
As a developer, I want one AI service serving every module, so that document analysis,
risk explanation and the chat interface share the same grounding and guardrails.

**Description**
Ch. 4 AI Independence Principle: the AI engine is an independent layer serving the whole
system, not logic embedded per module. Ch. 12.13: the Copilot maintains no independent
business logic and no separate risk calculations.

**Acceptance criteria**
- [ ] One service handles every AI request in the platform.
- [ ] No module calls a model provider directly — enforced by an architecture test.
- [ ] Model provider and model version are configuration, changeable without code changes.
- [ ] The service degrades to unavailable per B3-12 when the provider fails; it never
      returns a fabricated result on error.
- [ ] Cost and token usage are recorded per request.
- [ ] Requests carry a timeout, and a timeout surfaces as unavailable rather than as an
      empty answer.

---

### B6-02 — Ground every response in the Profile
Size: L · Depends on: B6-01, B5-06

**User story**
As a compliance officer, I want the Copilot to describe what the platform actually knows,
so that I never have to check whether it invented something.

**Description**
Ch. 12.11: every explanation shall be derived from the current Compliance Intelligence
Profile™. B5-06 already produced deterministic structural explanations — the Copilot
renders those into language. It does not reason about risk independently.

**Acceptance criteria**
- [ ] Context assembly draws exclusively from the Profile, verification results, evidence
      records and audit data.
- [ ] Every response cites the Profile version it was generated from.
- [ ] A response containing a claim not present in the assembled context fails validation
      and is not shown.
- [ ] The Copilot never produces a score, only explanations of scores computed by B5-03.
- [ ] Where the platform has no information, the Copilot says so rather than inferring.
- [ ] A test asserts that disabling the Profile source produces a refusal, not a
      plausible answer.

---

### B6-03 — Apply permissions to AI responses
Size: L · Depends on: B6-02, B1-08

**User story**
As a compliance officer, I want to be sure the Copilot cannot tell a counterparty
something the interface would hide from them, so that AI is not a hole in the permission
model.

**Description**
Ch. 12.8: the Copilot operates under the same authorisation model as the platform and
shall never expose information beyond the requesting user's permissions. The same
transaction therefore generates different explanations for different roles. Ch. 6.7: AI
explanations follow the same permission model as transaction data.

**Acceptance criteria**
- [ ] Context assembly applies B1-08 redaction *before* any content reaches the model —
      restricted data never enters the prompt.
- [ ] Filtering at the response stage is additionally applied but is never the only
      control.
- [ ] The same question from two roles on one transaction produces demonstrably different
      answers, asserted by test.
- [ ] Prompt-injection attempts in user-supplied content — document text, participant
      names, comments — cannot cause disclosure beyond the requester's permissions.
- [ ] A test suite covers all seven roles against a transaction containing restricted
      fields.
- [ ] Every AI request records the permission context it ran under.

---

### B6-04 — Explain compliance intelligence in natural language
Size: M · Depends on: B6-02

**User story**
As a bank reviewer, I want a plain-language account of why this transaction scores as it
does, so that I can brief a credit committee without a compliance background.

**Description**
Ch. 12.5 Explain. Ch. 12.7 requires every response to include, where applicable, a
plain-language explanation, supporting evidence, confidence level, related verification
results, recommended actions and links to relevant modules — and to distinguish verified
information, user-declared information, AI interpretation and recommendations.

**Acceptance criteria**
- [ ] Responses include every applicable Ch. 12.7 element.
- [ ] The four Ch. 12.7 categories are visually distinguished, so AI interpretation is
      never mistaken for verified fact.
- [ ] Explanations answer the Ch. 12.6 example questions without special-casing them.
- [ ] Confidence level from B5-07 accompanies each explanation.
- [ ] An explanation never contradicts the deterministic B5-06 explanation it renders —
      asserted by consistency test.

---

### B6-05 — Generate the AI executive summary
Size: M · Depends on: B6-04

**User story**
As a compliance officer, I want a short summary of a transaction's compliance posture, so
that I can brief a colleague in thirty seconds.

**Description**
Ch. 12.5 Summarize. This populates the AI executive summary field left empty in the
Profile by B5-09, and appears in the Passport's executive summary section (Ch. 13.4).

**Acceptance criteria**
- [ ] A summary is generated on Profile change and stored against that Profile version.
- [ ] The summary is regenerated, not edited, when the Profile changes.
- [ ] Summary generation failure leaves the field empty with a stated reason, never stale
      content presented as current.
- [ ] The summary states the confidence level and the most significant outstanding item.
- [ ] Summaries are role-aware per B6-03 — the Passport's bank view carries a bank-safe
      summary.
- [ ] Generation is audited with model version and timestamp.

---

### B6-06 — Detect and report missing information
Size: M · Depends on: B6-02, B5-08

**User story**
As a trader, I want to be told exactly what is still needed from me, so that I can close
the gaps in one pass rather than five.

**Description**
Ch. 12.5 Identify Missing Information: incomplete verification, missing documents,
outstanding actions. The structural gap analysis already exists in B5-06; this presents it
conversationally and, for a Trader, in terms of what they can act on.

**Acceptance criteria**
- [ ] Missing items are enumerated specifically, naming participant, document type and
      verification.
- [ ] The list is filtered to what the asking role can act on.
- [ ] Each item links directly to the action that resolves it.
- [ ] The list matches the B5-06 structural analysis exactly — no items invented, none
      omitted.
- [ ] A transaction with nothing missing produces an explicit statement to that effect.

---

### B6-07 — Navigate to supporting evidence
Size: M · Depends on: B6-04, B5-04

**User story**
As a compliance officer, I want to jump from a Copilot statement to the document behind
it, so that I can verify the assistant rather than trust it.

**Description**
Ch. 12.5 Navigate Evidence: guide users directly to supporting evidence for every
recommendation. Ch. 12.11: every recommendation shall reference available evidence.

**Acceptance criteria**
- [ ] Every factual claim in a response carries a resolvable evidence link.
- [ ] Links respect permissions and do not reveal the existence of inaccessible evidence.
- [ ] A claim that cannot be linked to evidence is not emitted.
- [ ] Following a link opens the evidence in context without losing the conversation.
- [ ] Ch. 5.11 Rule 3 is asserted for Copilot output by the B1-11 suite.

---

### B6-08 — Explain changes and compare Profile versions
Size: M · Depends on: B6-04, B5-11

**User story**
As a compliance officer returning after a week, I want to know what changed since I last
looked, so that I review the delta rather than the whole file.

**Description**
Ch. 12.5 Explain Changes and Compare Versions: describe what changed since the previous
assessment and explain differences between historical Profiles. Ch. 12.6 includes "What
changed since yesterday?" and "Why did the Compliance Passport™ change?"

**Acceptance criteria**
- [ ] A user can request the difference between the current Profile and any prior version.
- [ ] The comparison names what changed, what caused it and its effect on each score.
- [ ] The diff is computed structurally from B5-11 versions; the model narrates it.
- [ ] Comparison respects permissions on both versions.
- [ ] "Why did the Passport change?" resolves to the underlying Profile change.

---

### B6-09 — Build the chat interface in the workspace
Size: L · Depends on: B6-04, B6-06, B6-07, B2-08

**User story**
As a compliance officer, I want to ask questions about the transaction I am looking at,
so that I get answers in context instead of searching the interface.

**Description**
Ch. 12.13: the Copilot should behave as an enterprise compliance assistant embedded
within the transaction workspace, not a generic chatbot. It fills the right-hand panel
reserved in Ch. 7.5 and left empty by B2-08.

**Acceptance criteria**
- [ ] The Copilot occupies the transaction workspace panel and knows which transaction is
      open without the user restating it.
- [ ] Suggested questions are offered from Ch. 12.6, seeded from the transaction's actual
      gaps.
- [ ] Conversation history persists per user per transaction and is permission-scoped.
- [ ] Responses stream, with a visible in-progress state.
- [ ] The panel is available from the workspace list view as well, summarising the current
      workload per Ch. 8.3's AI Insight Panel.
- [ ] The Ch. 8.3 AI Insight Panel deferred in Build 2 is activated here.

---

### B6-10 — Enforce human-in-the-loop guardrails
Size: M · Depends on: B6-01

**User story**
As a compliance officer, I want it to be structurally impossible for the AI to approve
anything, so that accountability for compliance decisions stays with people.

**Description**
Ch. 12.10 requires human approval for compliance approval, manual escalation, transaction
rejection, final compliance review and organisational decisions. Ch. 12.3: the Copilot may
recommend; it shall not decide. Ch. 12.11: it shall never bypass organisational workflow
rules.

**Acceptance criteria**
- [ ] The Copilot service holds no permission that can transition a compliance state —
      enforced at the authorisation layer, not by prompt instruction.
- [ ] A test attempts every state transition as the Copilot identity and each is refused.
- [ ] Recommendations render as suggestions requiring an explicit human action to enact.
- [ ] Accepting a recommendation records the human who accepted it, not the AI that
      suggested it.
- [ ] Prompt content cannot escalate the service's permissions.

---

### B6-11 — Log and trace every AI interaction
Size: M · Depends on: B6-01, B1-09

**User story**
As an auditor, I want every AI interaction reconstructable, so that I can assess whether a
reviewer was well or badly advised.

**Description**
Ch. 12.9 requires preservation of evidence used, Profile version, generation timestamp,
confidence level and model version. Ch. 12.11: every AI interaction is recorded in the
audit trail.

**Acceptance criteria**
- [ ] Every request and response is persisted with all five Ch. 12.9 elements.
- [ ] The requesting user, their role and the permission context are recorded.
- [ ] Logs are append-only via B1-09 and are queryable by transaction and by user.
- [ ] A past response can be re-displayed exactly as the user saw it.
- [ ] AI activity is exposed to the Auditor role, per Appendix D Build 9's AI Activity
      deliverable.
- [ ] Personal data in AI logs follows the B0-06 retention decision.

---

### B6-12 — Deliver AI document intelligence
Size: L · Depends on: B6-01, B3-05

**User story**
As a compliance officer, I want uploaded documents summarised and checked automatically,
so that I read the exceptions rather than every page.

**Description**
Ch. 9.6, deferred from Build 3 because Appendix D places Document Intelligence outside
Builds 1–3: extract key information, identify missing fields, detect inconsistencies,
summarise content, suggest category, identify possible duplicates, highlight verification
issues. Ch. 9.6 is explicit that AI provides recommendations only.

**Acceptance criteria**
- [ ] Analysis runs on upload and on each new version (Ch. 9.11).
- [ ] Extracted fields are stored separately from the document and marked as AI-derived,
      never as verified.
- [ ] Category suggestion pre-fills but does not set the B3-03 classification; a human
      confirms.
- [ ] Inconsistencies between a document and the transaction record are raised as findings
      with both values shown.
- [ ] The AI summary area built in B3-07 is populated.
- [ ] Near-duplicate detection deferred from B3-09 is delivered here.
- [ ] No AI output changes a document's verification status.

---

### B6-13 — Deliver AI verification intelligence
Size: M · Depends on: B6-01, B4-02

**User story**
As a compliance officer, I want the platform to flag verification problems I might miss,
so that expired or duplicated identities do not pass unnoticed.

**Description**
Ch. 10.12: summarise verification results, identify missing information, detect
inconsistencies, highlight expired verification, identify duplicate identities, recommend
additional verification. Recommendations remain advisory; final verification decisions are
made by authorised users.

**Acceptance criteria**
- [ ] Verification results are summarised per participant and per transaction.
- [ ] Potential duplicate identities are flagged across profiles, respecting tenancy —
      never disclosing another tenant's records.
- [ ] Inconsistencies across documents for one identity are raised with both sources
      shown.
- [ ] Expired verification highlighting reinforces, and never replaces, the deterministic
      B3-11 expiry.
- [ ] No AI output changes a verification status — asserted by test.

---
## Build 7 — Compliance Passport™

**PRD:** Ch. 13 · Appendix D Build 7
**Objective:** the platform's signature deliverable — Passport, Executive Compliance
Brief™, PDF export, secure sharing, QR code, version management.
**Dependencies:** Builds 1–6.

Two engineering consequences from the tech-lead brief, both easy to get wrong:

- The Passport is **generated, never authored** (Ch. 13.3, Ch. 13.5). It is a live
  projection of the Profile. Nobody edits one. A Passport table with editable fields is a
  design failure, not a shortcut.
- It is **versioned and role-filtered** (Ch. 13.6, Ch. 13.8). Two organisations opening the
  same Passport see different content, and both views must be reproducible later for
  audit.

---

### B7-01 — Generate the Passport from the Profile
Size: L · Depends on: B5-09, B5-12

**User story**
As a compliance officer, I want the Passport to reflect the transaction's current state
automatically, so that it is never out of date and never needs maintaining.

**Description**
Ch. 13.5: generated dynamically from the current Profile; users shall never edit it; a
Profile change is automatically reflected. Ch. 13.13: not a separate editable database
object, and it duplicates no compliance data.

**Acceptance criteria**
- [ ] The Passport is derived from the current Profile on read; no compliance value is
      stored on a Passport record except version metadata.
- [ ] No API endpoint or UI affordance permits editing Passport content — asserted by
      test.
- [ ] A B5-12 Profile-change event updates the Passport with no user action.
- [ ] Ch. 5.11 Rules 1 and 2 — one Passport per transaction, one transaction per
      Passport — are asserted by the B1-11 suite.
- [ ] Ch. 7.10 is enforced: generation is refused until minimum required information
      exists, with a message naming what is missing.
- [ ] Generation writes an audit event and a timeline entry.

---

### B7-02 — Build the seven Passport sections
Size: XL — split before starting · Depends on: B7-01

**User story**
As a bank reviewer, I want one structured view covering the whole compliance picture, so
that I do not open six modules to reach a funding decision.

**Description**
Ch. 13.4 defines seven sections: Executive Summary, Compliance Intelligence Scores,
Verification Summary, Evidence Summary, Outstanding Items, AI Recommendations, Compliance
Timeline. Each has specified contents.

**Split guidance:** land the section framework plus Executive Summary and Scores first,
then Verification and Evidence, then Outstanding Items, Recommendations and Timeline.

**Acceptance criteria**
- [ ] Executive Summary shows transaction reference, current status, overall compliance
      status, AI executive summary, confidence level and last-updated.
- [ ] Each of the three scores shows current value, status indicator and plain-language
      explanation (Ch. 13.4).
- [ ] Verification Summary covers all seven Ch. 13.4 verification types, each with status,
      date and source.
- [ ] Evidence Summary references originals without duplication (Ch. 13.4, Ch. 11.7).
- [ ] Outstanding Items covers missing documents, pending verifications, required actions,
      expired verifications and workflow blockers.
- [ ] AI Recommendations are labelled advisory (Ch. 13.4).
- [ ] Compliance Timeline shows the major events listed in Ch. 13.4.
- [ ] Every section states unavailability explicitly rather than rendering empty.

---

### B7-03 — Render role-based Passport views
Size: L · Depends on: B7-02, B1-08

**User story**
As a compliance officer, I want to share the Passport with a bank without exposing my
internal notes, so that collaboration does not cost confidentiality.

**Description**
Ch. 13.6: the Compliance Officer sees the full operational Passport; the Bank Reviewer a
financing-oriented view; the Insurance Reviewer an underwriting-oriented view; the Auditor
historical versions with audit references. Every view originates from the same Profile.

**Acceptance criteria**
- [ ] Four named views exist per Ch. 13.6, all derived from one Profile.
- [ ] Redaction happens server-side via B1-08; a restricted field is absent from the
      response, not hidden in the client.
- [ ] The Ch. 6.4 exclusions hold: no internal compliance notes to the bank, no banking
      comments to the insurer, nothing commercial to the laboratory.
- [ ] Each rendered view records which view it was, so it can be reproduced later
      (Ch. 13.8).
- [ ] Two roles opening the same Passport URL receive different content, asserted by test
      on raw responses.
- [ ] Adding a role requires a view definition, not a new Passport implementation.

---

### B7-04 — Version Passports immutably
Size: L · Depends on: B7-01, B5-11

**User story**
As an auditor, I want the exact Passport a bank relied on six months ago, so that I can
audit the decision against what it actually showed.

**Description**
Ch. 13.8: every generation creates a new immutable version preserving generation
timestamp, Profile version, AI summary version, verification snapshot, evidence
references and audit reference. Ch. 13.11: historical versions remain immutable.

**Acceptance criteria**
- [ ] Every generation creates a version storing all six Ch. 13.8 elements.
- [ ] Stored versions cannot be modified by any role, enforced at the database level.
- [ ] A historical version renders exactly as issued, including the role view it was
      rendered for.
- [ ] Evidence references resolve to the document versions current at generation time, not
      to later versions.
- [ ] Retention follows organisational policy per Ch. 13.8 and the B0-06 decision.
- [ ] An exported Passport is reproducible from its stored version.

---

### B7-05 — Make every Passport statement explainable
Size: M · Depends on: B7-02, B5-06

**User story**
As a bank reviewer, I want to understand why the Passport says what it says, so that I am
not asked to trust an unexplained conclusion.

**Description**
Ch. 13.9: users shall understand why a score was assigned, which evidence supports it,
which verification contributed and what remains outstanding. The Passport shall never
present unexplained compliance conclusions.

**Acceptance criteria**
- [ ] Every score, status and conclusion expands to its explanation and evidence.
- [ ] Explanations come from B5-06 and B6-04, not from separate Passport logic.
- [ ] Explanations survive PDF export in a readable form, not only in the interactive view.
- [ ] An unexplainable statement cannot be rendered — validation fails at generation.
- [ ] Evidence links respect the viewer's permissions.

---

### B7-06 — Export the Passport as PDF
Size: L · Depends on: B7-03, B7-04

**User story**
As a bank reviewer, I want a PDF I can attach to a credit file, so that the Passport
survives outside the platform.

**Description**
Ch. 13.10 requires interactive view, print layout, PDF export and secure share link, and
requires every exported version to include generation timestamp, Passport version, Profile
version, viewer role where appropriate, QR code and digital verification reference.
Ch. 13.13: interactive and PDF views are generated from the same data model.

**Acceptance criteria**
- [ ] PDF and interactive views render from one data model — no second template
      maintaining its own content.
- [ ] Every export carries all six Ch. 13.10 elements.
- [ ] The export reflects the exporting user's role view and states which view it is.
- [ ] Export is gated on the Ch. 6.3 export-PDF permission.
- [ ] A print layout exists distinct from the screen layout.
- [ ] Every export writes an audit event naming the actor, the role view and the version.

---

### B7-07 — Share Passports by secure link
Size: L · Depends on: B7-03, B0-08

**User story**
As a compliance officer, I want to give an insurer time-limited access to a specific
Passport view, so that they can underwrite without a platform account.

**Description**
Ch. 13.10 secure share link. This is the one route by which compliance data leaves the
permission model built in Build 1, so it needs its own controls.

**Acceptance criteria**
- [ ] A share link is bound to one Passport version and one role view.
- [ ] Links expire, with the default lifetime taken from B0-08 and adjustable at creation
      within a maximum.
- [ ] Links are revocable, and revocation takes effect immediately.
- [ ] Access through a link is audited with timestamp and, where available, requester
      details.
- [ ] A link grants read access to that view only, and never navigation into the platform.
- [ ] Link creation requires the Ch. 6.3 share-secure-link permission.
- [ ] Link tokens are unguessable and are not logged in plain text.

---

### B7-08 — Add QR code and digital verification reference
Size: M · Depends on: B7-06

**User story**
As a bank reviewer holding a printed Passport, I want to confirm it is genuine and
current, so that a PDF forwarded by email can be trusted.

**Description**
Ch. 13.10 requires a QR code and a digital verification reference on every export.
Ch. 33 of the original outline lists digital signatures under security.

**Acceptance criteria**
- [ ] Every export carries a QR code resolving to a verification endpoint.
- [ ] The endpoint confirms whether the version is authentic and whether a newer version
      exists — without disclosing content to an unauthorised requester.
- [ ] The verification reference is unique per version and unguessable.
- [ ] Verification works for an expired share link, distinguishing "authentic but expired"
      from "not authentic".
- [ ] Every verification check is audited.

---

### B7-09 — Generate the Executive Compliance Brief™
Size: M · Depends on: B7-02, B6-05

**User story**
As a bank reviewer preparing for committee, I want a one-page summary rather than the full
Passport, so that I can present the essentials without the detail.

**Description**
Appendix A places the Executive Compliance Brief™ as an output of the Profile alongside
the Passport, not a core concept. It is generated from the same Profile, at a higher
altitude.

**Acceptance criteria**
- [ ] The Brief is generated from the same Profile version as the Passport, never
      separately computed.
- [ ] It fits one page in print and states the three scores, confidence level, top
      outstanding items and the AI executive summary.
- [ ] It is role-filtered on the same basis as the Passport.
- [ ] It carries the same version and verification metadata as B7-06.
- [ ] It is never editable.

---

### B7-10 — Run the Passport lifecycle and archive
Size: M · Depends on: B7-04

**User story**
As a compliance officer, I want the Passport to follow the transaction into archive, so
that a closed deal keeps a complete and frozen record.

**Description**
Ch. 13.7 lifecycle: Profile Updated → Passport Generated → Role-Based Rendering →
Business Review → PDF Export → Secure Sharing → Historical Version Archived.

**Acceptance criteria**
- [ ] All seven Ch. 13.7 stages are represented, with optional stages skippable.
- [ ] Archiving a transaction freezes its Passport; no further versions are generated.
- [ ] Archived Passports remain viewable by the Auditor and by roles retaining access.
- [ ] Active share links are handled explicitly on archive per a documented rule — revoked
      or retained — rather than left undefined.
- [ ] The B2-03 lifecycle stage advances to `Passport Generated` on first generation.
- [ ] Archiving is audited.

---
## Build 8 — Workflow Engine

**PRD:** Ch. 14 · Appendix D Build 8
**Objective:** automate operational workflows — workflow management, task assignment,
escalation rules, status management, approval routing, notifications.
**Dependencies:** Builds 1–7.

Ch. 14's product philosophy separates two questions. Compliance Intelligence answers *is
this compliant, on what evidence, with what risk*. The Workflow Engine answers *what
happens next, who is responsible, what approvals are required, what deadlines apply*. The
engine consumes the Compliance Intelligence Profile™ and never recalculates it.

---

### B8-01 — Model workflow definitions as configuration
Size: L · Depends on: B5-12

**User story**
As a compliance operations manager, I want our approval process expressed as
configuration, so that changing it does not require a software release.

**Description**
Ch. 14 Workflow Definition attributes: workflow ID, type, current stage, available
transitions, completion criteria, status. Ch. 14 implementation note: definitions
configurable rather than hard-coded, so organisations adapt processes without software
changes. Illustrative stages run from Transaction Initiation to Historical Archive.

**Acceptance criteria**
- [ ] A workflow definition is stored as data with stages, transitions and completion
      criteria.
- [ ] The eleven illustrative Ch. 14 stages ship as a default definition.
- [ ] An organisation can extend or customise a definition without a code change.
- [ ] Definitions are versioned; a running workflow keeps the definition version it
      started under.
- [ ] An invalid definition — unreachable stage, missing terminal state — is rejected at
      save time with a specific message.
- [ ] Definition changes are audited.

---

### B8-02 — Manage workflow state and transitions
Size: L · Depends on: B8-01

**User story**
As a compliance officer, I want a transaction's operational state to move only along
permitted paths, so that steps cannot be skipped under time pressure.

**Description**
Ch. 14 Workflow State lists nine illustrative states: Draft, In Progress, Awaiting
Verification, Awaiting Approval, Additional Information Required, Approved, Rejected,
Closed, Archived. Transitions may depend on business rules, user permissions, verification
completion, the Profile and organisational policies. This is a third state concept
alongside transaction status (B2-02) and lifecycle stage (B2-03) — keep all three
distinct.

**Acceptance criteria**
- [ ] Workflow state is stored separately from transaction status and lifecycle stage, and
      a test asserts all three can differ.
- [ ] Transitions evaluate all five Ch. 14 dependency types.
- [ ] A refused transition explains which condition failed.
- [ ] Every transition is permission-checked before its business rules are evaluated.
- [ ] Every transition writes an audit event and a timeline entry.
- [ ] Ch. 14 business rule "every transition shall be governed by business rules" is
      asserted — no transition path exists that bypasses rule evaluation.

---

### B8-03 — Create and assign workflow tasks
Size: L · Depends on: B8-02

**User story**
As a compliance officer, I want work assigned to a named person with a due date, so that
nothing waits on "someone should look at this".

**Description**
Ch. 14 Workflow Task attributes: task ID, type, assigned user, assigned organisation, due
date, priority, status, completion timestamp. Ch. 14 business rule: every task shall have
an assigned owner.

**Acceptance criteria**
- [ ] A task carries every Ch. 14 attribute, and cannot be saved without an owner.
- [ ] Tasks can be assigned to a user or to an organisation, with organisation assignment
      requiring claim by a named user before completion.
- [ ] Assignment respects permissions — a task requiring compliance approval cannot be
      assigned to a Trader.
- [ ] Reassignment preserves history rather than overwriting the prior owner.
- [ ] Completion records who completed it and when.
- [ ] Task creation, assignment, reassignment and completion each write audit events.

---

### B8-04 — Drive workflows from platform events
Size: L · Depends on: B8-02, B5-12

**User story**
As a compliance officer, I want the workflow to advance on its own when a verification
completes, so that progress does not wait on someone noticing.

**Description**
Ch. 14 Workflow Triggers: user actions, verification completion, Profile updates, AI
recommendations requiring review, external integration events, scheduled deadlines,
administrative actions. Ch. 14 implementation note: an event-driven orchestration service
subscribing to Profile changes without duplicating compliance logic.

**Acceptance criteria**
- [ ] All seven Ch. 14 trigger sources are supported.
- [ ] The engine subscribes to the B5-12 Profile-change events rather than polling.
- [ ] Trigger handling is idempotent — a redelivered event does not create duplicate
      tasks.
- [ ] The engine never writes to the Profile — asserted by architecture test (Ch. 14: the
      engine never recalculates compliance information).
- [ ] A trigger that cannot be handled is recorded and surfaced, never silently dropped.
- [ ] Scheduled triggers survive a service restart.

---

### B8-05 — Gate workflow progression on compliance intelligence
Size: L · Depends on: B8-04

**User story**
As a compliance officer, I want the workflow to stop when critical verification is
missing, so that a transaction cannot reach approval on an incomplete file.

**Description**
Ch. 14 "Relationship with Compliance Intelligence": block progression if critical
verification is incomplete, require documentation when recommended, trigger compliance
review when risk changes materially, generate approval tasks once readiness criteria are
met, pause pending external verification.

**Acceptance criteria**
- [ ] All five Ch. 14 interactions are implemented as configurable gating rules.
- [ ] A blocked transition states which Profile condition blocks it and links to the
      evidence gap.
- [ ] "Material" risk change is defined as a configurable threshold, not a hard-coded
      constant.
- [ ] Pausing pending external verification uses the B3-12 unavailable state and does not
      read as a failure.
- [ ] Gating rules read the Profile and never recompute any part of it.
- [ ] A gate that would block indefinitely raises an escalation rather than stalling
      silently.

---

### B8-06 — Route approvals
Size: L · Depends on: B8-03

**User story**
As a compliance manager, I want multi-level and parallel approvals supported, so that our
existing authority matrix can be represented without workarounds.

**Description**
Ch. 14 Approval Management: single, multi-level, parallel, sequential and conditional
approval. Approval decisions remain fully attributable to authorised users.

**Acceptance criteria**
- [ ] All five Ch. 14 approval models are supported by configuration.
- [ ] Each approval records the approving user, their organisation, role, timestamp and
      any comment.
- [ ] An approver cannot approve their own submission where the definition forbids it
      (Ch. 6.1 separation of duties).
- [ ] Parallel approvals track each approver independently and state what remains
      outstanding.
- [ ] A withdrawn or rejected approval returns the workflow to a defined state, never an
      undefined one.
- [ ] Every approval and rejection writes a governance event (Ch. 15).

---

### B8-07 — Automate routine workflow actions
Size: L · Depends on: B8-04, B8-06

**User story**
As a compliance officer, I want routine chasing handled automatically, so that my time
goes to judgement rather than reminders.

**Description**
Ch. 14 Workflow Automation: automatic task creation, automatic assignment, automatic
reminders, escalation after deadlines, conditional routing, parallel activities,
sequential approvals, automatic workflow completion. Automation improves efficiency while
preserving human oversight.

**Acceptance criteria**
- [ ] All eight Ch. 14 automation capabilities are available and individually
      configurable.
- [ ] Automatic assignment follows a documented rule — round-robin, load, or named
      default — and never leaves a task unowned.
- [ ] Reminder cadence is configurable per task type.
- [ ] Automatic completion applies only to stages whose criteria are objectively
      measurable, never to approvals.
- [ ] Every automated action is attributed to the system and is audited as such,
      distinguishable from a human action (Ch. 15).
- [ ] Automation can be disabled per workflow without disabling the workflow.

---

### B8-08 — Escalate on deadline
Size: M · Depends on: B8-07

**User story**
As a compliance manager, I want overdue work escalated to me automatically, so that a
missed deadline surfaces without me auditing every task.

**Description**
Ch. 14 Notifications & Escalations: escalation rules may automatically notify supervisors
or designated stakeholders on deadline approach and breach.

**Acceptance criteria**
- [ ] Escalation rules are configurable per task type with a target and a delay.
- [ ] Both "deadline approaching" and "deadline exceeded" are distinct triggers.
- [ ] Escalation notifies without reassigning, unless the rule explicitly reassigns.
- [ ] An escalation chain terminates rather than looping.
- [ ] Escalations are audited and visible on the transaction timeline.
- [ ] Escalation content respects the recipient's permissions.

---

### B8-09 — Generate workflow notifications
Size: M · Depends on: B8-03, B2-10

**User story**
As any user, I want to be told when work lands on me, so that I do not discover it late.

**Description**
Ch. 14 lists eight notification events: new task assigned, task completed, deadline
approaching, deadline exceeded, verification completed, Profile updated, approval
requested, approval completed. Extends the B2-10 notification service rather than
introducing a second one.

**Acceptance criteria**
- [ ] All eight Ch. 14 events generate notifications.
- [ ] Notifications route through the B2-10 service; no parallel delivery path exists.
- [ ] Users can configure which workflow notifications they receive.
- [ ] Notification content is permission-filtered.
- [ ] High-volume events are batched to avoid flooding, with batching configurable.

---

### B8-10 — Enforce human control over workflow decisions
Size: M · Depends on: B8-06

**User story**
As a compliance officer, I want it to be impossible for the platform to approve or reject
a transaction by itself, so that accountability is unambiguous.

**Description**
Ch. 14 Human-in-the-Loop: the platform shall not approve automatically, reject
automatically, override authorised users, or modify business records without
authorisation. Reinforces B6-10 at the workflow layer.

**Acceptance criteria**
- [ ] No automation path can produce an approval or rejection — asserted by test against
      every configured automation rule.
- [ ] No system identity holds approval permission.
- [ ] An override by an administrator is possible only where explicitly configured, and
      writes a governance event (Ch. 15).
- [ ] Every approval is attributable to a named authorised user (Ch. 14 business rules).
- [ ] AI recommendations create review tasks; they never create decisions.

---

### B8-11 — Build the task inbox and workflow monitor
Size: L · Depends on: B8-03, B8-08

**User story**
As a compliance officer, I want one list of everything assigned to me across
transactions, so that I work from a queue rather than from memory.

**Description**
Ch. 14 objective: monitor workflow progress in real time. Complements the B2-12 priority
queue — that ranks transactions, this lists tasks.

**Acceptance criteria**
- [ ] A user sees all open tasks assigned to them or claimable by their organisation.
- [ ] Tasks are filterable by due date, priority, type and transaction, and sortable.
- [ ] Overdue and approaching-deadline tasks are visually distinct.
- [ ] Completing a task from the inbox advances the workflow without navigating away.
- [ ] A per-transaction workflow view shows current stage, completed stages and what
      blocks progress.
- [ ] The inbox meets the B0-04 latency target.

---

### B8-12 — Make every workflow action traceable
Size: M · Depends on: B8-02, B1-09

**User story**
As an auditor, I want to reconstruct who was asked to do what and when they did it, so
that process failures are attributable.

**Description**
Ch. 14 business rules: every workflow shall be traceable, and all workflow events shall
generate immutable audit records. Ch. 14 implementation note: all workflow events
integrate with the Audit & Governance Framework.

**Acceptance criteria**
- [ ] Every workflow definition change, state transition, task event and approval writes
      an immutable audit event via B1-09.
- [ ] Workflow history for a transaction is reconstructable in full chronological order.
- [ ] Automated actions are distinguishable from human actions in the record.
- [ ] Workflow events feed the Ch. 15 workflow history report.
- [ ] The B1-11 invariant suite gains a case asserting workflow events never modify the
      Profile.

---
## Build 9 — Audit & Governance

**PRD:** Ch. 15 · Appendix D Build 9
**Objective:** enterprise-grade governance — audit trail, event history, user activity,
AI activity, compliance timeline, governance reports.
**Dependencies:** Builds 1–8.

B1-09 built the append-only store because Rule 5 could not wait until Build 9. This build
adds the governance layer above it: classification, governance events, reporting, search,
integrity controls and the Auditor's working environment.

Ch. 15 sets the standard for every governance event — what happened, when, who, which
organisation, which entity, what changed, why, and what evidence exists.

---

### B9-01 — Classify audit events
Size: M · Depends on: B1-09

**User story**
As an auditor, I want events categorised by business significance, so that I can review
compliance activity without reading authentication noise.

**Description**
Ch. 15 Event Classification lists eleven categories: Authentication, User Activity,
Transaction Activity, Document Activity, Verification Activity, Compliance Activity,
Workflow Activity, AI Activity, Administrative Activity, Integration Activity, Security
Activity.

**Acceptance criteria**
- [ ] All eleven Ch. 15 categories exist as reference data.
- [ ] Every existing event type from Builds 1–8 is mapped to exactly one category.
- [ ] A new event type cannot be introduced without a category — enforced at the type
      definition.
- [ ] Category is queryable and indexed.
- [ ] Category assignment is documented so two developers classify the same event
      identically.

---

### B9-02 — Complete audit coverage across all layers
Size: L · Depends on: B9-01

**User story**
As an auditor, I want confidence that nothing significant happens without a record, so
that an absence in the trail means an absence of activity.

**Description**
Ch. 15 Governance Architecture requires events from all three layers: Foundation (auth,
transaction creation, document upload, asset registration, participant updates),
Compliance Intelligence (verification completed, evidence accepted, Profile updated, risk
recalculated, AI recommendation generated, Passport generated) and Enterprise Services
(workflow task assigned, approval completed, report generated, integration executed,
notification delivered, collaboration activity).

**Acceptance criteria**
- [ ] Every event listed in Ch. 15's three layers is emitted by the responsible module.
- [ ] Every audit event carries all ten Ch. 15 attributes: event ID, timestamp, user,
      organisation, action, business entity, previous value, new value, category, source
      system.
- [ ] Previous and new values are populated for every change event, or the omission is
      justified by the B0-06 personal-data decision.
- [ ] The B1-10 coverage test is extended to assert the full Ch. 15 event list.
- [ ] A gap analysis is run against Ch. 15 and any deliberate omission is documented.

---

### B9-03 — Record governance events
Size: M · Depends on: B9-01, B8-06

**User story**
As a head of compliance, I want overrides and exceptional authorisations surfaced
separately, so that governance exceptions are reviewable rather than buried.

**Description**
Ch. 15 Governance Event: approval granted, approval rejected, policy override, exceptional
authorisation, administrative action, external disclosure. These carry higher significance
than ordinary audit events and need separate visibility.

**Acceptance criteria**
- [ ] All six Ch. 15 governance event types are implemented.
- [ ] A governance event requires a reason, captured at the time of the action.
- [ ] Policy overrides and exceptional authorisations record what policy was overridden.
- [ ] External disclosure events fire on Passport export (B7-06) and secure share access
      (B7-07).
- [ ] Governance events are queryable independently of ordinary audit events.
- [ ] A governance event cannot be created by a system identity — each requires a named
      human.

---

### B9-04 — Build audit trails per business object
Size: L · Depends on: B9-02

**User story**
As an auditor, I want the complete history of any single record, so that I can trace one
transaction or one document end to end.

**Description**
Ch. 15 Audit Trail: the chronological history of all events associated with a business
object — transaction history, asset history, verification history, compliance intelligence
history, workflow history, user activity history.

**Acceptance criteria**
- [ ] Each of the six Ch. 15 trail types is retrievable for any instance of that entity.
- [ ] Trails render in chronological order with full attribution.
- [ ] Trails are permission-filtered, except for the Auditor role which sees them
      complete (Ch. 6.2).
- [ ] A trail includes events from related entities where they affected the subject —
      a document verification appears on its transaction's trail.
- [ ] Trail retrieval meets the B0-04 latency target on a transaction with 5,000 events.

---

### B9-05 — Distinguish AI activity from human decisions
Size: M · Depends on: B9-02, B6-11

**User story**
As an auditor, I want to see clearly which actions a person took and which the AI
suggested, so that I can assess whether human judgement was actually exercised.

**Description**
Ch. 15 Human Accountability requires the framework to distinguish clearly between AI
recommendations and human decisions, and Ch. 15 business rules require AI-generated
activities to be distinguishable from human actions. Appendix D Build 9 names AI Activity
as a deliverable.

**Acceptance criteria**
- [ ] Every audit event identifies its actor type: human, system or AI.
- [ ] An AI recommendation and the human decision that followed it are linked, so
      acceptance and override are both visible.
- [ ] Overridden recommendations are queryable as a set.
- [ ] The AI activity view shows recommendations generated, accepted and overridden per
      transaction and per user.
- [ ] No AI-actor event exists that changed a compliance state — asserted by test,
      reinforcing B6-10 and B8-10.

---

### B9-06 — Build the compliance timeline
Size: M · Depends on: B9-04

**User story**
As a bank reviewer, I want a milestone view of how a transaction's compliance evolved, so
that I can see the shape of the review without reading every event.

**Description**
Ch. 15 Compliance Timeline: transaction created, documents received, verification
completed, evidence accepted, Profile updated, Passport generated, transaction closed.
This is the milestone-level view; B2-07 is the event-level transaction timeline.

**Acceptance criteria**
- [ ] All seven Ch. 15 milestones are represented.
- [ ] The timeline shows Profile version transitions with the score values at each point.
- [ ] Milestones link to the underlying audit events.
- [ ] The timeline is permission-filtered and appears in the Passport (Ch. 13.4).
- [ ] The view distinguishes milestone events from the full event stream, rather than
      being a filtered duplicate of B2-07.

---

### B9-07 — Search and filter audit records
Size: L · Depends on: B9-02

**User story**
As an auditor investigating an incident, I want to search the audit record across
dimensions, so that I can answer a question without an engineer running SQL.

**Description**
Ch. 15 implementation note: the framework exposes standardised services for reporting,
search, filtering and chronological reconstruction of historical events.

**Acceptance criteria**
- [ ] Search supports actor, organisation, entity, action, category, governance type and
      time range, in combination.
- [ ] Results are permission-filtered; an Auditor sees the complete record, others see
      their permitted scope.
- [ ] Result sets are paginated and exportable.
- [ ] Search meets the B0-04 latency target against a full production-scale event table.
- [ ] Every audit search is itself audited, per Ch. 15's Security Activity category.

---

### B9-08 — Generate governance reports
Size: L · Depends on: B9-07

**User story**
As a head of compliance preparing for an external audit, I want standard reports
generated on demand, so that audit preparation is not a manual data-gathering exercise.

**Description**
Ch. 15 Governance Reporting names seven: Transaction Audit Report, User Activity Report,
Verification History Report, Workflow History Report, Compliance History Report, AI
Activity Report, Administrative Actions Report. Reports generate dynamically from immutable
records.

**Acceptance criteria**
- [ ] All seven Ch. 15 reports are implemented.
- [ ] Reports generate from immutable audit records at request time, never from a
      maintained summary table.
- [ ] Each report states its parameters — period, filters, scope — on its face
      (Ch. 16 Explainability).
- [ ] Reports export to PDF and to a structured format.
- [ ] Report generation is permission-gated and is itself audited.
- [ ] Re-running a report with the same parameters over the same period produces identical
      output.

---

### B9-09 — Protect audit integrity
Size: L · Depends on: B9-02

**User story**
As an auditor, I want evidence that the audit record has not been altered, so that it can
be relied on in a dispute.

**Description**
Ch. 15 Security & Integrity: immutable records, chronological sequencing, timestamps, user
and organisation attribution, secure storage, controlled access, long-term retention.
Audit information shall never be overwritten. B1-09 blocked UPDATE and DELETE; this adds
detection.

**Acceptance criteria**
- [ ] Events are sequenced such that removal or insertion is detectable — hash chaining or
      an equivalent, with the mechanism documented.
- [ ] An integrity check can be run over any period and reports pass or fail with the
      affected range.
- [ ] Database-level permissions prevent the application role from altering audit rows.
- [ ] Access to audit data is itself controlled and logged.
- [ ] Backup and restore preserve integrity verification.
- [ ] A tampering attempt is detectable after restore from backup.

---

### B9-10 — Apply retention policy
Size: M · Depends on: B0-06, B9-09

**User story**
As a data protection officer, I want retention applied as policy rather than left to
accumulate, so that we hold audit data for as long as required and no longer.

**Description**
Ch. 15 requires long-term retention and states that audit information supports long-term
regulatory requirements. B0-06 resolved this against erasure rights. Ch. 15 future
expansion names advanced retention policies.

**Acceptance criteria**
- [ ] Retention periods are configured per entity type per the B0-06 decision.
- [ ] Expiry is applied by a scheduled, audited process, never ad hoc.
- [ ] Where B0-06 chose indirection, personal data is removable without breaking the
      event chain, and the B9-09 integrity check still passes afterwards.
- [ ] A legal hold suspends retention expiry for named entities.
- [ ] Retention actions are themselves recorded.

---

### B9-11 — Build the auditor workspace
Size: L · Depends on: B9-04, B9-07, B9-08

**User story**
As an auditor, I want a working environment built for review rather than a read-only copy
of the compliance officer's screen, so that I can do my job efficiently.

**Description**
Ch. 6.2: the Auditor reviews complete audit history, examines historical Passports,
reviews AI explanations and user activity, and exports audit reports — and cannot modify
transaction data. This is the one role for whom the Foundation UI is genuinely
insufficient.

**Acceptance criteria**
- [ ] The workspace provides search, trails, timelines, reports and historical Passport
      access in one place.
- [ ] Historical Passport versions from B7-04 are viewable exactly as issued, including
      which role view was rendered.
- [ ] AI explanations from B6-11 are reviewable in their original form.
- [ ] The Auditor holds no write permission anywhere in the platform — asserted by test
      across every endpoint.
- [ ] Auditor read access spans the full history within their organisation's scope, per
      the B0-01 tenancy decision.
- [ ] Every auditor action is logged as Security Activity.

---
## Build 10 — Enterprise Integrations

**PRD:** Ch. 17 · Appendix D Build 10
**Objective:** connect external providers — API framework, identity providers, corporate
registries, sanctions providers, gemological intelligence providers, banking, insurance
and logistics APIs.
**Dependencies:** Builds 1–9.

The largest build in the roadmap and the one whose schedule risk sits outside
engineering. B0-10 exists because sanctions-data licences, registry agreements and
laboratory partnerships take longer to negotiate than the entire Foundation build. If
those conversations did not start during Foundation, this build stalls on contracts, not
code.

Ch. 17.5 names providers by capability, never by vendor. Every task below preserves that:
a provider is replaceable without touching anything above the adapter.

The four structures that make this build tractable were already built — the evidence
envelope (B3-10), outbound-call audit events (B3-13), degraded-mode states (B3-12) and the
adapter interface (B4-10).

---

### B10-01 — Build the API gateway
Size: L · Depends on: B1-07

**User story**
As a partner organisation, I want one authenticated entry point to the platform, so that
integrating does not mean learning six different interfaces.

**Description**
Ch. 17 API Gateway responsibilities: authentication, authorisation, request validation,
rate limiting, version management, logging, monitoring. Ch. 17 business rules: external
systems shall never bypass platform business rules.

**Acceptance criteria**
- [ ] All external traffic passes through the gateway; no service is directly reachable.
- [ ] The gateway authenticates, then delegates authorisation to the B1-07 gate — it does
      not implement a second permission model.
- [ ] Rate limits are configurable per client and per endpoint, and a breach returns a
      standard response.
- [ ] Request validation rejects malformed payloads before they reach any service.
- [ ] Every request is logged with a correlation identifier that follows it through the
      platform.
- [ ] An external client cannot reach an operation its organisation's role could not
      perform in the UI — asserted by test.

---

### B10-02 — Publish the versioned public API
Size: L · Depends on: B10-01

**User story**
As a partner developer, I want a stable, documented API, so that my integration does not
break when the platform ships.

**Description**
Ch. 17 API Design Principles: RESTful resource design, consistent request and response
structures, version-controlled endpoints, standard error handling, stateless
communication, idempotent operations where applicable, structured metadata, backward
compatibility. Ch. 17 Integration Services names eight service areas: transaction,
organisation, user, document, verification, workflow, reporting, notification.

**Acceptance criteria**
- [ ] All eight Ch. 17 service areas are exposed as versioned REST resources.
- [ ] Request and response envelopes are consistent across every endpoint.
- [ ] Write operations accept an idempotency key and repeat safely.
- [ ] A published version remains backward compatible; breaking changes require a new
      version with an announced deprecation period.
- [ ] Machine-readable API documentation is generated from the implementation, not
      maintained separately.
- [ ] Integration services call platform service interfaces, never the database directly
      (Ch. 17 implementation note) — asserted by architecture test.

---

### B10-03 — Authenticate and authorise external systems
Size: L · Depends on: B10-01

**User story**
As a platform administrator, I want each partner system to hold credentials scoped to
exactly what it needs, so that a compromised key cannot reach the whole platform.

**Description**
Ch. 17 Security & Privacy: strong authentication, role-based authorisation, API keys or
tokens, encryption in transit, secure logging, data minimisation, privacy enforcement,
access monitoring. No integration shall bypass platform security policies.

**Acceptance criteria**
- [ ] External systems authenticate with credentials tied to an organisation and a scope.
- [ ] Credentials are rotatable and revocable without downtime, and revocation is
      immediate.
- [ ] Scopes map to the B1-06 permission catalogue rather than introducing a parallel one.
- [ ] All external traffic is encrypted in transit, with plaintext refused.
- [ ] Credentials are never written to logs or audit payloads.
- [ ] Credential issuance, rotation and revocation write governance events (B9-03).

---

### B10-04 — Standardise integration error handling
Size: M · Depends on: B10-02

**User story**
As a partner developer, I want predictable errors, so that I can handle a provider outage
differently from a validation mistake.

**Description**
Ch. 17 Error Handling requires standard responses for authentication failures,
authorisation failures, validation errors, business rule violations, service
unavailability, external provider failures and timeouts — descriptive without disclosing
internal implementation detail.

**Acceptance criteria**
- [ ] All seven Ch. 17 error classes have distinct, documented response shapes.
- [ ] Errors carry a stable machine-readable code alongside human-readable text.
- [ ] No error response leaks stack traces, internal identifiers, schema details or the
      existence of records the caller may not see.
- [ ] External provider failures map to the B3-12 degraded-mode states.
- [ ] Every error response carries the correlation identifier for support.

---

### B10-05 — Publish platform events to subscribers
Size: L · Depends on: B10-02, B5-12

**User story**
As a bank's systems team, I want to be notified when a Passport is generated, so that our
credit workflow starts without polling.

**Description**
Ch. 17 Event-Driven Integration lists seven subscribable events: transaction created,
verification completed, Profile updated, workflow task assigned, approval completed,
Passport generated, report published.

**Acceptance criteria**
- [ ] All seven Ch. 17 events are subscribable by authorised external systems.
- [ ] Subscriptions are per organisation and scoped by permission — a subscriber receives
      events only for transactions it may see.
- [ ] Event payloads carry references, not compliance content; retrieving content requires
      an authorised API call.
- [ ] Delivery retries with backoff, and repeated failure disables the subscription with
      notification rather than retrying indefinitely.
- [ ] Delivery is at-least-once, and payloads carry an identifier enabling subscriber-side
      deduplication.
- [ ] Every delivery attempt is audited.

---

### B10-06 — Integrate identity verification providers (KYC)
Size: L · Depends on: B4-10, B10-03, B0-10

**User story**
As a compliance officer, I want identity documents validated against a provider, so that
verification does not rest solely on visual inspection.

**Description**
Ch. 17 Identity & Verification Providers. Capability: passport and ID validation,
biometrics, liveness. Plugs into the B4-10 adapter interface; B4-03's `Not Screened`
indicators become real results.

**Acceptance criteria**
- [ ] At least one identity provider is integrated through the B4-10 adapter.
- [ ] Results populate the B3-10 evidence envelope with provider attribution preserved
      (Ch. 17: all exchanged information shall preserve source attribution).
- [ ] The B4-11 Identity Intelligence Score factor deferred for external confidence
      activates.
- [ ] Provider unavailability produces the B3-12 unavailable state, never a pass or a
      fail.
- [ ] Personal data sent to the provider is minimised to what the check requires
      (Ch. 19 Data Minimization).
- [ ] Every call writes a B3-13 outbound-call audit event.
- [ ] Switching provider requires a new adapter and no change above it.

---

### B10-07 — Integrate corporate registries (KYB)
Size: L · Depends on: B4-10, B10-03, B0-10

**User story**
As a compliance officer, I want company details confirmed against the official register,
so that a counterparty's legal existence is verified rather than asserted.

**Description**
Ch. 17 Government & Regulatory Services: corporate registries, tax authorities. Capability:
registration status, directorships, corporate status, registration validity.

**Acceptance criteria**
- [ ] Registry lookups are integrated for the jurisdictions in scope, with unsupported
      jurisdictions explicitly listed rather than silently failing.
- [ ] Retrieved details are compared against the B4-04 declared profile, and divergences
      are raised as findings showing both values.
- [ ] Results populate the evidence envelope with registry attribution and retrieval date.
- [ ] An unsupported jurisdiction produces a documented manual-verification path, not a
      dead end.
- [ ] Registry data carries a validity period feeding B3-11 expiry.
- [ ] Every lookup writes an outbound-call audit event.

---

### B10-08 — Integrate sanctions and PEP screening
Size: XL — split before starting · Depends on: B4-10, B10-03, B0-10

**User story**
As a compliance officer, I want participants screened against sanctions and PEP lists, so
that exposure is identified before a transaction proceeds.

**Description**
Ch. 17 lists sanctions lists under Government & Regulatory Services. Capability: OFAC, EU,
UN and UK consolidated lists, PEP and adverse media. This is where the platform's most
consequential external claims are made, and where a false negative matters most.

**Split guidance:** separate screening execution from match adjudication and from ongoing
monitoring. Adjudication is a human workflow, not an integration concern.

**Acceptance criteria**
- [ ] Individuals and organisations are screened against sanctions and PEP sources.
- [ ] Matches are presented for human adjudication with the matching criteria shown; the
      platform never auto-clears or auto-blocks (Ch. 12.10, Ch. 14 Human-in-the-Loop).
- [ ] Adjudication decisions — true match, false positive — are recorded with rationale as
      governance events.
- [ ] A cleared false positive does not re-present identically on rescreening, but a
      changed match does.
- [ ] Rescreening runs on a configurable schedule, and a new match raises an alert on
      transactions already in progress.
- [ ] The B5-03 sanctions-exposure and PEP-exposure risk factors activate.
- [ ] Screening runs and their results are auditable individually, per Rule 5.

---

### B10-09 — Integrate beneficial ownership data
Size: L · Depends on: B4-05, B10-03, B0-10

**User story**
As a compliance officer, I want ownership structures corroborated against an external
source, so that a declared UBO is not the only evidence.

**Description**
Ch. 17 Identity & Verification Providers includes beneficial ownership databases. The
tech-lead brief flags this as the weakest area: several EU UBO registers closed to public
access after the 2022 CJEU ruling, so the realistic answer is commercial data plus
attestation rather than lookup.

⚠ **ASSUMPTION** — full registry lookup is not available across the relevant
jurisdictions. Scope this task as corroboration plus a structured attestation path, and
revise if B0-10 procurement finds otherwise.

**Acceptance criteria**
- [ ] Available commercial ownership data is retrieved and compared against the B4-05
      declared structure.
- [ ] Divergences between declared and externally sourced ownership are raised as findings,
      never silently reconciled.
- [ ] Where no external source exists, a structured attestation is captured with an
      identified signatory, and the ownership remains marked declared rather than verified
      (Ch. 10.6).
- [ ] Jurisdiction coverage is documented and visible to the reviewer.
- [ ] The B4-11 UBO-completeness factor reflects corroboration level, not merely
      declaration.

---

### B10-10 — Integrate gemological intelligence providers
Size: L · Depends on: B4-08, B10-03, B0-10

**User story**
As an insurance reviewer, I want the laboratory certificate confirmed with the issuing
laboratory, so that I am underwriting a verified stone.

**Description**
Ch. 17 Gemological Intelligence Providers: gemological laboratories, certification
providers, asset verification services. Capability: certificate authenticity, optical
analysis, inclusion mapping, 4Cs verification, digital fingerprint, scan matching. The
PRD's own note insists on the capability framing so a better provider can replace the
first one without a PRD rewrite.

**Acceptance criteria**
- [ ] Certificate authenticity checks are integrated for at least one certification
      provider.
- [ ] The B4-08 authenticity field moves from `Not Verified` to a real result with
      attribution.
- [ ] Certificate details are compared against the declared asset in B2-05, with
      divergences raised as findings.
- [ ] A certificate that cannot be confirmed is marked unconfirmed, distinct from
      confirmed-invalid (B3-12).
- [ ] Provider naming is capability-based throughout code and configuration.
- [ ] The B5-03 asset-verification risk factor activates.

---

### B10-11 — Integrate banking and trade finance systems
Size: L · Depends on: B10-05, B7-07

**User story**
As a bank reviewer, I want the Passport delivered into our credit systems, so that a
funding decision is made where the rest of our process lives.

**Description**
Ch. 17 Financial Institutions: banks, trade finance providers, payment service providers,
credit insurers. Ch. 17's compliance-intelligence interactions include sharing the
Passport with authorised parties and delivering the Executive Compliance Brief™. GEMIT
never moves money (Ch. 1.4, Ch. 4.11).

**Acceptance criteria**
- [ ] An authorised bank system can retrieve the Passport in its bank role view via API.
- [ ] Funding decisions recorded externally can be submitted back and appear on the
      transaction (Ch. 6.2: the Bank Reviewer records funding decisions).
- [ ] No integration path executes a payment or a facility drawdown.
- [ ] Delivered content is redacted server-side to the bank view, identically to B7-03.
- [ ] Every Passport delivery writes an external-disclosure governance event (B9-03).

---

### B10-12 — Integrate insurance systems
Size: M · Depends on: B10-05, B7-03

**User story**
As an insurance reviewer, I want asset and risk information delivered to our underwriting
system, so that quotation does not require manual re-keying.

**Description**
Ch. 17 Financial Institutions includes credit insurers; Ch. 6.2 defines the Insurance
Reviewer as recording insurance decisions and viewing underwriting-relevant risk
indicators. Capability: cover confirmation, quotation.

**Acceptance criteria**
- [ ] An authorised insurer system retrieves the insurance role view of the Passport.
- [ ] Insurance decisions and cover confirmations can be submitted back and appear on the
      transaction.
- [ ] Banking comments and internal compliance notes are absent from insurer payloads
      (Ch. 6.4) — asserted on raw responses.
- [ ] Cover confirmation contributes to B2-09 readiness where the workflow requires it.
- [ ] Every exchange is audited as an external disclosure.

---

### B10-13 — Integrate logistics and customs systems
Size: M · Depends on: B10-05

**User story**
As a compliance officer, I want shipment and chain-of-custody information reflected in the
transaction, so that the physical movement of the asset is part of the compliance record.

**Description**
Ch. 17 Logistics & Supply Chain: logistics providers, secure transportation services,
customs systems, shipment tracking platforms.

**Acceptance criteria**
- [ ] Shipment status and chain-of-custody events are received and recorded against the
      transaction.
- [ ] Custody events appear on the transaction timeline with provider attribution.
- [ ] Customs documentation received externally is stored via the Build 3 document service,
      not a parallel store.
- [ ] Logistics participants see only what Ch. 6.4 permits — nothing commercial.
- [ ] Missing or delayed logistics data uses the degraded-mode states.

---

### B10-14 — Integrate enterprise systems
Size: M · Depends on: B10-02

**User story**
As a customer's IT team, I want to sync platform data with our ERP and BI tools, so that
GEMIT fits our existing landscape.

**Description**
Ch. 17 Enterprise Platforms: ERP, CRM, document management systems, business intelligence
platforms. These are client-side and per-deployment rather than platform-owned.

**Acceptance criteria**
- [ ] Bulk read endpoints exist for transactions, participants, assets and documents with
      pagination and change cursors.
- [ ] Exports are permission-scoped and audited.
- [ ] A documented integration guide covers the common ERP/BI patterns.
- [ ] No enterprise integration can write compliance conclusions — writes are limited to
      the entities Ch. 17 Data Exchange permits.

---

### B10-15 — Deliver the assigned unowned integrations
Size: L · Depends on: B0-09, B10-01

**User story**
As the technical lead, I want the three capabilities identified as unowned actually
delivered, so that the gap flagged during Foundation does not persist to launch.

**Description**
TECH-LEAD-BRIEF §4.2: email/notification delivery, document OCR/extraction and
e-signature had no owning build. B0-09 assigned each. This task delivers whichever landed
here.

**Acceptance criteria**
- [ ] Email or other external notification delivery is integrated if B0-09 assigned it
      here, extending B2-10 rather than replacing it.
- [ ] Document OCR/extraction is integrated if assigned here, feeding B6-12 rather than
      duplicating it.
- [ ] e-Signature is integrated if assigned here, and UBO attestations from B10-09 use it.
- [ ] Each capability deferred by B0-09 is recorded as deferred, with the consequence
      stated.
- [ ] Every integration follows the adapter, evidence and audit patterns of this build.

---

### B10-16 — Administer integrations
Size: M · Depends on: B10-03, B1-14

**User story**
As a system administrator, I want to configure and monitor provider connections, so that
an outage is visible and a credential rotation does not need a developer.

**Description**
Ch. 6.2 places integration configuration with the System Administrator. B1-14 left the
console section present and empty for this build.

**Acceptance criteria**
- [ ] Administrators can configure, enable and disable each provider connection.
- [ ] Connection health and recent failures are visible, with the degraded-mode state
      shown.
- [ ] Credentials are entered and rotated without exposure in the interface or logs.
- [ ] A test-connection action verifies configuration without performing a live compliance
      check.
- [ ] Configuration changes write governance events.

---

### B10-17 — Trace every integration activity
Size: M · Depends on: B10-01, B9-02

**User story**
As an auditor, I want each external exchange traceable end to end, so that I can follow a
compliance conclusion back to the provider call that produced it.

**Description**
Ch. 17 Audit & Traceability requires external system identifier, endpoint invoked,
timestamp, request type, response status, user or system identity and correlation
identifier — searchable and traceable across the transaction lifecycle.

**Acceptance criteria**
- [ ] All seven Ch. 17 audit fields are captured on every integration event.
- [ ] Correlation identifiers link an inbound API call, the internal work it triggered and
      any outbound provider calls into one traceable chain.
- [ ] Integration events are searchable via B9-07 and appear in the B9-08 reports.
- [ ] The Ch. 15 Integration Activity category is populated.
- [ ] A compliance conclusion can be traced to the provider response that produced it.

---
## Build 11 — Enterprise Analytics

**PRD:** Ch. 16 · Appendix D Build 11
**Objective:** operational intelligence — dashboards, KPIs, risk analytics, compliance
analytics, executive reporting, portfolio analytics.
**Dependencies:** Builds 1–10.

Ch. 16's constraint is short and absolute: this module is read-only. It shall never alter
operational data or Compliance Intelligence, and every metric shall be traceable to its
source. Ch. 16 implementation note: a read-only analytical service that aggregates without
duplicating business logic.

---

### B11-01 — Build the read-only analytics service
Size: L · Depends on: B5-09, B9-02

**User story**
As a developer, I want analytics isolated from the operational path, so that a heavy
executive query cannot slow down a compliance review.

**Description**
Ch. 16 Analytics Architecture consumes all three layers: Foundation (transactions,
participants, assets, documents, users, organisations), Compliance Intelligence (Profile,
the three scores, verification results, evidence, AI recommendations) and Enterprise
Services (workflow history, audit events, collaboration, reports, integration events).

**Acceptance criteria**
- [ ] The service holds no write permission on any operational table — enforced at the
      database role, not only in code.
- [ ] Analytics queries cannot degrade operational latency beyond the B0-04 target,
      demonstrated under load.
- [ ] Aggregations derive from the same source records as the operational views; no metric
      is separately maintained.
- [ ] Every metric definition is declared once and reused across dashboards and reports.
- [ ] Adding a data source requires no change to existing metrics (Ch. 16 future
      expansion).

---

### B11-02 — Build the executive dashboard
Size: L · Depends on: B11-01

**User story**
As a head of compliance, I want a single view of operational health, so that I can manage
the function rather than individual transactions.

**Description**
Ch. 16 Executive Dashboard metrics: active transactions, completed transactions,
transactions awaiting action, high-risk transactions, compliance readiness distribution,
workflow performance, outstanding tasks. Distinct from the B2-11 workspace KPI panel,
which is an operator's queue rather than a manager's view.

**Acceptance criteria**
- [ ] All seven Ch. 16 executive metrics are presented.
- [ ] Readiness and risk distributions render as distributions, not single averages that
      hide the shape.
- [ ] Every figure drills through to the underlying records, subject to permission.
- [ ] The dashboard respects organisational visibility — a manager sees their
      organisation's portfolio, not the platform's.
- [ ] Time period is selectable and stated on the view.

---

### B11-03 — Build compliance analytics
Size: L · Depends on: B11-01

**User story**
As a head of compliance, I want to see how our compliance performance is trending, so
that I can evidence improvement to a regulator or a board.

**Description**
Ch. 16 Compliance Analytics: risk distribution, verification completion rates, evidence
coverage, Compliance Profile evolution, historical compliance trends, verification
turnaround time.

**Acceptance criteria**
- [ ] All six Ch. 16 compliance capabilities are implemented.
- [ ] Profile evolution uses the B5-11 version history rather than current values only.
- [ ] Verification turnaround is measured from the B4-02 lifecycle timestamps.
- [ ] Evidence coverage distinguishes verified from declared, per B5-05.
- [ ] Every figure states the population it was computed over.

---

### B11-04 — Build operational analytics
Size: M · Depends on: B11-01, B8-12

**User story**
As a compliance operations manager, I want to see where transactions get stuck, so that I
can fix the bottleneck rather than add headcount.

**Description**
Ch. 16 Operational Analytics: average transaction duration, workflow completion time, task
completion rates, approval duration, document processing performance, user productivity.

**Acceptance criteria**
- [ ] All six Ch. 16 operational metrics are implemented from workflow and audit history.
- [ ] Stage-level duration is available, so a bottleneck is identifiable to a specific
      workflow stage.
- [ ] User productivity metrics are visible only to those with a management permission,
      and the permission is separately grantable.
- [ ] Metrics exclude archived and cancelled transactions, or state their inclusion.
- [ ] Median is presented alongside mean where distributions are skewed.

---

### B11-05 — Build organisational and asset analytics
Size: M · Depends on: B11-01

**User story**
As a head of compliance, I want to compare how our counterparty organisations perform, so
that I can concentrate effort where response times are worst.

**Description**
Ch. 16 Organizational Analytics: organisation activity, transaction volume, verification
performance, response time, collaboration activity, approval statistics. Ch. 16 Asset
Analytics: asset categories, distribution, verification status by asset, laboratory
coverage, geographic distribution, historical asset activity.

**Acceptance criteria**
- [ ] All six organisational and all six asset capabilities are implemented.
- [ ] Organisational comparison respects tenancy — one tenant never sees another tenant's
      performance.
- [ ] Geographic distribution uses the B1-15 country reference data.
- [ ] Asset analytics reflect the multi-asset model from B2-05.
- [ ] Small-population figures are suppressed or flagged where they could identify an
      individual (Ch. 19 Data Minimization).

---

### B11-06 — Build AI analytics
Size: M · Depends on: B11-01, B9-05

**User story**
As a head of compliance, I want to know whether the AI's recommendations are being
followed, so that I can judge whether it is helping or being ignored.

**Description**
Ch. 16 AI Analytics: recommendations generated, accepted, overridden, confidence
distribution, usage statistics, response performance. Ch. 16 AI KPIs add recommendation
utilisation, average confidence, response latency and user feedback.

**Acceptance criteria**
- [ ] All six Ch. 16 AI metrics are implemented from the B9-05 activity record.
- [ ] Acceptance and override rates are computed per recommendation type.
- [ ] Confidence distribution is shown against outcome, so persistently overridden
      high-confidence recommendations are visible.
- [ ] A user feedback mechanism on recommendations exists and feeds the metric.
- [ ] AI cost and token usage from B6-01 are reportable.

---

### B11-07 — Define the KPI framework
Size: M · Depends on: B11-02

**User story**
As a head of compliance, I want KPIs defined once and used everywhere, so that the number
in a board pack matches the number on the dashboard.

**Description**
Ch. 16 groups KPIs as Operational, Compliance, Business and AI, each with named
indicators. Ch. 16 implementation note calls for reusable KPIs.

**Acceptance criteria**
- [ ] Every KPI named in Ch. 16's four groups is implemented.
- [ ] Each KPI has one definition consumed by dashboards, reports and exports.
- [ ] Each KPI's definition — formula, population, period — is visible to the user
      (Ch. 16 Explainability).
- [ ] Targets or thresholds are configurable per organisation.
- [ ] Adding a KPI requires no change to the dashboard framework.

---

### B11-08 — Provide trend analysis
Size: M · Depends on: B11-03, B11-04

**User story**
As an executive, I want to see direction of travel rather than a snapshot, so that I can
tell improvement from noise.

**Description**
Ch. 16 Trend Analysis: compliance performance over time, workflow efficiency, verification
volume, organisational activity, risk evolution, asset movement, user activity. Historical
trends support strategic planning.

**Acceptance criteria**
- [ ] All seven Ch. 16 trend dimensions are available.
- [ ] Trends draw on retained history from B5-11 and B9-10, and state where history begins.
- [ ] Period granularity is selectable — daily, weekly, monthly, quarterly.
- [ ] Comparison against a prior period is supported.
- [ ] A trend over a period with insufficient data says so rather than rendering a
      misleading line.

---

### B11-09 — Build interactive dashboards
Size: L · Depends on: B11-07

**User story**
As an analyst, I want to filter and drill into a figure, so that I can answer the next
question without requesting a new report.

**Description**
Ch. 16 Interactive Dashboards: filtering, sorting, drill-down navigation, time-based
analysis, organisational segmentation, geographic visualisation, export. Every
visualisation shall reference underlying platform data.

**Acceptance criteria**
- [ ] All seven Ch. 16 dashboard capabilities are supported.
- [ ] Drill-down reaches the underlying records, subject to permission — a user who may see
      an aggregate but not its constituents is told so rather than shown a broken link.
- [ ] Dashboards are configurable per user and saveable, reusing the B1-13 preference
      store.
- [ ] Filters applied are stated on every export.
- [ ] Charts meet contrast and non-colour-dependent-encoding requirements so they remain
      readable when printed.

---

### B11-10 — Generate analytics reports
Size: M · Depends on: B11-09

**User story**
As a head of compliance, I want scheduled reports I can circulate, so that stakeholders
receive them without logging in.

**Description**
Ch. 16 Reporting names seven: Executive Performance, Compliance Analytics, Workflow
Performance, Organizational Activity, Verification Statistics, Asset Analytics, AI
Utilization. Reports generate dynamically and reflect the latest validated information.

**Acceptance criteria**
- [ ] All seven Ch. 16 reports are implemented.
- [ ] Reports generate on demand and on a schedule.
- [ ] Each report states its period, filters and generation timestamp on its face.
- [ ] Reports export to PDF and a structured format.
- [ ] Scheduled distribution respects each recipient's permissions at send time, not at
      schedule time.
- [ ] Report generation and distribution are audited.

---

### B11-11 — Enforce analytics permissions and explainability
Size: M · Depends on: B11-01, B1-08

**User story**
As a compliance officer, I want to be certain analytics cannot aggregate my organisation's
data into a competitor's dashboard, so that shared infrastructure does not mean shared
insight.

**Description**
Ch. 16 business rules: dashboards shall respect user permissions and organisational
visibility rules, every metric shall be traceable to its source, and analytics shall remain
transparent and reproducible. Ch. 16 Explainability requires users to determine which data
was analysed, which period, which filters and which entities contributed.

**Acceptance criteria**
- [ ] Aggregations are computed within the requester's permitted scope; filtering after
      aggregation is never the only control.
- [ ] Cross-tenant aggregation is impossible for any non-platform role — asserted by test.
- [ ] Every displayed figure exposes its data, period, filters and contributing entities.
- [ ] Re-running the same query over the same period reproduces the same result.
- [ ] Analytics access is audited under the Ch. 15 categories.

---
## Build 12 — Enterprise Collaboration & Decision Support

**PRD:** Ch. 20 · Appendix D Build 12
**Objective:** secure organisational collaboration — shared workspace, organisational
comments, decision timeline, outstanding actions, collaboration notifications, decision
support.
**Dependencies:** Builds 1–11.

Ch. 20's philosophy: collaboration rests on a shared understanding of validated
information rather than fragmented communication. Every participant works from the same
Compliance Intelligence Profile™ while seeing only what their role permits. The platform
records decisions; it does not make them.

Ch. 20 implementation note: all collaborative activities reference existing business
entities rather than creating independent records.

---

### B12-01 — Build the shared transaction workspace
Size: L · Depends on: B8-11, B5-13

**User story**
As a bank reviewer, I want a shared view of the transaction alongside the other
participants, so that we are working from one picture rather than exchanging emails.

**Description**
Ch. 20 Shared Transaction Workspace: transaction overview, Profile summary, participant
list, outstanding tasks, current workflow stage, recent activity timeline, supporting
documentation. This extends the B2-08 workspace into a multi-organisation environment
rather than creating a second workspace.

**Acceptance criteria**
- [ ] All seven Ch. 20 workspace capabilities are present.
- [ ] Every participating organisation reaches the same workspace at the same URL, with
      content differing by permission (Ch. 6 note).
- [ ] Participants can see who else is party to the transaction, to the extent B0-01
      permits.
- [ ] The Profile summary shown is the current one, updating on B5-12 events.
- [ ] No second workspace implementation is introduced — B2-08 is extended.

---

### B12-02 — Enable organisational comments
Size: L · Depends on: B12-01

**User story**
As a compliance officer, I want to ask a trader for clarification inside the transaction,
so that the request and its answer live with the evidence rather than in an inbox.

**Description**
Ch. 20 Organizational Comments: general comments, requests for clarification, requests for
additional documentation, operational updates, decision justifications. Comments remain
linked to the transaction and become part of the audit history.

**Acceptance criteria**
- [ ] All five Ch. 20 comment types are supported as structured types, not free text with
      a convention.
- [ ] A comment can be scoped: internal to the author's organisation, or shared with named
      participants.
- [ ] Internal comments are invisible to other organisations — asserted on raw API
      responses, per Ch. 6.4.
- [ ] Comments attach to a transaction, document, participant or verification.
- [ ] A documentation request creates a task via B8-03 rather than relying on someone
      reading the thread.
- [ ] Comments are immutable once posted; corrections are new comments.
- [ ] Every comment writes an audit event.

---

### B12-03 — Run the decision lifecycle
Size: L · Depends on: B12-01, B8-06

**User story**
As a bank reviewer, I want to record a funding decision with its reasoning, so that the
decision and its basis are preserved together.

**Description**
Ch. 20 Decision Lifecycle: Decision Requested → Information Reviewed → Supporting Evidence
Evaluated → Decision Recorded → Audit Event Generated → Stakeholders Notified. Ch. 20
Decision Support adds decision requests, recommendations, approval and rejection
workflows, history, rationale and outcomes.

**Acceptance criteria**
- [ ] All six Ch. 20 lifecycle stages are represented.
- [ ] A decision records the responsible organisation, responsible user, outcome,
      rationale, timestamp, workflow stage and the Profile version it was based on
      (Ch. 20 Explainability).
- [ ] Rationale is required for rejection and for any decision overriding an AI
      recommendation.
- [ ] Decisions link to the evidence reviewed, per Ch. 20's evidence-evaluation stage.
- [ ] The Bank Reviewer's funding decision and the Insurance Reviewer's insurance decision
      are both supported as decision types (Ch. 6.2).
- [ ] Recording a decision writes a governance event (B9-03) and notifies stakeholders.
- [ ] A decision cannot be edited after recording; a superseding decision is a new record.

---

### B12-04 — Preserve decision history
Size: M · Depends on: B12-03

**User story**
As an auditor, I want every decision on a transaction with its rationale and basis, so
that I can assess whether it was reasonable on the information available.

**Description**
Ch. 20 requires decision history and permanent traceability. Ch. 20 Explainability lists
eight elements every decision must expose.

**Acceptance criteria**
- [ ] All eight Ch. 20 explainability elements are retrievable for every decision.
- [ ] A decision links to the B5-11 Profile version current when it was taken, and that
      version renders as it stood.
- [ ] Decision history is visible in the workspace, the Passport timeline and the auditor
      workspace.
- [ ] Superseded decisions remain visible with their supersession recorded.
- [ ] Decision history is permission-filtered — a Trader does not see the bank's internal
      rationale.

---

### B12-05 — Track outstanding actions across organisations
Size: M · Depends on: B12-01, B8-11

**User story**
As a compliance officer, I want to see what every organisation owes this transaction, so
that I can chase the right party rather than everyone.

**Description**
Ch. 20 Outstanding Actions: responsible organisation, responsible user, due date,
priority, current status, related workflow stage. Coordinates progress across
organisations, where B8-11 coordinates one user's own queue.

**Acceptance criteria**
- [ ] All six Ch. 20 attributes are shown for each outstanding action.
- [ ] Actions are grouped by responsible organisation.
- [ ] Each participant sees their own outstanding actions in full, and others' at the
      level B0-01 permits — typically that something is outstanding, not its content.
- [ ] Actions derive from B8-03 workflow tasks; no parallel task concept is introduced.
- [ ] Overdue actions are visually distinct and feed the B8-08 escalation rules.

---

### B12-06 — Build the collaboration timeline
Size: M · Depends on: B12-02, B12-03

**User story**
As a compliance officer joining a transaction late, I want the collaboration history in
order, so that I can catch up without asking colleagues what happened.

**Description**
Ch. 20 Collaboration Timeline: comments added, decisions recorded, documents shared,
workflow updates, Compliance Intelligence updates, notifications delivered.

**Acceptance criteria**
- [ ] All six Ch. 20 event types appear on the timeline.
- [ ] The timeline is derived from audit events, consistent with B2-07 and B3-08.
- [ ] It is permission-filtered, and a filtered view is reproducible for audit.
- [ ] It integrates with, rather than duplicating, the B2-07 transaction timeline —
      collaboration events are a filterable view of one stream.
- [ ] Entries are immutable.

---

### B12-07 — Generate collaboration notifications
Size: M · Depends on: B12-02, B12-03, B2-10

**User story**
As a trader, I want to know when a compliance officer asks me something, so that I do not
delay the transaction by not noticing.

**Description**
Ch. 20 Notifications: new comment, decision requested, decision completed, additional
information requested, workflow updated, Profile updated, task assigned, task completed.

**Acceptance criteria**
- [ ] All eight Ch. 20 events generate notifications through the B2-10 service.
- [ ] Notification content is permission-filtered and never discloses a restricted comment
      body.
- [ ] Users configure which collaboration notifications they receive.
- [ ] Cross-organisation notifications respect the B0-01 participation rules.
- [ ] Delivery is audited.

---

### B12-08 — Enforce collaboration privacy
Size: L · Depends on: B12-02, B1-08

**User story**
As a trader, I want certainty that a competing participant cannot read my exchanges with
the compliance officer, so that using a shared workspace does not expose my position.

**Description**
Ch. 20 business rules: organisations shall access only authorised information, and
collaboration shall integrate seamlessly with the Workflow, Audit and Privacy frameworks.
This is the highest-risk surface in the build — free-text comments between competing
organisations.

**Acceptance criteria**
- [ ] Comment visibility is enforced server-side before serialisation via B1-08.
- [ ] A test suite covers every role pair, asserting on raw responses that internal
      comments do not cross organisational boundaries.
- [ ] Comment authorship discloses organisation only where B0-01 permits.
- [ ] Sharing a document through collaboration grants access through the Build 3
      permission model, never a new one.
- [ ] Every sharing activity is auditable (Ch. 19 Controlled Information Sharing).
- [ ] Notification previews cannot leak restricted comment content.

---

### B12-09 — Keep decisions human
Size: M · Depends on: B12-03

**User story**
As a compliance officer, I want every decision attributable to a person, so that
accountability cannot be diffused into the system.

**Description**
Ch. 20 Human-in-the-Loop: authorised users remain responsible for approving, rejecting,
requesting information, accepting AI recommendations, overriding recommendations and
recording rationale. Ch. 20 business rules: AI recommendations remain advisory. Reinforces
B6-10 and B8-10 at the decision layer.

**Acceptance criteria**
- [ ] Every decision record names a human user; no system or AI identity can hold one.
- [ ] Accepting an AI recommendation records the accepting human, and links to the
      recommendation.
- [ ] Overriding a recommendation requires rationale, recorded as a governance event.
- [ ] No automation path records a decision — asserted by test.
- [ ] Ch. 5.11 Rule 4 and Ch. 12.11's advisory rule are asserted at this layer by the
      B1-11 suite.

---
## Build 13 — Security & Privacy Enhancement

**PRD:** Ch. 18, Ch. 19 · Appendix D Build 13
**Objective:** strengthen enterprise-grade protection — advanced encryption, data masking,
consent management, privacy controls, access monitoring, security policies.
**Dependencies:** Builds 1–12.

A caution on the roadmap's ordering. Appendix D places security enhancement at Build 13,
which is correct for *advanced* controls — masking policies, consent orchestration,
behavioural monitoring. It is not licence to defer the basics: authentication (B1-03),
the authorisation gate (B1-07), server-side redaction (B1-08), tenant isolation (B1-02)
and document security (B0-08, B3-01) all ship in Foundation because Ch. 18's philosophy
requires security embedded in every layer rather than added afterwards.

This build hardens and extends what already exists. If any of it turns out to be
*introducing* a basic control rather than strengthening one, that is a finding to raise,
not a task to complete quietly.

---

### B13-01 — Strengthen encryption and key management
Size: L · Depends on: B0-08, B3-01

**User story**
As a security officer, I want encryption and key handling to meet enterprise standards, so
that a storage compromise does not become a data breach.

**Description**
Ch. 18 Data Protection: encryption in transit, encryption at rest, secure document
storage, secure backups, key management, integrity verification, secure deletion where
applicable.

**Acceptance criteria**
- [ ] All seven Ch. 18 protections are implemented and documented.
- [ ] Encryption keys are managed outside the application, with rotation supported without
      downtime.
- [ ] Backups are encrypted and restore is tested, not merely configured.
- [ ] Field-level encryption is applied to the personal data categories identified in
      B0-06.
- [ ] Secure deletion is implemented where the B0-06 decision requires it, and the B9-09
      integrity check still passes afterwards.
- [ ] Key access is audited.

---

### B13-02 — Implement data masking
Size: L · Depends on: B1-08

**User story**
As a compliance officer, I want a bank to see that an identity was verified without seeing
the passport number, so that verification does not require disclosure.

**Description**
Ch. 19 Data Masking: partial identity numbers, masked contact details, hidden financial
values, limited document previews, restricted personal identifiers. Masking policies depend
on role and business purpose. Ch. 19 Data Minimization gives the principle: display
verification status without revealing underlying personal data where appropriate.

**Acceptance criteria**
- [ ] All five Ch. 19 masking examples are supported as policy-driven transformations.
- [ ] Masking is applied server-side during response construction, consistent with B1-08 —
      an unmasked value never reaches a client that may not see it.
- [ ] Masking policies are configurable per role and per field, not hard-coded per screen.
- [ ] A masked field is visibly masked rather than blank, so the user understands the
      value exists.
- [ ] Limited document previews render a redacted rendition, not a client-side crop of the
      full file.
- [ ] Policy changes are audited.

---

### B13-03 — Manage consent
Size: L · Depends on: B0-06, B4-03

**User story**
As a data protection officer, I want consent recorded and enforceable, so that we can
demonstrate a lawful basis for processing personal data.

**Description**
Ch. 19 Consent Management: recording consent status, tracking updates, applying consent
restrictions, recording withdrawal, maintaining historical consent records. Consent records
become part of the audit history.

**Acceptance criteria**
- [ ] All five Ch. 19 consent capabilities are implemented.
- [ ] Consent is recorded against an identifiable data subject with scope, purpose and
      timestamp.
- [ ] Consent restrictions are enforced at the access-decision point, not only displayed.
- [ ] Withdrawal takes effect immediately on future processing and triggers the B0-06
      retention behaviour.
- [ ] Historical consent state is reconstructable for any past date.
- [ ] Consent changes write audit events, and processing without a required consent is
      refused and logged.

---

### B13-04 — Model information ownership
Size: M · Depends on: B0-01, B1-02

**User story**
As a participating organisation, I want my contributed information to remain attributably
mine, so that participation does not surrender control.

**Description**
Ch. 19 Information Ownership: organisations own organisational information, users own
personal profile information, transactions have designated responsible organisations,
documents retain source ownership, evidence preserves origin attribution, Passports
identify issuing authority. Ownership shall remain traceable throughout the lifecycle.

**Acceptance criteria**
- [ ] All six Ch. 19 ownership rules are represented in the data model.
- [ ] Every document, evidence record and Passport carries its owner or issuer.
- [ ] Ownership is immutable except through an explicit, audited transfer.
- [ ] Ownership is displayed wherever the item is presented.
- [ ] Ownership constrains deletion and export rights.

---

### B13-05 — Implement graded visibility levels
Size: L · Depends on: B1-06, B13-02

**User story**
As a platform administrator, I want visibility expressed in degrees rather than
all-or-nothing, so that a party can know a document exists without reading it.

**Description**
Ch. 19 Role-Based Visibility defines six levels: full, organisation-only,
transaction-specific, read-only, limited metadata, none. Ch. 19 Data Minimization requires
disclosing only the minimum necessary — for example exposing document metadata without
contents.

**Acceptance criteria**
- [ ] All six Ch. 19 visibility levels are implemented and assignable per entity type per
      role.
- [ ] "Limited metadata" is distinct from both "full" and "none", and is used where a party
      needs to know something exists without its content.
- [ ] Levels compose with the B1-06 permission catalogue rather than replacing it.
- [ ] Downgrading a level takes effect immediately on existing sessions.
- [ ] A test matrix covers every role against every entity type at every level.

---

### B13-06 — Make access decisions explainable
Size: M · Depends on: B1-07, B13-05

**User story**
As a compliance officer refused access, I want to know which policy refused me and why, so
that I can request the right change rather than guess.

**Description**
Ch. 19 Explainable Privacy: which information was requested, which user, which
organisation, which policy applied, why access was granted or denied, when. Ch. 18
Explainability adds which permissions were applied and which resources were affected.

**Acceptance criteria**
- [ ] Every access decision records all six Ch. 19 elements.
- [ ] A denied user receives an explanation naming the policy, without disclosing what was
      protected.
- [ ] Access decisions are queryable via B9-07, so "who could see this and why" is
      answerable.
- [ ] Explanations are available for granted access, not only denials.
- [ ] Decision logging does not itself become a disclosure channel.

---

### B13-07 — Control information sharing and temporary access
Size: L · Depends on: B7-07, B13-05

**User story**
As a compliance officer, I want to grant an organisation access for a limited period, so
that a reviewer can do their work without permanent standing access.

**Description**
Ch. 19 Controlled Information Sharing: organisation-to-organisation sharing, temporary
access grants, controlled document sharing, secure Passport distribution, Executive
Compliance Brief™ sharing, external evidence exchange. Every sharing activity shall be
auditable.

**Acceptance criteria**
- [ ] All six Ch. 19 sharing capabilities are implemented.
- [ ] Temporary grants carry an expiry and are revocable with immediate effect.
- [ ] A grant specifies scope — which entities, which visibility level — and cannot be
      broadened by the grantee.
- [ ] Expiry and revocation terminate active sessions relying on the grant.
- [ ] Every grant, use, expiry and revocation writes a governance event.
- [ ] Sharing extends B7-07 rather than introducing a second sharing mechanism.

---

### B13-08 — Harden sessions
Size: M · Depends on: B1-03

**User story**
As a security officer, I want sessions protected against reuse and hijacking, so that an
unattended machine does not become an access route.

**Description**
Ch. 18 Session Security: secure authentication tokens, session expiration, automatic logout
after inactivity, device validation, session monitoring, concurrent session management.
Suspicious sessions may require re-authentication.

**Acceptance criteria**
- [ ] All six Ch. 18 session controls are implemented.
- [ ] Inactivity timeout is configurable per role, with a stricter default for Compliance
      Officer and System Administrator.
- [ ] Concurrent sessions are visible to the user and terminable.
- [ ] A session showing anomalous characteristics triggers re-authentication rather than
      silent continuation.
- [ ] Session events are audited under Ch. 15 Security Activity.

---

### B13-09 — Harden the API surface
Size: M · Depends on: B10-01

**User story**
As a security officer, I want the public API resistant to abuse, so that exposing an
interface does not expose the platform.

**Description**
Ch. 18 API Security: authentication, authorisation, rate limiting, input validation,
request logging, version control, secure communication. External systems shall never bypass
platform security policies.

**Acceptance criteria**
- [ ] All seven Ch. 18 API controls are implemented and verified.
- [ ] Input validation rejects malformed and oversized payloads before processing.
- [ ] Rate limits protect against enumeration as well as volume.
- [ ] Responses are checked for the disclosure patterns B10-04 forbids.
- [ ] An automated security test suite runs in CI against the public API.
- [ ] A third-party penetration test is commissioned and its findings triaged.

---

### B13-10 — Monitor security events
Size: L · Depends on: B9-02

**User story**
As a security officer, I want anomalous activity surfaced, so that a compromise is
detected rather than discovered.

**Description**
Ch. 18 Security Monitoring: failed login attempts, privilege escalation attempts, unusual
user activity, API misuse, suspicious document access, unauthorised integration requests.
Security events shall generate audit records.

**Acceptance criteria**
- [ ] All six Ch. 18 monitored behaviours generate detectable events.
- [ ] Thresholds are configurable and alert a named recipient.
- [ ] Suspicious document access — bulk download, access outside a user's normal pattern —
      is specifically detected, given B0-08's PII exposure.
- [ ] Alerts distinguish confirmed policy violations from anomalies requiring review.
- [ ] Monitoring events populate the Ch. 15 Security Activity category.
- [ ] Monitoring cannot be disabled by a non-platform administrator.

---

### B13-11 — Handle security incidents
Size: M · Depends on: B13-10

**User story**
As a security officer, I want a defined incident process supported by the platform, so
that response is orderly rather than improvised.

**Description**
Ch. 18 Incident Management: detection, classification, investigation, containment,
recovery, documentation, lessons learned. Security incidents remain fully traceable.

**Acceptance criteria**
- [ ] All seven Ch. 18 incident stages are supported as a tracked process.
- [ ] Containment actions — session termination, credential revocation, user suspension —
      are available to an authorised responder without a deployment.
- [ ] Every incident action is audited and attributable.
- [ ] An incident record links to the audit events that evidence it.
- [ ] Breach-notification timelines from the B0-06 legal position are documented in the
      runbook.

---

### B13-12 — Secure the infrastructure
Size: L · Depends on: B1-16

**User story**
As a security officer, I want the hosting environment protected and recoverable, so that
platform security does not stop at the application boundary.

**Description**
Ch. 18 Infrastructure Security: network segmentation, secure hosting, firewall protection,
intrusion detection, infrastructure monitoring, secure deployment pipelines, disaster
recovery planning.

**Acceptance criteria**
- [ ] All seven Ch. 18 infrastructure capabilities are addressed, with any deliberately
      out of scope for the hosting model documented as such.
- [ ] Deployment pipelines are secured — signed artefacts, protected secrets, restricted
      production access.
- [ ] Production access requires MFA and is audited.
- [ ] Dependency and container scanning run in CI and block on critical findings.
- [ ] The disaster recovery plan is written and its RTO and RPO stated, feeding B14-07.

---
## Build 14 — Platform Optimization

**PRD:** Appendix D Build 14 · Appendix E (architectural objectives) · Ch. 8.10
**Objective:** performance, database and API optimisation, monitoring, logging, error
handling, backup and recovery, production readiness.
**Dependencies:** Builds 1–13.

Appendix D lists this last, which reads as though production readiness is a final phase.
It is not: B0-04 set the targets in Foundation and B1-16 built the pipeline in Sprint 1.
This build is where the platform is measured against those targets at production scale and
the gaps are closed.

Appendix E is normative and names the objectives this build must demonstrably meet: high
availability, multi-tenancy, cloud-native deployment, enterprise scalability.

---

### B14-01 — Optimise application performance
Size: L · Depends on: B0-04

**User story**
As a compliance officer managing a large portfolio, I want the platform to stay responsive
at volume, so that it remains usable as our transaction count grows.

**Description**
Ch. 8.10 requires the workspace to support organisations managing a large number of
transactions, with pagination, filtering and search operating without leaving the view.
B0-04 turned that into numbers.

**Acceptance criteria**
- [ ] Every B0-04 latency target is met at the B0-04 transaction volume and concurrency,
      measured rather than estimated.
- [ ] The workspace, transaction list, search and Passport render within target on a
      dataset at projected 12-month scale.
- [ ] Client bundle size and render performance are measured and regressions blocked in
      CI.
- [ ] Slow paths are identified by profiling before optimisation, not by assumption.
- [ ] Results are recorded so later regressions are detectable.

---

### B14-02 — Optimise the database
Size: L · Depends on: B14-01

**User story**
As a developer, I want queries to stay fast as tables grow, so that the audit table does
not eventually make the platform unusable.

**Description**
The audit store grows fastest and is queried by B9-07 and B11-01. Appendix D names database
optimisation explicitly.

**Acceptance criteria**
- [ ] Slow queries are identified from production-representative load and indexed.
- [ ] Every tenant-scoped query uses an index including the organisation column.
- [ ] Audit and event tables have a growth strategy — partitioning or archival — that is
      implemented, not merely planned.
- [ ] N+1 query patterns are eliminated from the workspace, list and Passport paths.
- [ ] Connection pooling is sized against the B0-04 concurrency figure.
- [ ] Query plans for the ten highest-volume queries are documented.

---

### B14-03 — Optimise the API
Size: M · Depends on: B10-02, B14-02

**User story**
As a partner developer, I want efficient endpoints, so that syncing does not require
hundreds of calls.

**Description**
Appendix D names API optimisation. Ch. 17 requires stateless communication and idempotent
operations where applicable.

**Acceptance criteria**
- [ ] Endpoints support field selection or expansion so clients avoid over-fetching.
- [ ] Bulk and cursor-based endpoints exist for the resources partners sync.
- [ ] Response caching is applied where safe, with correct invalidation on B5-12 events.
- [ ] Payload sizes are measured and reduced where compliance content is not required.
- [ ] API latency meets the B0-04 target under the rate limits set in B10-01.

---

### B14-04 — Instrument monitoring and alerting
Size: L · Depends on: B14-01

**User story**
As an operator, I want to know the platform is degrading before a user tells me, so that
incidents are shortened rather than discovered.

**Description**
Appendix D names monitoring; Ch. 18 names infrastructure monitoring; Appendix E requires
high availability. This is operational monitoring, distinct from the B13-10 security
monitoring.

**Acceptance criteria**
- [ ] Availability, latency, error rate and saturation are monitored for every service.
- [ ] Alerts fire on the B0-04 targets being breached, routed to a named on-call
      recipient.
- [ ] Integration provider health from B10-16 is monitored and alerted.
- [ ] Background work — recalculation, expiry, scheduled reports — is monitored for
      failure and for not running at all.
- [ ] A dashboard shows current platform health without a database query.
- [ ] Alert thresholds are documented and tuned to avoid routine noise.

---

### B14-05 — Establish structured logging
Size: M · Depends on: B14-04

**User story**
As an engineer debugging an incident, I want to trace one request across services, so that
diagnosis does not depend on guesswork.

**Description**
Appendix D names logging. Ch. 17 requires correlation identifiers. Application logging is
distinct from the B1-09 audit trail: logs are for operators and are disposable, audit
events are evidence and are not.

**Acceptance criteria**
- [ ] Logs are structured and queryable, with the B10-01 correlation identifier on every
      entry.
- [ ] Log levels are used consistently and are configurable per environment.
- [ ] Personal data and credentials are excluded from application logs, verified by an
      automated check.
- [ ] Log retention is set independently of audit retention.
- [ ] Application logs are never presented as, or substituted for, the audit trail.

---

### B14-06 — Handle errors consistently
Size: M · Depends on: B10-04

**User story**
As a user hitting an error, I want to understand what happened and what to do, so that I
am not left guessing whether my work was saved.

**Description**
Appendix D names error handling. Ch. 17 sets the API standard; this extends it to the
interface and to background work.

**Acceptance criteria**
- [ ] Every user-facing error states what happened and the next action, without exposing
      internal detail.
- [ ] Partial failures are unambiguous — the user is told whether their change was saved.
- [ ] Background job failures surface to an operator and, where user-visible, to the
      affected user.
- [ ] Unhandled exceptions are captured, alerted and traceable to a request.
- [ ] Error paths are tested, not only success paths.

---

### B14-07 — Prove backup and recovery
Size: L · Depends on: B13-12

**User story**
As a business owner, I want demonstrated recovery from data loss, so that continuity rests
on evidence rather than configuration.

**Description**
Appendix D names backup and recovery; Ch. 18 names disaster recovery planning; B13-12
produced the plan and its RTO and RPO. This task proves them.

**Acceptance criteria**
- [ ] Automated backups run for the database and the document store, with retention set.
- [ ] A full restore is performed into a clean environment and verified — not simulated.
- [ ] Measured recovery time and recovery point are compared against the stated RTO and
      RPO, and any gap is documented.
- [ ] Restore preserves the B9-09 audit integrity verification.
- [ ] The runbook is written such that an on-call engineer who did not build the system can
      follow it.
- [ ] Restore drills are scheduled to recur.

---

### B14-08 — Complete production readiness
Size: L · Depends on: B14-04, B14-07, B13-09

**User story**
As the technical lead, I want a single verified readiness checklist, so that the go-live
decision rests on evidence rather than confidence.

**Description**
Appendix D's Build Completion Checklist lists eleven criteria per build; this task applies
them platform-wide. Ch. 18 and Appendix E add operational and architectural obligations.

**Acceptance criteria**
- [ ] Every Appendix D completion criterion is verified across all builds: functional
      requirements, UI, business rules, database, audit events, security, permissions,
      error handling, AI functionality, product owner approval, baseline freeze.
- [ ] The B1-11 invariant suite passes with all seven rules active — none pending.
- [ ] Penetration test findings from B13-09 are resolved or formally accepted.
- [ ] All ⚠ ASSUMPTION items in this backlog are confirmed or overturned by their owners.
- [ ] All ⚑ DECISION NEEDED items are closed.
- [ ] Runbooks exist for on-call, incident response, restore and provider outage.
- [ ] A rollback plan is documented and tested.
- [ ] Data residency (B0-07) and retention (B0-06) positions are implemented as decided,
      and verified against the implementation.

---

### B14-09 — Verify accessibility and cross-environment support
Size: M · Depends on: B14-01

**User story**
As a user with a screen reader or a non-standard browser, I want the platform to work, so
that participation does not depend on my setup.

**Description**
⚠ **ASSUMPTION** — the PRD does not state accessibility requirements anywhere. For an
enterprise platform sold to banks and insurers, WCAG 2.2 AA is the conventional
procurement baseline and will be asked for. Scoped here on that basis; confirm the target
with the product owner.

**Acceptance criteria**
- [ ] An accessibility standard is confirmed by the product owner and recorded.
- [ ] Every interactive element is keyboard reachable with visible focus, extending the
      B1-12 shell requirement platform-wide.
- [ ] Colour is never the sole carrier of meaning — particularly for risk, readiness and
      verification status.
- [ ] Automated accessibility checks run in CI, supplemented by manual screen-reader
      testing of the core flows.
- [ ] Supported browsers and minimum versions are stated and tested.
- [ ] Remaining gaps are documented rather than silently shipped.

---
## Coverage map — PRD source to backlog

| PRD source | Build | Tasks |
|---|---|---|
| Ch. 1 Executive Summary | — | Context. Product positioning and the five principles constrain every task; they generate none. |
| Ch. 2 Business Problem | — | Context. |
| Ch. 3 Product Vision & Design Principles | — | Context. The eight design principles are enforced through acceptance criteria throughout. |
| Ch. 4 System Architecture | 1 | B1-01, B1-07, B1-12; architecture rules applied platform-wide |
| Ch. 5 Core Business Model & Lifecycle | 1, 2 | B1-11, B1-15, B2-01 → B2-07 |
| Ch. 6 Roles, Responsibilities & Permissions | 1 | B1-02 → B1-08, B1-14 |
| Ch. 7 Transaction Management | 2 | B2-01 → B2-09 |
| Ch. 8 Compliance Intelligence Workspace | 2 | B2-08, B2-11 → B2-17 |
| Ch. 9 Document Intelligence Center | 3, 6 | B3-01 → B3-09; AI parts (Ch. 9.6) in B6-12 |
| Ch. 10 Identity & Verification Intelligence | 4, 6 | B4-01 → B4-13; AI parts (Ch. 10.12) in B6-13 |
| Ch. 11 Explainable Risk Engine | 5 | B5-01 → B5-13 |
| Ch. 12 Compliance Intelligence Copilot™ | 6 | B6-01 → B6-11 |
| Ch. 13 Compliance Passport™ | 7 | B7-01 → B7-10 |
| Ch. 14 Workflow Engine | 8 | B8-01 → B8-12 |
| Ch. 15 Audit & Governance | 1, 9 | B1-09 → B1-11 (foundation); B9-01 → B9-11 |
| Ch. 16 Enterprise Analytics & Insights | 11 | B11-01 → B11-11 |
| Ch. 17 Integration & API Framework | 10 | B10-01 → B10-17 |
| Ch. 18 Enterprise Security Framework | 1, 13 | B1-03, B1-07, B1-08 (basics); B13-01, B13-08 → B13-12 |
| Ch. 19 Privacy-Preserving Compliance | 1, 13 | B1-08 (basics); B13-02 → B13-07 |
| Ch. 20 Collaboration & Decision Support | 12 | B12-01 → B12-09 |
| Appendix A Glossary | — | Terminology section above |
| Appendix B Reference Architecture | — | Layer 1 scope defines the Foundation boundary |
| Appendix C Enterprise Data Model | 0, 1 | B0-02, B1-01, B1-15 |
| Appendix D Development Roadmap | — | Defines the build structure of this document |
| Appendix E Enterprise Architecture (normative) | 1, 14 | Multi-tenancy B1-02; event-driven B5-12, B8-04; availability and scale B14-01 → B14-08 |
| TECH-LEAD-BRIEF §4.1–4.3 | 0, 3 | B0-01 → B0-10; B3-10 → B3-13 |

### Totals

| Build | Tasks | Theme |
|---|---|---|
| 0 | 10 | Decisions and contracts (pre-Sprint 1) |
| 1 | 16 | Platform Foundation |
| 2 | 17 | Transaction Workspace |
| 3 | 13 | Document Intelligence Center |
| 4 | 13 | Identity & Verification Intelligence |
| 5 | 13 | Explainable Risk Engine |
| 6 | 13 | Compliance Intelligence Copilot™ |
| 7 | 10 | Compliance Passport™ |
| 8 | 12 | Workflow Engine |
| 9 | 11 | Audit & Governance |
| 10 | 17 | Enterprise Integrations |
| 11 | 11 | Enterprise Analytics |
| 12 | 9 | Collaboration & Decision Support |
| 13 | 12 | Security & Privacy Enhancement |
| 14 | 9 | Platform Optimization |
| **Total** | **186** | |

**Foundation scope (Builds 0–3): 56 tasks** across six one-week sprints with three pairs.
That is roughly three tasks per pair per sprint, which is achievable only if B0-01 to
B0-09 are genuinely closed before Sprint 1 and B0-02's contracts hold. If the Build 0
decisions slip into Sprint 1, the Foundation does not fit six sprints.

---

## Items needing a decision before work starts

**⚑ DECISION NEEDED (8)** — each blocks named tasks:

| ID | Decision | Blocks |
|---|---|---|
| B0-01 | Tenancy and organisation model | B1-02, B1-07, B2-04, B12-05 |
| B0-03 | Readiness Score formula ownership | B2-09 |
| B0-04 | Non-functional targets | B2-11, B2-13, B14-01 |
| B0-05 | Auth provider and session model | B1-03, B13-08 |
| B0-06 | Audit immutability vs. right to erasure | B1-09, B9-10, B13-03 |
| B0-07 | Data residency | B1-01, B3-01 |
| B0-08 | Document security requirements | B3-01, B3-07, B7-07 |
| B0-09 | Notification, OCR and e-signature ownership | B2-10, B3-03, B10-15 |

**⚠ ASSUMPTION (3)** — implementable as written, but a named owner must confirm:

| ID | Assumption |
|---|---|
| B5-03 | Risk Score weights are unspecified in the PRD; configurable defaults ship pending sign-off |
| B10-09 | Full UBO registry lookup is unavailable across relevant jurisdictions; scoped as corroboration plus attestation |
| B14-09 | Accessibility target unstated in the PRD; WCAG 2.2 AA assumed as the procurement baseline |

**XL — split before starting (4):** B4-01, B4-05, B7-02, B10-08. Split guidance is given in
each task.

---

## What the PRD does not cover

Four things a reader of this backlog will expect to find and will not, because the source
does not contain them.

1. **Release strategy.** The original 40-section outline (PRD §35–38) planned chapters for
   MVP, Pilot, Enterprise and Banking versions. The final 20-chapter document does not
   contain them. There is no statement of what constitutes a sellable first release, which
   builds a pilot customer needs, or what "Banking Version" means beyond Build 10. **This
   is the most significant remaining gap** — the backlog can tell you the order to build
   in, but not where to stop and sell.

2. **Success metrics.** Outline §40 planned them; no chapter defines them. Ch. 2.7 gives
   qualitative success criteria ("improve consistency", "reduce duplicated activities")
   with no measurement. Nothing states what improvement would count as the platform
   working.

3. **Commercial model.** No pricing, licensing, per-tenant limits or usage metering appears
   anywhere. B6-01 records AI cost per request and B11-06 reports usage, which is the
   minimum needed to price later, but no billing capability is specified and none is
   scoped here.

4. **Migration and onboarding.** Nothing addresses how an organisation's existing
   compliance records enter the platform, or how a customer is provisioned beyond B1-02
   creating an organisation record. For a platform whose value proposition is reusable
   verified identity (Ch. 10.3), the cold-start problem deserves an answer.

Two smaller notes on the source:

- **Chain of Custody and Traceability** appeared as sections 20–21 of the original outline
  but were never written as chapters. They are partially covered by B10-13 (logistics and
  custody events) and by the audit and timeline tasks throughout. If chain of custody is a
  distinct product capability rather than a by-product of logistics integration, it needs
  specifying.
- **Multilingual support** appears only as a future enhancement (Ch. 9.12, Ch. 12.12). Given
  participants spanning EU, Middle East and Asia, confirm whether English-only is
  acceptable for the first release.

---

## Working notes

**Order within a build is not strict.** The `Depends on` fields are the constraint. Within
those, three pairs can work in parallel — that is the point of B0-02.

**Tasks are sized, not estimated.** S/M/L reflect complexity, not a commitment. Convert to
your own units in planning.

**Acceptance criteria are the contract.** They are written to be testable and to be argued
with. If a criterion cannot be demonstrated, the task is not done; if a criterion is wrong,
change it deliberately rather than quietly declaring it met.

**The seven business rules (Ch. 5.11) are the spine.** B1-11 makes them executable in
Sprint 1 with the not-yet-applicable ones pending. Every later build that activates one
closes a pending test. By B14-08 all seven must be active. If a rule is still pending at
that point, something in the specification was not built.
