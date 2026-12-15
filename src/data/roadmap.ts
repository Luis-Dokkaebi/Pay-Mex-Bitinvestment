export interface RoadmapPhase {
  id: string;
  window: string;
  title: string;
  items: string[];
  gate: string;
}

export const ROADMAP: RoadmapPhase[] = [
  {
    id: "p0", window: "0–30 días", title: "Descubrimiento y selección",
    items: [
      "Entrevistas con BitInvestment y con Gerardo Martínez Gil.",
      "Validar problemas, datos, derechos y restricciones.",
      "Elegir máximo dos pilotos.",
      "Definir baseline, KPI, responsable, riesgos y criterios de éxito.",
    ],
    gate: "Scorecards completos y aprobados para ≤ 2 pilotos.",
  },
  {
    id: "p1", window: "30–60 días", title: "MVP y pilotos",
    items: [
      "MVP de la plataforma.",
      "Piloto Quant Research / Risk con datos históricos autorizados.",
      "Piloto GIL Knowledge Engine / Process Architect con proceso real autorizado.",
      "Sandbox, pruebas y evaluación humana.",
    ],
    gate: "Pilotos ejecutados en sandbox con evidencia registrada.",
  },
  {
    id: "p2", window: "60–90 días", title: "Evaluación y decisión",
    items: [
      "Comparar baseline vs resultados.",
      "Medir precisión, tiempo, costo, errores y adopción.",
      "Revisión de seguridad y arquitectura.",
      "Decisión documentada: escalar, modificar o detener.",
    ],
    gate: "Decisión documentada en Audit & Evidence Room.",
  },
  {
    id: "p3", window: "Escala", title: "Expansión condicionada",
    items: [
      "Expandir solo tras validar demanda y unit economics.",
      "No constituir automáticamente 20 sociedades.",
      "Definir IP, contratos, privacidad, regulación y responsabilidad.",
    ],
    gate: "Unit economics validados con datos reales (VERIFIED).",
  },
];

export const PILOT_CANDIDATES = [
  { id: "quant-research", name: "Quant Research / Risk", partner: "BitInvestment (propuesta exploratoria)" },
  { id: "gil-knowledge-engine", name: "GIL Knowledge Engine / Process Architect", partner: "Gerardo Martínez Gil (pendiente de validación)" },
  { id: "treasury-intelligence", name: "Treasury Intelligence", partner: "Por definir" },
  { id: "trade-intelligence", name: "Trade Intelligence", partner: "Por definir" },
  { id: "fx-shield", name: "FX Shield", partner: "Por definir" },
];
