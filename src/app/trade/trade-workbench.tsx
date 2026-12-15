"use client";

import { useMemo, useState } from "react";
import { landedCost, rankQuotes, validateLandedCost, type LandedCostInput, type SupplierQuote } from "@/lib/trade";
import { fmtMoney, fmtNum, fmtPct } from "@/lib/format";
import { BarChart, ChartFrame } from "@/components/charts";
import { Badge, Button, Callout, Card, DataTable, NumberField, TextField } from "@/components/ui";
import { useApp } from "@/components/providers";

const EMPTY: LandedCostInput = { fobValue: 0, fxRate: 0, freight: 0, insurance: 0, dutyRate: 0, otherTaxesRate: 0, brokerage: 0, inlandLogistics: 0, units: 1 };
const EXAMPLE: LandedCostInput = { fobValue: 10000, fxRate: 18, freight: 15000, insurance: 2000, dutyRate: 0.1, otherTaxesRate: 0.16, brokerage: 5000, inlandLogistics: 4000, units: 500 };

const DOC_CHECKLIST = ["Factura comercial", "Lista de empaque", "Conocimiento de embarque / guía aérea", "Certificado de origen", "Pedimento (agente aduanal)", "Permisos / NOMs aplicables", "Póliza de seguro"];

interface PaymentRequest { id: string; supplier: string; amount: number; status: "PENDIENTE APROBACIÓN" | "APROBADO (sin ejecución)" | "RECHAZADO" }

