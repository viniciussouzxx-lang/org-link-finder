import { useMemo, useRef, useState } from "react";
import { unzipSync } from "fflate";
import { useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, FileArchive, FolderOpen, FolderUp, Loader2, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { fetchWithAuth } from "@/lib/authFetch";
import { useUnits } from "@/hooks/useUnits";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { classify, matchFolder, type Categoria, type Match, type UnitRef } from "@/lib/docImport";

const FN_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/documents`;
const CAT_LABEL: Record<Categoria, string> = { contrato: "Contratos", alvara: "Alvarás", avcb: "AVCB", planta: "Plantas", outros: "Outros" };
const IGNORE = /(^|\/)(\.|__MACOSX\/|desktop\.ini$|thumbs\.db$)/i;

type Entry = { rel: string; name: string; size: number; blob: Blob; categoria: Categoria };
type Group = { folder: string; match: Match; unitId: string | null; skip: boolean; files: Entry[] };
type ReportRow = { file: string; unidade: string; status: "importado" | "renomeado" | "duplicado" | "pendente" | "erro"; detail?: string };

const call = async (body: Record<string, unknown>) => {
  const res = await fetchWithAuth(FN_URL, { method: "POST", body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error || `Falha (${res.status})`);
  return data;
};

const stripCommon = (paths: string[][]) => {
  let k = 0;
  while (paths.length && paths.every((p) => p.length > k + 2 && p[k] === paths[0][k])) k++;
  return k;
};

export const DocumentsBulkImport = () => {
  const { data: rawUnits = [] } = useUnits();
  const units: UnitRef[] = useMemo(() => rawUnits.map((u) => ({ id: u.id, codigo: u.codigo, cidade: u.cidade, estado: u.estado })), [rawUnits]);
  const qc = useQueryClient();
  const zipRef = useRef<HTMLInputElement>(null);
  const dirRef = useRef<HTMLInputElement>(null);
  const [groups, setGroups] = useState<Group[]>([]);
  const [rootFiles, setRootFiles] = useState<string[]>([]);
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [report, setReport] = useState<ReportRow[] | null>(null);

  const build = (items: { path: string; size: number; blob: Blob }[]) => {
    const valid = items.filter((i) => !IGNORE.test(i.path) && i.size > 0);
    const parts = valid.map((i) => i.path.split("/").filter(Boolean));
    const k = stripCommon(parts);
    const map = new Map<string, Entry[]>();
    const loose: string[] = [];
    valid.forEach((it, idx) => {
      const p = parts[idx].slice(k);
      if (p.length < 2) { loose.push(p.join("/")); return; }
      const folder = p[0];
      const rel = p.slice(1).join("/");
      const e = { rel, name: p[p.length - 1], size: it.size, blob: it.blob, categoria: classify(rel) };
      map.set(folder, [...(map.get(folder) ?? []), e]);
    });
    setGroups([...map.entries()].sort().map(([folder, files]) => {
      const match = matchFolder(folder, units);
      return { folder, match, files, skip: false, unitId: match.kind === "exata" || match.kind === "aproximada" ? match.candidates[0].id : null };
    }));
    setRootFiles(loose);
    setReport(null);
  };

  const onZip = async (f?: File) => {
    if (!f) return;
    try {
      const z = unzipSync(new Uint8Array(await f.arrayBuffer()));
      build(Object.entries(z).filter(([p]) => !p.endsWith("/")).map(([path, data]) => ({ path, size: data.length, blob: new Blob([data]) })));
    } catch { toast.error("Não foi possível ler o ZIP"); }
  };
  const onDir = (list: FileList | null) => {
    if (!list?.length) return;
    build(Array.from(list).map((f) => ({ path: (f as File & { webkitRelativePath: string }).webkitRelativePath || f.name, size: f.size, blob: f })));
  };

  const unitLabel = (id: string | null) => { const u = units.find((x) => x.id === id); return u ? `${u.cidade}/${u.estado} (${u.codigo})` : "—"; };
  const pending = groups.filter((g) => !g.skip && !g.unitId);
  const toImport = groups.filter((g) => !g.skip && g.unitId);
  const total = toImport.reduce((n, g) => n + g.files.length, 0);
  const upd = (i: number, patch: Partial<Group>) => setGroups((gs) => gs.map((g, j) => (j === i ? { ...g, ...patch } : g)));

  const run = async () => {
    if (pending.length) return toast.error("Confirme a unidade de todas as pastas ou marque-as para ignorar.");
    if (!confirm(`Importar ${total} arquivo(s) para ${toImport.length} unidade(s)? Nenhum arquivo existente será sobrescrito.`)) return;
    setRunning(true); setProgress(0);
    const rows: ReportRow[] = [];
    groups.filter((g) => g.skip || !g.unitId).forEach((g) => g.files.forEach((f) => rows.push({ file: `${g.folder}/${f.rel}`, unidade: "—", status: "pendente", detail: "Pasta ignorada" })));
    rootFiles.forEach((f) => rows.push({ file: f, unidade: "—", status: "pendente", detail: "Arquivo fora de pasta de unidade" }));
    let done = 0;
    for (const g of toImport) {
      const u = units.find((x) => x.id === g.unitId)!;
      for (const f of g.files) {
        const label = `${u.cidade}/${u.estado}`;
        try {
          const r = await call({ action: "import-upload-url", cidade: u.cidade, categoria: f.categoria, filename: f.name, size: f.size });
          if (r.status === "duplicado") rows.push({ file: `${g.folder}/${f.rel}`, unidade: label, status: "duplicado", detail: r.path });
          else {
            const { error } = await supabase.storage.from("documentos").uploadToSignedUrl(r.path, r.token, f.blob);
            if (error) throw error;
            const v = await call({ action: "verify", path: r.path });
            if (!v.exists || v.size !== f.size) throw new Error("Arquivo não confirmado no armazenamento");
            rows.push({ file: `${g.folder}/${f.rel}`, unidade: label, status: r.status === "renomeado" ? "renomeado" : "importado", detail: `${CAT_LABEL[f.categoria]} · ${r.path}` });
          }
        } catch (e) {
          rows.push({ file: `${g.folder}/${f.rel}`, unidade: label, status: "erro", detail: (e as Error).message });
        }
        setProgress(Math.round((++done / total) * 100));
      }
    }
    setReport(rows); setRunning(false);
    qc.invalidateQueries({ queryKey: ["city-docs"] });
    toast.success("Importação finalizada — veja o relatório");
  };

  const count = (s: ReportRow["status"]) => report?.filter((r) => r.status === s).length ?? 0;
  const kindBadge: Record<Match["kind"], string> = { exata: "Exata", aproximada: "Aproximada", ambigua: "Confirmar", nenhuma: "Sem correspondência" };

  return (
    <section className="rounded-xl border border-border bg-card p-5 space-y-4">
      <div className="flex items-start gap-3">
        <FolderUp className="h-5 w-5 text-primary mt-0.5" />
        <div>
          <h3 className="font-semibold text-foreground">Importar Documentos das Unidades</h3>
          <p className="text-xs text-muted-foreground">
            Baixe a pasta "Documentos Unidades" do Google Drive (Fazer download → ZIP) e envie aqui o ZIP ou a pasta. Cada subpasta deve ter o nome da cidade (pode incluir estado ou código). Os arquivos ficam privados e nunca são sobrescritos.
          </p>
        </div>
      </div>
      <input ref={zipRef} type="file" accept=".zip" hidden onChange={(e) => { onZip(e.target.files?.[0]); e.target.value = ""; }} />
      <input ref={dirRef} type="file" hidden multiple {...({ webkitdirectory: "", directory: "" } as Record<string, string>)} onChange={(e) => { onDir(e.target.files); e.target.value = ""; }} />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <Button variant="outline" disabled={running} onClick={() => zipRef.current?.click()}><FileArchive className="mr-2 h-4 w-4" /> Selecionar ZIP</Button>
        <Button variant="outline" disabled={running} onClick={() => dirRef.current?.click()}><FolderOpen className="mr-2 h-4 w-4" /> Selecionar pasta</Button>
      </div>

      {groups.length > 0 && !report && (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2 text-xs">
            <Badge variant="secondary">{groups.length} pastas</Badge>
            <Badge variant="secondary">{total} arquivos a importar</Badge>
            {pending.length > 0 && <Badge variant="destructive">{pending.length} aguardando confirmação</Badge>}
            {rootFiles.length > 0 && <Badge variant="outline">{rootFiles.length} fora de pasta</Badge>}
          </div>
          <div className="max-h-[420px] overflow-auto rounded-lg border border-border">
            <table className="w-full text-xs">
              <thead className="sticky top-0 bg-muted text-foreground">
                <tr><th className="p-2 text-left">Pasta</th><th className="p-2 text-left">Associação</th><th className="p-2 text-left">Unidade</th><th className="p-2 text-left">Arquivos</th><th className="p-2">Ignorar</th></tr>
              </thead>
              <tbody>
                {groups.map((g, i) => {
                  const options = g.match.candidates.length > 1 ? g.match.candidates : units;
                  const cats = g.files.reduce<Record<string, number>>((a, f) => ({ ...a, [f.categoria]: (a[f.categoria] ?? 0) + 1 }), {});
                  return (
                    <tr key={g.folder} className="border-t border-border align-top">
                      <td className="p-2 font-medium text-foreground">{g.folder}</td>
                      <td className="p-2">
                        <Badge variant={g.match.kind === "exata" ? "secondary" : g.match.kind === "aproximada" ? "outline" : "destructive"}>{kindBadge[g.match.kind]}</Badge>
                        {g.match.note && <p className="text-[11px] text-muted-foreground mt-1">{g.match.note}</p>}
                      </td>
                      <td className="p-2">
                        <select
                          className="w-full max-w-[220px] rounded-md border border-border bg-background px-2 py-1 text-foreground"
                          value={g.unitId ?? ""}
                          disabled={g.skip}
                          onChange={(e) => upd(i, { unitId: e.target.value || null })}
                        >
                          <option value="">Selecione…</option>
                          {options.map((u) => <option key={u.id} value={u.id}>{unitLabel(u.id)}</option>)}
                        </select>
                      </td>
                      <td className="p-2 text-muted-foreground">
                        {g.files.length} · {Object.entries(cats).map(([c, n]) => `${CAT_LABEL[c as Categoria]} ${n}`).join(", ")}
                      </td>
                      <td className="p-2 text-center"><input type="checkbox" checked={g.skip} onChange={(e) => upd(i, { skip: e.target.checked })} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {running && <Progress value={progress} />}
          <Button className="w-full" disabled={running || !total || pending.length > 0} onClick={run}>
            {running ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle2 className="mr-2 h-4 w-4" />}
            Confirmar e importar {total} arquivo(s)
          </Button>
        </div>
      )}

      {report && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center">
            {(["importado", "renomeado", "duplicado", "pendente", "erro"] as const).map((s) => (
              <div key={s} className="rounded-lg border border-border p-2">
                <p className="text-lg font-bold text-foreground">{count(s)}</p>
                <p className="text-[11px] capitalize text-muted-foreground">{s === "renomeado" ? "importados c/ novo nome" : s + "s"}</p>
              </div>
            ))}
          </div>
          <div className="max-h-[360px] overflow-auto rounded-lg border border-border">
            <table className="w-full text-xs">
              <thead className="sticky top-0 bg-muted text-foreground"><tr><th className="p-2 text-left">Arquivo</th><th className="p-2 text-left">Unidade</th><th className="p-2 text-left">Status</th><th className="p-2 text-left">Detalhe</th></tr></thead>
              <tbody>
                {report.map((r, i) => (
                  <tr key={i} className="border-t border-border">
                    <td className="p-2 text-foreground break-all">{r.file}</td>
                    <td className="p-2 text-muted-foreground">{r.unidade}</td>
                    <td className="p-2">{r.status === "erro" ? <span className="inline-flex items-center gap-1 text-destructive"><AlertTriangle className="h-3 w-3" />erro</span> : r.status}</td>
                    <td className="p-2 text-muted-foreground break-all">{r.detail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Button variant="outline" onClick={() => { setGroups([]); setReport(null); }}>Nova importação</Button>
        </div>
      )}
    </section>
  );
};
