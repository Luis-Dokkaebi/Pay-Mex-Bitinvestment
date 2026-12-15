import type { Metadata } from "next";
import { PageHeader } from "@/components/ui";
import { EconomicsSimulator } from "./economics-simulator";

export const metadata: Metadata = { title: "Venture Economics" };

export default function EconomicsPage() {
  return (
    <div>
      <PageHeader n={9} title="Venture Economics" subtitle="Simulador editable por venture y consolidado. Sin cifras precargadas: todos los campos inician vacíos. GMV separado de ingresos; MRR/ARR solo con ingresos recurrentes válidos; eliminación de ingresos intragrupo en consolidación." labels={["SIMULATED"]} />
      <EconomicsSimulator />
    </div>
  );
}
