"use client";

import { useState } from "react";
import { GLOSSARY } from "@/data/glossary";
import { Badge, EmptyState } from "@/components/ui";

export function GlossaryList() {
  const [q, setQ] = useState("");
  const items = GLOSSARY.filter((g) => `${g.term} ${g.definition}`.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <div>
      <label htmlFor="gl-q" className="mb-4 block max-w-md text-xs">
        <span className="mb-1 block text-muted">Buscar término</span>
        <input id="gl-q" value={q} onChange={(e) => setQ(e.target.value)} className="w-full rounded border border-line bg-navy-950 px-2 py-1.5 text-sm focus:border-sky" />
      </label>
      {items.length === 0 ? <EmptyState title="Sin resultados" /> : (
        <dl className="grid gap-3 md:grid-cols-2">
          {items.map((g) => (
            <div key={g.term} className="rounded-lg border border-line bg-navy-900/80 p-3">
              <dt className="flex items-center gap-2 text-sm font-semibold">{g.term}<Badge tone="PROPUESTO">{g.category}</Badge></dt>
              <dd className="mt-1 text-xs leading-relaxed text-muted">{g.definition}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
