import { Card, EvidenceBadge, Section } from "@/components/ui";

const FLOW = [
  "Ingesta de información",
  "OCR y NLP",
  "Clasificación semántica",
  "Razonamiento e inconsistencias",
  "Orquestación de agentes",
  "Ejecución de tareas",
  "Validación independiente",
  "Evidencia, auditoría y gobernanza",
  "Evaluación y mejora controlada",
];

const EVOLUTION = ["Observar", "Formular hipótesis", "Probar fuera de producción", "Aprobar", "Desplegar gradual", "Monitorear", "Rollback"];

const RESEARCH = ["H-POMDP", "Recursive Meta-RL", "Restricciones estocásticas", "Topología dinámica", "Modelos tensoriales", "Supervisión de subagentes"];

const AGENT_STAGES = [
  { stage: "Agentes diseñados", value: "1,137 (reportado)" },
  { stage: "Arquitectura de referencia", value: "33 agentes (reportado)" },
  { stage: "Prototipos funcionales", value: "Por validar" },
  { stage: "Agentes activos", value: "Por validar" },
  { stage: "Agentes en producción", value: "Por validar" },
];

export function Kiilonova() {
  return (
    <Section
      id="kiilonova"
      index={3}
      kicker="Kiilonova Evolution Engine"
      title="Arquitectura semántica de agentes autoevolutivos"
      intro="Kiilonova es una arquitectura semántica de agentes autoevolutivos para interpretar información, orquestar procesos complejos, validar resultados y desplegar agentes especializados bajo gobernanza."
      tone="light"
    >
      <Card>
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Flujo de referencia</p>
        <ol className="mt-4 grid gap-2 sm:grid-cols-3 lg:grid-cols-9">
          {FLOW.map((f, i) => (
            <li
              key={f}
              className="relative rounded-xl bg-gradient-to-b from-navy-900 to-navy-800 p-3 text-white lg:min-h-28"
            >
              <span className="text-[10px] font-bold tabular-nums text-sky-brand">{String(i + 1).padStart(2, "0")}</span>
              <p className="mt-1 text-xs font-semibold leading-snug">{f}</p>
            </li>
          ))}
        </ol>
      </Card>

      <div className="mt-4 grid gap-4 [&>*]:min-w-0 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Autoevolución controlada</p>
            <EvidenceBadge kind="objetivo" />
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {EVOLUTION.map((e, i) => (
              <div key={e} className="flex items-center gap-2">
                <span className="rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-semibold text-navy-900">
                  {e}
                </span>
                {i < EVOLUTION.length - 1 ? <span className="text-sky-500" aria-hidden>›</span> : null}
              </div>
            ))}
          </div>
          <p className="mt-4 text-sm text-slate-600">
            Ningún agente modifica sistemas productivos ni ejecuta movimientos financieros sin permisos explícitos,
            controles y trazabilidad.
          </p>
          <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-slate-500">Conceptos de investigación</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {RESEARCH.map((r) => (
              <span key={r} className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-700">
                {r}
              </span>
            ))}
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Inventario de agentes</p>
            <EvidenceBadge kind="reportado" />
          </div>
          <table className="mt-3 w-full text-sm">
            <tbody>
              {AGENT_STAGES.map((a) => (
                <tr key={a.stage} className="border-b border-slate-100 last:border-0">
                  <td className="py-2 text-slate-600">{a.stage}</td>
                  <td className="py-2 text-right font-semibold text-navy-900">{a.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-xs text-slate-500">
            Las cifras reportadas no representan capacidad productiva comprobada. Separar diseñados, prototipos, activos
            y en producción con evidencia.
          </p>
        </Card>
      </div>
    </Section>
  );
}
