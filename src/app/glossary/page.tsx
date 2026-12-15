import type { Metadata } from "next";
import { PageHeader } from "@/components/ui";
import { GlossaryList } from "./glossary-list";

export const metadata: Metadata = { title: "Glosario" };

export default function GlossaryPage() {
  return (
    <div>
      <PageHeader title="Glosario" subtitle="Definiciones de términos cuantitativos, de riesgo, ejecución, datos/IA y economía usados en la plataforma." />
      <GlossaryList />
    </div>
  );
}
