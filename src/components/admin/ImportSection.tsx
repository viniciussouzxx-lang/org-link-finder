import { useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Loader2, Upload, FileSpreadsheet, CheckCircle2, X } from "lucide-react";
import { toast } from "@/hooks/use-toast";

interface Props {
  title: string;
  description: string;
  functionName: "import-units" | "import-dashboard" | "import-courses" | "import-rooms";
  expectedColumns: string;
  showAppendOption?: boolean;
  icon?: React.ReactNode;
  extraAction?: React.ReactNode;
}

const readFileAsText = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(reader.error);
    reader.readAsText(file, "utf-8");
  });

const sanitizeCell = (val: unknown, delimiter: string): string => {
  if (val === null || val === undefined) return "";
  return String(val).replace(/[\r\n]+/g, " ").split(delimiter).join(" ").trim();
};

const readSpreadsheet = async (file: File, delimiter: string): Promise<string> => {
  const ext = file.name.toLowerCase().split(".").pop();
  if (ext === "csv" || ext === "txt") return readFileAsText(file);

  const ExcelJS = (await import("exceljs")).default;
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(await file.arrayBuffer());
  const ws = wb.worksheets[0];
  if (!ws) return "";
  const lines: string[] = [];
  ws.eachRow({ includeEmpty: false }, (row) => {
    const values = row.values as unknown[];
    const cells: string[] = [];
    for (let i = 1; i < values.length; i++) {
      const v = values[i];
      if (v && typeof v === "object" && "text" in (v as object)) {
        cells.push(sanitizeCell((v as { text: string }).text, delimiter));
      } else if (v && typeof v === "object" && "result" in (v as object)) {
        cells.push(sanitizeCell((v as { result: unknown }).result, delimiter));
      } else {
        cells.push(sanitizeCell(v, delimiter));
      }
    }
    lines.push(cells.join(delimiter));
  });
  return lines.join("\n");
};

interface PreviewData {
  csvData: string;
  fileName: string;
  headers: string[];
  totalRows: number;
  sampleRows: string[][];
}

const buildPreview = (csvData: string, delimiter: string, fileName: string): PreviewData => {
  const lines = csvData.split("\n").filter((l) => l.trim());
  const headers = (lines[0] ?? "").split(delimiter).map((h) => h.trim());
  const dataLines = lines.slice(1);
  const sampleRows = dataLines.slice(0, 5).map((l) => l.split(delimiter).map((c) => c.trim()));
  return { csvData, fileName, headers, totalRows: dataLines.length, sampleRows };
};

