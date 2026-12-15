import type { Metadata } from "next";
import { PageHeader } from "@/components/ui";
import { RiskTreasury } from "./risk-treasury";

export const metadata: Metadata = { title: "Risk & Treasury" };

export default function RiskTreasuryPage() {
  return (
    <div>
      <PageHeader n={7} title="Risk & Treasury" subtitle="VaR/CVaR, drawdown, límites y alertas; FX Shield con escenarios Monte Carlo y simulación de coberturas; tesorería con forecast de liquidez, cash conversion cycle y conciliación asistida." labels={["IN DEVELOPMENT", "DEMO"]} />
      <RiskTreasury />
    </div>
  );
}
