"use client";

import { useState } from "react";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, EvidenceBadge, NumberField, Section, Stat, Warning } from "@/components/ui";
import { DEFAULT_MARKET } from "@/lib/defaults";
import { marketScenario, PENETRATIONS, type MarketInput } from "@/lib/finance";
import { compactNumber, int, pct, usd } from "@/lib/format";

const RISKS = [
  { name: "Concentración", desc: "Dependencia de pocos importadores, proveedores o corredores logísticos." },
  { name: "Regulación", desc: "Aduanas, aranceles, cumplimiento cambiario y servicios financieros regulados." },
  { name: "Ejecución", desc: "Capacidad operativa, calidad de proveedores, tiempos logísticos y soporte." },
];

export function MarketModel() {
  const [m, setM] = useState<MarketInput>(DEFAULT_MARKET);
  const [selected, setSelected] = useState(0.01);

  const set = <K extends keyof MarketInput>(key: K) => (v: number) => setM((prev) => ({ ...prev, [key]: v }));
  const rows = PENETRATIONS.map((p) => marketScenario(m, p));
  const cur = marketScenario(m, selected);
  const chart = rows.map((r) => ({
    name: pct(r.penetration, r.penetration < 0.01 ? 1 : 0),
    Ingreso: Math.round(r.revenue),
    EBITDA: Math.round(r.ebitda),
  }));

  return (
    <Section
      id="market"
      index={7}
      kicker="Mexico–China Market Model"
      title="TAM, SAM, SOM y sensibilidad de penetración"
      intro="El valor de mercancía que circula por la plataforma NO es ingreso de PAY MEX. El ingreso proviene del take rate, suscripciones y servicios."
      tone="light"
    >
      <div className="grid gap-4 [&>*]:min-w-0 lg:grid-cols-[300px_1fr]">
        <Card>
          <div className="mb-3 flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Supuestos</p>
            <EvidenceBadge kind="hipotesis" />
          </div>
          <div className="space-y-3">
            <NumberField label="TAM · valor de mercancía" suffix="USD" value={m.tam} step={1_000_000_000} onChange={set("tam")} />
            <p className="-mt-1 text-[11px] leading-snug text-slate-500">
              Definición: importaciones de México desde China. Geografía: MX. Referencia ≈ USD 130 mil M (2024, orden
              de magnitud de estadísticas oficiales INEGI / SE). <strong>Verificar fuente y fecha.</strong>
            </p>
            <NumberField label="SAM · % atendible" suffix="%" value={+(m.samShare * 100).toFixed(2)} step={0.5} max={100} onChange={(v) => set("samShare")(v / 100)} />
            <NumberField label="Take rate" suffix="%" value={+(m.takeRate * 100).toFixed(2)} step={0.1} max={100} onChange={(v) => set("takeRate")(v / 100)} />
            <NumberField label="Mercancía por cliente / año" suffix="USD" value={m.avgGoodsPerClient} step={100_000} onChange={set("avgGoodsPerClient")} />
            <NumberField label="Suscripción / cliente / mes" suffix="USD" value={m.subscriptionMonthly} step={50} onChange={set("subscriptionMonthly")} />
            <NumberField label="Servicios / cliente / año" suffix="USD" value={m.servicesPerClient} step={500} onChange={set("servicesPerClient")} />
            <NumberField label="Costo variable" suffix="% ingreso tx" value={+(m.variableCostShare * 100).toFixed(1)} max={100} onChange={(v) => set("variableCostShare")(v / 100)} />
            <NumberField label="Opex fijo / año" suffix="USD" value={m.fixedOpex} step={100_000} onChange={set("fixedOpex")} />
            <NumberField label="Días de capital de trabajo" suffix="si prefinancia" value={m.workingCapitalDays} max={365} onChange={set("workingCapitalDays")} />
          </div>
        </Card>

        <div className="space-y-4">
          <Card>
            <div role="radiogroup" aria-label="Penetración del SAM" className="flex flex-wrap gap-2">
              {PENETRATIONS.map((p) => (
                <button
                  key={p}
                  type="button"
                  role="radio"
                  aria-checked={selected === p}
                  onClick={() => setSelected(p)}
                  className={`rounded-full px-3 py-1 text-xs font-bold tabular-nums transition ${
                    selected === p ? "bg-navy-900 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  } ${p === 0.3 ? "ring-2 ring-amber-400" : ""}`}
                >
                  {pct(p, p < 0.01 ? 1 : 0)}
                </button>
              ))}
            </div>
            {selected === 0.3 ? (
              <p className="mt-3 text-xs font-semibold text-amber-700">
                30% es un escenario hipotético extremo de sensibilidad. No es pronóstico ni cuota alcanzable demostrada.
              </p>
            ) : null}
            <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
              <Stat label="SAM" value={usd(cur.sam)} />
              <Stat label="Mercancía procesada" value={usd(cur.goodsProcessed)} hint="No es ingreso" />
              <Stat label="Clientes implícitos" value={int(cur.clients)} />
              <Stat label="Ingreso PAY MEX" value={usd(cur.revenue)} isAccent />
              <Stat label="Ingreso transaccional" value={usd(cur.transactionRevenue)} />
              <Stat label="Suscripciones" value={usd(cur.subscriptionRevenue)} />
              <Stat label="Servicios" value={usd(cur.servicesRevenue)} />
              <Stat label="Margen bruto" value={pct(cur.grossMargin)} />
              <Stat label="EBITDA" value={usd(cur.ebitda)} isAccent />
              <Stat label="Capital de trabajo" value={usd(cur.workingCapital)} hint="Necesidad de financiación" />
            </div>
          </Card>
          <Card>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Ingreso y EBITDA por penetración (USD)</p>
            <div className="mt-3 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chart} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} width={60} tickFormatter={(v: number) => compactNumber(v)} />
                  <Tooltip formatter={(v) => (typeof v === "number" ? usd(v, false) : String(v))} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="Ingreso" fill="#0b1f3a" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="EBITDA" fill="#38bdf8" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-3">
        {RISKS.map((r) => (
          <Card key={r.name}>
            <p className="text-xs font-semibold uppercase tracking-wider text-rose-600">Riesgo de {r.name.toLowerCase()}</p>
            <p className="mt-1 text-sm text-slate-600">{r.desc}</p>
          </Card>
        ))}
      </div>
      <div className="mt-4">
        <Warning>
          Proyecciones ilustrativas. Cada fuente de TAM debe documentar definición, geografía, fuente y fecha antes de
          usarse con inversionistas.
        </Warning>
      </div>
    </Section>
  );
}
