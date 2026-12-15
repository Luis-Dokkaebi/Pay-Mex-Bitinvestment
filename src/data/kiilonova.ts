export const GOVERNED_CYCLE = ["OBSERVE", "HYPOTHESIZE", "TEST IN SANDBOX", "VALIDATE", "HUMAN APPROVAL", "GRADUAL DEPLOY", "MONITOR", "ROLLBACK / IMPROVE"] as const;
export const SOFTWARE_CYCLE = ["OBSERVE", "SPECIFY", "DESIGN", "CODE", "TEST", "REVIEW", "APPROVE", "DEPLOY", "MONITOR", "ROLLBACK / IMPROVE"] as const;

export interface AgentSpec {
  id: string;
  name: string;
  role: string;
  permissions: string;
  status: "IN DEVELOPMENT" | "HYPOTHESIS";
}

export const AGENTS: AgentSpec[] = [
  { id: "intake", name: "Intake / Interpreter", role: "Interpreta solicitudes y documentos; extrae intención y entidades.", permissions: "Lectura de la solicitud.", status: "IN DEVELOPMENT" },
  { id: "classifier", name: "Semantic Classifier", role: "Clasifica semánticamente y enruta a la venture/agente correcto.", permissions: "Lectura del catálogo semántico.", status: "IN DEVELOPMENT" },
  { id: "analyst", name: "Analyst", role: "Ejecuta análisis cuantitativos y operativos en sandbox.", permissions: "Datos DEMO / autorizados, cómputo aislado.", status: "IN DEVELOPMENT" },
  { id: "drafter", name: "Drafter", role: "Genera borradores de reportes, procesos y cambios.", permissions: "Escritura en borradores únicamente.", status: "HYPOTHESIS" },
  { id: "verifier", name: "Independent Verifier", role: "Verifica con agente independiente; expone evidencia e incertidumbre.", permissions: "Lectura de borradores y evidencia.", status: "HYPOTHESIS" },
  { id: "engineer", name: "Sandbox Engineer", role: "Propone cambios de software en sandbox y ejecuta tests.", permissions: "Rama aislada; sin acceso a producción.", status: "HYPOTHESIS" },
  { id: "gatekeeper", name: "Approval Gatekeeper", role: "Bloquea toda acción crítica hasta aprobación humana explícita.", permissions: "Ninguna acción propia; solo bloquea/libera.", status: "IN DEVELOPMENT" },
];

export interface ChangeRequest {
  id: string;
  title: string;
  venture: string;
  stage: (typeof GOVERNED_CYCLE)[number];
  testsPassed: number;
  testsTotal: number;
  risk: "BAJO" | "MEDIO" | "ALTO";
  rollbackPlan: string;
  evidence: string;
}

/** DEMO / SIMULATED change requests used to exercise the approval workflow. */
export const DEMO_CHANGE_REQUESTS: ChangeRequest[] = [
  { id: "CR-DEMO-001", title: "Agregar filtro de liquidez mínima al backtest", venture: "Quant Research", stage: "HUMAN APPROVAL", testsPassed: 14, testsTotal: 14, risk: "BAJO", rollbackPlan: "Revertir flag `minLiquidityFilter`.", evidence: "Reporte sandbox DEMO #1" },
  { id: "CR-DEMO-002", title: "Nuevo umbral de alerta VaR 99%", venture: "Risk Intelligence", stage: "HUMAN APPROVAL", testsPassed: 9, testsTotal: 10, risk: "MEDIO", rollbackPlan: "Restaurar umbral anterior desde config versionada.", evidence: "1 prueba fallida: revisar antes de aprobar." },
  { id: "CR-DEMO-003", title: "Regla candidata de excepción en proceso de compras", venture: "GIL Process Architect", stage: "VALIDATE", testsPassed: 0, testsTotal: 0, risk: "ALTO", rollbackPlan: "Regla no publicada; descartar borrador.", evidence: "Pendiente validación de Gerardo." },
];
