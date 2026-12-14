import Image from "next/image";
import { EvidenceBadge } from "@/components/ui";

const PILLARS = [
  {
    name: "PAY MEX",
    role: "Infraestructura de comercio internacional",
    desc: "Conecta proveedores asiáticos, capital, pagos, importación y compradores mexicanos.",
  },
  {
    name: "KIILONOVA",
    role: "Arquitectura semántica de agentes",
    desc: "Interpreta información, orquesta agentes especializados, valida resultados y opera bajo gobernanza.",
  },
  {
    name: "BITINVESTMENT",
    role: "Investigación cuantitativa y riesgo",
    desc: "Entorno de análisis de mercados, gestión de riesgos y tecnología para un fondo de cobertura.",
  },
];

const SEQUENCE = [
  "Demostrar valor mediante pilotos medibles",
  "Validar clientes, unit economics, márgenes y repetibilidad",
  "Evaluar licencias, PI, gobierno y estructura de colaboración",
  "Considerar inversión, expansión y Serie A con evidencia suficiente",
];

export function Overview() {
  return (
    <section id="overview" aria-labelledby="overview-title" className="relative overflow-hidden bg-navy-900 text-white">
      <div className="grid-bg absolute inset-0" aria-hidden />
      <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-sky-brand/20 blur-3xl" aria-hidden />
      <div className="relative mx-auto max-w-6xl px-4 pb-16 pt-12 sm:px-6 sm:pb-24 sm:pt-20">
        <div className="grid items-center gap-10 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-sky-brand">
              01 · Executive Overview · PAY MEX GIL
            </p>
            <h1 id="overview-title" className="mt-4 text-3xl font-black leading-tight tracking-tight sm:text-5xl">
              Infraestructura que conecta <span className="text-sky-brand">capital</span>, comercio internacional e{" "}
              <span className="text-sky-brand">inteligencia cuantitativa</span>.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300">
              Tesis: evaluar si PAY MEX y KIILONOVA pueden convertirse primero en una ventaja operativa propia para
              BITINVESTMENT y después en una plataforma comercial escalable con ingresos recurrentes y propiedad
              intelectual defendible.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              <EvidenceBadge kind="prototipo" />
              <EvidenceBadge kind="hipotesis" />
            </div>
            <p className="mt-4 max-w-xl rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-xs leading-relaxed text-slate-300">
              La posible colaboración con Gerardo Martínez Gil y BitInvestment es <strong>exploratoria</strong>. No
              existe alianza, inversión, contrato, exclusividad ni acuerdo firmado. Esta aplicación es un prototipo de
              presentación, no un sistema productivo.
            </p>
          </div>
          <div className="relative mx-auto w-48 sm:w-64">
            <div className="absolute inset-0 rounded-[2.5rem] bg-sky-brand/20 blur-2xl" aria-hidden />
            <div className="relative rounded-[2.5rem] border border-white/10 bg-white/5 p-10 backdrop-blur">
              <Image
                src="/brand/paymex-icon-white.png"
                alt="Isotipo PAY MEX BTC"
                width={372}
                height={496}
                priority
                className="h-auto w-full"
              />
            </div>
          </div>
        </div>

        <div className="mt-14 grid gap-4 md:grid-cols-3">
          {PILLARS.map((p, i) => (
            <div
              key={p.name}
              className="group rounded-2xl border border-white/10 bg-white/[0.04] p-5 transition hover:-translate-y-0.5 hover:border-sky-brand/50 hover:bg-white/[0.07]"
            >
              <p className="text-xs font-semibold tabular-nums text-sky-brand">0{i + 1}</p>
              <p className="mt-1 text-lg font-black tracking-wide">{p.name}</p>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">{p.role}</p>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">{p.desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 rounded-2xl border border-sky-brand/20 bg-navy-950/60 p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-brand">Secuencia estratégica</p>
          <ol className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {SEQUENCE.map((s, i) => (
              <li key={s} className="flex gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sky-brand text-xs font-black text-navy-950">
                  {i + 1}
                </span>
                <span className="text-sm text-slate-200">{s}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
