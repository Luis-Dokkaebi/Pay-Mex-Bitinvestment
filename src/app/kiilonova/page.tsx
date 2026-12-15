import type { Metadata } from "next";
import { PageHeader, Card, DataTable, Badge, Callout } from "@/components/ui";
import { AGENTS, GOVERNED_CYCLE } from "@/data/kiilonova";
import { ApprovalQueue } from "./approval-queue";

export const metadata: Metadata = { title: "KIILONOVA Agentic OS" };

export default function KiilonovaPage() {
  return (
    <div className="space-y-5">
      <PageHeader n={6} title="KIILONOVA — Agentic Operating System" subtitle="Capa compartida que interpreta solicitudes y documentos, clasifica semánticamente, enruta tareas, ejecuta análisis, genera borradores, verifica con agentes independientes, expone evidencia e incertidumbre, propone cambios en sandbox y solicita aprobación." labels={["IN DEVELOPMENT"]} />
      <Callout tone="warn" title="Sin autonomía total">KIILONOVA no opera de forma autónoma sobre sistemas productivos. Orquestación propuesta con LangGraph o equivalente: IN DEVELOPMENT. Esta vista ejercita el flujo de gobierno con solicitudes DEMO.</Callout>
      <Card title="Ciclo gobernado">
        <ol className="grid gap-2 sm:grid-cols-4 lg:grid-cols-8">
          {GOVERNED_CYCLE.map((s, i) => (
            <li key={s} className={`rounded-md border p-2 text-center text-[11px] ${s === "HUMAN APPROVAL" ? "border-warn/60 bg-warn/5 text-warn" : "border-line bg-navy-850"}`}>
              <div className="num text-muted">{i + 1}</div>
              <div className="font-semibold">{s}</div>
            </li>
          ))}
        </ol>
      </Card>
      <Card title="Agentes y permisos (mínimo privilegio)">
        <DataTable head={["Agente", "Rol", "Permisos", "Estado"]} rows={AGENTS.map((a) => [<span key="n" className="font-semibold">{a.name}</span>, a.role, a.permissions, <Badge key="s">{a.status}</Badge>])} />
      </Card>
      <ApprovalQueue />
    </div>
  );
}
