import { Card, EvidenceBadge, Section, Warning } from "@/components/ui";

interface Pilot {
  n: number;
  name: string;
  problem: string;
  data: string;
  scope: string;
  metrics: string;
  risks: string;
  outcome: string;
  gate: string;
}

const PILOTS: Pilot[] = [
  {
    n: 1,
    name: "FX SHIELD",
    problem: "Visibilidad insuficiente de la exposición cambiaria asociada a importaciones.",
    data: "Operaciones históricas o anonimizadas: monedas, importes, fechas, vencimientos y costos.",
    scope: "Mapa de exposición, escenarios y sensibilidad.",
    metrics: "Cobertura de datos, error de conciliación, tiempo de análisis, utilidad de escenarios.",
    risks: "Datos incompletos; confusión entre simulación y cobertura real.",
    outcome: "Reporte reproducible de exposición y escenarios.",
    gate: "Escalar si los datos son confiables y mejora decisiones; detener sin calidad de datos suficiente.",
  },
  {
    n: 2,
    name: "QUANT RESEARCH OS",
    problem: "Investigación dispersa y experimentos difíciles de reproducir.",
    data: "Históricos autorizados, universo de activos, factores y costos.",
    scope: "Registro de hipótesis, backtesting reproducible y paper trading.",
    metrics: "Reproducibilidad, cobertura de pruebas, tiempos de investigación, cumplimiento de controles.",
    risks: "Overfitting, look-ahead bias, data leakage, costos omitidos.",
    outcome: "Pipeline documentado de investigación. No es promesa de alpha.",
    gate: "Escalar solo tras validación fuera de muestra y revisión de riesgo.",
  },
  {
    n: 3,
    name: "EXECUTION LAB",
    problem: "Falta de medición sistemática de calidad de ejecución.",
    data: "Órdenes, timestamps, fills, precios de referencia, spreads y costos.",
    scope: "Spread, slippage, market impact e implementation shortfall.",
    metrics: "Completitud de datos, trazabilidad y precisión de medición.",
    risks: "Datos incompletos o timestamps inconsistentes.",
    outcome: "Diagnóstico de costos de ejecución.",
    gate: "Sin HFT ni ejecución real automatizada sin autorización y controles.",
  },
  {
    n: 4,
    name: "KIILONOVA EVOLUTION ENGINE",
    problem: "Tareas documentales o de investigación repetitivas y fragmentadas.",
    data: "Documentos autorizados, reglas, taxonomías y casos de prueba.",
    scope: "Ingesta, clasificación, extracción, orquestación, validación y auditoría.",
    metrics: "Precisión, recall, tasa de excepciones, tiempo ahorrado, costo por documento, trazabilidad.",
    risks: "Errores de extracción, privacidad, permisos y acciones no autorizadas.",
    outcome: "Flujo asistido con revisión humana y evidencia.",
    gate: "Escalar tras cumplir umbrales acordados; mantener rollback y supervisión.",
  },
];

const FIELDS: { key: keyof Pilot; label: string }[] = [
  { key: "problem", label: "Problema" },
  { key: "data", label: "Datos" },
  { key: "scope", label: "Alcance" },
  { key: "metrics", label: "Métricas" },
  { key: "risks", label: "Riesgos" },
  { key: "outcome", label: "Resultado esperado" },
  { key: "gate", label: "Escalar / detener" },
];

const PENDING = ["Responsable", "Presupuesto", "Calendario", "Criterios de éxito", "Criterios de detención"];

const TERMS = ["Pilotos", "Evaluación de resultados", "Propiedad intelectual", "Licencias", "Exclusividad", "Gobierno", "Inversión"];

export function Partnership() {
  return (
    <Section
      id="partnership"
      index={10}
      kicker="Partnership Proposal"
      title="Pilotos propuestos de 30–90 días"
      intro="Colaboración exploratoria con Gerardo Martínez Gil y BITINVESTMENT. Todo sujeto a negociación; no existe acuerdo firmado."
    >
      <div className="grid gap-4 [&>*]:min-w-0 lg:grid-cols-2">
        {PILOTS.map((p) => (
          <Card key={p.n}>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-brand text-sm font-black text-navy-950">
                  P{p.n}
                </span>
                <h3 className="font-black tracking-wide text-navy-900">{p.name}</h3>
              </div>
              <EvidenceBadge kind="objetivo" />
            </div>
            <dl className="mt-4 space-y-2 text-sm">
              {FIELDS.map((f) => (
                <div key={f.key} className="grid grid-cols-[110px_1fr] gap-2">
                  <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">{f.label}</dt>
                  <dd className="text-slate-700">{p[f.key]}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {PENDING.map((x) => (
                <span key={x} className="rounded-md border border-dashed border-amber-400 bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800">
                  {x}: por definir
                </span>
              ))}
            </div>
          </Card>
        ))}
      </div>
      <div className="mt-4 grid gap-4 [&>*]:min-w-0 md:grid-cols-[1fr_1.2fr]">
        <Card className="border-navy-800! bg-navy-900! text-white">
          <p className="text-xs font-semibold uppercase tracking-wider text-sky-brand">Términos a negociar</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {TERMS.map((t) => (
              <span key={t} className="rounded-full border border-white/20 px-3 py-1 text-xs">
                {t}
              </span>
            ))}
          </div>
        </Card>
        <Warning>
          Los costos de cada piloto se construirán desde horas, infraestructura, licencias y datos reales; no se
          estiman aquí. Responsable, alcance, presupuesto, calendario y criterios de éxito/detención se definen antes de
          iniciar.
        </Warning>
      </div>
    </Section>
  );
}
