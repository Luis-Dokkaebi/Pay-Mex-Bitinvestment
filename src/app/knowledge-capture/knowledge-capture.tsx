"use client";

import { useEffect, useState } from "react";
import { canValidate, eligibleForTraining, KNOWLEDGE_CATEGORIES, KNOWLEDGE_STATUSES, knowledgeRecordSchema, nextVersion, type KnowledgeRecord, type KnowledgeRecordInput } from "@/lib/governance";
import { Badge, Button, Callout, Card, DataTable, EmptyState, SelectField, TextField } from "@/components/ui";
import { useApp } from "@/components/providers";

const STORE_KEY = "pmx.knowledge.v1";

const INTERVIEW: { category: (typeof KNOWLEDGE_CATEGORIES)[number]; prompts: string[] }[] = [
  { category: "Sector / función comprobable", prompts: ["¿En qué sectores y funciones has trabajado que puedan comprobarse con documentos o referencias?", "¿Qué evidencia autorizas a registrar?"] },
  { category: "Problema recurrente", prompts: ["¿Qué problema ves repetirse en distintas empresas?", "¿Cómo lo detectas temprano?"] },
  { category: "Caso concreto", prompts: ["Describe un caso con contexto, decisión y resultado verificable.", "¿Qué parte es confidencial?"] },
  { category: "Variable / criterio de decisión", prompts: ["¿Qué variables miras primero al decidir?", "¿Qué umbrales usas y por qué?"] },
  { category: "Regla", prompts: ["Enuncia la regla como: SI … ENTONCES …", "¿Cuándo deja de aplicar?"] },
  { category: "Excepción", prompts: ["¿Qué excepciones rompen la regla?", "¿Quién debe aprobar una excepción?"] },
  { category: "Señal de alerta", prompts: ["¿Qué señal te hace detener un proceso?", "¿Con qué frecuencia aparece un falso positivo?"] },
  { category: "Tarea automatizable", prompts: ["¿Qué tareas son repetitivas y verificables?", "¿Qué datos necesita la automatización?"] },
  { category: "Tarea que requiere juicio humano", prompts: ["¿Qué decisiones nunca deberían automatizarse?", "¿Por qué?"] },
];

const today = () => new Date().toISOString().slice(0, 10);
const EMPTY: KnowledgeRecordInput = { title: "", category: "Problema recurrente", content: "", source: "", author: "", date: today(), status: "capturado", confidentiality: "interna", usageRights: "pendiente de autorización", permissions: "equipo núcleo" };

