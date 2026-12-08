import { useMemo, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Download, FileCheck, FileText, FolderOpen, Layers, Loader2, Search, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { fetchWithAuth } from "@/lib/authFetch";
import { useAdmin } from "@/hooks/useAdmin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const FN_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/documents`;

type DocFile = { name: string; path: string; size: number; updated_at: string };

const CATEGORIAS = [
  { key: "contrato", label: "Contrato de Locação & Aditivos", icon: FileText, iconClass: "bg-home-orange-soft text-home-orange-strong" },
  { key: "alvara", label: "Alvará & Licenças Municipais", icon: FileCheck, iconClass: "bg-home-green-soft text-home-green-strong" },
  { key: "avcb", label: "AVCB / Auto de Vistoria de Bombeiros", icon: FileCheck, iconClass: "bg-home-orange-soft text-home-orange-strong" },
  { key: "planta", label: "Planta Baixa & Mapa de Salas", icon: Layers, iconClass: "bg-home-purple-soft text-home-purple-strong" },
  { key: "outros", label: "Outros Documentos", icon: FolderOpen, iconClass: "bg-home-blue-soft text-avp-blue" },
];

const call = async (body: Record<string, unknown>) => {
  const res = await fetchWithAuth(FN_URL, { method: "POST", body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error || "Falha na operação");
  return data;
};

const formatSize = (b: number) =>
  b > 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`;

export const CityDocuments = ({ cidade }: { cidade: string }) => {
  const { isAdmin } = useAdmin();
  const qc = useQueryClient();
  const [busy, setBusy] = useState<string | null>(null);
  const inputs = useRef<Record<string, HTMLInputElement | null>>({});

  const { data, isLoading } = useQuery({
    queryKey: ["city-docs", cidade],
    queryFn: async () => (await call({ action: "list", cidade })).files as Record<string, DocFile[]>,
  });

  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string>("todas");
  const all = useMemo(() => Object.values(data ?? {}).flat(), [data]);
  const totalSize = all.reduce((n, f) => n + (f.size || 0), 0);
  const nq = q.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  const filterFiles = (fs: DocFile[]) =>
    nq ? fs.filter((f) => f.name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().includes(nq)) : fs;

  const download = async (f: DocFile) => {
    setBusy(f.path);
    try {
      const { url } = await call({ action: "download", path: f.path });
      const a = document.createElement("a");
      a.href = url;
      a.download = f.name;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const upload = async (cat: string, files: FileList | null) => {
    if (!files?.length) return;
    setBusy(cat);
    try {
      for (const file of Array.from(files)) {
        const r = await call({ action: "import-upload-url", cidade, categoria: cat, filename: file.name, size: file.size });
        if (r.status === "duplicado") { toast.info(`"${file.name}" já existe`); continue; }
        const { path, token } = r;
        const { error } = await supabase.storage.from("documentos").uploadToSignedUrl(path, token, file);
        if (error) throw error;
      }
      toast.success("Documento enviado");
      qc.invalidateQueries({ queryKey: ["city-docs", cidade] });
    } catch (e) {
      toast.error((e as Error).message || "Falha no envio");
    } finally {
      setBusy(null);
    }
  };

  const remove = async (f: DocFile) => {
    if (!confirm(`Excluir "${f.name}"?`)) return;
    setBusy(f.path);
    try {
      await call({ action: "delete", path: f.path });
      qc.invalidateQueries({ queryKey: ["city-docs", cidade] });
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-3">
    <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Pesquisar documento pelo nome" className="pl-9" />
      </div>
      <p className="text-xs text-muted-foreground shrink-0">
        {all.length} documento{all.length === 1 ? "" : "s"} · {totalSize ? formatSize(totalSize) : "0 KB"}
      </p>
    </div>
    <div className="flex flex-wrap gap-1.5">
      {[{ key: "todas", label: "Todas" }, ...CATEGORIAS].map((c) => {
        const n = c.key === "todas" ? all.length : (data?.[c.key] ?? []).length;
        return (
          <Button key={c.key} size="sm" variant={cat === c.key ? "default" : "outline"} className="h-7 text-xs" onClick={() => setCat(c.key)}>
            {c.key === "todas" ? "Todas" : ({ contrato: "Contratos", alvara: "Alvarás", avcb: "AVCB", planta: "Plantas", outros: "Outros" } as Record<string, string>)[c.key]} ({n})
          </Button>
        );
      })}
    </div>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {CATEGORIAS.filter((c) => cat === "todas" || c.key === cat).map(({ key, label, icon: Icon, iconClass }) => {
        const files = filterFiles(data?.[key] ?? []);
        return (
          <div key={key} className="p-4 rounded-xl border border-border bg-card space-y-3">
            <div className="flex items-center gap-3">
              <div className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${iconClass}`}>
                <Icon className="h-5 w-5" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-foreground">{label}</p>
                <p className="text-[11px] text-muted-foreground">
                  {(data?.[key] ?? []).length} arquivo(s) · {(() => { const t = (data?.[key] ?? []).reduce((n, f) => n + (f.size || 0), 0); return t ? formatSize(t) : "0 KB"; })()}
                </p>
              </div>
              {isAdmin && (
                <>
                  <input
                    type="file"
                    multiple
                    hidden
                    ref={(el) => (inputs.current[key] = el)}
                    onChange={(e) => { upload(key, e.target.files); e.target.value = ""; }}
                  />
                  <Button size="sm" variant="outline" disabled={busy === key} onClick={() => inputs.current[key]?.click()}>
                    {busy === key ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                  </Button>
                </>
              )}
            </div>
            {isLoading ? (
              <p className="text-xs text-muted-foreground">Carregando...</p>
            ) : files.length === 0 ? (
              <p className="text-xs text-muted-foreground">{nq ? "Nenhum documento encontrado." : "Nenhum documento disponível."}</p>
            ) : (
              <ul className="space-y-1.5">
                {files.map((f) => (
                  <li key={f.path} className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => download(f)}
                      disabled={busy === f.path}
                      title={`Baixar ${f.name}`}
                      className="group flex flex-1 min-w-0 items-center justify-between gap-2 rounded-lg border border-border px-3 py-2 text-left hover:bg-muted/40 hover:border-primary/50 transition-colors"
                    >
                      <span className="truncate text-xs font-medium text-foreground group-hover:text-primary">{f.name}</span>
                      <span className="flex items-center gap-2 shrink-0 text-[11px] text-muted-foreground">
                        {f.size ? formatSize(f.size) : ""}
                        {busy === f.path ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4 group-hover:text-primary" />}
                      </span>
                    </button>
                    {isAdmin && (
                      <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => remove(f)} aria-label="Excluir">
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      })}
    </div>
    </div>
  );
};
