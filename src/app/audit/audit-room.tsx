"use client";

import { useMemo, useState } from "react";
import { Badge, Button, Card, DataTable, EmptyState, SelectField } from "@/components/ui";
import { useApp } from "@/components/providers";

const EVIDENCE: [string, string, string][] = [
  ["Plataforma web desplegable con 12 módulos", "Este repositorio + build", "VERIFIED"],
  ["Cálculos de riesgo, backtest, FX, tesorería, economía con pruebas unitarias", "src/lib/*.test.ts", "VERIFIED"],
  ["Datos de mercado", "Generador sintético seeded", "DEMO"],
  ["Clientes, contratos, ingresos, capital administrado", "No existen", "HYPOTHESIS"],
  ["Alianza / aprobación de BitInvestment o Gerardo Martínez Gil", "No existe; propuesta exploratoria", "HYPOTHESIS"],
  ["Integraciones conectadas", "Ninguna (todas NO CONECTADO)", "IN DEVELOPMENT"],
  ["HMM / Markov switching / Kalman / tensor decomposition", "Pendiente; demo usa clasificador por volatilidad + CUSUM", "IN DEVELOPMENT"],
  ["Orquestación de agentes (LangGraph o equivalente)", "Flujo de aprobación DEMO; sin agentes ejecutándose", "IN DEVELOPMENT"],
  ["Generación de alpha", "Sin evidencia OOS robusta ni revisión independiente", "HYPOTHESIS"],
];

const STATUS_MATRIX: [string, string][] = [
  ["Navegación de 12 módulos + glosario, responsive", "IMPLEMENTADO"],
  ["Catálogos de 13 + 7 ventures con filtros", "IMPLEMENTADO"],
  ["Quant Lab: backtest, walk-forward, OOS, régimen, ejecución, portafolio", "IMPLEMENTADO (DEMO)"],
  ["Risk & Treasury: VaR/CVaR, límites, FX Monte Carlo, forecast, conciliación", "IMPLEMENTADO (DEMO)"],
  ["Simulador económico editable + consolidación", "IMPLEMENTADO (SIMULATED)"],
  ["Pilot control (≤2) + scorecard validado", "IMPLEMENTADO"],
  ["Captura de conocimiento versionada con validación restringida", "IMPLEMENTADO (almacenamiento local)"],
  ["Aprobación humana, kill switch, rollback (flujo)", "IMPLEMENTADO (DEMO)"],
  ["Autenticación", "OPCIONAL (Basic Auth vía env); SSO PENDIENTE"],
  ["Base de datos / auditoría server-side", "PENDIENTE"],
  ["Integraciones reales (datos, bancos, broker, ERP)", "PENDIENTE · requieren autorización"],
  ["Research en Python / orquestación LangGraph", "PENDIENTE"],
];

export function AuditRoom() {
  const { audit, clearAudit } = useApp();
  const [module, setModule] = useState("Todos");
  const modules = useMemo(() => ["Todos", ...Array.from(new Set(audit.map((a) => a.module)))], [audit]);
  const rows = audit.filter((a) => module === "Todos" || a.module === module);

  const exportJson = () => {
    const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), label: "DEMO", events: audit }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `audit-demo-${Date.now()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <Card title={`Bitácora de auditoría (${audit.length})`} actions={<div className="flex flex-wrap items-end gap-2"><SelectField id="au-m" label="" value={module} options={modules} onChange={setModule} /><Button variant="ghost" onClick={exportJson} disabled={audit.length === 0}>Exportar JSON</Button><Button variant="danger" onClick={clearAudit} disabled={audit.length === 0}>Limpiar (DEMO)</Button></div>}>
        {rows.length === 0 ? <EmptyState title="Sin eventos">Las acciones en los módulos (aprobaciones, experimentos, validaciones, cambios de modo) se registran aquí.</EmptyState> : (
          <DataTable head={["Fecha (UTC)", "Actor", "Módulo", "Acción", "Detalle", ""]} rows={rows.map((e) => [<span key="t" className="num">{e.at.replace("T", " ").slice(0, 19)}</span>, e.actor, e.module, <span key="a" className="font-semibold">{e.action}</span>, e.detail, <Badge key="l" tone="DEMO">{e.label}</Badge>])} />
        )}
        <p className="mt-2 text-[10px] text-muted">Almacenamiento local del navegador (append-only desde la UI, máximo 500 eventos). Auditoría inmutable server-side: pendiente.</p>
      </Card>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Matriz de evidencia">
          <DataTable head={["Afirmación", "Evidencia", "Etiqueta"]} rows={EVIDENCE.map(([a, b, c]) => [a, b, <Badge key="c">{c}</Badge>])} />
        </Card>
        <Card title="Implementado · simulado · pendiente">
          <DataTable head={["Componente", "Estado"]} rows={STATUS_MATRIX.map(([a, b]) => [a, <span key="b" className={b.startsWith("PENDIENTE") ? "text-warn" : b.includes("DEMO") || b.includes("SIMULATED") ? "text-sky" : "text-ok"}>{b}</span>])} />
        </Card>
      </div>
    </div>
  );
}
