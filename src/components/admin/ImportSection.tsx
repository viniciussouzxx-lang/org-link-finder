import { useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Loader2, Upload, FileSpreadsheet } from "lucide-react";
import { toast } from "@/hooks/use-toast";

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

export const ImportSection = ({
  title, description, functionName, expectedColumns, showAppendOption = false, icon,
}: Props) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [append, setAppend] = useState(false);

  const delimiter = functionName === "import-courses" ? "|" : ";";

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
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const handleFile = async (file: File) => {
    try {
      const csvData = await readSpreadsheet(file, delimiter);
      await runImport(csvData);
    } catch (e) {
      toast({
        title: "Erro ao processar arquivo",
        description: e instanceof Error ? e.message : "Falha ao ler planilha",
        variant: "destructive",
      });
      if (inputRef.current) inputRef.current.value = "";
    }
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
    </section>
  );
};
