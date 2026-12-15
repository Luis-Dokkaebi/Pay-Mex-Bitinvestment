import type { Metadata } from "next";
import { PageHeader, Callout } from "@/components/ui";
import { KnowledgeCapture } from "./knowledge-capture";

export const metadata: Metadata = { title: "Gerardo Knowledge Capture" };

export default function KnowledgeCapturePage() {
  return (
    <div className="space-y-5">
      <PageHeader n={11} title="Gerardo Knowledge Capture" subtitle="Entrevistas conversacionales y fichas para registrar sectores y funciones comprobables, problemas recurrentes, casos, criterios, reglas, excepciones, señales de alerta, documentos autorizados y tareas automatizables vs. que requieren juicio humano." labels={["IN DEVELOPMENT"]} />
      <Callout tone="warn" title="Reglas">Ningún dato de la trayectoria de Gerardo Martínez Gil está precargado. Cada registro requiere fecha, autor, fuente, estado, versión y permisos. Solo Gerardo puede validar. No se entrena con información confidencial sin autorización y derechos adecuados.</Callout>
      <KnowledgeCapture />
    </div>
  );
}
