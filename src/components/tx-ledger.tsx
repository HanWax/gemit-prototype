"use client";

import { useRouter } from "next/navigation";
import { useRole } from "./role-context";
import { fmtMoney, type Transaction } from "@/lib/mock";
import { Meter, Pill, riskTone, statusTone } from "./ui";

export function TxLedger({
  rows,
  compact = false,
}: {
  rows: Transaction[];
  compact?: boolean;
}) {
  const router = useRouter();
  const { canSee } = useRole();

  if (rows.length === 0) {
    return <div className="empty">No transactions match the current filters.</div>;
  }

  return (
    <div className="ledger-wrap">
      <table className="ledger" style={compact ? { minWidth: 700 } : undefined}>
        <thead>
          <tr>
            <th>Reference</th>
            <th>Counterparty</th>
            {!compact && <th>Asset</th>}
            <th>Stage</th>
            <th>Status</th>
            <th>Risk</th>
            <th>Readiness</th>
            {!compact && <th>Value</th>}
            {!compact && <th>Reviewer</th>}
            {!compact && <th>Updated</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((t) => (
            <tr
              key={t.id}
              data-tone={riskTone(t.riskBand)}
              onClick={() => router.push(`/transactions/${t.id}`)}
            >
              <td>
                <span className="ref cell-strong">{t.reference}</span>
              </td>
              <td>{t.counterparty}</td>
              {!compact && <td style={{ color: "var(--muted)" }}>{t.assetType}</td>}
              <td style={{ color: "var(--muted)", fontSize: 11.5 }}>{t.stage}</td>
              <td>
                <Pill tone={statusTone(t.status)}>{t.status}</Pill>
              </td>
              <td>
                {!canSee("risk_indicators") ? (
                  <span style={{ color: "var(--faint)", fontSize: 11.5 }}>Restricted</span>
                ) : t.riskScore === null ? (
                  <span style={{ color: "var(--faint)", fontSize: 11.5 }}>Not yet available</span>
                ) : (
                  <span className="row" style={{ gap: 7 }}>
                    <span className="num">{t.riskScore}</span>
                    <Pill tone={riskTone(t.riskBand)}>{t.riskBand}</Pill>
                  </span>
                )}
              </td>
              <td>
                <Meter
                  value={t.readiness}
                  color={
                    t.readiness >= 90
                      ? "var(--good)"
                      : t.readiness >= 60
                        ? "var(--review)"
                        : "var(--attention)"
                  }
                />
              </td>
              {!compact && (
                <td className="num">
                  {canSee("financial_information") ? (
                    fmtMoney(t.value, t.currency)
                  ) : (
                    <span style={{ color: "var(--faint)", fontSize: 11.5 }}>Restricted</span>
                  )}
                </td>
              )}
              {!compact && <td style={{ color: "var(--muted)" }}>{t.reviewer}</td>}
              {!compact && (
                <td className="num" style={{ color: "var(--muted)", fontSize: 11.5 }}>
                  {t.updatedAt}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
