"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useRole } from "./role-context";
import { ROLES, ROLE_ORDER } from "@/lib/roles";
import { NOTIFICATIONS } from "@/lib/mock";
import { resetDemo, useDemoState, useDocuments, useTransactions } from "@/lib/store";
import { SearchIcon } from "./ui";

export function AppShell({ children }: { children: React.ReactNode }) {
  const { role, roleId, setRoleId, theme, toggleTheme } = useRole();
  const transactions = useTransactions();
  const documents = useDocuments();
  const demo = useDemoState();
  const changes = demo.transactions.length + demo.uploads.length + Object.keys(demo.docStatus).length;

  const NAV = [
    { key: "workspace", href: "/workspace", label: "Workspace" },
    { key: "transactions", href: "/transactions", label: "Transactions", count: transactions.length },
    { key: "documents", href: "/documents", label: "Document Centre", count: documents.length },
    {
      key: "passports",
      href: "/passports",
      label: "Compliance Passports",
      count: transactions.filter((t) => t.passportIssued).length,
    },
    { key: "audit", href: "/audit", label: "Audit Trail" },
    { key: "admin", href: "/admin", label: "Administration" },
  ];
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
        setNotifOpen(false);
      }
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  return (
    <>
      <header className="topbar">
        <Link href="/workspace" className="brand">
          <span className="brand-mark">GM</span>
          <span>
            <span className="brand-name" style={{ display: "block" }}>
              GEMIT
            </span>
            <span className="brand-sub">Compliance Intelligence</span>
          </span>
        </Link>

        <div className="search">
          <span className="search-icon">
            <SearchIcon />
          </span>
          <input
            placeholder="Search transactions, companies, certificates, passport references…"
            aria-label="Global search"
          />
        </div>

        <div className="spacer" />

        <div className="row" style={{ gap: 4 }} ref={menuRef}>
          <button
            className="icon-btn"
            title="Notifications"
            onClick={() => {
              setNotifOpen((v) => !v);
              setMenuOpen(false);
            }}
            aria-label="Notifications"
          >
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
              <path
                d="M4 6.5a4 4 0 118 0c0 3 1 4 1 4H3s1-1 1-4z"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
              <path d="M6.5 13a1.5 1.5 0 003 0" stroke="currentColor" strokeWidth="1.2" />
            </svg>
            <span className="dot-badge" />
          </button>

          <button
            className="icon-btn"
            onClick={toggleTheme}
            title="Switch theme"
            aria-label="Switch theme"
          >
            {theme === "dark" ? (
              <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
                <circle cx="8" cy="8" r="3.1" stroke="currentColor" strokeWidth="1.2" />
                <path
                  d="M8 1v1.6M8 13.4V15M15 8h-1.6M2.6 8H1M12.9 3.1l-1.1 1.1M4.2 11.8l-1.1 1.1M12.9 12.9l-1.1-1.1M4.2 4.2L3.1 3.1"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
              </svg>
            ) : (
              <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
                <path
                  d="M13.5 10.2A5.8 5.8 0 015.8 2.5a5.8 5.8 0 107.7 7.7z"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeLinejoin="round"
                />
              </svg>
            )}
          </button>

          <div className="role-switch">
            <button
              className="role-trigger"
              onClick={() => {
                setMenuOpen((v) => !v);
                setNotifOpen(false);
              }}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
            >
              <span className="role-chip">{role.short}</span>
              <span>
                <span className="role-name" style={{ display: "block" }}>
                  {role.label}
                </span>
                <span className="role-org" style={{ display: "block" }}>
                  {role.org}
                </span>
              </span>
              <svg width="10" height="10" viewBox="0 0 16 16" fill="none" style={{ marginLeft: 2 }}>
                <path d="M4 6.5L8 10.5L12 6.5" stroke="currentColor" strokeWidth="1.4" />
              </svg>
            </button>

            {menuOpen && (
              <div className="role-menu" role="menu">
                <div className="role-menu-head">
                  <div className="eyebrow">View the platform as</div>
                  <div style={{ fontSize: 11.5, color: "var(--muted)", marginTop: 4, lineHeight: 1.45 }}>
                    One platform, multiple perspectives. Switching role changes what is visible and
                    what can be done — the underlying transaction data never changes.
                  </div>
                </div>
                {ROLE_ORDER.map((id) => {
                  const r = ROLES[id];
                  return (
                    <button
                      key={id}
                      className="role-item"
                      data-active={id === roleId}
                      onClick={() => {
                        setRoleId(id);
                        setMenuOpen(false);
                      }}
                      role="menuitem"
                    >
                      <span className="role-chip">{r.short}</span>
                      <span>
                        <span style={{ fontSize: 12.5, fontWeight: 600 }}>{r.label}</span>
                        <span className="role-item-sum">{r.summary}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {notifOpen && (
              <div className="role-menu" role="menu" style={{ width: 330 }}>
                <div className="role-menu-head">
                  <div className="eyebrow">Notifications</div>
                </div>
                {NOTIFICATIONS.map((n) => (
                  <Link
                    key={n.id}
                    href={`/transactions/${n.tx}`}
                    className="role-item"
                    onClick={() => setNotifOpen(false)}
                  >
                    <span
                      style={{
                        width: 5,
                        height: 5,
                        borderRadius: "50%",
                        marginTop: 6,
                        flex: "none",
                        background:
                          n.severity === "critical"
                            ? "var(--critical)"
                            : n.severity === "attention"
                              ? "var(--attention)"
                              : n.severity === "good"
                                ? "var(--good)"
                                : "var(--review)",
                      }}
                    />
                    <span>
                      <span style={{ fontSize: 12.5 }}>{n.text}</span>
                      <span className="role-item-sum">{n.at}</span>
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </header>

      <nav className="rail" aria-label="Main">
        <div className="rail-group eyebrow">Operations</div>
        {NAV.slice(0, 4).map((item) => (
          <RailLink key={item.key} item={item} pathname={pathname} allowed={role.nav} />
        ))}
        <div className="rail-group eyebrow">Governance</div>
        {NAV.slice(4).map((item) => (
          <RailLink key={item.key} item={item} pathname={pathname} allowed={role.nav} />
        ))}

        <div style={{ flex: 1 }} />

        <div
          style={{
            borderTop: "1px solid var(--rule)",
            paddingTop: 12,
            marginTop: 12,
            fontSize: 11,
            color: "var(--faint)",
            lineHeight: 1.5,
          }}
        >
          <div className="eyebrow" style={{ marginBottom: 5 }}>
            Prototype
          </div>
          Walkthrough of Builds 1–3. Transactions you create, documents you upload and
          verifications you record are stored in this browser only.
          {changes > 0 && (
            <button
              className="btn"
              style={{ marginTop: 9, width: "100%", justifyContent: "center", fontSize: 11.5 }}
              onClick={() => {
                resetDemo();
                router.push("/workspace");
              }}
            >
              Reset demo ({changes} change{changes === 1 ? "" : "s"})
            </button>
          )}
        </div>
      </nav>

      <main className="main">{children}</main>
    </>
  );
}

function RailLink({
  item,
  pathname,
  allowed,
}: {
  item: { key: string; href: string; label: string; count?: number };
  pathname: string;
  allowed: string[];
}) {
  const permitted = allowed.includes(item.key);
  const active = pathname === item.href || pathname.startsWith(item.href + "/");

  if (!permitted) {
    return (
      <span className="rail-link is-locked" title="Not available to this role">
        {item.label}
        <span className="rail-count">—</span>
      </span>
    );
  }

  return (
    <Link href={item.href} className="rail-link" aria-current={active ? "page" : undefined}>
      {item.label}
      {item.count !== undefined && <span className="rail-count">{item.count}</span>}
    </Link>
  );
}
