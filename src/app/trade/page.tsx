import type { Metadata } from "next";
import { PageHeader } from "@/components/ui";
import { TradeWorkbench } from "./trade-workbench";

export const metadata: Metadata = { title: "PAY MEX Trade Infrastructure" };

export default function TradePage() {
  return (
    <div>
      <PageHeader n={2} title="PAY MEX Trade Infrastructure" subtitle="Comercio internacional, proveedores, importación, landed cost, comparativos y riesgo documental. Pagos coordinados: solo flujo de aprobación; ningún pago se ejecuta desde esta plataforma." labels={["IN DEVELOPMENT"]} />
      <TradeWorkbench />
    </div>
  );
}
