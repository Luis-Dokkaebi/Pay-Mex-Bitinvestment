import type { Metadata } from "next";
import { PageHeader, Card } from "@/components/ui";
import { ROADMAP } from "@/data/roadmap";
import { PilotControl } from "./pilot-control";

export const metadata: Metadata = { title: "Roadmap & Pilot Control" };

export default function RoadmapPage() {
  return (
    <div className="space-y-5">
      <PageHeader n={10} title="Roadmap & Pilot Control" subtitle="Roadmap 0–30 / 30–60 / 60–90 días con gates. Selección de máximo dos pilotos y scorecard obligatorio por piloto." />
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {ROADMAP.map((p) => (
          <Card key={p.id} title={<span><span className="num mr-2 text-sky">{p.window}</span>{p.title}</span>}>
            <ul className="list-inside list-disc space-y-1 text-xs text-ink/90 marker:text-sky">{p.items.map((i) => <li key={i}>{i}</li>)}</ul>
            <p className="mt-3 rounded border border-warn/30 bg-warn/5 p-2 text-[11px] text-warn">Gate: {p.gate}</p>
          </Card>
        ))}
      </div>
      <PilotControl />
    </div>
  );
}
