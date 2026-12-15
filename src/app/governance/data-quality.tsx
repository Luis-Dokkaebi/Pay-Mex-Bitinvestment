"use client";

import { useMemo, useState } from "react";
import { Badge, Button, Callout, Card, DataTable, TextField } from "@/components/ui";
import { fmtPct } from "@/lib/format";
import { profileCsv } from "@/lib/data-quality";

const SAMPLE = `proveedor_id,nombre,pais,email,fecha_alta
P001,Proveedor Uno,CN,uno@example.com,2026-01-10
P002,Proveedor Dos,US,,2026-02-01
P002,Proveedor Dos,US,dos@example.com,2026-02-01
P003,  proveedor tres ,MX,tres@example,2026-13-01
P004,Proveedor Cuatro,,cuatro@example.com,2025-11-20`;

export function DataQuality() {
  const [csv, setCsv] = useState("");
  const [keyCol, setKeyCol] = useState("proveedor_id");
  const profile = useMemo(() => (csv.trim() ? profileCsv(csv, keyCol) : null), [csv, keyCol]);
  return (
    <Card title="Perfilador de calidad de datos (en navegador, sin envío a servidor)" actions={<Button variant="ghost" onClick={() => setCsv(SAMPLE)}>Ejemplo SIMULATED</Button>}>
      <div className="grid gap-3 md:grid-cols-[1fr_200px]">
        <TextField id="dq-csv" label="Pega un CSV (encabezados en la primera fila)" value={csv} onChange={setCsv} multiline />
        <TextField id="dq-key" label="Columna clave (unicidad)" value={keyCol} onChange={setKeyCol} />
      </div>
      <div className="mt-3">
        {!profile ? <p className="text-xs text-muted">Sin datos. Pega un CSV o carga el ejemplo.</p> : profile.error ? <Callout tone="bad">{profile.error}</Callout> : (
          <>
            <p className="mb-2 text-xs text-muted">{profile.rows} filas · {profile.columns.length} columnas · duplicados por clave: <span className="num text-ink">{profile.duplicateKeys}</span> · unicidad: <span className="num text-ink">{fmtPct(profile.uniqueness)}</span></p>
            <DataTable head={["Columna", "Completitud", "Valores únicos", "Inválidos", "Requiere normalización", "Estado"]} rows={profile.columns.map((c) => [c.name, fmtPct(c.completeness), c.distinct, c.invalid, c.needsTrim, <Badge key="s" tone={c.completeness < 1 || c.invalid > 0 ? "MEDIO" : "BAJO"}>{c.completeness < 1 || c.invalid > 0 ? "REVISAR" : "OK"}</Badge>])} />
            <p className="mt-2 text-[10px] text-muted">Reglas: completitud (no vacío), validez (email, fecha ISO, código de país de 2 letras según nombre de columna), unicidad por clave, espacios sobrantes.</p>
          </>
        )}
      </div>
    </Card>
  );
}
