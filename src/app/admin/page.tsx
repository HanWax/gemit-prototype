"use client";

import { useState } from "react";
import { useRole } from "@/components/role-context";
import { INTEGRATIONS, PLATFORM_USERS } from "@/lib/mock";
import { PERMISSION_GROUPS, ROLES, ROLE_ORDER } from "@/lib/roles";
import { LockIcon, Panel, Pill } from "@/components/ui";

const TABS = ["Users", "Permission matrix", "Integrations"] as const;
type Tab = (typeof TABS)[number];

export default function AdminPage() {
  const { role, can } = useRole();
  const [tab, setTab] = useState<Tab>("Users");

  if (!can("admin.users")) {
    return (
      <div className="page">
        <div className="page-head">
          <div>
            <div className="eyebrow" style={{ marginBottom: 6 }}>
              Governance
            </div>
            <h1 className="display">Administration</h1>
          </div>
        </div>
        <div className="masked" style={{ maxWidth: 620 }}>
          <LockIcon />
          <span>
            <span className="masked-title">Administration — restricted</span>
            The {role.label} role does not carry administration permissions. Switch to System
            Administrator to view this page.
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="eyebrow" style={{ marginBottom: 6 }}>
            Governance
          </div>
          <h1 className="display">Administration</h1>
          <p className="lede" style={{ marginTop: 6, marginBottom: 0 }}>
            Roles determine access, not job titles or organisational seniority. Every permission
            change is written to the audit trail.
          </p>
        </div>
        <button className="btn btn-primary">Invite user</button>
      </div>

      <div className="tabs">
        {TABS.map((t) => (
          <button key={t} className="tab" data-active={tab === t} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>

      {tab === "Users" && (
        <Panel title={`Platform users (${PLATFORM_USERS.length})`} flush>
          <div className="ledger-wrap">
            <table className="ledger" style={{ minWidth: 900 }}>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Organisation</th>
                  <th>Status</th>
                  <th>Last seen</th>
                </tr>
              </thead>
              <tbody>
                {PLATFORM_USERS.map((u) => (
                  <tr key={u.email} style={{ cursor: "default" }}>
                    <td className="cell-strong">{u.name}</td>
                    <td className="ref" style={{ fontSize: 11 }}>
                      {u.email}
                    </td>
                    <td>{u.role}</td>
                    <td style={{ color: "var(--muted)" }}>{u.org}</td>
                    <td>
                      <Pill tone={u.status === "Active" ? "good" : "critical"}>{u.status}</Pill>
                    </td>
                    <td className="num" style={{ fontSize: 11.5, color: "var(--muted)" }}>
                      {u.lastSeen}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      {tab === "Permission matrix" && (
        <Panel title="Role × permission matrix" flush>
          <div className="ledger-wrap">
            <table className="ledger" style={{ minWidth: 1000 }}>
              <thead>
                <tr>
                  <th style={{ minWidth: 210 }}>Permission</th>
                  {ROLE_ORDER.map((r) => (
                    <th key={r} style={{ textAlign: "center" }}>
                      {ROLES[r].short}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {PERMISSION_GROUPS.map((g) => (
                  <>
                    <tr key={g.label} style={{ cursor: "default" }}>
                      <td
                        colSpan={ROLE_ORDER.length + 1}
                        style={{
                          background: "var(--surface-2)",
                          fontFamily: "var(--font-mono)",
                          fontSize: 9.5,
                          letterSpacing: "0.11em",
                          textTransform: "uppercase",
                          color: "var(--faint)",
                        }}
                      >
                        {g.label}
                      </td>
                    </tr>
                    {g.items.map((p) => (
                      <tr key={p} style={{ cursor: "default" }}>
                        <td className="ref">{p}</td>
                        {ROLE_ORDER.map((r) => {
                          const granted = ROLES[r].permissions.includes(p);
                          return (
                            <td key={r} style={{ textAlign: "center" }}>
                              <span
                                style={{
                                  display: "inline-block",
                                  width: 7,
                                  height: 7,
                                  borderRadius: granted ? "50%" : 1,
                                  background: granted ? "var(--good)" : "transparent",
                                  border: granted ? "none" : "1px solid var(--rule-strong)",
                                }}
                                title={granted ? "Granted" : "Not granted"}
                              />
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </>
                ))}
              </tbody>
            </table>
          </div>
          <div style={{ padding: "11px 14px", fontSize: 11.5, color: "var(--faint)", lineHeight: 1.5 }}>
            This matrix is the contract the whole platform authorises against. In the real build it
            lives in one server-side gate — never in the interface.
          </div>
        </Panel>
      )}

      {tab === "Integrations" && (
        <Panel title="External providers" flush>
          {INTEGRATIONS.map((i) => (
            <div
              key={i.name}
              style={{
                display: "grid",
                gridTemplateColumns: "1fr auto",
                gap: 16,
                padding: "13px 15px",
                borderBottom: "1px solid var(--rule-soft)",
                alignItems: "center",
              }}
            >
              <div>
                <div className="row" style={{ gap: 9, marginBottom: 3 }}>
                  <span className="cell-strong" style={{ fontSize: 12.5 }}>
                    {i.name}
                  </span>
                  <Pill tone={i.status === "Connected" ? "good" : "inert"}>{i.status}</Pill>
                </div>
                <div style={{ fontSize: 11.5, color: "var(--muted)" }}>{i.detail}</div>
              </div>
              <span className="eyebrow">{i.build}</span>
            </div>
          ))}
          <div style={{ padding: "11px 15px", fontSize: 11.5, color: "var(--faint)", lineHeight: 1.5 }}>
            Providers are named generically by capability, not by vendor, so a supplier can be
            replaced without rewriting the specification.
          </div>
        </Panel>
      )}
    </div>
  );
}
