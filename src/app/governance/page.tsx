import type { Metadata } from "next";
import { PageHeader, Card, DataTable, Badge, Callout } from "@/components/ui";
import { INTEGRATIONS } from "@/data/integrations";
import { DataQuality } from "./data-quality";

export const metadata: Metadata = { title: "Data Governance & Security" };

const CONTROLS: [string, string, string][] = [
  ["RBAC / mínimo privilegio", "Roles definidos por módulo; agentes con permisos explícitos (ver KIILONOVA).", "IN DEVELOPMENT"],
  ["Autenticación", "Gate HTTP Basic opcional vía variables de servidor (APP_BASIC_AUTH_*). SSO / IdP pendiente.", "IN DEVELOPMENT"],
  ["Secretos en servidor", "Sin secretos en el cliente; solo variables NEXT_PUBLIC_ no sensibles.", "PRODUCTION"],
  ["Cifrado", "TLS en tránsito (Vercel) + HSTS. Cifrado en reposo depende de la base de datos a provisionar.", "IN DEVELOPMENT"],
  ["Cabeceras de seguridad", "X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy, HSTS.", "PRODUCTION"],
  ["Auditoría", "Bitácora de acciones (local en este build); persistencia server-side pendiente.", "IN DEVELOPMENT"],
  ["Versionado", "Registros de conocimiento con versión e historial; código en Git.", "IN DEVELOPMENT"],
  ["Linaje de datos", "Cada gráfica declara fuente, periodo, unidad y fecha.", "IN DEVELOPMENT"],
  ["Kill switch", "Detiene aprobaciones y despliegues de agentes.", "IN DEVELOPMENT"],
  ["Separación dev / staging / production", "Variable NEXT_PUBLIC_APP_ENV + entornos Vercel (Preview / Production).", "IN DEVELOPMENT"],
  ["Validación de entradas", "Esquemas zod y validadores en cada cálculo.", "PRODUCTION"],
];

export default function GovernancePage() {
  return (
    <div className="space-y-5">
      <PageHeader n={8} title="Data Governance & Security" subtitle="Catálogo, calidad, deduplicación, normalización, linaje, controles de acceso, semantic layer y controles de seguridad de la plataforma." labels={["IN DEVELOPMENT"]} />
      <Card title="Controles de seguridad">
        <DataTable head={["Control", "Implementación", "Estado"]} rows={CONTROLS.map(([a, b, c]) => [a, b, <Badge key="c">{c}</Badge>])} />
      </Card>
      <Card title="Registro de integraciones (adaptadores desacoplados)">
        <Callout tone="warn">No se simulan integraciones conectadas. Estados posibles: NO CONECTADO / SANDBOX / CONECTADO / PRODUCCIÓN.</Callout>
        <div className="mt-3">
          <DataTable head={["Integración", "Categoría", "Consumidores", "Estado", "Requiere"]} rows={INTEGRATIONS.map((i) => [i.name, i.category, i.consumers.join(", "), <Badge key="s">{i.status}</Badge>, i.requires])} />
        </div>
      </Card>
      <DataQuality />
    </div>
  );
}
