import { useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Loader2, Upload, FileSpreadsheet, AlertTriangle, Sparkles, CheckCircle2, XCircle } from "lucide-react";
import { toast } from "@/hooks/use-toast";

interface Issue {
  rowIndex: number;
  codigo: string;
  cidade: string;
  field: string;
  value: string;
  severity: "error" | "warning";
  reason: string;
  suggestion?: string;
}

interface Props {
  title: string;
  description: string;
  functionName: "import-units" | "import-dashboard" | "import-courses";
  expectedColumns: string;
  showAppendOption?: boolean;
  icon?: React.ReactNode;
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

const parseUnitsCsv = (csvData: string): Record<string, string>[] => {
  const lines = csvData.split("\n").filter((l) => l.trim());
  const out: Record<string, string>[] = [];
  for (let i = 1; i < lines.length; i++) {
    const v = lines[i].split(";");
    if (v.length >= 15) {
      out.push({
        codigo: v[0]?.trim() || "",
        cidade: v[1]?.trim() || "",
        estado: v[2]?.trim() || "",
        endereco: v[3]?.trim() || "",
        universidade: v[4]?.trim() || "",
        aluguel: v[5]?.trim() || "",
        coordenador_nome: v[6]?.trim() || "",
        coordenador_telefone: v[7]?.trim() || "",
        coordenador_email: v[8]?.trim() || "",
        gerente_nome: v[9]?.trim() || "",
        gerente_telefone: v[10]?.trim() || "",
        gerente_email: v[11]?.trim() || "",
        responsavel_rh: v[12]?.trim() || "",
        responsavel_calendario: v[13]?.trim() || "",
        responsavel_cap: v[14]?.trim() || "",
      });
    }
  }
  return out;
};

export const ImportSection = ({
  title, description, functionName, expectedColumns, showAppendOption = false, icon,
}: Props) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [validating, setValidating] = useState(false);
  const [append, setAppend] = useState(false);

  const [pendingCsv, setPendingCsv] = useState<string | null>(null);
  const [issues, setIssues] = useState<Issue[]>([]);
  const [validationOpen, setValidationOpen] = useState(false);
  const [validationStats, setValidationStats] = useState<{ total: number; analyzed: number; errorCount: number; warningCount: number } | null>(null);

  const delimiter = functionName === "import-courses" ? "|" : ";";
  const isUnits = functionName === "import-units";

