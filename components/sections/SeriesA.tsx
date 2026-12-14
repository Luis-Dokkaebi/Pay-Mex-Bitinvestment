"use client";

import { useState } from "react";
import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { Bullets, Card, EvidenceBadge, NumberField, Section, Stat, Warning } from "@/components/ui";
import { priceRound, type Holder } from "@/lib/finance";
import { int, pct, usd } from "@/lib/format";

const COLORS = ["#0b1f3a", "#1b4178", "#38bdf8", "#7dd3fc", "#94a3b8", "#0284c7"];

const MILESTONES = [
  "ARR contractual verificable y creciente",
  "Retención por cohortes y NDR > 110% medidos",
  "Margen bruto en rango objetivo con mezcla SaaS",
  "Pilotos convertidos en contratos pagados",
  "PI asignada a la sociedad y licencias claras",
  "Cumplimiento regulatorio revisado por asesores",
];

export function SeriesA() {
  const [preMoney, setPreMoney] = useState(20_000_000);
  const [raise, setRaise] = useState(5_000_000);
  const [pool, setPool] = useState(10);
  const [holders, setHolders] = useState<Holder[]>([
    { name: "Fundadores", shares: 8_000_000 },
    { name: "Inversionistas previos", shares: 1_000_000 },
    { name: "Pool existente", shares: 1_000_000 },
  ]);

  const round = priceRound({ preMoney, newCapital: raise, optionPoolPost: pool / 100, holders });
  const updateHolder = (idx: number, shares: number) =>
    setHolders((prev) => prev.map((h, i) => (i === idx ? { ...h, shares } : h)));

  const before = round.table.filter((r) => r.sharesBefore > 0).map((r) => ({ name: r.name, value: r.pctBefore }));
  const after = round.table.map((r) => ({ name: r.name, value: r.pctAfter }));

  return (
    <Section
      id="series-a"
      index={9}
      kicker="Series A & Dilution"
      title="Simulador de valuación, dilución y cap table"
      intro="Post-money = pre-money + capital nuevo. Dilución del nuevo capital = capital nuevo / post-money. Los múltiplos son sensibilidades ilustrativas, no cotizaciones."
      tone="light"
    >
      <div className="grid gap-4 [&>*]:min-w-0 lg:grid-cols-[300px_1fr]">
        <Card>
          <div className="mb-3 flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Ronda</p>
            <EvidenceBadge kind="hipotesis" />
          </div>
          <div className="space-y-3">
            <NumberField label="Valuación pre-money" suffix="USD" value={preMoney} step={500_000} onChange={setPreMoney} />
            <NumberField label="Capital nuevo" suffix="USD" value={raise} step={250_000} onChange={setRaise} />
            <NumberField label="Pool de opciones post-money" suffix="%" value={pool} max={40} onChange={setPool} />
            <p className="pt-2 text-xs font-semibold uppercase tracking-wider text-slate-500">Acciones antes de la ronda</p>
            {holders.map((h, i) => (
              <NumberField key={h.name} label={h.name} suffix="acciones" value={h.shares} step={100_000} onChange={(v) => updateHolder(i, v)} />
            ))}
          </div>
        </Card>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <Stat label="Post-money" value={usd(round.postMoney)} isAccent />
            <Stat label="Dilución nuevo capital" value={pct(round.dilution)} />
            <Stat label="Precio por acción" value={`$${round.pricePerShare.toFixed(3)}`} />
            <Stat label="Acciones nuevas" value={int(round.newInvestorShares)} />
          </div>
          <Card>
            <div className="grid gap-4 md:grid-cols-2">
              {[
                { title: "Cap table antes", data: before },
                { title: "Cap table después", data: after },
              ].map((c) => (
                <div key={c.title}>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{c.title}</p>
                  <div className="h-56">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={c.data} dataKey="value" nameKey="name" innerRadius={45} outerRadius={75} paddingAngle={2}>
                          {c.data.map((d) => (
                            <Cell key={d.name} fill={COLORS[round.table.findIndex((r) => r.name === d.name) % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(v) => (typeof v === "number" ? pct(v) : String(v))} />
                        <Legend wrapperStyle={{ fontSize: 11 }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-2 overflow-x-auto">
              <table className="w-full min-w-[480px] text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wider text-slate-500">
                    <th className="py-2">Titular</th>
                    <th className="py-2 text-right">% antes</th>
                    <th className="py-2 text-right">% después</th>
                    <th className="py-2 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {round.table.map((r) => (
                    <tr key={r.name} className="border-b border-slate-100 last:border-0">
                      <td className="py-2 font-medium">{r.name}</td>
                      <td className="py-2 text-right tabular-nums">{pct(r.pctBefore)}</td>
                      <td className="py-2 text-right font-semibold tabular-nums">{pct(r.pctAfter)}</td>
                      <td className="py-2 text-right tabular-nums text-slate-600">{int(r.sharesAfter)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <Card>
          <p className="text-xs font-semibold uppercase tracking-wider text-sky-600">Hitos que podrían justificar una valuación elevada</p>
          <div className="mt-3">
            <Bullets items={MILESTONES} />
          </div>
        </Card>
        <Warning>
          SAFE, notas convertibles y rondas priced tienen condiciones distintas (cap, descuento, liquidation preference,
          anti-dilución, pro-rata, board) y requieren asesoría legal. No se promete un unicornio: la valuación depende de
          crecimiento, recurrencia, retención, margen, riesgo, comparables y condiciones de mercado.
        </Warning>
      </div>
    </Section>
  );
}
