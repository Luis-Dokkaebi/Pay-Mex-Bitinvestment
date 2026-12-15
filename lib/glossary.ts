export interface GlossaryEntry {
  term: string;
  simple: string;
  technical: string;
}

export const GLOSSARY: GlossaryEntry[] = [
  {
    term: "CAC",
    simple: "Lo que cuesta conseguir un cliente que paga.",
    technical: "Customer Acquisition Cost = gasto total de ventas y marketing del periodo / nuevos clientes pagadores del periodo.",
  },
  {
    term: "LTV",
    simple: "Cuánto margen deja un cliente durante toda su relación con la empresa.",
    technical: "Lifetime Value ≈ ARPA mensual × margen bruto / churn mensual. Usar margen bruto, no ingreso.",
  },
  {
    term: "LTV/CAC",
    simple: "Cuántas veces recuperas lo que gastaste en conseguir al cliente.",
    technical: "Razón entre LTV y CAC. Objetivo editable > 3x; no es un resultado asumido.",
  },
  {
    term: "PMF",
    simple: "Product-Market Fit: el mercado jala el producto sin empujarlo.",
    technical: "Se evidencia con retención por cohortes estable, uso recurrente, referencias orgánicas y disposición a pagar. Usuarios activos ≠ PMF.",
  },
  {
    term: "Product-Channel Fit",
    simple: "El canal de venta encaja con el producto y su precio.",
    technical: "El CAC del canal es compatible con el ARPA y el ciclo de venta; se mide por canal con payback y conversión.",
  },
  {
    term: "MRR",
    simple: "Ingreso recurrente que entra cada mes.",
    technical: "Monthly Recurring Revenue: suma de suscripciones y licencias mensualizadas. Excluye proyectos únicos e implementaciones.",
  },
  {
    term: "ARR",
    simple: "El MRR llevado a un año.",
    technical: "ARR = MRR × 12, válido solo si la base es contractual y recurrente. Un proyecto de servicios no es ARR.",
  },
  {
    term: "EBITDA",
    simple: "Lo que gana la operación antes de intereses, impuestos y depreciación.",
    technical: "EBITDA = ingresos − costos directos − gastos operativos (antes de intereses, impuestos, depreciación y amortización). Facturación ≠ EBITDA.",
  },
  {
    term: "Margen bruto",
    simple: "Lo que queda de cada peso vendido tras pagar el costo directo.",
    technical: "(Ingresos − costos directos) / ingresos. En SaaS incluye cómputo, hosting y soporte directo.",
  },
  {
    term: "NDR",
    simple: "Si tus clientes actuales gastan más o menos que hace un año.",
    technical: "Net Dollar Retention = (MRR inicial + expansión − contracción − churn) / MRR inicial de la cohorte. Objetivo editable > 110%.",
  },
  {
    term: "Churn",
    simple: "Clientes o ingresos que se pierden.",
    technical: "Logo churn = clientes perdidos / clientes al inicio. Revenue churn = MRR perdido / MRR inicial.",
  },
  {
    term: "Burn",
    simple: "Cuánto dinero se consume al mes.",
    technical: "Net burn = salidas de efectivo − entradas de efectivo del mes.",
  },
  {
    term: "Runway",
    simple: "Cuántos meses alcanza la caja.",
    technical: "Runway = caja disponible / net burn mensual.",
  },
  {
    term: "Alpha",
    simple: "Rendimiento por encima de lo que explica el mercado o los factores.",
    technical: "Intercepto de una regresión de rendimientos contra factores de riesgo. Requiere validación fuera de muestra, costos, paper trading y revisión independiente antes de afirmarse.",
  },
  {
    term: "Slippage",
    simple: "Diferencia entre el precio esperado y el precio real de ejecución.",
    technical: "(Precio de fill − precio de referencia) × lado, en bps. Se mide contra mid, arrival price o VWAP.",
  },
  {
    term: "VaR",
    simple: "Pérdida que no se debería superar con cierta confianza.",
    technical: "Value at Risk al 95%: percentil 95 de la distribución de pérdidas en un horizonte. No describe la cola extrema.",
  },
  {
    term: "CVaR",
    simple: "Pérdida promedio en los peores escenarios.",
    technical: "Conditional VaR / Expected Shortfall: media de pérdidas que exceden el VaR. Medida coherente de riesgo.",
  },
  {
    term: "GARCH",
    simple: "Modelo donde la volatilidad cambia con el tiempo.",
    technical: "σ²ₜ = ω + α·ε²ₜ₋₁ + β·σ²ₜ₋₁. Captura agrupamiento de volatilidad; EWMA es un caso restringido.",
  },
  {
    term: "Monte Carlo",
    simple: "Simular miles de futuros posibles para ver el rango de resultados.",
    technical: "Muestreo aleatorio de trayectorias bajo un modelo (p. ej. GBM) para estimar distribuciones, percentiles, VaR y CVaR.",
  },
  {
    term: "Tensores",
    simple: "Tablas de datos con más de dos dimensiones.",
    technical: "X[activo, factor, tiempo, mercado]. Descomposiciones CP/Tucker extraen factores latentes multidimensionales.",
  },
  {
    term: "HFT",
    simple: "Operación de muy alta frecuencia en milisegundos o menos.",
    technical: "Requiere colocation, latencias de microsegundos y ejecución directa. No se afirma capacidad HFT sin infraestructura demostrada.",
  },
  {
    term: "Pre-money",
    simple: "Lo que vale la empresa antes de recibir la inversión.",
    technical: "Valuación acordada antes del capital nuevo; base para el precio por acción.",
  },
  {
    term: "Post-money",
    simple: "Lo que vale la empresa justo después de la inversión.",
    technical: "Post-money = pre-money + capital nuevo.",
  },
  {
    term: "Dilución",
    simple: "Cuánto baja tu porcentaje cuando entran nuevos socios.",
    technical: "Dilución del nuevo capital = capital nuevo / post-money. El pool de opciones pre-money diluye adicionalmente a los existentes.",
  },
  {
    term: "Series A",
    simple: "Primera ronda institucional grande tras validar producto y tracción.",
    technical: "Ronda priced con acciones preferentes. Condiciones (liquidation preference, pro-rata, anti-dilución, board) requieren asesoría legal.",
  },
];