export const ImportSection = ({
  title, description, functionName, expectedColumns, showAppendOption = false, icon, extraAction,
}: Props) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [append, setAppend] = useState(false);
  const [preview, setPreview] = useState<PreviewData | null>(null);

  const delimiter = functionName === "import-courses" ? "|" : ";";

  const runImport = async () => {
    if (!preview) return;
    setBusy(true);
    try {
      const token = localStorage.getItem("avp_auth_token");
      const { data, error } = await supabase.functions.invoke(functionName, {
        body: { csvData: preview.csvData, append },
        headers: { Authorization: `Bearer ${token}` },
      });
      if (error || (data as { error?: string })?.error) {
        throw new Error((data as { error?: string })?.error ?? error?.message ?? "Erro");
      }
      const d = data as { count?: number; changesCount?: number };
      toast({
        title: "Importação concluída",
        description: `${d.count ?? 0} registros importados${
          d.changesCount !== undefined ? ` · ${d.changesCount} alterações detectadas` : ""
        }`,
      });
      setPreview(null);
    } catch (e) {
      toast({
        title: "Erro na importação",
        description: e instanceof Error ? e.message : "Não foi possível importar",
        variant: "destructive",
      });
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const handleFile = async (file: File) => {
    try {
      const csvData = await readSpreadsheet(file, delimiter);
      const p = buildPreview(csvData, delimiter, file.name);
      if (p.totalRows === 0) {
        toast({
          title: "Planilha vazia",
          description: "Nenhuma linha de dados encontrada.",
          variant: "destructive",
        });
        if (inputRef.current) inputRef.current.value = "";
        return;
      }
      setPreview(p);
    } catch (e) {
      toast({
        title: "Erro ao processar arquivo",
        description: e instanceof Error ? e.message : "Falha ao ler planilha",
        variant: "destructive",
      });
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const handleCancel = () => {
    setPreview(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <section className="rounded-lg border bg-card p-6 space-y-4">
      <div className="flex items-center gap-3">
        {icon ?? <FileSpreadsheet className="h-5 w-5 text-primary" />}
        <h2 className="font-semibold text-lg">{title}</h2>
      </div>
      <p className="text-sm text-muted-foreground">{description}</p>

      <div className="rounded-md bg-muted/50 p-3 text-xs text-muted-foreground">
        <p className="font-medium mb-1">Colunas esperadas (na ordem):</p>
        <p className="font-mono">{expectedColumns}</p>
        <p className="mt-2">
          Formatos aceitos: <span className="font-mono">.xlsx</span>, <span className="font-mono">.xls</span>,{" "}
          <span className="font-mono">.csv</span> (separador "{delimiter}")
        </p>
      </div>

      {showAppendOption && (
        <div className="flex items-center justify-between rounded-md border p-3">
          <div>
            <p className="text-sm font-medium">Adicionar aos existentes</p>
            <p className="text-xs text-muted-foreground">
              {append ? "Os dados atuais serão mantidos" : "Os dados atuais serão substituídos"}
            </p>
          </div>
          <Switch checked={append} onCheckedChange={setAppend} disabled={busy} />
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept=".xlsx,.xls,.csv,.txt"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleFile(f);
        }}
      />
      <Button onClick={() => inputRef.current?.click()} disabled={busy} className="w-full">
        {busy ? (
          <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Importando...</>
        ) : (
          <><Upload className="mr-2 h-4 w-4" /> Selecionar planilha</>
        )}
      </Button>
      {extraAction}

      <Dialog open={!!preview} onOpenChange={(o) => { if (!o && !busy) handleCancel(); }}>
        <DialogContent className="max-w-4xl max-h-[85vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileSpreadsheet className="h-5 w-5 text-primary" />
              Pré-visualização da importação
            </DialogTitle>
            <DialogDescription>
              Confira os dados antes de confirmar. Nada será salvo até você clicar em "Confirmar importação".
            </DialogDescription>
          </DialogHeader>

          {preview && (
            <div className="flex-1 overflow-auto space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-md border bg-muted/40 p-3">
                  <p className="text-xs text-muted-foreground">Arquivo</p>
                  <p className="text-sm font-medium truncate">{preview.fileName}</p>
                </div>
                <div className="rounded-md border bg-muted/40 p-3">
                  <p className="text-xs text-muted-foreground">Linhas a importar</p>
                  <p className="text-lg font-semibold">{preview.totalRows.toLocaleString("pt-BR")}</p>
                </div>
                <div className="rounded-md border bg-muted/40 p-3">
                  <p className="text-xs text-muted-foreground">Colunas detectadas</p>
                  <p className="text-lg font-semibold">{preview.headers.length}</p>
                </div>
              </div>

              <div>
                <p className="text-sm font-medium mb-2">
                  Amostra (primeiras {preview.sampleRows.length} de {preview.totalRows.toLocaleString("pt-BR")} linhas)
                </p>
                <div className="rounded-md border overflow-auto max-h-[45vh]">
                  <table className="w-full text-xs">
                    <thead className="bg-muted sticky top-0">
                      <tr>
                        {preview.headers.map((h, i) => (
                          <th key={i} className="text-left px-3 py-2 font-medium whitespace-nowrap border-b">
                            {h || <span className="text-muted-foreground italic">(vazio)</span>}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {preview.sampleRows.map((row, ri) => (
                        <tr key={ri} className="border-b last:border-b-0 hover:bg-muted/30">
                          {preview.headers.map((_, ci) => (
                            <td key={ci} className="px-3 py-2 whitespace-nowrap max-w-[220px] truncate">
                              {row[ci] ?? ""}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {showAppendOption && (
                <div className="text-xs text-muted-foreground rounded-md border p-3 bg-muted/30">
                  Modo: {append ? "Adicionar aos existentes" : "Substituir dados atuais"}
                </div>
              )}
            </div>
          )}

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={handleCancel} disabled={busy}>
              <X className="mr-2 h-4 w-4" /> Cancelar
            </Button>
            <Button onClick={runImport} disabled={busy}>
              {busy ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Importando...</>
              ) : (
                <><CheckCircle2 className="mr-2 h-4 w-4" /> Confirmar importação</>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
};
