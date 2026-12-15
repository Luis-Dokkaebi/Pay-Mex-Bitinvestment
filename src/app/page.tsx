import Image from "next/image";
import Link from "next/link";
import { Badge, Card, Callout, DataTable, PageHeader, Stat } from "@/components/ui";
import { EcosystemMap } from "@/components/ecosystem-map";
import { PAYMEX_VENTURES } from "@/data/ventures-paymex";
import { GIL_VENTURES } from "@/data/ventures-gil";
import { ROADMAP } from "@/data/roadmap";
import { INTEGRATIONS } from "@/data/integrations";
import { DEMO_CHANGE_REQUESTS } from "@/data/kiilonova";
import { VENTURE_STAGES } from "@/lib/governance";

const ALL = [...PAYMEX_VENTURES, ...GIL_VENTURES];

export default function ExecutivePage() {
  const byStage = VENTURE_STAGES.map((s) => ({ s, n: ALL.filter((v) => v.stage === s).length }));
  const pending = DEMO_CHANGE_REQUESTS.filter((c) => c.stage === "HUMAN APPROVAL" || c.stage === "VALIDATE");
  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-xl border border-line bg-gradient-to-br from-navy-850 to-navy-950 p-6 md:p-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center">
          <Image src="/brand/paymex-mark-light.png" alt="Símbolo PAY MEX" width={96} height={129} priority className="h-24 w-auto md:h-32" />
          <div className="min-w-0">
            <Image src="/brand/paymex-wordmark-light.png" alt="PAYMEX BTC" width={420} height={59} priority className="mb-3 h-auto w-[260px] md:w-[380px]" />
            <div className="mb-2 flex flex-wrap gap-2"><Badge>IN DEVELOPMENT</Badge><Badge tone="DEMO">DEMO / SIMULATED</Badge></div>
            <p className="max-w-3xl text-sm leading-relaxed text-ink/90 md:text-base">
              PAY MEX conecta comercio, capital y operaciones. BITINVESTMENT aporta el laboratorio de investigación cuantitativa y gestión de riesgo. KIILONOVA convierte datos y conocimiento experto en inteligencia operativa y software dinámico. Juntos forman una arquitectura modular para investigar, decidir, automatizar y aprender con trazabilidad y control humano.
            </p>
          </div>
        </div>
      </section>

      <PageHeader n={1} title="Executive Intelligence" subtitle="Vista consolidada del ecosistema, catálogo de ventures, flujos, riesgos, aprobaciones y roadmap. Ninguna métrica económica está precargada: el impacto se calcula solo con supuestos capturados en Venture Economics." />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Ventures propuestas" value={ALL.length} hint="13 PAY MEX + 7 GIL · no constituidas" />
        <Stat label="Integraciones conectadas" value={INTEGRATIONS.filter((i) => i.status !== "NO CONECTADO").length} hint={`${INTEGRATIONS.length} potenciales · todas NO CONECTADO`} />
        <Stat label="Aprobaciones pendientes" value={pending.length} hint="Solicitudes DEMO en KIILONOVA" tone="warn" />
        <Stat label="Pilotos activos" value={0} hint="Máximo 2 en ventana 0–30 días" />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <Card title="Mapa del ecosistema y flujos de datos / agentes">
          <EcosystemMap />
        </Card>
        <Card title="Catálogo de 20 ventures por estado">
          <ul className="space-y-2">
            {byStage.map(({ s, n }) => (
              <li key={s} className="flex items-center gap-3 text-xs">
                <span className="w-24"><Badge>{s}</Badge></span>
                <span className="relative h-2.5 flex-1 rounded bg-navy-800"><span className="absolute inset-y-0 left-0 rounded bg-[#338ced]" style={{ width: `${(n / ALL.length) * 100}%` }} /></span>
                <span className="num w-6 text-right">{n}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[10px] text-muted">Fuente: catálogo interno · Unidad: número de ventures · Actualizado: 2026-12-14 · Estado = propuesta, no operación.</p>
          <div className="mt-4 flex flex-wrap gap-2 text-xs">
            <Link className="rounded border border-line px-2 py-1 hover:border-sky hover:text-sky" href="/ventures">13 PAY MEX Ventures →</Link>
            <Link className="rounded border border-line px-2 py-1 hover:border-sky hover:text-sky" href="/dynamic-software">7 GIL Ventures →</Link>
          </div>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Riesgos y aprobaciones pendientes" actions={<Link href="/kiilonova" className="text-xs text-sky hover:underline">Ir a cola de aprobación →</Link>}>
          <DataTable
            head={["ID", "Cambio", "Etapa", "Riesgo"]}
            rows={pending.map((c) => [<span key="i" className="num">{c.id}</span>, c.title, <Badge key="s">{c.stage}</Badge>, <Badge key="r">{c.risk}</Badge>])}
          />
          <div className="mt-3"><Callout tone="warn" title="Regla">Ningún pago, orden de mercado, cobertura o cambio productivo se ejecuta sin aprobación humana explícita.</Callout></div>
        </Card>
        <Card title="Impacto económico (editable)" actions={<Link href="/economics" className="text-xs text-sky hover:underline">Abrir simulador →</Link>}>
          <div className="grid grid-cols-2 gap-3">
            <Stat label="Ingresos" value="—" hint="Sin supuestos capturados" />
            <Stat label="ARR" value="—" hint="Solo recurrente válido" />
            <Stat label="EBITDA" value="—" hint="Sin supuestos capturados" />
            <Stat label="GMV" value="—" hint="Separado de ingresos" />
          </div>
          <p className="mt-3 text-xs text-muted">Sin métricas inventadas. Captura supuestos por venture en Venture Economics; los resultados se etiquetan SIMULATED.</p>
        </Card>
      </div>

      <Card title="Roadmap 30 / 60 / 90 días" actions={<Link href="/roadmap" className="text-xs text-sky hover:underline">Pilot control →</Link>}>
        <ol className="grid gap-3 md:grid-cols-4">
          {ROADMAP.map((p) => (
            <li key={p.id} className="rounded-md border border-line bg-navy-850 p-3">
              <div className="num text-[11px] text-sky">{p.window}</div>
              <div className="text-sm font-semibold">{p.title}</div>
              <ul className="mt-2 list-inside list-disc space-y-0.5 text-[11px] text-muted marker:text-sky">{p.items.map((i) => <li key={i}>{i}</li>)}</ul>
            </li>
          ))}
        </ol>
      </Card>

      <Card title="Propuesta exploratoria a BITINVESTMENT">
        <blockquote className="border-l-2 border-sky pl-3 text-sm italic text-ink/90">
          “Construir una capa propia de inteligencia cuantitativa, riesgo, tesorería y software dinámico que convierta datos y conocimiento operativo en procesos medibles, auditables y escalables.”
        </blockquote>
        <p className="mt-3 text-xs text-muted">Propuesta exploratoria. No existe alianza, inversión, exclusividad, contrato ni aprobación de BitInvestment o de Gerardo Martínez Gil.</p>
      </Card>
    </div>
  );
}
