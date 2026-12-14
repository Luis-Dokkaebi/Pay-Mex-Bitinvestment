import { Bullets, Card, EvidenceBadge, Section, Warning } from "@/components/ui";

const PRODUCTS = [
  {
    code: "3.1",
    name: "PAY MEX TRADE",
    tagline: "Abastecimiento e importación inteligente",
    items: [
      "Identificación y evaluación de proveedores en China, Hong Kong, Vietnam y Asia",
      "Búsqueda de productos y análisis de tendencias",
      "Negociación y comparación de proveedores",
      "Cálculo del costo total de importación (landed cost)",
      "Coordinación documental, logística, aduanera y de entrega",
    ],
  },
  {
    code: "3.2",
    name: "PAY MEX SAFE / FX SHIELD",
    tagline: "Riesgo cambiario y operativo",
    items: [
      "Análisis de exposición cambiaria por moneda y vencimiento",
      "Escenarios de depreciación y volatilidad",
      "Modelos de cobertura y sensibilidad",
      "Riesgo de proveedor, transporte y operación",
      "Coordinación potencial con aseguradoras y contrapartes autorizadas",
    ],
  },
  {
    code: "3.3",
    name: "PAY MEX BANK / TREASURY",
    tagline: "Tesorería y visibilidad de caja",
    items: [
      "Seguimiento de pagos",
      "Tesorería y conciliación",
      "Flujo de caja y control de liquidez",
      "Integración con instituciones y proveedores financieros autorizados",
    ],
  },
  {
    code: "3.4",
    name: "PAY MEX SOLUTION",
    tagline: "Digitalización empresarial",
    items: [
      "OCR y extracción documental",
      "Clasificación semántica",
      "Integración ERP, SAP, PIM, OMS y otras bases",
      "Gobernanza, validación y conciliación de datos",
      "Automatización de procesos para PYMES y corporativos",
    ],
  },
];

const REFERENCES = [
  { label: "pay-mex-swarm.vercel.app", href: "https://pay-mex-swarm.vercel.app/" },
  { label: "pay-mex-tendencias.vercel.app/video.html", href: "https://pay-mex-tendencias.vercel.app/video.html" },
];

export function Products() {
  return (
    <Section
      id="products"
      index={2}
      kicker="Pay Mex Products"
      title="Plataforma de infraestructura de comercio internacional"
      intro="PAY MEX no es una tienda en línea ni una pasarela de pagos: es infraestructura que conecta proveedores internacionales, capital, pagos, importaciones y compradores mexicanos."
    >
      <div className="grid gap-4 md:grid-cols-2">
        {PRODUCTS.map((p) => (
          <Card key={p.code} className="relative overflow-hidden transition hover:-translate-y-0.5 hover:shadow-md">
            <div className="absolute right-0 top-0 h-1 w-full bg-gradient-to-r from-navy-900 via-navy-700 to-sky-brand" aria-hidden />
            <p className="text-xs font-semibold tabular-nums text-sky-600">{p.code}</p>
            <h3 className="text-lg font-black tracking-wide text-navy-900">{p.name}</h3>
            <p className="mb-3 text-xs font-medium uppercase tracking-wider text-slate-500">{p.tagline}</p>
            <Bullets items={p.items} />
          </Card>
        ))}
      </div>

      <div className="mt-6 grid gap-4 [&>*]:min-w-0 lg:grid-cols-[2fr_1fr]">
        <Warning>
          PAY MEX no es aseguradora, banco ni institución financiera regulada. No promete recuperar pérdidas cambiarias
          ni garantiza coberturas. Cualquier cobertura o servicio financiero se coordinaría con instituciones y
          contrapartes autorizadas.
        </Warning>
        <Card>
          <div className="mb-2 flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Proyectos de referencia</p>
            <EvidenceBadge kind="prototipo" />
          </div>
          <ul className="space-y-1 text-sm">
            {REFERENCES.map((r) => (
              <li key={r.href}>
                <a
                  href={r.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-sky-700 underline-offset-2 hover:underline"
                >
                  {r.label} ↗
                </a>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </Section>
  );
}
