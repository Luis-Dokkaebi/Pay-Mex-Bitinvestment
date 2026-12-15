import type { Metadata } from "next";
import { PageHeader } from "@/components/ui";
import { AuditRoom } from "./audit-room";

export const metadata: Metadata = { title: "Audit & Evidence Room" };

export default function AuditPage() {
  return (
    <div>
      <PageHeader n={12} title="Audit & Evidence Room" subtitle="Bitácora de decisiones, aprobaciones, cambios de modo, experimentos, breaches y validaciones. Matriz de evidencia por afirmación y checklist de implementación." />
      <AuditRoom />
    </div>
  );
}
