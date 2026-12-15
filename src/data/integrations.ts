export type IntegrationStatus = "NO CONECTADO" | "SANDBOX" | "CONECTADO" | "PRODUCCIÓN";

export interface Integration {
  id: string;
  name: string;
  category: string;
  status: IntegrationStatus;
  consumers: string[];
  requires: string;
}

/** Registry of POTENTIAL integrations. None is connected in this build. */
export const INTEGRATIONS: Integration[] = [
  { id: "mkt-data", name: "Proveedor de datos de mercado", category: "Datos", status: "NO CONECTADO", consumers: ["Quant Research", "Signal", "Regime"], requires: "Contrato de licencia de datos y derechos de uso." },
  { id: "tick-data", name: "Datos tick / order book", category: "Datos", status: "NO CONECTADO", consumers: ["Microstructure", "Execution"], requires: "Licencia de datos nivel 2 y almacenamiento." },
  { id: "banks", name: "Bancos (extractos / saldos)", category: "Tesorería", status: "NO CONECTADO", consumers: ["Treasury"], requires: "Autorización expresa del cliente; conexión de solo lectura." },
  { id: "erp", name: "ERP del cliente", category: "Operación", status: "NO CONECTADO", consumers: ["Treasury", "FX Shield", "Dynamic ERP"], requires: "Acuerdo de tratamiento de datos." },
  { id: "broker", name: "Broker / OMS", category: "Ejecución", status: "NO CONECTADO", consumers: ["Execution"], requires: "Deshabilitado por política: requiere autorización regulatoria y controles." },
  { id: "fx-cpty", name: "Contrapartes FX autorizadas", category: "FX", status: "NO CONECTADO", consumers: ["FX Shield"], requires: "Contraparte autorizada y contrato marco." },
  { id: "customs", name: "Agente aduanal", category: "Comercio", status: "NO CONECTADO", consumers: ["Trade Intelligence"], requires: "Contrato con agente aduanal autorizado." },
  { id: "docs", name: "Gestor documental / OCR", category: "Cumplimiento", status: "NO CONECTADO", consumers: ["Compliance", "Contract Intelligence"], requires: "Acuerdo de confidencialidad y retención." },
  { id: "warehouse", name: "PostgreSQL / Warehouse analítico", category: "Infraestructura", status: "NO CONECTADO", consumers: ["Todas"], requires: "Provisionamiento, cifrado y RBAC." },
  { id: "idp", name: "Identity Provider (SSO)", category: "Seguridad", status: "NO CONECTADO", consumers: ["Todas"], requires: "Configuración de IdP y roles." },
];
