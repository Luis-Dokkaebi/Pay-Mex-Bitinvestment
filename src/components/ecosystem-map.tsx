/** Static architecture map: PAY MEX / BITINVESTMENT / KIILONOVA and their governed data/agent flows. */
export function EcosystemMap() {
  const node = (x: number, y: number, title: string, lines: string[], accent: string) => (
    <g>
      <rect x={x} y={y} width={220} height={112} rx={8} fill="#0a1833" stroke={accent} strokeWidth={1.5} />
      <text x={x + 14} y={y + 26} fontSize={14} fontWeight={700} fill="#e8eef8">{title}</text>
      {lines.map((l, i) => <text key={l} x={x + 14} y={y + 48 + i * 17} fontSize={11} fill="#8ea3c4">{l}</text>)}
    </g>
  );
  const arrow = (d: string, label: string, lx: number, ly: number) => (
    <g>
      <path d={d} fill="none" stroke="#4cc3ff" strokeWidth={1.5} markerEnd="url(#arr)" strokeDasharray="5 4" />
      <text x={lx} y={ly} fontSize={10} fill="#9fdcff" textAnchor="middle">{label}</text>
    </g>
  );
  return (
    <svg viewBox="0 0 760 360" className="h-auto w-full" role="img" aria-label="Mapa de arquitectura: PAY MEX, BITINVESTMENT y KIILONOVA conectados por flujos de datos gobernados y aprobación humana">
      <defs>
        <marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#4cc3ff" /></marker>
      </defs>
      {node(20, 20, "PAY MEX", ["Comercio internacional", "Proveedores · importación", "Pagos coordinados · FX", "Tesorería · digitalización"], "#4cc3ff")}
      {node(520, 20, "BITINVESTMENT", ["Laboratorio cuantitativo", "Inteligencia de mercado", "Ejecución · riesgo", "Portafolios"], "#9887ef")}
      {node(270, 200, "KIILONOVA", ["Orquestación semántica", "Agentes + software dinámico", "Sandbox · pruebas · trazas", "Supervisión humana"], "#00a888")}
      {arrow("M240,60 L515,60", "datos operativos autorizados", 378, 52)}
      {arrow("M520,95 L245,95", "señales · escenarios · riesgo", 382, 112)}
      {arrow("M130,135 L300,198", "solicitudes · documentos", 170, 182)}
      {arrow("M630,135 L470,198", "experimentos · reportes", 600, 182)}
      <g>
        <rect x={290} y={322} width={180} height={28} rx={6} fill="#071228" stroke="#f2b84b" />
        <text x={380} y={341} fontSize={11} fill="#f2b84b" textAnchor="middle">HUMAN APPROVAL GATE</text>
        <path d="M380,312 L380,321" stroke="#f2b84b" strokeWidth={1.5} />
      </g>
    </svg>
  );
}
