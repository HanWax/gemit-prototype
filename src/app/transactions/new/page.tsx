"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useRole } from "@/components/role-context";
import { LockIcon, Panel, Pill } from "@/components/ui";
import {
  addTransaction,
  computeReadiness,
  nextReference,
  nowStamp,
  today,
  useTransactions,
} from "@/lib/store";
import type { AuditEvent, Participant, ParticipantRole, Transaction } from "@/lib/mock";

const STEPS = ["Transaction", "Participants", "Asset", "Review"] as const;
type Step = 0 | 1 | 2 | 3;

const ASSET_TYPES = ["Polished Diamond", "Rough Diamond", "Coloured Gemstone", "Jewellery"];
const CURRENCIES = ["USD", "EUR", "GBP", "AUD", "CHF"];
const PARTICIPANT_ROLES: ParticipantRole[] = [
  "Seller",
  "Buyer",
  "Intermediary",
  "Financial Institution",
  "Insurance Company",
  "Logistics Provider",
  "Laboratory",
];

interface ParticipantDraft {
  key: string;
  name: string;
  role: ParticipantRole;
  country: string;
  registration: string;
}

function emptyParticipant(role: ParticipantRole, key: string): ParticipantDraft {
  return { key, name: "", role, country: "", registration: "" };
}

