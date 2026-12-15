export interface GlossaryTerm {
  term: string;
  definition: string;
  category: "Quant" | "Riesgo" | "Ejecución" | "Datos / IA" | "Economía";
}

export const GLOSSARY: GlossaryTerm[] = [
  { term: "Quantitative Research", category: "Quant", definition: "Investigación sistemática que formula hipótesis sobre mercados y las prueba con datos, estadística y modelos reproducibles." },
  { term: "Medallion Fund", category: "Quant", definition: "Fondo de Renaissance Technologies citado públicamente como referencia histórica de investigación cuantitativa. Esta plataforma NO tiene afiliación, réplica, acceso a algoritmos, datos, código, personal ni estrategias de Renaissance." },
  { term: "Alpha", category: "Quant", definition: "Rendimiento atribuible a habilidad por encima de un benchmark ajustado por riesgo. No está garantizado y debe demostrarse fuera de muestra con costos realistas." },
  { term: "Backtesting", category: "Quant", definition: "Simulación de una estrategia sobre datos históricos. Es evidencia débil si no controla sesgos y costos." },
  { term: "Out-of-sample (OOS)", category: "Quant", definition: "Datos no usados para diseñar o calibrar el modelo; sirven para estimar desempeño real." },
  { term: "Walk-forward", category: "Quant", definition: "Validación secuencial: calibrar en una ventana, probar en la siguiente y avanzar." },
  { term: "Look-ahead bias", category: "Quant", definition: "Uso de información que no estaba disponible en la fecha de la decisión." },
  { term: "Data leakage", category: "Datos / IA", definition: "Filtración de información del conjunto de prueba o del futuro hacia el entrenamiento." },
  { term: "Survivorship bias", category: "Quant", definition: "Sesgo por analizar solo activos que sobrevivieron, ignorando los que desaparecieron." },
  { term: "Market microstructure", category: "Ejecución", definition: "Estudio de cómo se forman precios y liquidez a nivel de órdenes, spreads y profundidad." },
  { term: "Slippage", category: "Ejecución", definition: "Diferencia entre el precio esperado y el precio de ejecución." },
  { term: "Market impact", category: "Ejecución", definition: "Movimiento de precio causado por la propia orden." },
  { term: "VWAP / TWAP", category: "Ejecución", definition: "Precio promedio ponderado por volumen / por tiempo; usados como algoritmos y benchmarks de ejecución." },
  { term: "VaR / CVaR", category: "Riesgo", definition: "Value at Risk: pérdida umbral a un nivel de confianza. CVaR (Expected Shortfall): pérdida promedio más allá del VaR." },
  { term: "Drawdown", category: "Riesgo", definition: "Caída desde un máximo previo del valor de un portafolio." },
  { term: "HMM", category: "Quant", definition: "Hidden Markov Model: modelo de estados ocultos (regímenes) que generan las observaciones." },
  { term: "GARCH / EWMA", category: "Riesgo", definition: "Modelos de volatilidad condicional; EWMA pondera exponencialmente observaciones recientes." },
  { term: "Kalman filter", category: "Quant", definition: "Estimador recursivo de estados ocultos en sistemas dinámicos con ruido." },
  { term: "Monte Carlo", category: "Riesgo", definition: "Simulación de muchos escenarios aleatorios para estimar distribuciones de resultados." },
  { term: "Tensor decomposition", category: "Datos / IA", definition: "Factorización de arreglos multidimensionales (CP, Tucker) para extraer factores latentes." },
  { term: "Data lineage", category: "Datos / IA", definition: "Trazabilidad del origen y transformaciones de cada dato." },
  { term: "Semantic layer", category: "Datos / IA", definition: "Capa que define métricas y entidades de negocio de forma consistente sobre los datos." },
  { term: "Agent orchestration", category: "Datos / IA", definition: "Coordinación de múltiples agentes de IA con roles, permisos y flujos definidos." },
  { term: "Human-in-the-loop", category: "Datos / IA", definition: "Diseño donde una persona revisa y aprueba decisiones críticas antes de ejecutarse." },
  { term: "MRR / ARR", category: "Economía", definition: "Ingreso recurrente mensual / anual. Solo incluye ingresos recurrentes válidos (no implementación ni servicios únicos)." },
  { term: "GMV", category: "Economía", definition: "Gross Merchandise Value: volumen transaccionado. NO es ingreso." },
  { term: "EBITDA", category: "Economía", definition: "Ingresos menos gastos operativos, antes de intereses, impuestos, depreciación y amortización." },
  { term: "CAC", category: "Economía", definition: "Costo de adquisición de cliente." },
  { term: "LTV", category: "Economía", definition: "Valor de vida del cliente: margen bruto mensual por cliente / churn mensual." },
  { term: "NDR", category: "Economía", definition: "Net Dollar Retention: (MRR inicial + expansión − contracción − churn) / MRR inicial." },
  { term: "Churn", category: "Economía", definition: "Tasa de cancelación de clientes o ingresos en un periodo." },
];
