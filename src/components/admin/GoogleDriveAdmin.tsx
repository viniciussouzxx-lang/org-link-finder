import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Cloud, FolderSync, Loader2, RefreshCw, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useUnits } from "@/hooks/useUnits";
import { callDriveDocuments, DriveFolderAssociation } from "@/lib/googleDriveDocuments";
import { toast } from "sonner";

const MATCH_LABELS = {
  manual: "Associação manual",
  automatic: "Associação automática",
  ambiguous: "Associação ambígua",
  unmatched: "Sem associação",
};

export const GoogleDriveAdmin = () => {
  const queryClient = useQueryClient();
  const { data: units = [] } = useUnits();
  const [busyFolder, setBusyFolder] = useState<string | null>(null);
  const [diagnosing, setDiagnosing] = useState(false);
  const [diagnostic, setDiagnostic] = useState<{ rootName: string; folderCount: number; checkedAt: string } | null>(null);

  const foldersQuery = useQuery({
    queryKey: ["drive-folder-associations"],
    retry: false,
    queryFn: () => callDriveDocuments<{ folders: DriveFolderAssociation[]; total: number }>({ action: "list-folders" }),
  });

  const diagnose = async () => {
    setDiagnosing(true);
    try {
      const result = await callDriveDocuments<{ rootName: string; folderCount: number; checkedAt: string }>({ action: "diagnose" });
      setDiagnostic(result);
      toast.success(`Conexão confirmada: ${result.folderCount} pastas de unidades encontradas.`);
    } catch (error) {
      setDiagnostic(null);
      toast.error(error instanceof Error ? error.message : "Falha no teste de conexão.");
    } finally {
      setDiagnosing(false);
    }
  };

  const associate = async (folderId: string, value: string) => {
    setBusyFolder(folderId);
    try {
      if (value === "__auto") {
        await callDriveDocuments({ action: "delete-mapping", folderId });
        toast.success("Associação manual removida. A correspondência automática será usada.");
      } else {
        await callDriveDocuments({ action: "save-mapping", folderId, unitId: value });
        toast.success("Pasta associada à unidade selecionada.");
      }
      await queryClient.invalidateQueries({ queryKey: ["drive-folder-associations"] });
      await queryClient.invalidateQueries({ queryKey: ["drive-documents"] });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível salvar a associação.");
    } finally {
      setBusyFolder(null);
    }
  };

  return (
    <section className="rounded-lg border bg-card p-6 space-y-5">
      <div className="flex items-start gap-3">
        <Cloud className="h-5 w-5 text-primary mt-0.5" />
        <div className="flex-1">
          <h2 className="font-semibold text-lg">Google Drive — Documentos das Unidades</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Teste a conta de serviço e associe manualmente pastas divergentes ou ambíguas. Nenhum arquivo é copiado ou tornado público.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" onClick={diagnose} disabled={diagnosing}>
          {diagnosing ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
          Testar conexão com o Drive
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => foldersQuery.refetch()}
          disabled={foldersQuery.isFetching}
        >
          <RefreshCw className={`h-4 w-4 ${foldersQuery.isFetching ? "animate-spin" : ""}`} />
          Atualizar pastas
        </Button>
      </div>

      {diagnostic && (
        <div className="flex items-start gap-2 rounded-lg border border-border bg-home-green-soft p-3 text-sm text-home-green-strong">
          <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0" />
          <span>
            Conexão ativa com <strong>{diagnostic.rootName}</strong>: {diagnostic.folderCount} pastas encontradas.
          </span>
        </div>
      )}

      {foldersQuery.isLoading ? (
        <div className="flex items-center justify-center gap-2 py-8 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" /> Lendo as subpastas da pasta principal...
        </div>
      ) : foldersQuery.isError ? (
        <p className="text-sm text-destructive">
          {foldersQuery.error instanceof Error ? foldersQuery.error.message : "Falha ao listar as pastas."}
        </p>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <FolderSync className="h-4 w-4" />
            {foldersQuery.data?.total ?? 0} pastas na pasta principal
          </div>
          <ScrollArea className="h-[430px] rounded-md border">
            <ul className="divide-y divide-border">
              {foldersQuery.data?.folders.map((folder) => {
                const selectedUnit = units.find((unit) => unit.id === folder.unitId);
                return (
                  <li key={folder.id} className="p-3 space-y-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-medium text-foreground">{folder.name}</span>
                      <Badge variant={folder.matchType === "ambiguous" || folder.matchType === "unmatched" ? "destructive" : "secondary"} className="text-[10px]">
                        {MATCH_LABELS[folder.matchType]}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      <Select
                        value={folder.matchType === "manual" ? folder.unitId ?? "__auto" : "__auto"}
                        onValueChange={(value) => associate(folder.id, value)}
                        disabled={busyFolder === folder.id}
                      >
                        <SelectTrigger className="h-9 text-xs">
                          <SelectValue placeholder="Escolher unidade manualmente" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="__auto">
                            {folder.matchType === "automatic" && selectedUnit
                              ? `Automática: ${selectedUnit.cidade} - ${selectedUnit.estado} (${selectedUnit.codigo})`
                              : "Usar correspondência automática"}
                          </SelectItem>
                          {units.map((unit) => (
                            <SelectItem key={unit.id} value={unit.id}>
                              {unit.cidade} - {unit.estado} ({unit.codigo})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {busyFolder === folder.id && <Loader2 className="h-4 w-4 animate-spin text-primary shrink-0" />}
                    </div>
                    {folder.matchType === "automatic" && selectedUnit && (
                      <p className="text-[11px] text-muted-foreground">
                        Associada a {selectedUnit.cidade} - {selectedUnit.estado} ({selectedUnit.codigo}).
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>
          </ScrollArea>
        </div>
      )}
    </section>
  );
};
