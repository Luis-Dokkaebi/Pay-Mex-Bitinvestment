import type { EvidenceLabel, VentureStage } from "@/lib/governance";

export interface Venture {
  id: string;
  number: number;
  group: "PAY MEX × BITINVESTMENT" | "GIL DYNAMIC SOFTWARE";
  name: string;
  summary: string;
  problem: string;
  user: string;
  dataRequired: string[];
  engine: string;
  deliverable: string;
  kpis: string[];
  risks: string[];
  integrations: string[];
  monetization: string[];
  guardrails: string[];
  stage: VentureStage;
  label: EvidenceLabel;
  /** Link to the in-app module where a DEMO of the analytical engine exists, if any. */
  demoHref?: string;
}
