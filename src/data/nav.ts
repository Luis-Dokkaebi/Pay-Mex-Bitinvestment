export interface NavItem {
  n: number;
  href: string;
  label: string;
  short: string;
}

export const NAV: NavItem[] = [
  { n: 1, href: "/", label: "Executive Intelligence", short: "Ejecutivo" },
  { n: 2, href: "/trade", label: "PAY MEX Trade Infrastructure", short: "Trade" },
  { n: 3, href: "/quant-lab", label: "BITINVESTMENT Quant Lab", short: "Quant Lab" },
  { n: 4, href: "/ventures", label: "13 PAY MEX Ventures", short: "13 Ventures" },
  { n: 5, href: "/dynamic-software", label: "7 Dynamic Software Ventures", short: "7 GIL Ventures" },
  { n: 6, href: "/kiilonova", label: "KIILONOVA Agentic OS", short: "KIILONOVA" },
  { n: 7, href: "/risk-treasury", label: "Risk & Treasury", short: "Riesgo" },
  { n: 8, href: "/governance", label: "Data Governance & Security", short: "Gobierno" },
  { n: 9, href: "/economics", label: "Venture Economics", short: "Economía" },
  { n: 10, href: "/roadmap", label: "Roadmap & Pilot Control", short: "Roadmap" },
  { n: 11, href: "/knowledge-capture", label: "Gerardo Knowledge Capture", short: "Conocimiento" },
  { n: 12, href: "/audit", label: "Audit & Evidence Room", short: "Auditoría" },
];

export const SECONDARY_NAV: NavItem[] = [{ n: 13, href: "/glossary", label: "Glosario", short: "Glosario" }];
