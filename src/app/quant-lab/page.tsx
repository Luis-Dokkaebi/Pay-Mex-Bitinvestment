import type { Metadata } from "next";
import { PageHeader } from "@/components/ui";
import { QuantLab } from "./quant-lab";

export const metadata: Metadata = { title: "BITINVESTMENT Quant Lab" };

export default function QuantLabPage() {
  return (
    <div>
      <PageHeader n={3} title="BITINVESTMENT Quant Lab" subtitle="Research workspace con hipótesis, metodología, dataset, código, parámetros y resultados. Backtesting con control de look-ahead, costos y slippage; walk-forward, holdout OOS, regímenes, ejecución y portafolio. Todo con datos DEMO / SIMULATED." labels={["IN DEVELOPMENT", "DEMO"]} />
      <QuantLab />
    </div>
  );
}
