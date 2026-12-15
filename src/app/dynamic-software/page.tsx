import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader, Callout, Card } from "@/components/ui";
import { VentureCatalog } from "@/components/venture-catalog";
import { GIL_VENTURES } from "@/data/ventures-gil";
import { SOFTWARE_CYCLE } from "@/data/kiilonova";

export const metadata: Metadata = { title: "7 Dynamic Software Ventures" };

export default function DynamicSoftwarePage() {
  return (
    <div className="space-y-5">
      <PageHeader n={5} title="7 Dynamic Software Ventures — experiencia de Gerardo Martínez Gil" subtitle="Convertir experiencia profesional validada en conocimiento estructurado, procesos, criterios, herramientas y software adaptable." labels={["PROPUESTAS"]} />
      <Callout tone="warn" title="Validación requerida">
        Esta plataforma no afirma trayectoria, clientes, logros, industrias ni conocimientos específicos de Gerardo Martínez Gil. Su perfil, sectores, casos y métodos se capturan y validan en <Link href="/knowledge-capture" className="text-sky underline">Gerardo Knowledge Capture</Link>.
      </Callout>
      <Card title="Ciclo de evolución de software (GIL Software Evolution Studio)">
        <ol className="flex flex-wrap gap-1.5 text-[11px]">
          {SOFTWARE_CYCLE.map((s, i) => (
            <li key={s} className={`rounded border px-2 py-1 ${s === "APPROVE" ? "border-warn/60 text-warn" : "border-line text-ink/90"}`}><span className="num mr-1 text-muted">{i + 1}</span>{s}</li>
          ))}
        </ol>
        <p className="mt-2 text-[11px] text-muted">Nunca auto-modificar producción sin aprobación, pruebas y rollback.</p>
      </Card>
      <VentureCatalog ventures={GIL_VENTURES} idPrefix="gil" />
    </div>
  );
}