export function KnowledgeCapture() {
  const { log } = useApp();
  const [records, setRecords] = useState<KnowledgeRecord[]>([]);
  const [draft, setDraft] = useState<KnowledgeRecordInput>(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [reviewer, setReviewer] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>("todos");
  const [step, setStep] = useState(0);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORE_KEY);
      if (raw) setRecords(JSON.parse(raw) as KnowledgeRecord[]);
    } catch { /* ignore corrupted storage */ }
  }, []);
  const persist = (next: KnowledgeRecord[]) => {
    setRecords(next);
    try { window.localStorage.setItem(STORE_KEY, JSON.stringify(next)); } catch { setMsg("No se pudo persistir en el navegador."); }
  };

  const set = <K extends keyof KnowledgeRecordInput>(k: K) => (v: KnowledgeRecordInput[K]) => setDraft((d) => ({ ...d, [k]: v }));

  const submit = () => {
    const r = knowledgeRecordSchema.safeParse({ ...draft, status: draft.status === "validado" ? "pendiente" : draft.status });
    if (!r.success) {
      const e: Record<string, string> = {};
      r.error.issues.forEach((i) => { e[String(i.path[0])] = i.message; });
      setErrors(e);
      return;
    }
    setErrors({});
    const rec: KnowledgeRecord = { ...r.data, id: `KN-${String(records.length + 1).padStart(4, "0")}`, version: 1, history: [{ version: 1, status: r.data.status, at: new Date().toISOString(), by: r.data.author }] };
    persist([rec, ...records]);
    log({ module: "Knowledge", actor: r.data.author, action: "REGISTRO CAPTURADO", detail: `${rec.id} · ${rec.category} · ${rec.confidentiality}` });
    setDraft({ ...EMPTY, author: r.data.author, date: today() });
    setMsg(draft.status === "validado" ? "El estado 'validado' solo lo asigna Gerardo; el registro quedó como 'pendiente'." : null);
  };

  const transition = (rec: KnowledgeRecord, status: KnowledgeRecord["status"]) => {
    const by = reviewer.trim() || "usuario-demo";
    if (status === "validado") {
      const check = canValidate(rec, by);
      if (!check.ok) { setMsg(check.reason ?? "No permitido."); log({ module: "Knowledge", actor: by, action: "VALIDACIÓN RECHAZADA", detail: `${rec.id}: ${check.reason}` }); return; }
    }
    setMsg(null);
    persist(records.map((r) => (r.id === rec.id ? nextVersion(r, status, by, new Date().toISOString()) : r)));
    log({ module: "Knowledge", actor: by, action: `ESTADO → ${status.toUpperCase()}`, detail: `${rec.id} v${rec.version + 1}` });
  };

  const setRights = (rec: KnowledgeRecord, usageRights: KnowledgeRecord["usageRights"]) => {
    persist(records.map((r) => (r.id === rec.id ? { ...r, usageRights } : r)));
    log({ module: "Knowledge", actor: reviewer.trim() || "usuario-demo", action: "DERECHOS DE USO", detail: `${rec.id} → ${usageRights}` });
  };

  const visible = records.filter((r) => filter === "todos" || r.status === filter);
  const q = INTERVIEW[step];

  return (
    <div className="space-y-4">
      <div className="grid gap-4 xl:grid-cols-[1fr_1.3fr]">
        <Card title={`Entrevista guiada · ${step + 1}/${INTERVIEW.length}`} actions={<div className="flex gap-1"><Button variant="ghost" disabled={step === 0} onClick={() => setStep((s) => s - 1)}>←</Button><Button variant="ghost" disabled={step === INTERVIEW.length - 1} onClick={() => setStep((s) => s + 1)}>→</Button></div>}>
          <div className="mb-2"><Badge tone="TARGET">{q.category}</Badge></div>
          <ul className="space-y-2 text-sm text-ink/90">{q.prompts.map((p) => <li key={p} className="rounded border border-line bg-navy-850 p-2">{p}</li>)}</ul>
          <div className="mt-3"><Button variant="ghost" onClick={() => setDraft((d) => ({ ...d, category: q.category }))}>Usar esta categoría en la ficha</Button></div>
        </Card>
        <Card title="Nueva ficha de conocimiento">
          <div className="grid gap-2 md:grid-cols-2">
            <TextField id="kn-title" label="Título" value={draft.title} onChange={set("title")} error={errors.title} />
            <SelectField id="kn-cat" label="Categoría" value={draft.category} options={KNOWLEDGE_CATEGORIES} onChange={set("category")} />
            <div className="md:col-span-2"><TextField id="kn-content" label="Contenido" value={draft.content} onChange={set("content")} multiline error={errors.content} /></div>
            <TextField id="kn-src" label="Fuente (entrevista, documento…)" value={draft.source} onChange={set("source")} error={errors.source} />
            <TextField id="kn-author" label="Autor de la captura" value={draft.author} onChange={set("author")} error={errors.author} />
            <TextField id="kn-date" type="date" label="Fecha" value={draft.date} onChange={set("date")} error={errors.date} />
            <SelectField id="kn-status" label="Estado inicial" value={draft.status} options={KNOWLEDGE_STATUSES} onChange={set("status")} />
            <SelectField id="kn-conf" label="Confidencialidad" value={draft.confidentiality} options={["pública", "interna", "confidencial"] as const} onChange={set("confidentiality")} />
            <SelectField id="kn-rights" label="Derechos de uso" value={draft.usageRights} options={["autorizado", "pendiente de autorización", "no autorizado"] as const} onChange={set("usageRights")} />
            <SelectField id="kn-perm" label="Permisos" value={draft.permissions} options={["solo Gerardo", "equipo núcleo", "organización"] as const} onChange={set("permissions")} />
          </div>
          <div className="mt-3"><Button onClick={submit}>Registrar ficha</Button></div>
        </Card>
      </div>

      <Card title={`Base de conocimiento versionada (${records.length})`} actions={<SelectField id="kn-filter" label="" value={filter} options={["todos", ...KNOWLEDGE_STATUSES]} onChange={setFilter} />}>
        <div className="mb-3 max-w-sm"><TextField id="kn-rev" label="Revisor (para validar debe ser “Gerardo Martínez Gil”)" value={reviewer} onChange={setReviewer} /></div>
        {msg && <div className="mb-3"><Callout tone="warn">{msg}</Callout></div>}
        {visible.length === 0 ? <EmptyState title="Sin registros">Inicia la entrevista y registra la primera ficha.</EmptyState> : (
          <DataTable head={["ID", "Título", "Categoría", "Fuente / autor / fecha", "Estado", "v", "Derechos", "Entrenamiento", "Acciones"]} rows={visible.map((r) => [
            <span key="i" className="num">{r.id}</span>, r.title, r.category, `${r.source} · ${r.author} · ${r.date}`,
            <Badge key="s" tone={r.status === "validado" ? "VERIFIED" : r.status === "obsoleto" ? "ALTO" : "HYPOTHESIS"}>{r.status}</Badge>,
            <span key="v" className="num">{r.version}</span>,
            <select key="d" aria-label={`Derechos de uso ${r.id}`} className="rounded border border-line bg-navy-950 px-1 py-0.5 text-[11px]" value={r.usageRights} onChange={(e) => setRights(r, e.target.value as KnowledgeRecord["usageRights"])}><option>autorizado</option><option>pendiente de autorización</option><option>no autorizado</option></select>,
            eligibleForTraining(r) ? <Badge key="t" tone="VERIFIED">ELEGIBLE</Badge> : <Badge key="t" tone="ALTO">NO</Badge>,
            <span key="a" className="flex flex-wrap gap-1">
              {r.status !== "pendiente" && r.status !== "validado" && <Button variant="ghost" onClick={() => transition(r, "pendiente")}>A revisión</Button>}
              {r.status !== "validado" && <Button variant="ghost" onClick={() => transition(r, "validado")}>Validar</Button>}
              {r.status !== "obsoleto" && <Button variant="danger" onClick={() => transition(r, "obsoleto")}>Obsoleto</Button>}
            </span>,
          ])} />
        )}
        <p className="mt-2 text-[10px] text-muted">Almacenamiento: navegador local en este build. Persistencia cifrada server-side: pendiente.</p>
      </Card>
    </div>
  );
}
