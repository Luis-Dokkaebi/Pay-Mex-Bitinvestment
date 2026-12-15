"use client";

import { useState } from "react";
import { Bullets, Card, EvidenceBadge, NumberField, Section, Stat, Warning } from "@/components/ui";
import { internalValue } from "@/lib/finance";
import { usd } from "@/lib/format";

const INTERNAL = [
  "Tecnología propia de investigación y riesgo",
  "Automatización de investigación y documentación",
  "Herramientas de riesgo: VaR, CVaR, drawdown, regímenes",
  "Análisis de calidad de ejecución",
  "Inteligencia cambiaria",
  "Control documental y operativo",
];

const EXTERNAL = [
  "Licenciar módulos a otros fondos",
  "SaaS para instituciones",
  "Suscripciones empresariales",
  "Servicios de implementación",
  "Tarifas por transacción o coordinación",
  "Licencias de analítica y soluciones de riesgo",
];

export function FundAdvantage() {
  const [hours, setHours] = useState(160);
  const [costHour, setCostHour] = useState(60);
  const [tooling, setTooling] = useState(40_000);
  const [bps, setBps] = useState(0.5);
  const [notional, setNotional] = useState(50_000_000);

  const v = internalValue({
    hoursSavedPerMonth: hours,
    loadedCostPerHour: costHour,
    avoidedToolingPerYear: tooling,
    executionSavingsBps: bps,
    annualTradedNotional: notional,
  });

  return (
    <Section
      id="fund-advantage"
      index={5}
      kicker="Fund Technology Advantage"
      title="Dos dimensiones: valor interno y oportunidad comercial"
      intro="El ahorro operativo del fondo y los ingresos que obtendría la startup vendiendo a terceros se calculan por separado. Nunca se suman como el mismo ingreso."
      tone="light"
    >
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <p className="text-xs font-semibold uppercase tracking-wider text-sky-600">8.1 · Valor interno para el fondo</p>
          <div className="mt-3">
            <Bullets items={INTERNAL} />
          </div>
        </Card>
        <Card>
          <p className="text-xs font-semibold uppercase tracking-wider text-sky-600">8.2 · Oportunidad comercial externa</p>
          <div className="mt-3">
            <Bullets items={EXTERNAL} />
          </div>
        </Card>
      </div>

      <Card className="mt-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-lg font-bold text-navy-900">Calculadora de ahorro potencial para BITINVESTMENT</h3>
          <EvidenceBadge kind="hipotesis" />
        </div>
        <div className="mt-4 grid gap-6 [&>*]:min-w-0 lg:grid-cols-[1fr_1.2fr]">
          <div className="grid grid-cols-2 gap-3">
            <NumberField label="Horas ahorradas / mes" value={hours} onChange={setHours} />
            <NumberField label="Costo cargado / hora" suffix="USD" value={costHour} onChange={setCostHour} />
            <NumberField label="Herramientas evitadas / año" suffix="USD" value={tooling} step={1_000} onChange={setTooling} />
            <NumberField label="Mejora de ejecución" suffix="bps" value={bps} step={0.1} onChange={setBps} />
            <div className="col-span-2">
              <NumberField label="Nocional operado / año" suffix="USD" value={notional} step={1_000_000} onChange={setNotional} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Stat label="Ahorro laboral" value={usd(v.laborSavings)} />
            <Stat label="Herramientas" value={usd(v.toolingSavings)} />
            <Stat label="Ejecución" value={usd(v.executionSavings)} hint="Requiere medición en Piloto 3" />
            <Stat label="Valor económico interno" value={usd(v.total)} hint="Anual · no es ingreso de la startup" isAccent />
          </div>
        </div>
        <div className="mt-4">
          <Warning>
            Ahorro potencial = valor económico interno del fondo. No se contabiliza como ingreso externo de PAY MEX ni
            se suma al EBITDA de la startup. Todas las cifras son supuestos editables.
          </Warning>
        </div>
      </Card>
    </Section>
  );
}