  const runImport = async (csvData: string) => {
    setBusy(true);
    try {
      const token = localStorage.getItem("avp_auth_token");
      const { data, error } = await supabase.functions.invoke(functionName, {
        body: { csvData, append },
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
    } catch (e) {
      toast({
        title: "Erro na importação",
        description: e instanceof Error ? e.message : "Não foi possível importar",
        variant: "destructive",
      });
    } finally {
      setBusy(false);
      setValidationOpen(false);
      setPendingCsv(null);
      setIssues([]);
      setValidationStats(null);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const handleFile = async (file: File) => {
    try {
      const csvData = await readSpreadsheet(file, delimiter);

      if (!isUnits) {
        await runImport(csvData);
        return;
      }

      // Units: validate with AI before import
      setValidating(true);
      const parsed = parseUnitsCsv(csvData);
      if (parsed.length === 0) {
        toast({ title: "Planilha vazia ou inválida", variant: "destructive" });
        setValidating(false);
        if (inputRef.current) inputRef.current.value = "";
        return;
      }

      const token = localStorage.getItem("avp_auth_token");
      const { data, error } = await supabase.functions.invoke("validate-units-ai", {
        body: { units: parsed },
        headers: { Authorization: `Bearer ${token}` },
      });

      if (error || (data as { error?: string })?.error) {
        // If validation fails, fall back to direct import with confirmation
        toast({
          title: "Validação por IA indisponível",
          description: "Importando sem validação prévia.",
        });
        await runImport(csvData);
        return;
      }

      const result = data as { total: number; analyzed: number; errorCount: number; warningCount: number; issues: Issue[] };
      setPendingCsv(csvData);
      setIssues(result.issues ?? []);
      setValidationStats({
        total: result.total,
        analyzed: result.analyzed,
        errorCount: result.errorCount,
        warningCount: result.warningCount,
      });
      setValidationOpen(true);
    } catch (e) {
      toast({
        title: "Erro ao processar arquivo",
        description: e instanceof Error ? e.message : "Falha ao ler planilha",
        variant: "destructive",
      });
      if (inputRef.current) inputRef.current.value = "";
    } finally {
      setValidating(false);
    }
  };

  const errors = issues.filter((i) => i.severity === "error");
  const warnings = issues.filter((i) => i.severity === "warning");

  return (
    <section className="rounded-lg border bg-card p-6 space-y-4">
      <div className="flex items-center gap-3">
        {icon ?? <FileSpreadsheet className="h-5 w-5 text-primary" />}
        <h2 className="font-semibold text-lg">{title}</h2>
      </div>
      <p className="text-sm text-muted-foreground">{description}</p>

      {isUnits && (
        <div className="flex items-start gap-2 rounded-md border border-primary/20 bg-primary/5 p-3 text-xs">
          <Sparkles className="h-4 w-4 text-primary mt-0.5 shrink-0" />
          <p>
            <span className="font-medium">Validação por IA ativada.</span> Antes de importar, a planilha é
            analisada para detectar e-mails inválidos, UF incorretas, códigos duplicados, cidades incompatíveis
            com o estado e outros problemas comuns.
          </p>
        </div>
      )}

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
      <Button onClick={() => inputRef.current?.click()} disabled={busy || validating} className="w-full">
        {validating ? (
          <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Validando com IA...</>
        ) : busy ? (
          <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Importando...</>
        ) : (
          <><Upload className="mr-2 h-4 w-4" /> Selecionar planilha</>
        )}
      </Button>

      {/* Validation report dialog */}
      <Dialog open={validationOpen} onOpenChange={(open) => {
        if (!open && !busy) {
          setValidationOpen(false);
          setPendingCsv(null);
          setIssues([]);
          setValidationStats(null);
          if (inputRef.current) inputRef.current.value = "";
        }
      }}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              Relatório de Validação IA
            </DialogTitle>
            <DialogDescription>
              {validationStats && (
                <>
                  {validationStats.total} unidades na planilha · {validationStats.analyzed} analisadas pela IA
                </>
              )}
            </DialogDescription>
          </DialogHeader>

          <div className="flex gap-2 flex-wrap">
            <Badge variant={errors.length > 0 ? "destructive" : "secondary"} className="gap-1">
              <XCircle className="h-3 w-3" /> {errors.length} erros
            </Badge>
            <Badge variant="outline" className="gap-1 border-yellow-500/50 text-yellow-700 dark:text-yellow-400">
              <AlertTriangle className="h-3 w-3" /> {warnings.length} avisos
            </Badge>
            {issues.length === 0 && (
              <Badge variant="outline" className="gap-1 border-green-500/50 text-green-700 dark:text-green-400">
                <CheckCircle2 className="h-3 w-3" /> Nenhum problema detectado
              </Badge>
            )}
          </div>

          {issues.length > 0 && (
            <ScrollArea className="h-[320px] rounded-md border p-3">
              <ul className="space-y-2">
                {issues.map((i, idx) => (
                  <li
                    key={idx}
                    className={`rounded-md border p-3 text-sm ${
                      i.severity === "error"
                        ? "border-destructive/40 bg-destructive/5"
                        : "border-yellow-500/40 bg-yellow-500/5"
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      {i.severity === "error" ? (
                        <XCircle className="h-4 w-4 text-destructive shrink-0" />
                      ) : (
                        <AlertTriangle className="h-4 w-4 text-yellow-600 shrink-0" />
                      )}
                      <span className="font-medium">Linha {i.rowIndex}</span>
                      {i.codigo && <span className="text-muted-foreground">· {i.codigo}</span>}
                      {i.cidade && <span className="text-muted-foreground">· {i.cidade}</span>}
                      <Badge variant="outline" className="text-xs ml-auto">{i.field}</Badge>
                    </div>
                    <p className="text-muted-foreground">{i.reason}</p>
                    {i.value && (
                      <p className="text-xs mt-1 font-mono text-muted-foreground/80">Valor: "{i.value}"</p>
                    )}
                    {i.suggestion && (
                      <p className="text-xs mt-1 text-primary">Sugestão: {i.suggestion}</p>
                    )}
                  </li>
                ))}
              </ul>
            </ScrollArea>
          )}

          <DialogFooter className="gap-2 sm:gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setValidationOpen(false);
                setPendingCsv(null);
                setIssues([]);
                setValidationStats(null);
                if (inputRef.current) inputRef.current.value = "";
              }}
              disabled={busy}
            >
              Cancelar
            </Button>
            <Button
              onClick={() => pendingCsv && runImport(pendingCsv)}
              disabled={busy || !pendingCsv}
              variant={errors.length > 0 ? "destructive" : "default"}
            >
              {busy ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Importando...</>
              ) : errors.length > 0 ? (
                `Importar mesmo com ${errors.length} erro(s)`
              ) : (
                "Confirmar importação"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
};
