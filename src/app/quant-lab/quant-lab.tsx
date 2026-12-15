"use client";

import { useMemo, useState } from "react";
import { demoUniverseSeries } from "@/lib/demo-data";
import { Callout, Card, DataTable, Tabs } from "@/components/ui";
import { BacktestPanel } from "@/components/quant/backtest-panel";
import { RegimePanel } from "@/components/quant/regime-panel";
import { ExecutionPanel } from "@/components/quant/execution-panel";
import { PortfolioPanel } from "@/components/quant/portfolio-panel";

const TABS = [
  { id: "research", label: "Research & Backtest" },
  { id: "regime", label: "Regime" },
  { id: "execution", label: "Microstructure & Execution" },
  { id: "portfolio", label: "Portfolio Lab" },
  { id: "controls", label: "Controles de sesgo" },
] as const;
type Tab = (typeof TABS)[number]["id"];

const CONTROLS = [
  ["Look-ahead bias", "Señal en cierre t se aplica al retorno t→t+1; prueba unitaria verifica que alterar el último precio no cambia retornos previos.", "IMPLEMENTADO (DEMO)"],
  ["Survivorship bias", "Requiere universo histórico con activos deslistados del proveedor de datos.", "PENDIENTE (datos)"],
  ["Data leakage", "Holdout OOS al final de la serie; walk-forward elige parámetros solo con train.", "IMPLEMENTADO (DEMO)"],
  ["Costos y slippage", "Costo + slippage en bps por cambio de posición.", "IMPLEMENTADO (DEMO)"],
  ["Liquidez", "Filtro de liquidez mínima / capacidad.", "PENDIENTE"],
  ["Paper trading", "Ejecución simulada en tiempo real sin órdenes.", "PENDIENTE"],
  ["Revisión independiente", "Agente verificador + revisión humana antes de etiquetar cualquier resultado.", "IN DEVELOPMENT"],
];

export function QuantLab() {
  const [tab, setTab] = useState<Tab>("research");
  const universe = useMemo(() => demoUniverseSeries(), []);
  return (
    <div>
      <div className="mb-4"><Callout tone="warn" title="Inspiración metodológica">Investigación sistemática basada en datos, estadística, validación fuera de muestra y control de riesgo, como referencia pública asociada a Renaissance Technologies / Jim Simons. Sin afiliación ni acceso a sus algoritmos, datos o estrategias. No se promete alpha.</Callout></div>
      <Tabs tabs={TABS} active={tab} onChange={setTab} />
      {tab === "research" && <BacktestPanel universe={universe} />}
      {tab === "regime" && <RegimePanel universe={universe} />}
      {tab === "execution" && <ExecutionPanel />}
      {tab === "portfolio" && <PortfolioPanel universe={universe} />}
      {tab === "controls" && (
        <Card title="Matriz de controles de validez">
          <DataTable head={["Control", "Implementación", "Estado"]} rows={CONTROLS} />
        </Card>
      )}
    </div>
  );
}
