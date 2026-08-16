"use client";

import { createContext, useContext, useEffect, useSyncExternalStore } from "react";
import { ROLES, type Role, type RoleId, type Permission, type FieldKey } from "@/lib/roles";

const ROLE_KEY = "gemit.role";
const THEME_KEY = "gemit.theme";
const EVENT = "gemit:prefs";

type ThemePref = "light" | "dark" | null;

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/**
 * `?as=bank_reviewer` and `?theme=dark` override the stored preference, so a
 * specific perspective can be shared as a link during a demo.
 */
function param(name: string) {
  return new URLSearchParams(window.location.search).get(name);
}

function readRole(): RoleId {
  const fromUrl = param("as") as RoleId | null;
  if (fromUrl && ROLES[fromUrl]) return fromUrl;
  const saved = window.localStorage.getItem(ROLE_KEY) as RoleId | null;
  return saved && ROLES[saved] ? saved : "compliance_officer";
}

function readTheme(): ThemePref {
  const fromUrl = param("theme");
  if (fromUrl === "light" || fromUrl === "dark") return fromUrl;
  const saved = window.localStorage.getItem(THEME_KEY);
  return saved === "light" || saved === "dark" ? saved : null;
}

function write(key: string, value: string) {
  window.localStorage.setItem(key, value);
  window.dispatchEvent(new Event(EVENT));
}

interface Ctx {
  roleId: RoleId;
  role: Role;
  setRoleId: (id: RoleId) => void;
  can: (p: Permission) => boolean;
  canSee: (f: FieldKey) => boolean;
  theme: "light" | "dark";
  toggleTheme: () => void;
}

const RoleCtx = createContext<Ctx | null>(null);

export function RoleProvider({ children }: { children: React.ReactNode }) {
  // useSyncExternalStore keeps localStorage as the source of truth without
  // calling setState from an effect, and hydrates cleanly from the server snapshot.
  const roleId = useSyncExternalStore(subscribe, readRole, () => "compliance_officer" as RoleId);
  const themePref = useSyncExternalStore(subscribe, readTheme, () => null as ThemePref);

  // DOM-only effect: mirror the stored preference onto the root element.
  // With no stored preference we remove the attribute so the OS media query wins.
  useEffect(() => {
    if (themePref) {
      document.documentElement.dataset.theme = themePref;
    } else {
      delete document.documentElement.dataset.theme;
    }
  }, [themePref]);

  function toggleTheme() {
    const current =
      themePref ??
      (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    write(THEME_KEY, current === "dark" ? "light" : "dark");
  }

  const role = ROLES[roleId];

  return (
    <RoleCtx.Provider
      value={{
        roleId,
        role,
        setRoleId: (id) => write(ROLE_KEY, id),
        can: (p) => role.permissions.includes(p),
        canSee: (f) => !role.denied.includes(f),
        theme: themePref ?? "light",
        toggleTheme,
      }}
    >
      {children}
    </RoleCtx.Provider>
  );
}

export function useRole() {
  const ctx = useContext(RoleCtx);
  if (!ctx) throw new Error("useRole must be used inside RoleProvider");
  return ctx;
}
