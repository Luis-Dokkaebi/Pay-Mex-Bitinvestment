import { z } from "zod";

export const EVIDENCE_LABELS = ["VERIFIED", "REPORTED", "HYPOTHESIS", "TARGET", "PROJECTED", "IN DEVELOPMENT", "PILOT", "PRODUCTION"] as const;
export type EvidenceLabel = (typeof EVIDENCE_LABELS)[number];

export const VENTURE_STAGES = ["PROPUESTO", "DISEÑO", "PILOTO", "PRODUCCIÓN"] as const;
export type VentureStage = (typeof VENTURE_STAGES)[number];

export const KNOWLEDGE_STATUSES = ["capturado", "pendiente", "validado", "obsoleto"] as const;

export const KNOWLEDGE_CATEGORIES = [
  "Sector / función comprobable",
  "Problema recurrente",
  "Caso concreto",
  "Variable / criterio de decisión",
  "Regla",
  "Excepción",
  "Señal de alerta",
  "Documento autorizado",
  "Tarea automatizable",
  "Tarea que requiere juicio humano",
] as const;

export const knowledgeRecordSchema = z.object({
  title: z.string().trim().min(3, "Título mínimo 3 caracteres").max(160),
  category: z.enum(KNOWLEDGE_CATEGORIES),
  content: z.string().trim().min(10, "Contenido mínimo 10 caracteres").max(5000),
  source: z.string().trim().min(2, "Fuente obligatoria").max(300),
  author: z.string().trim().min(2, "Autor obligatorio").max(120),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha YYYY-MM-DD"),
  status: z.enum(KNOWLEDGE_STATUSES),
  confidentiality: z.enum(["pública", "interna", "confidencial"]),
  usageRights: z.enum(["autorizado", "pendiente de autorización", "no autorizado"]),
  permissions: z.enum(["solo Gerardo", "equipo núcleo", "organización"]),
});

export type KnowledgeRecordInput = z.infer<typeof knowledgeRecordSchema>;

export interface KnowledgeRecord extends KnowledgeRecordInput {
  id: string;
  version: number;
  history: { version: number; status: string; at: string; by: string }[];
}

/** A record can only become "validado" when reviewed by Gerardo and usage rights are authorized. */
export function canValidate(r: Pick<KnowledgeRecord, "usageRights">, reviewer: string): { ok: boolean; reason?: string } {
  if (reviewer.trim().toLowerCase() !== "gerardo martínez gil" && reviewer.trim().toLowerCase() !== "gerardo martinez gil") {
    return { ok: false, reason: "Solo Gerardo Martínez Gil puede validar reglas de su conocimiento." };
  }
  if (r.usageRights !== "autorizado") return { ok: false, reason: "Derechos de uso no autorizados." };
  return { ok: true };
}

/** Confidential content cannot be used for training without authorized rights. */
export function eligibleForTraining(r: Pick<KnowledgeRecord, "confidentiality" | "usageRights" | "status">): boolean {
  return r.status === "validado" && r.usageRights === "autorizado";
}

export function nextVersion(r: KnowledgeRecord, status: KnowledgeRecord["status"], by: string, at: string): KnowledgeRecord {
  const version = r.version + 1;
  return { ...r, status, version, history: [...r.history, { version, status, at, by }] };
}

export const pilotScorecardSchema = z.object({
  pilot: z.string().trim().min(3).max(120),
  problem: z.string().trim().min(10).max(1000),
  currentProcess: z.string().trim().min(5).max(1000),
  user: z.string().trim().min(2).max(200),
  owner: z.string().trim().min(2).max(120),
  dataAndRights: z.string().trim().min(5).max(1000),
  baseline: z.string().trim().min(3).max(500),
  scope: z.string().trim().min(5).max(1000),
  exclusions: z.string().trim().max(1000),
  kpis: z.string().trim().min(3).max(1000),
  risks: z.string().trim().min(3).max(1000),
  costPersonnel: z.number().min(0),
  costCompute: z.number().min(0),
  costData: z.number().min(0),
  costSupport: z.number().min(0),
  approvals: z.string().trim().max(500),
  successCriteria: z.string().trim().min(5).max(1000),
  pauseCriteria: z.string().trim().min(5).max(1000),
  cancelCriteria: z.string().trim().min(5).max(1000),
  evidence: z.string().trim().max(1000),
  evaluationDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export type PilotScorecard = z.infer<typeof pilotScorecardSchema>;

export const MAX_ACTIVE_PILOTS = 2;

/** 0–30 day rule: at most two pilots may be selected. */
export function canSelectPilot(selected: readonly string[], candidate: string): boolean {
  return selected.includes(candidate) || selected.length < MAX_ACTIVE_PILOTS;
}

export type OperatingMode = "DEMO" | "SANDBOX" | "CONNECTED" | "PRODUCTION";

export interface ModeGate {
  mode: OperatingMode;
  available: boolean;
  reason: string;
}

/** CONNECTED and PRODUCTION stay locked: no integration is connected in this build. */
export function modeGates(connectedIntegrations: number, productionApproved: boolean): ModeGate[] {
  return [
    { mode: "DEMO", available: true, reason: "Datos DEMO / SIMULATED generados localmente." },
    { mode: "SANDBOX", available: true, reason: "Entorno aislado. Sin efectos externos." },
    {
      mode: "CONNECTED",
      available: connectedIntegrations > 0,
      reason: connectedIntegrations > 0 ? "Integraciones autorizadas disponibles." : "No hay integraciones conectadas ni autorizadas.",
    },
    {
      mode: "PRODUCTION",
      available: connectedIntegrations > 0 && productionApproved,
      reason: productionApproved ? "Aprobación productiva registrada." : "Requiere aprobación humana explícita, controles y rollback.",
    },
  ];
}
