"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { modeGates, type OperatingMode } from "@/lib/governance";
import { INTEGRATIONS } from "@/data/integrations";

export interface AuditEvent {
  id: string;
  at: string;
  actor: string;
  module: string;
  action: string;
  detail: string;
  label: "DEMO" | "SANDBOX";
}

interface AppState {
  mode: OperatingMode;
  setMode: (m: OperatingMode) => boolean;
  audit: AuditEvent[];
  log: (e: Omit<AuditEvent, "id" | "at" | "label" | "actor"> & { actor?: string }) => void;
  clearAudit: () => void;
  storageError: string | null;
}

const AppContext = createContext<AppState | null>(null);
const AUDIT_KEY = "pmx.audit.v1";
const MODE_KEY = "pmx.mode.v1";
const MAX_EVENTS = 500;

const connectedCount = INTEGRATIONS.filter((i) => i.status === "CONECTADO" || i.status === "PRODUCCIÓN").length;
export const GATES = modeGates(connectedCount, false);

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function AppProviders({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<OperatingMode>("DEMO");
  const [audit, setAudit] = useState<AuditEvent[]>([]);
  const [storageError, setStorageError] = useState<string | null>(null);

  useEffect(() => {
    const stored = readStorage<OperatingMode>(MODE_KEY, "DEMO");
    const allowed = GATES.find((g) => g.mode === stored)?.available ? stored : "DEMO";
    setModeState(allowed);
    setAudit(readStorage<AuditEvent[]>(AUDIT_KEY, []));
  }, []);

  const persist = useCallback((key: string, value: unknown) => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      setStorageError(null);
    } catch {
      setStorageError("No se pudo guardar en el almacenamiento local del navegador.");
    }
  }, []);

  const log = useCallback<AppState["log"]>((e) => {
    setAudit((prev) => {
      const event: AuditEvent = {
        id: typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`,
        at: new Date().toISOString(),
        actor: e.actor ?? "usuario-demo",
        module: e.module,
        action: e.action,
        detail: e.detail,
        label: "DEMO",
      };
      const next = [event, ...prev].slice(0, MAX_EVENTS);
      persist(AUDIT_KEY, next);
      return next;
    });
  }, [persist]);

  const setMode = useCallback((m: OperatingMode) => {
    const gate = GATES.find((g) => g.mode === m);
    if (!gate?.available) {
      log({ module: "Sistema", action: "MODO BLOQUEADO", detail: `Intento de cambiar a ${m}: ${gate?.reason ?? "no disponible"}` });
      return false;
    }
    setModeState(m);
    persist(MODE_KEY, m);
    log({ module: "Sistema", action: "CAMBIO DE MODO", detail: `Modo operativo: ${m}` });
    return true;
  }, [log, persist]);

  const clearAudit = useCallback(() => {
    setAudit([]);
    persist(AUDIT_KEY, []);
  }, [persist]);

  const value = useMemo(() => ({ mode, setMode, audit, log, clearAudit, storageError }), [mode, setMode, audit, log, clearAudit, storageError]);
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppState {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProviders");
  return ctx;
}
