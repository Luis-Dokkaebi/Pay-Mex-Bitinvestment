"use client";

import { useState } from "react";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, EvidenceBadge, NumberField, Section, Segmented, Stat, Warning } from "@/components/ui";
import { DEFAULT_OPEX, DEFAULT_PRODUCTS } from "@/lib/defaults";
import { companyPnl, type OpexAssumption, type ProductAssumption, type Scenario } from "@/lib/finance";
import { compactNumber, pct, usd } from "@/lib/format";

const SCENARIOS = ["conservador", "base", "agresivo"] as const;

type NumericProductKey = "priceMonthly" | "implementationFee" | "infraCostMonthly" | "supportCostMonthly";

const COLUMNS: { key: NumericProductKey; label: string; step: number }[] = [
  { key: "priceMonthly", label: "Precio / mes", step: 100 },
  { key: "implementationFee", label: "Implementación", step: 1_000 },
  { key: "infraCostMonthly", label: "Infra / mes", step: 10 },
  { key: "supportCostMonthly", label: "Soporte / mes", step: 10 },
];

export function EbitdaSimulator() {
  const [scenario, setScenario] = useState<Scenario>("base");
  const [products, setProducts] = useState<ProductAssumption[]>(DEFAULT_PRODUCTS);
  const [opex, setOpex] = useState<OpexAssumption>(DEFAULT_OPEX);

  const pnl = companyPnl(products, opex, scenario);

  const updateProduct = (id: string, key: NumericProductKey, v: number) =>
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, [key]: v } : p)));
  const updateClients = (id: string, v: number) =>
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, clients: { ...p.clients, [scenario]: v } } : p)));
  const setOpexKey = (key: keyof OpexAssumption) => (v: number) => setOpex((prev) => ({ ...prev, [key]: v }));

  const chart = pnl.products.map((p) => ({
    name: p.name.split(" (")[0].replace("PAY MEX ", ""),
    Recurrente: Math.round(p.arr),
    Servicios: Math.round(p.servicesRevenue),
  }));

  return (
    <Section
      id="ebitda"
      index={8}
      kicker="EBITDA & Pricing Simulator"
      title="Modelo editable por tecnología: conservador, base y agresivo"
      intro="MRR = recurrente mensual · ARR = MRR × 12 (solo si la base es recurrente) · Margen bruto = (ingresos − costos directos) / ingresos · EBITDA = ingresos − costos operativos antes de intereses, impuestos, D&A."
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented label="Escenario" value={scenario} options={SCENARIOS} onChange={setScenario} />
        <div className="flex gap-2">
          <EvidenceBadge kind="proyeccion" />
          <EvidenceBadge kind="hipotesis" />
        </div>
      </div>

      <Card className="mt-4 overflow-x-auto p-0">
        <table className="w-full min-w-[900px] text-sm">
          <thead className="bg-navy-900 text-left text-[11px] uppercase tracking-wider text-sky-brand">
            <tr>
              <th className="px-4 py-3 font-semibold">Tecnología</th>
              {COLUMNS.map((c) => (
                <th key={c.key} className="px-2 py-3 font-semibold">{c.label} (USD)</th>
              ))}
              <th className="px-2 py-3 font-semibold">Clientes ({scenario})</th>
              <th className="px-3 py-3 text-right font-semibold">ARR</th>
              <th className="px-3 py-3 text-right font-semibold">Margen</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => {
              const row = pnl.products.find((r) => r.id === p.id);
              return (
                <tr key={p.id} className="border-b border-slate-100">
                  <td className="px-4 py-2 font-semibold text-navy-900">{p.name}</td>
                  {COLUMNS.map((c) => (
                    <td key={c.key} className="px-2 py-2">
                      <input
                        type="number"
                        aria-label={`${p.name} ${c.label}`}
                        className="num-input w-28"
                        value={p[c.key]}
                        min={0}
                        step={c.step}
                        onChange={(e) => updateProduct(p.id, c.key, Math.max(0, Number(e.target.value) || 0))}
                      />
                    </td>
                  ))}
                  <td className="px-2 py-2">
                    <input
                      type="number"
                      aria-label={`${p.name} clientes`}
                      className="num-input w-20"
                      value={p.clients[scenario]}
                      min={0}
                      onChange={(e) => updateClients(p.id, Math.max(0, Math.round(Number(e.target.value) || 0)))}
                    />
                  </td>
                  <td className="px-3 py-2 text-right font-semibold tabular-nums">{usd(row?.arr ?? 0)}</td>
                  <td className="px-3 py-2 text-right tabular-nums text-slate-600">{pct(row?.grossMargin ?? 0, 0)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>

      <div className="mt-4 grid gap-4 [&>*]:min-w-0 lg:grid-cols-[280px_1fr]">
        <Card>
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Gastos operativos anuales</p>
          <div className="space-y-3">
            <NumberField label="Personal de ingeniería / I+D" suffix="USD" value={opex.engineering} step={10_000} onChange={setOpexKey("engineering")} />
            <NumberField label="Ventas y marketing" suffix="USD" value={opex.salesMarketing} step={10_000} onChange={setOpexKey("salesMarketing")} />
            <NumberField label="G&A, legal, cumplimiento" suffix="USD" value={opex.generalAdmin} step={10_000} onChange={setOpexKey("generalAdmin")} />
          </div>
        </Card>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <Stat label="MRR" value={usd(pnl.mrr)} />
            <Stat label="ARR" value={usd(pnl.arr)} hint="Si contratos recurrentes" />
            <Stat label="Servicios" value={usd(pnl.servicesRevenue)} hint="No recurrente" />
            <Stat label="Ingresos totales" value={usd(pnl.revenue)} />
            <Stat label="Margen bruto" value={pct(pnl.grossMargin)} hint="Objetivo editable 70–85%" />
            <Stat label="Opex" value={usd(pnl.opex)} />
            <Stat label="EBITDA" value={usd(pnl.ebitda)} isAccent />
            <Stat label="Margen EBITDA" value={pct(pnl.ebitdaMargin)} isAccent />
          </div>
          <Card>
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chart} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" />
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} interval={0} />
                  <YAxis tick={{ fontSize: 11 }} width={56} tickFormatter={(v: number) => compactNumber(v)} />
                  <Tooltip formatter={(v) => (typeof v === "number" ? usd(v, false) : String(v))} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="Recurrente" stackId="a" fill="#0b1f3a" />
                  <Bar dataKey="Servicios" stackId="a" fill="#38bdf8" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      </div>
      <div className="mt-4">
        <Warning>
          Ingreso externo de la startup. El ahorro potencial de BITINVESTMENT se modela por separado en la sección 05 y
          no se suma aquí. Los precios y clientes son hipótesis, no contratos.
        </Warning>
      </div>
    </Section>
  );
}
