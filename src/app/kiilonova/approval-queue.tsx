"use client";

import { useState } from "react";
import { DEMO_CHANGE_REQUESTS, type ChangeRequest } from "@/data/kiilonova";
import { Badge, Button, Callout, Card, DataTable, TextField } from "@/components/ui";
import { useApp } from "@/components/providers";

type Decision = "APROBADO → DESPLIEGUE GRADUAL" | "RECHAZADO" | "ROLLBACK";

export function ApprovalQueue() {
  const { log, mode } = useApp();
  const [decisions, setDecisions] = useState<Record<string, Decision>>({});
  const [reviewer, setReviewer] = useState("");
  const [killSwitch, setKillSwitch] = useState(false);

  const canApprove = (c: ChangeRequest) => {
    if (killSwitch) return "Kill switch activo.";
    if (reviewer.trim().length < 3) return "Identifica al revisor humano.";
    if (c.stage !== "HUMAN APPROVAL") return "Aún no está en etapa de aprobación.";
    if (c.testsTotal === 0 || c.testsPassed < c.testsTotal) return "Pruebas incompletas o fallidas.";
    return null;
  };

  const decide = (c: ChangeRequest, d: Decision) => {
    setDecisions((x) => ({ ...x, [c.id]: d }));
    log({ module: "KIILONOVA", actor: reviewer.trim() || "usuario-demo", action: d, detail: `${c.id} · ${c.title} · modo ${mode} · sin efecto en producción` });
  };

  return (
    <Card title="Cola de aprobación humana (DEMO)" actions={
      <Button variant={killSwitch ? "primary" : "danger"} onClick={() => { setKillSwitch((k) => !k); log({ module: "KIILONOVA", action: killSwitch ? "KILL SWITCH DESACTIVADO" : "KILL SWITCH ACTIVADO", detail: "Detiene todas las aprobaciones y despliegues" }); }}>
        {killSwitch ? "Desactivar kill switch" : "Activar kill switch"}
      </Button>
    }>
      {killSwitch && <div className="mb-3"><Callout tone="bad" title="Kill switch">Todas las acciones de agentes están detenidas.</Callout></div>}
      <div className="mb-3 max-w-sm"><TextField id="kn-rev" label="Revisor humano" value={reviewer} onChange={setReviewer} placeholder="Nombre del aprobador" /></div>
      <DataTable
        head={["ID", "Cambio", "Venture", "Etapa", "Pruebas", "Riesgo", "Rollback", "Evidencia", "Decisión"]}
        rows={DEMO_CHANGE_REQUESTS.map((c) => {
          const blocker = canApprove(c);
          const d = decisions[c.id];
          return [
            <span key="i" className="num">{c.id}</span>, c.title, c.venture, <Badge key="s">{c.stage}</Badge>,
            <span key="t" className={`num ${c.testsPassed < c.testsTotal || c.testsTotal === 0 ? "text-warn" : "text-ok"}`}>{c.testsPassed}/{c.testsTotal}</span>,
            <Badge key="r">{c.risk}</Badge>, c.rollbackPlan, c.evidence,
            d ? (
              <span key="d" className="flex flex-col gap-1"><Badge tone={d === "RECHAZADO" ? "ALTO" : d === "ROLLBACK" ? "MEDIO" : "BAJO"}>{d}</Badge>{d.startsWith("APROBADO") && <Button variant="danger" onClick={() => decide(c, "ROLLBACK")}>Rollback</Button>}</span>
            ) : (
              <span key="a" className="flex flex-col gap-1">
                <Button variant="ghost" disabled={!!blocker} title={blocker ?? "Aprobar"} onClick={() => decide(c, "APROBADO → DESPLIEGUE GRADUAL")}>Aprobar</Button>
                <Button variant="danger" disabled={killSwitch || reviewer.trim().length < 3} onClick={() => decide(c, "RECHAZADO")}>Rechazar</Button>
                {blocker && <span className="text-[10px] text-muted">{blocker}</span>}
              </span>
            ),
          ];
        })}
      />
      <p className="mt-2 text-[10px] text-muted">Las decisiones quedan en Audit & Evidence Room. En este build ninguna aprobación despliega código.</p>
    </Card>
  );
}
