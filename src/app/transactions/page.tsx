"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRole } from "@/components/role-context";
import { TX_STATUSES } from "@/lib/mock";
import { useTransactions } from "@/lib/store";
import { Panel } from "@/components/ui";
import { TxLedger } from "@/components/tx-ledger";

const RISK_BANDS = ["Low", "Moderate", "Elevated", "High"];

export default function TransactionsPage() {
  const { role, can } = useRole();
  const transactions = useTransactions();
  const [status, setStatus] = useState("All");
  const [band, setBand] = useState("All");
  const [country, setCountry] = useState("All");
  const [q, setQ] = useState("");

  const countries = useMemo(
    () => Array.from(new Set(transactions.flatMap((t) => [t.origin, t.destination]))).sort(),
    [transactions],
  );

  const rows = transactions.filter((t) => {
    if (status !== "All" && t.status !== status) return false;
    if (band !== "All" && t.riskBand !== band) return false;
    if (country !== "All" && t.origin !== country && t.destination !== country) return false;
    if (q && !`${t.reference} ${t.counterparty} ${t.assetType}`.toLowerCase().includes(q.toLowerCase()))
      return false;
    return true;
  });

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="eyebrow" style={{ marginBottom: 6 }}>
            Operations
          </div>
          <h1 className="display">Transaction ledger</h1>
          <p className="lede" style={{ marginTop: 6, marginBottom: 0 }}>
            Every compliance activity on the platform belongs to a transaction. No compliance
            workflow exists independently of one.
          </p>
        </div>
        {can("transaction.create") ? (
          <Link href="/transactions/new" className="btn btn-primary">
            + New transaction
          </Link>
        ) : (
          <button className="btn btn-primary" disabled>
            + New transaction
          </button>
        )}
      </div>

      {/* Filters — PRD 8.5 */}
      <div
        className="row"
        style={{ gap: 8, marginBottom: 14, flexWrap: "wrap", alignItems: "flex-end" }}
      >
        <Filter label="Search" >
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Reference, counterparty, asset…"
            style={{
              background: "var(--surface)",
              border: "1px solid var(--rule-strong)",
              borderRadius: 3,
              padding: "6px 9px",
              fontSize: 12.5,
              minWidth: 240,
            }}
          />
        </Filter>
        <Filter label="Status">
          <Select value={status} onChange={setStatus} options={["All", ...TX_STATUSES]} />
        </Filter>
        <Filter label="Risk level">
          <Select value={band} onChange={setBand} options={["All", ...RISK_BANDS]} />
        </Filter>
        <Filter label="Country">
          <Select value={country} onChange={setCountry} options={["All", ...countries]} />
        </Filter>
        <div className="spacer" />
        <span style={{ fontSize: 11.5, color: "var(--muted)" }}>
          {rows.length} of {transactions.length} shown · view as {role.label}
        </span>
      </div>

      <Panel title="All transactions" flush>
        <TxLedger rows={rows} />
      </Panel>
    </div>
  );
}

function Filter({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="stack" style={{ gap: 4 }}>
      <span className="eyebrow">{label}</span>
      {children}
    </label>
  );
}

function Select({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: string[];
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      style={{
        background: "var(--surface)",
        border: "1px solid var(--rule-strong)",
        borderRadius: 3,
        padding: "6px 9px",
        fontSize: 12.5,
      }}
    >
      {options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  );
}
