import type { Evidence } from "@/components/ui";

export interface Slide {
  title: string;
  kicker: string;
  headline: string;
  points: string[];
  evidence: Evidence;
  link?: { href: string; label: string };
}

export const SLIDES: Slide[] = [
  {
    kicker: "Visión",
    title: "PAY MEX GIL",
    headline: "Infraestructura que conecta capital, comercio internacional e inteligencia cuantitativa.",
    points: [
      "PAY MEX: comercio internacional México–Asia",
      "KIILONOVA: agentes especializados bajo gobernanza",
      "BITINVESTMENT: investigación cuantitativa y riesgo",
    ],
    evidence: "objetivo",
  },
  {
    kicker: "Problema",
    title: "Fricción, riesgo y opacidad",
    headline: "Importar desde Asia y gestionar riesgo exige coordinar demasiadas piezas sin visibilidad integrada.",
    points: [
      "Proveedores difíciles de evaluar y costo total de importación incierto",
      "Exposición cambiaria sin medición sistemática",
      "Investigación y operación dispersas, difíciles de reproducir y auditar",
    ],
    evidence: "hipotesis",
  },
  {
    kicker: "Solución",
    title: "Una plataforma, cuatro productos",
    headline: "TRADE · SAFE / FX SHIELD · BANK / TREASURY · SOLUTION",
    points: [
      "Abastecimiento, landed cost y coordinación logística-aduanera",
      "Exposición cambiaria, escenarios y coordinación con contrapartes autorizadas",
      "Tesorería, conciliación y digitalización documental",
      "PAY MEX no es banco, aseguradora ni institución regulada",
    ],
    evidence: "prototipo",
    link: { href: "/#products", label: "Ver productos" },
  },
  {
    kicker: "Arquitectura tecnológica",
    title: "KIILONOVA",
    headline: "Ingesta → OCR/NLP → clasificación → razonamiento → orquestación → ejecución → validación → auditoría → mejora.",
    points: [
      "Autoevolución controlada con pruebas fuera de producción y rollback",
      "Ningún agente mueve dinero ni toca producción sin permisos y trazabilidad",
      "1,137 agentes reportados: diseñados ≠ activos ≠ en producción",
    ],
    evidence: "reportado",
    link: { href: "/#kiilonova", label: "Ver arquitectura" },
  },
  {
    kicker: "Ventaja para BITINVESTMENT",
    title: "Tecnología propia de investigación y riesgo",
    headline: "Siete laboratorios: Quant OS, Tensores, Regímenes, FX Shield, Ejecución, Tesorería, Evolution Engine.",
    points: [
      "Investigación reproducible y documentada",
      "Medición de calidad de ejecución y riesgo cambiario",
      "Ahorro interno modelado aparte del ingreso de la startup",
    ],
    evidence: "hipotesis",
    link: { href: "/#fund-advantage", label: "Calcular ahorro" },
  },
  {
    kicker: "Tracción y evidencia",
    title: "Lo reportado, con su clasificación",
    headline: "Cifras comunicadas por el fundador, pendientes de validación documental.",
    points: [
      "52 usuarios activos con seguimiento manual (no implica pago ni PMF)",
      "Holtmont: USD 200,000 en 5 meses por software a medida (servicios, no ARR)",
      "Suscripción posterior: precio, contrato y comprobantes por verificar",
      "137 matemáticos con posgrado reportados",
    ],
    evidence: "reportado",
    link: { href: "/#investor-economics", label: "Ver detalle" },
  },
  {
    kicker: "Modelo de negocio",
    title: "Recurrente + servicios + transacción",
    headline: "Suscripciones y licencias, implementación, take rate por coordinación y licencias de analítica.",
    points: [
      "Precios y clientes editables por escenario",
      "Margen bruto objetivo 70–85% cuando la mezcla lo permita",
      "Objetivos LTV/CAC > 3x y payback < 12 meses: por medir",
    ],
    evidence: "proyeccion",
    link: { href: "/#ebitda", label: "Abrir simulador" },
  },
  {
    kicker: "Mercado México–China",
    title: "TAM · SAM · SOM",
    headline: "Mercancía procesada ≠ ingreso. El ingreso es take rate + suscripción + servicios.",
    points: [
      "Penetraciones simuladas: 0.1%, 0.5%, 1%, 3%, 5%, 10%",
      "30%: escenario extremo de sensibilidad, no pronóstico",
      "Riesgos de concentración, regulación y ejecución",
    ],
    evidence: "proyeccion",
    link: { href: "/#market", label: "Abrir modelo" },
  },
  {
    kicker: "EBITDA, valuación y Series A",
    title: "Hitos antes que múltiplos",
    headline: "Post-money = pre-money + capital nuevo. Dilución = capital nuevo / post-money.",
    points: [
      "Simulador de cap table antes y después con pool de opciones",
      "SAFE, notas y rondas priced requieren asesoría legal",
      "Sin promesa de unicornio: valuación depende de evidencia",
    ],
    evidence: "proyeccion",
    link: { href: "/#series-a", label: "Simular ronda" },
  },
  {
    kicker: "Propuesta de colaboración",
    title: "Cuatro pilotos de 30–90 días",
    headline: "FX Shield · Quant Research OS · Execution Lab · Kiilonova Evolution Engine",
    points: [
      "Criterios de éxito y detención definidos antes de iniciar",
      "PI, licencias, exclusividad, gobierno e inversión: sujetos a negociación",
      "Colaboración exploratoria: no existe acuerdo firmado",
    ],
    evidence: "objetivo",
    link: { href: "/#partnership", label: "Ver pilotos" },
  },
];
