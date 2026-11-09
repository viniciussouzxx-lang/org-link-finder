import { useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Download, FileCheck, FileText, Layers, Loader2, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { fetchWithAuth } from "@/lib/authFetch";
import { useAdmin } from "@/hooks/useAdmin";
import { Button } from "@/components/ui/button";

const FN_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/documents`;

type DocFile = { name: string; path: string; size: number; updated_at: string };

const CATEGORIAS = [
  { key: "contrato", label: "Contrato de Locação & Aditivos", icon: FileText, iconClass: "bg-home-orange-soft text-home-orange-strong" },
  { key: "alvara", label: "Alvará & Licenças Municipais", icon: FileCheck, iconClass: "bg-home-green-soft text-home-green-strong" },
  { key: "avcb", label: "AVCB / Auto de Vistoria de Bombeiros", icon: FileCheck, iconClass: "bg-home-orange-soft text-home-orange-strong" },
  { key: "planta", label: "Planta Baixa & Mapa de Salas", icon: Layers, iconClass: "bg-home-purple-soft text-home-purple-strong" },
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
        const { path, token } = await call({ action: "upload-url", cidade, categoria: cat, filename: file.name });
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
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {CATEGORIAS.map(({ key, label, icon: Icon, iconClass }) => {
        const files = data?.[key] ?? [];
        return (
          <div key={key} className="p-4 rounded-xl border border-border bg-card space-y-3">
            <div className="flex items-center gap-3">
              <div className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${iconClass}`}>
                <Icon className="h-5 w-5" />
              </div>
              <p className="text-sm font-semibold text-foreground flex-1 min-w-0">{label}</p>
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
              <p className="text-xs text-muted-foreground">Nenhum documento disponível.</p>
            ) : (
              <ul className="space-y-1.5">
                {files.map((f) => (
                  <li key={f.path} className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => download(f)}
                      disabled={busy === f.path}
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
  );
};
