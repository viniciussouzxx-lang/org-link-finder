
import { useEffect, useMemo, useState } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import {
  Download,
  Folder,
  FolderOpen,
  Loader2,
  FileText,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  callDriveDocuments,
  downloadDriveDocument,
  DriveItem,
  DriveListResponse,
} from "@/lib/googleDriveDocuments";
import { documentCategoryLabel } from "@/lib/documentCategories";
import { toast } from "sonner";

const formatSize = (bytes: number) => {
  if (!bytes) return "—";
  if (bytes >= 1024 * 1024) {
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
};

const formatDate = (value: string) => {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("pt-BR");
};

interface Props {
  unitId: string;
  search: string;
  categoria: string;
  refreshVersion: number;
}

export const DriveDocuments = ({
  unitId,
  search,
  categoria,
  refreshVersion,
}: Props) => {
  const [folderId, setFolderId] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [debouncedSearch, setDebouncedSearch] = useState(search);

  useEffect(() => setFolderId(""), [unitId]);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 350);
    return () => clearTimeout(timer);
  }, [search]);

  const query = useInfiniteQuery({
    queryKey: [
      "drive-documents",
      unitId,
      folderId,
      debouncedSearch,
      categoria,
      refreshVersion,
    ],
    initialPageParam: "",
    retry: false,
    queryFn: ({ pageParam }) =>
      callDriveDocuments<DriveListResponse>({
        action: "list",
        unitId,
        folderId: folderId || undefined,
        pageToken: pageParam || undefined,
        pageSize: 25,
        search: debouncedSearch || undefined,
        categoria: categoria || undefined,
        refresh: refreshVersion > 0 && !pageParam,
      }),
    getNextPageParam: (lastPage) =>
      lastPage.nextPageToken ?? undefined,
  });

  const items = useMemo(
    () => query.data?.pages.flatMap((page) => page.items) ?? [],
    [query.data]
  );

  const lastPage = query.data?.pages.at(-1);
  const breadcrumbs = lastPage?.breadcrumbs ?? [];

  const notMapped =
    query.data?.pages[0]?.items.length === 0 &&
    query.data.pages[0]?.rootFolder === null;

  const download = async (item: DriveItem) => {
    setBusyId(item.id);

    try {
      const result = await downloadDriveDocument(
        item.id,
        unitId,
        item.name
      );

      if (!result.size) {
        throw new Error(
          "O arquivo baixado está vazio. Verifique o documento."
        );
      }

      toast.success(`Download de "${result.filename}" iniciado.`);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Falha no download."
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="rounded-xl border border-border bg-card overflow-hidden">
      <div className="flex flex-wrap items-center gap-3 p-4 border-b border-border bg-muted/20">
        <div className="h-10 w-10 rounded-xl bg-home-blue-soft text-home-blue-badge flex items-center justify-center shrink-0">
          <FolderOpen className="h-5 w-5" />
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-semibold text-foreground">
            Armazenamento Unidades
          </h3>

          <p className="text-xs text-muted-foreground mt-0.5">
            Documentos oficiais da unidade.
          </p>
        </div>

        {lastPage?.cachedAt && (
          <span className="text-[11px] text-muted-foreground">
            Atualizado às{" "}
            {new Date(lastPage.cachedAt).toLocaleTimeString(
              "pt-BR",
              {
                hour: "2-digit",
                minute: "2-digit",
              }
            )}
          </span>
        )}
      </div>

      {breadcrumbs.length > 0 && (
        <nav
          aria-label="Caminho da pasta"
          className="flex items-center gap-1 px-4 py-3 border-b border-border overflow-x-auto text-xs"
        >
          {breadcrumbs.map((crumb, index) => (
            <span
              key={crumb.id}
              className="flex items-center gap-1 shrink-0"
            >
              {index > 0 && (
                <span className="text-muted-foreground">/</span>
              )}

              <button
                type="button"
                onClick={() =>
                  setFolderId(
                    crumb.id === lastPage?.rootFolder?.id
                      ? ""
                      : crumb.id
                  )
                }
                disabled={index === breadcrumbs.length - 1}
                className="rounded px-1.5 py-1 text-muted-foreground hover:bg-muted hover:text-foreground disabled:text-foreground disabled:font-medium"
              >
                {crumb.name}
              </button>
            </span>
          ))}
        </nav>
      )}

      {query.isLoading ? (
        <div className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          Carregando documentos...
        </div>
      ) : query.isError ? (
        <div
          className="p-5 text-sm text-destructive"
          role="alert"
        >
          {query.error instanceof Error
            ? query.error.message
            : "Não foi possível carregar os documentos."}
        </div>
      ) : notMapped ? (
        <div className="p-5 text-sm text-muted-foreground">
          Nenhuma pasta foi associada a esta unidade.
          Um administrador pode fazer a associação
          no Painel Administrativo.
        </div>
      ) : items.length === 0 ? (
        <div className="p-5 text-sm text-muted-foreground">
          Nenhum documento encontrado nesta pasta
          com os filtros atuais.
        </div>
      ) : (
        <ul className="divide-y divide-border">
          {items.map((item) =>
            item.kind === "folder" ? (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => setFolderId(item.id)}
                  className="group flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-muted/40 transition-colors"
                >
                  <Folder className="h-5 w-5 shrink-0 text-home-orange-strong group-hover:hidden" />

                  <FolderOpen className="h-5 w-5 shrink-0 text-home-orange-strong hidden group-hover:block" />

                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-foreground">
                      {item.name}
                    </span>

                    <span className="text-[11px] text-muted-foreground">
                      Abrir subpasta
                    </span>
                  </span>

                  <Badge
                    variant="secondary"
                    className="text-[10px]"
                  >
                    Pasta
                  </Badge>
                </button>
              </li>
            ) : (
              <li
                key={item.id}
                className="flex items-center gap-3 px-4 py-3 hover:bg-muted/20 transition-colors"
              >
                <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center shrink-0">
                  <FileText className="h-5 w-5 text-muted-foreground" />
                </div>

                <div className="min-w-0 flex-1">
                  <p
                    className="truncate text-sm font-medium text-foreground"
                    title={item.name}
                  >
                    {item.name}
                  </p>

                  <div className="flex items-center gap-2 mt-1 text-[11px] text-muted-foreground flex-wrap">
                    <span>
                      {documentCategoryLabel(item.category)}
                    </span>
                    <span>•</span>
                    <span>{formatSize(item.size)}</span>
                    <span>•</span>
                    <span>{formatDate(item.modifiedTime)}</span>
                  </div>
                </div>

                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="shrink-0"
                  disabled={busyId === item.id}
                  onClick={() => download(item)}
                  aria-label={`Baixar ${item.name}`}
                >
                  {busyId === item.id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Download className="h-4 w-4" />
                  )}

                  <span className="hidden sm:inline">
                    Baixar
                  </span>
                </Button>
              </li>
            )
          )}
        </ul>
      )}

      {query.hasNextPage && (
        <div className="p-4 border-t border-border text-center">
          <Button
            variant="outline"
            size="sm"
            onClick={() => query.fetchNextPage()}
            disabled={query.isFetchingNextPage}
          >
            {query.isFetchingNextPage && (
              <Loader2 className="h-4 w-4 animate-spin" />
            )}

            Carregar mais documentos
          </Button>
        </div>
      )}
    </section>
  );
};
