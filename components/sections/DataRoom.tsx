"use client";

import { useEffect, useState } from "react";
import { Card, Section } from "@/components/ui";

const ITEMS = [
  { id: "users", group: "Tracción", label: "Tracker de usuarios" },
  { id: "cohorts", group: "Tracción", label: "Cohortes y evidencia de actividad" },
  { id: "holtmont", group: "Ingresos", label: "Contratos, facturas y comprobantes de Holtmont" },
  { id: "subscription", group: "Ingresos", label: "Contrato y comprobantes de suscripción" },
  { id: "pnl", group: "Finanzas", label: "Estado de resultados y flujo de caja" },
  { id: "compute", group: "Finanzas", label: "Costos de cómputo y operación" },
  { id: "captable", group: "Corporativo", label: "Cap table" },
  { id: "corp", group: "Corporativo", label: "Estructura corporativa" },
  { id: "ip", group: "Corporativo", label: "Propiedad intelectual y cesiones" },
  { id: "arch", group: "Tecnología", label: "Arquitectura técnica" },
  { id: "security", group: "Tecnología", label: "Seguridad y privacidad" },
  { id: "integrations", group: "Tecnología", label: "Integraciones verificadas" },
  { id: "pilots", group: "Legal", label: "Contratos de pilotos" },
  { id: "regulatory", group: "Legal", label: "Revisión regulatoria" },
];

const STORAGE_KEY = "paymex-gil-dataroom-v1";

type Status = Record<string, boolean>;

function readStatus(): Status {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return {};
    return Object.fromEntries(
      Object.entries(parsed as Record<string, unknown>).filter(
        ([k, v]) => ITEMS.some((i) => i.id === k) && typeof v === "boolean",
      ),
    ) as Status;
  } catch {
    return {};
  }
}

export function DataRoom() {
  const [status, setStatus] = useState<Status>({});

  useEffect(() => {
    setStatus(readStatus());
  }, []);

  const toggle = (id: string) =>
    setStatus((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Storage may be unavailable (private mode); state still updates in memory.
      }
      return next;
    });

  const done = ITEMS.filter((i) => status[i.id]).length;
  const groups = [...new Set(ITEMS.map((i) => i.group))];

  return (
    <Section
      id="data-room"
      index={11}
      kicker="Data Room"
      title="Evidencia documental para due diligence"
      intro="Checklist local para preparar el Data Room. Marcar un documento solo cuando exista evidencia verificable. El estado se guarda únicamente en este navegador."
      tone="light"
    >
      <div className="mb-4 flex items-center gap-4">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full rounded-full bg-gradient-to-r from-navy-900 to-sky-brand transition-[width]"
            style={{ width: `${(done / ITEMS.length) * 100}%` }}
          />
        </div>
        <p className="text-sm font-bold tabular-nums text-navy-900">
          {done}/{ITEMS.length} listos
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {groups.map((g) => (
          <Card key={g}>
            <p className="text-xs font-semibold uppercase tracking-wider text-sky-600">{g}</p>
            <ul className="mt-3 space-y-2">
              {ITEMS.filter((i) => i.group === g).map((i) => (
                <li key={i.id}>
                  <label className="flex cursor-pointer items-start gap-3 rounded-lg p-1.5 text-sm hover:bg-slate-50">
                    <input
                      type="checkbox"
                      checked={Boolean(status[i.id])}
                      onChange={() => toggle(i.id)}
                      className="mt-0.5 h-4 w-4 accent-navy-900"
                    />
                    <span className={status[i.id] ? "text-slate-400 line-through" : "text-slate-700"}>{i.label}</span>
                    <span
                      className={`ml-auto shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                        status[i.id] ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {status[i.id] ? "Listo" : "Pendiente"}
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
    </Section>
  );
}