export default function NewTransactionPage() {
  const { role, can } = useRole();
  const router = useRouter();
  const existing = useTransactions();

  const [step, setStep] = useState<Step>(0);
  const [submitted, setSubmitted] = useState<Set<Step>>(new Set());

  const [assetType, setAssetType] = useState(ASSET_TYPES[0]);
  const [value, setValue] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");

  const [participants, setParticipants] = useState<ParticipantDraft[]>([
    emptyParticipant("Seller", "p1"),
    emptyParticipant("Buyer", "p2"),
  ]);

  const [description, setDescription] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [weight, setWeight] = useState("");
  const [certificate, setCertificate] = useState("");
  const [issuer, setIssuer] = useState("");

  const ref = useMemo(() => nextReference(existing), [existing]);

  // ——— PRD 7.9 validation rules ———
  const errors = useMemo(() => {
    const e: Record<string, string> = {};

    if (!value.trim()) e.value = "A declared value is required before the transaction can be submitted.";
    else if (Number.isNaN(Number(value)) || Number(value) <= 0)
      e.value = "Declared value must be a positive number.";
    if (!origin.trim()) e.origin = "Country of origin is required for compliance screening.";
    if (!destination.trim()) e.destination = "Destination country is required for compliance screening.";

    const hasSeller = participants.some((p) => p.role === "Seller" && p.name.trim());
    const hasBuyer = participants.some((p) => p.role === "Buyer" && p.name.trim());
    if (!hasSeller) e.seller = "A Seller is a mandatory participant. Add one before continuing.";
    if (!hasBuyer) e.buyer = "A Buyer is a mandatory participant. Add one before continuing.";

    participants.forEach((p, i) => {
      if (!p.name.trim() && (p.country.trim() || p.registration.trim()))
        e[`p-${i}`] = "A participant with details must also have a legal name.";
    });

    const names = participants.map((p) => p.name.trim().toLowerCase()).filter(Boolean);
    if (new Set(names).size !== names.length)
      e.duplicate = "The same participant has been added twice. Each participant must appear once.";

    if (!description.trim()) e.description = "An asset description is required.";
    if (!weight.trim()) e.weight = "Asset weight is required for gemstone transactions.";
    else if (Number.isNaN(Number(weight)) || Number(weight) <= 0)
      e.weight = "Weight must be a positive number.";
    if (Number.isNaN(Number(quantity)) || Number(quantity) < 1)
      e.quantity = "Quantity must be at least 1.";

    return e;
  }, [value, origin, destination, participants, description, weight, quantity]);

  const stepFields: Record<Step, string[]> = {
    0: ["value", "origin", "destination"],
    1: ["seller", "buyer", "duplicate", ...participants.map((_, i) => `p-${i}`)],
    2: ["description", "weight", "quantity"],
    3: [],
  };

  function stepHasErrors(s: Step) {
    return stepFields[s].some((f) => errors[f]);
  }

  function show(field: string, s: Step) {
    return submitted.has(s) ? errors[field] : undefined;
  }

  function advance() {
    setSubmitted((prev) => new Set(prev).add(step));
    if (!stepHasErrors(step)) setStep((s) => Math.min(3, s + 1) as Step);
  }

  const blocking = Object.keys(errors).length > 0;

  if (!can("transaction.create")) {
    return (
      <div className="page">
        <div className="page-head">
          <div>
            <div className="eyebrow" style={{ marginBottom: 6 }}>
              Operations
            </div>
            <h1 className="display">New transaction</h1>
          </div>
        </div>
        <div className="masked" style={{ maxWidth: 620 }}>
          <LockIcon />
          <span>
            <span className="masked-title">Transaction creation — restricted</span>
            The {role.label} role does not carry the <code>transaction.create</code> permission.
            Switch to Compliance Officer or Trader to use this flow.
          </span>
        </div>
      </div>
    );
  }

  function create() {
    const cleanParticipants: Participant[] = participants
      .filter((p) => p.name.trim())
      .map((p, i) => ({
        id: `${ref.id}-p${i + 1}`,
        name: p.name.trim(),
        role: p.role,
        country: p.country.trim() || "Not stated",
        registration: p.registration.trim() || "Not provided",
        // Nothing is verified at creation — PRD 5.7.
        kyc: "Not Submitted",
        kyb: "Not Submitted",
        ubo: "Not Submitted",
        identityScore: null,
      }));

    const stamp = nowStamp();
    const date = today();

    const base: Transaction = {
      id: ref.id,
      reference: ref.reference,
      counterparty: cleanParticipants.find((p) => p.role === "Buyer")?.name ?? "Unnamed counterparty",
      assetType,
      status: "Draft",
      stage: "Participants Added",
      riskScore: null,
      riskBand: null,
      readiness: 0,
      reviewer: "Unassigned",
      value: Number(value),
      currency,
      origin: origin.trim(),
      destination: destination.trim(),
      createdAt: date,
      updatedAt: date,
      aiRecommendation: "Awaiting documentation — analysis not yet available",
      aiConfidence: "Low",
      passportIssued: false,
      passportVersion: 0,
      participants: cleanParticipants,
      assets: [
        {
          id: `${ref.id}-a1`,
          type: assetType,
          description: description.trim(),
          quantity: Number(quantity),
          weightCt: Number(weight),
          estimatedValue: Number(value),
          currency,
          origin: origin.trim(),
          destination: destination.trim(),
          certificate: certificate.trim() || undefined,
          certificateIssuer: issuer.trim() || undefined,
          verification: "Not Submitted",
        },
      ],
      riskFactors: [],
      missingItems: [
        "Identity documents — all participants",
        "Certificate of incorporation — Seller",
        "Commercial invoice",
        ...(certificate.trim() ? [] : ["Gemological certificate or laboratory report"]),
      ],
      internalNotes: [],
      bankingComments: [],
      insuranceNotes: [],
      timeline: [
        {
          id: `${ref.id}-t1`,
          at: stamp,
          label: "Transaction Created",
          actor: role.label,
          kind: "system",
          detail: `Created as a Draft. No information is treated as verified until it has been reviewed.`,
        },
        {
          id: `${ref.id}-t2`,
          at: stamp,
          label: `Participants Added (${cleanParticipants.length})`,
          actor: role.label,
          kind: "user",
        },
        {
          id: `${ref.id}-t3`,
          at: stamp,
          label: "Asset Registered",
          actor: role.label,
          kind: "user",
          detail: certificate.trim()
            ? `Certificate ${certificate.trim()} recorded but not yet verified with the issuer.`
            : "No asset certificate supplied. Asset verification cannot begin until one is on file.",
        },
      ],
    };

    // Readiness is computed, never entered — PRD 8.9. No documents exist yet.
    base.readiness = computeReadiness(base, []);

    const auditSeed: AuditEvent[] = [
      {
        id: `AE-${ref.id}-3`,
        at: stamp,
        actor: role.label,
        role: role.label,
        action: "Asset registered",
        entity: "Asset",
        transactionId: base.id,
        ip: "127.0.0.1",
      },
      {
        id: `AE-${ref.id}-2`,
        at: stamp,
        actor: role.label,
        role: role.label,
        action: `Participants added (${cleanParticipants.length})`,
        entity: "Transaction",
        transactionId: base.id,
        ip: "127.0.0.1",
      },
      {
        id: `AE-${ref.id}-1`,
        at: stamp,
        actor: role.label,
        role: role.label,
        action: "Transaction created",
        entity: "Transaction",
        transactionId: base.id,
        ip: "127.0.0.1",
      },
    ];

    addTransaction({ ...base, auditSeed });
    router.push(`/transactions/${base.id}?created=1`);
  }

  return (
    <div className="page" style={{ maxWidth: 1080 }}>
      <div style={{ marginBottom: 14 }}>
        <Link href="/transactions" style={{ fontSize: 12, color: "var(--muted)" }}>
          ← Transactions
        </Link>
      </div>

      <div className="page-head">
        <div>
          <div className="eyebrow" style={{ marginBottom: 6 }}>
            Operations
          </div>
          <h1 className="display">New transaction</h1>
          <p className="lede" style={{ marginTop: 6, marginBottom: 0 }}>
            The transaction is the central business object. Everything that follows — documents,
            verifications, risk, the Passport — attaches to the record you create here.
          </p>
        </div>
        <div style={{ textAlign: "right" }}>
          <div className="eyebrow" style={{ marginBottom: 4 }}>
            Reference
          </div>
          <div className="ref" style={{ fontSize: 14 }}>
            {ref.reference}
          </div>
          <div className="field-hint">Assigned automatically</div>
        </div>
      </div>

      <div className="wizard-steps">
        {STEPS.map((label, i) => (
          <button
            key={label}
            className="wizard-step"
            data-state={i < step ? "done" : i === step ? "current" : "todo"}
            onClick={() => i < step && setStep(i as Step)}
            disabled={i > step}
          >
            <span className="wizard-step-idx">{String(i + 1).padStart(2, "0")}</span>
            <span className="wizard-step-label">{label}</span>
          </button>
        ))}
      </div>

      {/* ——— step 1 ——— */}
      {step === 0 && (
        <Panel title="Transaction details">
          <div className="field-row" style={{ gridTemplateColumns: "1fr 1fr" }}>
            <Field label="Asset type" required>
              <select value={assetType} onChange={(e) => setAssetType(e.target.value)}>
                {ASSET_TYPES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </Field>
            <Field label="Declared value" required error={show("value", 0)}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 92px", gap: 8 }}>
                <input
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  placeholder="2480000"
                  inputMode="numeric"
                />
                <select value={currency} onChange={(e) => setCurrency(e.target.value)}>
                  {CURRENCIES.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>
            </Field>
            <Field label="Country of origin" required error={show("origin", 0)}>
              <input
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                placeholder="Botswana"
              />
            </Field>
            <Field label="Destination country" required error={show("destination", 0)}>
              <input
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="Belgium"
              />
            </Field>
          </div>
          <p className="field-hint" style={{ marginTop: 14 }}>
            Origin and destination drive jurisdictional screening in the Risk Engine. They cannot be
            left blank.
          </p>
        </Panel>
      )}

      {/* ——— step 2 ——— */}
      {step === 1 && (
        <Panel
          title="Participants"
          action={
            <button
              className="btn"
              onClick={() =>
                setParticipants((p) => [
                  ...p,
                  emptyParticipant("Intermediary", `p${Date.now()}`),
                ])
              }
            >
              + Add participant
            </button>
          }
        >
          <div className="stack" style={{ gap: 12 }}>
            {participants.map((p, i) => (
              <div className="participant-card" key={p.key}>
                <div className="row" style={{ justifyContent: "space-between", marginBottom: 11 }}>
                  <span className="eyebrow">Participant {String(i + 1).padStart(2, "0")}</span>
                  {participants.length > 2 && (
                    <button
                      className="btn btn-ghost"
                      style={{ fontSize: 11.5 }}
                      onClick={() =>
                        setParticipants((prev) => prev.filter((x) => x.key !== p.key))
                      }
                    >
                      Remove
                    </button>
                  )}
                </div>
                <div className="field-row" style={{ gridTemplateColumns: "1.4fr 1fr" }}>
                  <Field label="Legal name" required error={show(`p-${i}`, 1)}>
                    <input
                      value={p.name}
                      onChange={(e) =>
                        setParticipants((prev) =>
                          prev.map((x) => (x.key === p.key ? { ...x, name: e.target.value } : x)),
                        )
                      }
                      placeholder="Kestrel Stones N.V."
                    />
                  </Field>
                  <Field label="Role" required>
                    <select
                      value={p.role}
                      onChange={(e) =>
                        setParticipants((prev) =>
                          prev.map((x) =>
                            x.key === p.key
                              ? { ...x, role: e.target.value as ParticipantRole }
                              : x,
                          ),
                        )
                      }
                    >
                      {PARTICIPANT_ROLES.map((r) => (
                        <option key={r}>{r}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Country">
                    <input
                      value={p.country}
                      onChange={(e) =>
                        setParticipants((prev) =>
                          prev.map((x) => (x.key === p.key ? { ...x, country: e.target.value } : x)),
                        )
                      }
                      placeholder="Belgium"
                    />
                  </Field>
                  <Field label="Registration number">
                    <input
                      value={p.registration}
                      onChange={(e) =>
                        setParticipants((prev) =>
                          prev.map((x) =>
                            x.key === p.key ? { ...x, registration: e.target.value } : x,
                          ),
                        )
                      }
                      placeholder="BE-0447-199-2"
                    />
                  </Field>
                </div>
              </div>
            ))}
          </div>

          {submitted.has(1) && (errors.seller || errors.buyer || errors.duplicate) && (
            <div className="stack" style={{ gap: 6, marginTop: 13 }}>
              {[errors.seller, errors.buyer, errors.duplicate].filter(Boolean).map((m) => (
                <span className="field-error" key={m}>
                  <LockIcon />
                  {m}
                </span>
              ))}
            </div>
          )}

          <p className="field-hint" style={{ marginTop: 14 }}>
            Every participant starts unverified. No information is assumed verified by default — the
            Identity Engine records each check separately in Build 4.
          </p>
        </Panel>
      )}

      {/* ——— step 3 ——— */}
      {step === 2 && (
        <Panel title="Asset">
          <div className="field-row" style={{ gridTemplateColumns: "1fr 1fr" }}>
            <Field label="Description" required error={show("description", 2)}>
              <input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Round brilliant, D colour, VVS1"
              />
            </Field>
            <Field label="Quantity" required error={show("quantity", 2)}>
              <input
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                inputMode="numeric"
              />
            </Field>
            <Field label="Weight (carats)" required error={show("weight", 2)}>
              <input
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                placeholder="8.42"
                inputMode="decimal"
              />
            </Field>
            <Field label="Certificate number">
              <input
                value={certificate}
                onChange={(e) => setCertificate(e.target.value)}
                placeholder="Optional at creation"
              />
            </Field>
            <Field label="Issuing laboratory">
              <input
                value={issuer}
                onChange={(e) => setIssuer(e.target.value)}
                placeholder="Antwerp Gemological Registry"
              />
            </Field>
          </div>
          <p className="field-hint" style={{ marginTop: 14 }}>
            A certificate number recorded here is not a verified certificate. Verification happens
            when the issuing laboratory confirms it — the asset stays <em>Not Submitted</em> until
            then.
          </p>
        </Panel>
      )}

      {/* ——— step 4 ——— */}
      {step === 3 && (
        <div className="stack" style={{ gap: 16 }}>
          <Panel title="Review">
            <div className="grid-2" style={{ gap: 24 }}>
              <div>
                <div className="eyebrow" style={{ marginBottom: 9 }}>
                  Transaction
                </div>
                <Row k="Reference" v={<span className="ref">{ref.reference}</span>} />
                <Row k="Asset type" v={assetType} />
                <Row
                  k="Declared value"
                  v={<span className="num">{Number(value || 0).toLocaleString()} {currency}</span>}
                />
                <Row k="Route" v={`${origin || "—"} → ${destination || "—"}`} />
                <Row k="Status on create" v={<Pill tone="inert">Draft</Pill>} />
              </div>
              <div>
                <div className="eyebrow" style={{ marginBottom: 9 }}>
                  Participants ({participants.filter((p) => p.name.trim()).length})
                </div>
                {participants
                  .filter((p) => p.name.trim())
                  .map((p) => (
                    <Row key={p.key} k={p.role} v={p.name} />
                  ))}
                <div className="eyebrow" style={{ margin: "16px 0 9px" }}>
                  Asset
                </div>
                <Row k="Description" v={description || "—"} />
                <Row k="Quantity" v={<span className="num">{quantity}</span>} />
                <Row k="Weight" v={<span className="num">{weight || "—"} ct</span>} />
                <Row k="Certificate" v={certificate || "None supplied"} />
              </div>
            </div>
          </Panel>

          <Panel title="What happens when you create this">
            <div className="stack" style={{ gap: 9 }}>
              {[
                "The transaction is created as a Draft at lifecycle stage 02 — Participants Added.",
                "Three audit events are written. Audit records are append-only and cannot be edited afterwards.",
                "A Transaction Readiness Score is calculated from what is present. It is computed, never entered.",
                "No risk score is produced yet — the Risk Engine has nothing to assess until documents arrive.",
                "Every participant is recorded as unverified. Nothing is trusted by default.",
              ].map((line) => (
                <div key={line} style={{ display: "flex", gap: 9, fontSize: 12.5, lineHeight: 1.5 }}>
                  <span
                    style={{
                      width: 5,
                      height: 5,
                      borderRadius: "50%",
                      background: "var(--accent)",
                      marginTop: 6,
                      flex: "none",
                    }}
                  />
                  {line}
                </div>
              ))}
            </div>
          </Panel>

          {blocking && (
            <div className="banner" data-tone="attention">
              <LockIcon />
              <span>
                <strong>This transaction cannot be created yet.</strong>
                <div style={{ marginTop: 5 }}>
                  {Object.values(errors)[0]} Use the steps above to go back and correct it.
                </div>
              </span>
            </div>
          )}
        </div>
      )}

      {/* ——— footer controls ——— */}
      <div
        className="row"
        style={{
          gap: 9,
          marginTop: 20,
          paddingTop: 16,
          borderTop: "1px solid var(--rule)",
        }}
      >
        <button
          className="btn"
          onClick={() => setStep((s) => Math.max(0, s - 1) as Step)}
          disabled={step === 0}
        >
          Back
        </button>
        <div className="spacer" />
        <span style={{ fontSize: 11.5, color: "var(--muted)" }}>
          Step {step + 1} of {STEPS.length}
        </span>
        {step < 3 ? (
          <button className="btn btn-primary" onClick={advance}>
            Continue
          </button>
        ) : (
          <button className="btn btn-primary" onClick={create} disabled={blocking}>
            Create transaction
          </button>
        )}
      </div>
    </div>
  );
}

function Field({
  label,
  required,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="field" data-invalid={Boolean(error)}>
      <span className="field-label">
        {label}
        {required && <span className="req">*</span>}
      </span>
      {children}
      {error && <span className="field-error">{error}</span>}
    </label>
  );
}

function Row({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="dl-row" style={{ gridTemplateColumns: "132px 1fr" }}>
      <span className="dl-key">{k}</span>
      <span className="dl-val">{v}</span>
    </div>
  );
}
