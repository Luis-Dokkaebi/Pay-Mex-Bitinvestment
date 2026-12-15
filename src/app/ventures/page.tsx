import type { Metadata } from "next";
import { PageHeader, Callout } from "@/components/ui";
import { VentureCatalog } from "@/components/venture-catalog";
import { PAYMEX_VENTURES } from "@/data/ventures-paymex";

export const metadata: Metadata = { title: "13 PAY MEX Ventures" };

export default function VenturesPage() {
  return (
    <div>
      <PageHeader n={4} title="13 PAY MEX Ventures para BITINVESTMENT" subtitle="Cada ficha explica problema, usuario, datos requeridos, motor analítico, entregable, KPI, riesgos, integraciones potenciales, estado y monetización." labels={["PROPUESTAS"]} />
      <div className="mb-4"><Callout tone="warn" title="Estado legal">Unidades propuestas sujetas a validación. No son empresas constituidas ni negocios operativos. No existen clientes, contratos ni ingresos asociados.</Callout></div>
      <VentureCatalog ventures={PAYMEX_VENTURES} idPrefix="pmx" />
    </div>
  );
}
