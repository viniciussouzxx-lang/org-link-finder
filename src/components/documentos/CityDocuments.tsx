import { useMemo, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Download, FileCheck, FileText, HardDrive, Layers, Loader2, RefreshCw, Search, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { fetchWithAuth } from "@/lib/authFetch";
import { useAdmin } from "@/hooks/useAdmin";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DOCUMENT_CATEGORIES, documentCategoryLabel } from "@/lib/documentCategories";
import { DriveDocuments } from "@/components/documentos/DriveDocuments";

const FN_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/documents`;

type DocFile = { name: string; path: string; size: number; updated_at: string; categoria?: string };

const CATEGORY_ICONS = {
  contrato: FileText,
  alvara: FileCheck,
  avcb: FileCheck,
  clcb: FileCheck,
  planta: Layers,
  iptu: FileText,
  cnpj: FileText,
  mapa_risco: Layers,
  outros: FileText,
};

const call = async (body: Record<string, unknown>) => {
  const res = await fetchWithAuth(FN_URL, { method: "POST", body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error || "Falha na operação");
  return data;
};

const formatSize = (bytes: number) => {
  if (!bytes) return "—";
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
};

const formatDate = (value: string) => {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString("pt-BR");
};

const normalizeSearch = (value: string) =>
  value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR").trim();

export const CityDocuments = ({ cidade, unitId }: { cidade: string; unitId: string }) => {
  const { isAdmin } = useAdmin();
  const qc = useQueryClient();
  const [busy, setBusy] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [categoria, setCategoria] = useState("");
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const inputs = useRef<Record<string, HTMLInputElement | null>>({});

  const { data, isLoading } = useQuery({
    queryKey: ["city-docs", cidade],
    queryFn: async () => (await call({ action: "list", cidade })).files as Record<string, DocFile[]>,
  });

  const storageFiles = useMemo(() => Object.entries(data ?? {}).flatMap(([key, files]) =>
    files.map((file) => ({ ...file, categoria: key }))
  ), [data]);
  const storageTotalSize = storageFiles.reduce((total, file) => total + (file.size || 0), 0);

  const visibleStorageFiles = useMemo(() => {
    const normalizedSearch = normalizeSearch(search);
    return storageFiles.filter((file) =>
      (!normalizedSearch || normalizeSearch(file.name).includes(normalizedSearch)) &&
      (!categoria || file.categoria === categoria)
    );
  }, [storageFiles, search, categoria]);

  const download = async (file: DocFile) => {
    setBusy(file.path);
    try {
      const { url } = await call({ action: "download", path: file.path });
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = file.name;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const upload = async (cat: string, files: FileList | null) => {
    if (!files?.length) return;
    setBusy(cat);
    try {
      for (const file of Array.from(files)) {
        const result = await call({ action: "import-upload-url", cidade, categoria: cat, filename: file.name, size: file.size });
        if (result.status === "duplicado") {
          toast.info(`"${file.name}" já existe`);
          continue;
        }
        const { path, token } = result;
        const { error } = await supabase.storage.from("documentos").uploadToSignedUrl(path, token, file);
        if (error) throw error;
      }
      toast.success("Documento enviado");
      qc.invalidateQueries({ queryKey: ["city-docs", cidade] });
    } catch (error) {
      toast.error((error as Error).message || "Falha no envio");
    } finally {
      setBusy(null);
    }
  };

  const remove = async (file: DocFile) => {
    if (!confirm(`Excluir "${file.name}"?`)) return;
    setBusy(file.path);
    try {
      await call({ action: "delete", path: file.path });
      qc.invalidateQueries({ queryKey: ["city-docs", cidade] });
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const refresh = async () => {
    setRefreshing(true);
    setRefreshVersion((version) => version + 1);
    await qc.invalidateQueries({ queryKey: ["city-docs", cidade] });
    setTimeout(() => setRefreshing(false), 500);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col lg:flex-row gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Pesquisar por nome do documento..."
            className="pl-9"
          />
        </div>
        <Select value={categoria || "__all"} onValueChange={(value) => setCategoria(value === "__all" ? "" : value)}>
          <SelectTrigger className="lg:w-[230px]">
            <SelectValue placeholder="Todas as categorias" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="__all">Todas as categorias</SelectItem>
            {DOCUMENT_CATEGORIES.map((category) => (
              <SelectItem key={category.key} value={category.key}>{category.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button type="button" variant="outline" onClick={refresh} disabled={refreshing}>
          <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
          Atualizar documentos
        </Button>
      </div>

      <DriveDocuments unitId={unitId} search={search.trim()} categoria={categoria} refreshVersion={refreshVersion} />

      <section className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="flex items-center gap-3 p-4 border-b border-border bg-muted/20">
          <div className="h-10 w-10 rounded-xl bg-home-orange-soft text-home-orange-strong flex items-center justify-center shrink-0">
            <HardDrive className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm font-semibold text-foreground">Armazenamento do site</h3>
              <Badge variant="outline" className="text-[10px]">Origem: Armazenamento</Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">Documentos enviados diretamente para o site.</p>
          </div>
          <p className="text-xs text-muted-foreground shrink-0">
            {storageFiles.length} documento{storageFiles.length === 1 ? "" : "s"} · {storageTotalSize ? formatSize(storageTotalSize) : "0 KB"}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3">
          {DOCUMENT_CATEGORIES.filter((category) => !categoria || category.key === categoria).map(({ key, label }) => {
            const Icon = CATEGORY_ICONS[key];
            const allFiles = data?.[key] ?? [];
            const files = visibleStorageFiles.filter((file) => file.categoria === key);
            const categorySize = allFiles.reduce((total, file) => total + (file.size || 0), 0);
            return (
              <div key={key} className="p-4 rounded-xl border border-border bg-card space-y-3">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-muted flex items-center justify-center shrink-0">
                    <Icon className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-foreground">{label}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {allFiles.length} arquivo(s) · {categorySize ? formatSize(categorySize) : "0 KB"}
                    </p>
                  </div>
                  {isAdmin && (
                    <>
                      <input
                        type="file"
                        multiple
                        hidden
                        ref={(element) => (inputs.current[key] = element)}
                        onChange={(event) => { upload(key, event.target.files); event.target.value = ""; }}
                      />
                      <Button size="sm" variant="outline" disabled={busy === key} onClick={() => inputs.current[key]?.click()} aria-label={`Enviar documento em ${label}`}>
                        {busy === key ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                      </Button>
                    </>
                  )}
                </div>
                {isLoading ? (
                  <p className="text-xs text-muted-foreground">Carregando...</p>
                ) : allFiles.length === 0 ? (
                  <p className="text-xs text-muted-foreground">Nenhum documento disponível.</p>
                ) : files.length === 0 ? (
                  <p className="text-xs text-muted-foreground">Nenhum documento com os filtros atuais.</p>
                ) : (
                  <ul className="space-y-1.5">
                    {files.map((file) => (
                      <li key={file.path} className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => download(file)}
                          disabled={busy === file.path}
                          title={`Baixar ${file.name}`}
                          className="group flex flex-1 min-w-0 items-center justify-between gap-2 rounded-lg border border-border px-3 py-2 text-left hover:bg-muted/40 hover:border-primary/50 transition-colors"
                        >
                          <span className="min-w-0">
                            <span className="block truncate text-xs font-medium text-foreground group-hover:text-primary">{file.name}</span>
                            <span className="text-[10px] text-muted-foreground">
                              Armazenamento • {formatSize(file.size)} • {formatDate(file.updated_at)} • {documentCategoryLabel(key)}
                            </span>
                          </span>
                          {busy === file.path ? <Loader2 className="h-4 w-4 animate-spin shrink-0" /> : <Download className="h-4 w-4 shrink-0 group-hover:text-primary" />}
                        </button>
                        {isAdmin && (
                          <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => remove(file)} aria-label={`Excluir ${file.name}`}>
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
      </section>
    </div>
  );
};
