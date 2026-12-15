"use client";

import { useState } from "react";
import { Card, EvidenceBadge, NumberField, Section, Stat, Warning } from "@/components/ui";
import { unitEconomics } from "@/lib/finance";
import { usd } from "@/lib/format";

const TRACTION = [
  { metric: "Usuarios activos", value: "52", note: "Seguimiento manual. No implica que todos paguen ni PMF." },
  { metric: "Holtmont", value: "USD 200,000", note: "Pagados en 5 meses por desarrollo de software personalizado. Ingreso por proyecto/servicios, no ARR ni MRR." },
  { metric: "Suscripción posterior", value: "Por verificar", note: "Falta precio, contrato y comprobantes." },
  { metric: "Equipo", value: "137 matemáticos", note: "Con posgrado. Distinguir equipo, colaboradores y asesores." },
  { metric: "Arquitectura", value: "1,137 agentes", note: "Diseñados ≠ activos ≠ en producción." },
];

const METRICS = ["Activación", "Retención", "Churn", "NDR", "GRR", "DAU/WAU/MAU", "Conversión de pilotos", "CAC", "LTV", "Burn", "Runway"];

function targetTone(ok: boolean) {
  return ok ? "text-emerald-600" : "text-amber-600";
}

export function InvestorEconomics() {
  const [arpa, setArpa] = useState(1_500);
  const [gm, setGm] = useState(75);
  const [churn, setChurn] = useState(2.5);
  const [cac, setCac] = useState(12_000);

  const ue = unitEconomics({ arpaMonthly: arpa, grossMargin: gm / 100, monthlyChurn: churn / 100, cac });

  return (
    <Section
      id="investor-economics"
      index={6}
      kicker="Investor Economics"
      title="Tracción reportada y unit economics"
      intro="Usuarios no son clientes pagadores. Facturación no es EBITDA. Un proyecto de servicios no es ingreso recurrente."
    >
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-lg font-bold text-navy-900">Información reportada por el fundador</h3>
          <EvidenceBadge kind="reportado" />
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wider text-slate-500">
                <th className="py-2 pr-4 font-semibold">Métrica</th>
                <th className="py-2 pr-4 font-semibold">Valor reportado</th>
                <th className="py-2 font-semibold">Clasificación / nota</th>
              </tr>
            </thead>
            <tbody>
              {TRACTION.map((t) => (
                <tr key={t.metric} className="border-b border-slate-100 align-top last:border-0">
                  <td className="py-3 pr-4 font-medium text-navy-900">{t.metric}</td>
                  <td className="py-3 pr-4 font-bold tabular-nums text-navy-900">{t.value}</td>
                  <td className="py-3 text-slate-600">{t.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-slate-500">
          Requieren validación documental en el Data Room. Ninguna cifra está auditada.
        </p>
      </Card>

      <Card className="mt-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-lg font-bold text-navy-900">Simulador de unit economics</h3>
          <EvidenceBadge kind="hipotesis" />
        </div>
        <div className="mt-4 grid gap-6 [&>*]:min-w-0 lg:grid-cols-[1fr_1.3fr]">
          <div className="grid grid-cols-2 gap-3">
            <NumberField label="ARPA mensual" suffix="USD" value={arpa} step={50} onChange={setArpa} />
            <NumberField label="Margen bruto" suffix="%" value={gm} max={100} onChange={setGm} />
            <NumberField label="Churn mensual" suffix="%" value={churn} step={0.1} max={100} onChange={setChurn} />
            <NumberField label="CAC" suffix="USD" value={cac} step={500} onChange={setCac} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Stat label="LTV" value={usd(ue.ltv)} hint={`Vida media ${ue.lifetimeMonths.toFixed(0)} meses`} />
            <Stat label="LTV / CAC" value={`${ue.ltvToCac.toFixed(1)}x`} hint="Objetivo editable > 3x" isAccent />
            <Stat label="CAC payback" value={`${ue.cacPaybackMonths.toFixed(1)} m`} hint="Objetivo editable < 12 meses" />
            <div className="rounded-xl bg-slate-50 p-4 text-xs ring-1 ring-slate-200">
              <p className="font-semibold uppercase tracking-wider text-slate-500">Estado vs objetivos</p>
              <p className={`mt-2 font-semibold ${targetTone(ue.ltvToCac > 3)}`}>
                LTV/CAC {ue.ltvToCac > 3 ? "supera" : "no supera"} 3x
              </p>
              <p className={`font-semibold ${targetTone(ue.cacPaybackMonths > 0 && ue.cacPaybackMonths < 12)}`}>
                Payback {ue.cacPaybackMonths > 0 && ue.cacPaybackMonths < 12 ? "<" : "≥"} 12 meses
              </p>
              <p className={`font-semibold ${targetTone(gm >= 70 && gm <= 85)}`}>
                Margen {gm >= 70 && gm <= 85 ? "en" : "fuera de"} rango 70–85%
              </p>
            </div>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {METRICS.map((m) => (
            <span key={m} className="rounded-md bg-sky-soft px-2 py-1 text-xs font-medium text-navy-800">
              {m}: por medir
            </span>
          ))}
        </div>
        <div className="mt-4">
          <Warning>
            No existen CAC, LTV, churn ni NDR medidos. Los valores son supuestos para mostrar la mecánica del cálculo.
          </Warning>
        </div>
      </Card>
    </Section>
  );
}