export function TradeWorkbench() {
  const { log } = useApp();
  const [input, setInput] = useState<LandedCostInput>(EMPTY);
  const [isExample, setIsExample] = useState(false);
  const [docs, setDocs] = useState<Record<string, boolean>>({});
  const [quotes, setQuotes] = useState<SupplierQuote[]>([]);
  const [supplier, setSupplier] = useState("");
  const [lead, setLead] = useState(30);
  const [risk, setRisk] = useState(0.2);
  const [payments, setPayments] = useState<PaymentRequest[]>([]);

  const errors = validateLandedCost(input);
  const result = useMemo(() => (errors.length === 0 && input.fxRate > 0 ? landedCost(input) : null), [input, errors.length]);
  const ranked = useMemo(() => { try { return rankQuotes(quotes); } catch { return []; } }, [quotes]);
  const set = (k: keyof LandedCostInput) => (v: number) => { setInput((p) => ({ ...p, [k]: v })); };
  const docCoverage = DOC_CHECKLIST.filter((d) => docs[d]).length / DOC_CHECKLIST.length;

  const addQuote = () => {
    if (!result || supplier.trim().length < 2) return;
    setQuotes((q) => [...q, { supplier: supplier.trim(), landed: input, leadTimeDays: lead, documentRisk: risk }]);
    log({ module: "Trade", action: "COTIZACIÓN AGREGADA", detail: `${supplier.trim()} · costo unitario ${result.perUnit.toFixed(2)} MXN${isExample ? " (SIMULATED)" : ""}` });
    setSupplier("");
  };

  const requestPayment = (s: string, amount: number) => {
    const id = `PAY-REQ-${String(payments.length + 1).padStart(3, "0")}`;
    setPayments((p) => [...p, { id, supplier: s, amount, status: "PENDIENTE APROBACIÓN" }]);
    log({ module: "Trade", action: "SOLICITUD DE PAGO CREADA", detail: `${id} · ${s} · ${amount.toFixed(2)} MXN · sin ejecución` });
  };
  const decide = (id: string, status: PaymentRequest["status"]) => {
    setPayments((p) => p.map((x) => (x.id === id ? { ...x, status } : x)));
    log({ module: "Trade", action: status === "RECHAZADO" ? "PAGO RECHAZADO" : "PAGO APROBADO (SIN EJECUCIÓN)", detail: `${id} · aprobación humana registrada; ningún movimiento de dinero ejecutado` });
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-[340px_1fr]">
        <Card title="Landed cost (CIF)" actions={<div className="flex gap-2"><Button variant="ghost" onClick={() => { setInput(EXAMPLE); setIsExample(true); }}>Ejemplo SIMULATED</Button><Button variant="ghost" onClick={() => { setInput(EMPTY); setIsExample(false); }}>Limpiar</Button></div>}>
          <div className="grid grid-cols-2 gap-2">
            <NumberField id="lc-fob" label="Valor FOB" suffix="USD" value={input.fobValue} onChange={set("fobValue")} min={0} />
            <NumberField id="lc-fx" label="Tipo de cambio" suffix="MXN/USD" value={input.fxRate} step={0.01} onChange={set("fxRate")} min={0} />
            <NumberField id="lc-fr" label="Flete" suffix="MXN" value={input.freight} onChange={set("freight")} min={0} />
            <NumberField id="lc-ins" label="Seguro" suffix="MXN" value={input.insurance} onChange={set("insurance")} min={0} />
            <NumberField id="lc-duty" label="Arancel" suffix="0–1" value={input.dutyRate} step={0.01} onChange={set("dutyRate")} min={0} max={1} />
            <NumberField id="lc-tax" label="Otros impuestos" suffix="0–1" value={input.otherTaxesRate} step={0.01} onChange={set("otherTaxesRate")} min={0} max={1} />
            <NumberField id="lc-brk" label="Agente aduanal" suffix="MXN" value={input.brokerage} onChange={set("brokerage")} min={0} />
            <NumberField id="lc-inl" label="Logística interna" suffix="MXN" value={input.inlandLogistics} onChange={set("inlandLogistics")} min={0} />
            <NumberField id="lc-u" label="Unidades" value={input.units} onChange={set("units")} min={1} />
          </div>
          {errors.length > 0 && input.fxRate > 0 && <div className="mt-3"><Callout tone="bad">{errors.join(" · ")}</Callout></div>}
          <p className="mt-3 text-[10px] text-muted">Tasas arancelarias deben validarse con agente aduanal autorizado. {isExample && <Badge tone="SIMULATED">SIMULATED</Badge>}</p>
        </Card>
        <div className="space-y-4">
          {result ? (
            <ChartFrame title="Desglose de costo total puesto en destino" meta={{ source: isExample ? "Ejemplo SIMULATED" : "Supuestos capturados por usuario", period: "Embarque único", unit: "MXN", updatedAt: new Date().toISOString().slice(0, 10), demo: isExample }}>
              <div className="mb-3 grid gap-3 sm:grid-cols-3">
                <div className="rounded border border-line bg-navy-850 p-2"><div className="text-[10px] uppercase text-muted">Valor en aduana</div><div className="num">{fmtMoney(result.customsValue)}</div></div>
                <div className="rounded border border-line bg-navy-850 p-2"><div className="text-[10px] uppercase text-muted">Total</div><div className="num">{fmtMoney(result.total)}</div></div>
                <div className="rounded border border-line bg-navy-850 p-2"><div className="text-[10px] uppercase text-muted">Por unidad</div><div className="num text-sky">{fmtMoney(result.perUnit, 2)}</div></div>
              </div>
              <div className="pb-3"><BarChart data={result.breakdown} format={(v) => fmtNum(v)} /></div>
            </ChartFrame>
          ) : (
            <Card title="Resultado"><p className="text-xs text-muted">Captura valor FOB, tipo de cambio y costos, o carga el ejemplo SIMULATED.</p></Card>
          )}
          <Card title="Comparativo de proveedores (ajustado por tiempo y riesgo documental)">
            <div className="grid gap-2 sm:grid-cols-4">
              <TextField id="q-sup" label="Proveedor" value={supplier} onChange={setSupplier} placeholder="Proveedor A" />
              <NumberField id="q-lead" label="Lead time" suffix="días" value={lead} onChange={setLead} min={0} />
              <NumberField id="q-risk" label="Riesgo doc." suffix="0–1" value={risk} step={0.05} onChange={setRisk} min={0} max={1} />
              <div className="flex items-end"><Button onClick={addQuote} disabled={!result || supplier.trim().length < 2}>Agregar con landed cost actual</Button></div>
            </div>
            <div className="mt-3">
              {ranked.length === 0 ? <p className="text-xs text-muted">Sin cotizaciones.</p> : (
                <DataTable head={["#", "Proveedor", "Costo unitario", "Lead time", "Riesgo doc.", "Unitario ajustado", "Acción"]} rows={ranked.map((r, i) => [i + 1, r.supplier, fmtMoney(r.perUnit, 2), `${r.leadTimeDays} d`, fmtPct(r.documentRisk, 0), fmtMoney(r.riskAdjustedPerUnit, 2), <Button key="p" variant="ghost" onClick={() => requestPayment(r.supplier, quotes.find((q) => q.supplier === r.supplier) ? landedCost(quotes.find((q) => q.supplier === r.supplier)!.landed).total : 0)}>Solicitar pago</Button>])} />
              )}
            </div>
          </Card>
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title={`Checklist documental · cobertura ${fmtPct(docCoverage, 0)}`}>
          <ul className="grid gap-1.5 sm:grid-cols-2">
            {DOC_CHECKLIST.map((d) => (
              <li key={d}><label className="flex items-center gap-2 text-xs"><input type="checkbox" className="accent-sky" checked={!!docs[d]} onChange={(e) => setDocs((x) => ({ ...x, [d]: e.target.checked }))} />{d}</label></li>
            ))}
          </ul>
        </Card>
        <Card title="Pagos coordinados — cola de aprobación">
          <Callout tone="warn">PAY MEX no es banco ni transmisor de dinero. Aprobar aquí solo registra la decisión humana; no mueve fondos.</Callout>
          <div className="mt-3">
            {payments.length === 0 ? <p className="text-xs text-muted">Sin solicitudes.</p> : (
              <DataTable head={["ID", "Proveedor", "Monto", "Estado", "Decisión"]} rows={payments.map((p) => [p.id, p.supplier, fmtMoney(p.amount), <Badge key="s" tone={p.status === "RECHAZADO" ? "ALTO" : p.status.startsWith("APROBADO") ? "BAJO" : "MEDIO"}>{p.status}</Badge>, p.status === "PENDIENTE APROBACIÓN" ? <span key="a" className="flex gap-1"><Button variant="ghost" onClick={() => decide(p.id, "APROBADO (sin ejecución)")}>Aprobar</Button><Button variant="danger" onClick={() => decide(p.id, "RECHAZADO")}>Rechazar</Button></span> : "—"])} />
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
