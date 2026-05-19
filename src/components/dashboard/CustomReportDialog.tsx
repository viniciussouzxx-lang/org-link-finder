import { useEffect, useMemo, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { FileSpreadsheet, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import { toast } from "sonner";
import { DashboardRecord } from "@/hooks/useDashboardData";

type Field =
  | "cidade" | "unidade" | "ies" | "curso" | "turno"
  | "semestre" | "modalidade" | "enturmado" | "confirmado" | "pendente";

const FIELDS: { key: Field; label: string; width: number; numeric?: boolean }[] = [
  { key: "cidade", label: "Cidade", width: 20 },
  { key: "unidade", label: "Unidade", width: 18 },
  { key: "ies", label: "IES", width: 14 },
  { key: "curso", label: "Curso", width: 34 },
  { key: "turno", label: "Turno", width: 16 },
  { key: "semestre", label: "Semestre", width: 12, numeric: true },
  { key: "modalidade", label: "Modalidade", width: 16 },
  { key: "enturmado", label: "Enturmado", width: 12, numeric: true },
  { key: "confirmado", label: "Confirmado", width: 12, numeric: true },
  { key: "pendente", label: "Pendente", width: 12, numeric: true },
];

type AggMode = "none" | "cidade" | "cidade_turno" | "cidade_ies" | "curso" | "ies" | "turno" | "modalidade";

const AGG_OPTIONS: { value: AggMode; label: string }[] = [
  { value: "none", label: "Sem agrupamento (linhas detalhadas)" },
  { value: "cidade", label: "Por Cidade" },
  { value: "cidade_turno", label: "Por Cidade + Turno" },
  { value: "cidade_ies", label: "Por Cidade + IES" },
  { value: "curso", label: "Por Curso" },
  { value: "ies", label: "Por IES" },
  { value: "turno", label: "Por Turno" },
  { value: "modalidade", label: "Por Modalidade" },
];

const MultiPill = ({
  label, options, selected, onChange,
}: { label: string; options: string[]; selected: string[]; onChange: (v: string[]) => void }) => {
  const [filter, setFilter] = useState("");
  const filtered = useMemo(
    () => options.filter((o) => o.toLowerCase().includes(filter.toLowerCase())),
    [options, filter]
  );
  const toggle = (v: string) => {
    if (selected.includes(v)) onChange(selected.filter((x) => x !== v));
    else onChange([...selected, v]);
  };
  return (
    <div className="border rounded-md p-2 bg-background">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-semibold text-foreground">{label} {selected.length > 0 && <span className="text-primary">({selected.length})</span>}</span>
        <div className="flex gap-1">
          <button type="button" className="text-[10px] text-muted-foreground hover:text-primary" onClick={() => onChange(options)}>todos</button>
          <span className="text-[10px] text-muted-foreground">·</span>
          <button type="button" className="text-[10px] text-muted-foreground hover:text-primary" onClick={() => onChange([])}>limpar</button>
        </div>
      </div>
      {options.length > 8 && (
        <Input
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Buscar..."
          className="h-7 text-xs mb-1"
        />
      )}
      <div className="max-h-32 overflow-y-auto flex flex-wrap gap-1">
        {filtered.map((o) => {
          const active = selected.includes(o);
          return (
            <button
              key={o}
              type="button"
              onClick={() => toggle(o)}
              className={`text-[11px] px-2 py-0.5 rounded-full border transition-colors ${
                active
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-card text-muted-foreground border-border hover:border-primary"
              }`}
            >
              {o}
            </button>
          );
        })}
        {filtered.length === 0 && <span className="text-[11px] text-muted-foreground italic">nenhum</span>}
      </div>
    </div>
  );
};

export const CustomReportDialog = () => {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [data, setData] = useState<(DashboardRecord & { unidade?: string })[]>([]);

  const [selCidades, setSelCidades] = useState<string[]>([]);
  const [selIes, setSelIes] = useState<string[]>([]);
  const [selTurnos, setSelTurnos] = useState<string[]>([]);
  const [selModalidades, setSelModalidades] = useState<string[]>([]);
  const [selCursos, setSelCursos] = useState<string[]>([]);
  const [selSemestres, setSelSemestres] = useState<string[]>([]);
  const [selFields, setSelFields] = useState<Field[]>(FIELDS.map((f) => f.key));
  const [aggMode, setAggMode] = useState<AggMode>("none");

  useEffect(() => {
    if (!open || data.length > 0) return;
    setLoading(true);
    (async () => {
      try {
        let all: any[] = [];
        let from = 0;
        const pageSize = 1000;
        while (true) {
          const { data: rows, error } = await supabase
            .from("dashboard_data")
            .select("cidade, unidade, ies, turno, curso, semestre, enturmado, modalidade, confirmado, pendente")
            .range(from, from + pageSize - 1);
          if (error) throw error;
          all = all.concat(rows || []);
          if (!rows || rows.length < pageSize) break;
          from += pageSize;
        }
        setData(all);
      } catch (e: any) {
        toast.error("Erro ao carregar dados: " + (e.message ?? e));
      } finally {
        setLoading(false);
      }
    })();
  }, [open, data.length]);

  const opts = useMemo(() => ({
    cidades: [...new Set(data.map((r) => r.cidade).filter(Boolean))].sort(),
    ies: [...new Set(data.map((r) => r.ies).filter(Boolean))].sort(),
    turnos: [...new Set(data.map((r) => r.turno).filter(Boolean))].sort(),
    modalidades: [...new Set(data.map((r) => r.modalidade ?? "").filter(Boolean))].sort(),
    cursos: [...new Set(data.map((r) => r.curso).filter(Boolean))].sort(),
    semestres: [...new Set(data.map((r) => String(r.semestre)).filter(Boolean))].sort((a, b) => Number(a) - Number(b)),
  }), [data]);

  const filtered = useMemo(() => {
    return data.filter((r) => {
      if (selCidades.length && !selCidades.includes(r.cidade)) return false;
      if (selIes.length && !selIes.includes(r.ies)) return false;
      if (selTurnos.length && !selTurnos.includes(r.turno)) return false;
      if (selModalidades.length && !selModalidades.includes(r.modalidade ?? "")) return false;
      if (selCursos.length && !selCursos.includes(r.curso)) return false;
      if (selSemestres.length && !selSemestres.includes(String(r.semestre))) return false;
      return true;
    });
  }, [data, selCidades, selIes, selTurnos, selModalidades, selCursos, selSemestres]);

  const previewCount = filtered.length;
  const previewTotal = useMemo(() => filtered.reduce((s, r) => s + (r.enturmado || 0), 0), [filtered]);

  const toggleField = (k: Field) => {
    setSelFields((prev) => (prev.includes(k) ? prev.filter((x) => x !== k) : [...prev, k]));
  };

  const generate = async () => {
    if (selFields.length === 0) {
      toast.error("Selecione ao menos uma coluna");
      return;
    }
    if (filtered.length === 0) {
      toast.error("Nenhum dado para exportar");
      return;
    }
    setGenerating(true);
    try {
      const wb = new ExcelJS.Workbook();
      const ws = wb.addWorksheet("Relatório");

      let rows: any[] = filtered;
      let columns = FIELDS.filter((f) => selFields.includes(f.key));

      if (aggMode !== "none") {
        const groupKeys: Field[] = (
          aggMode === "cidade" ? ["cidade"] :
          aggMode === "cidade_turno" ? ["cidade", "turno"] :
          aggMode === "cidade_ies" ? ["cidade", "ies"] :
          aggMode === "curso" ? ["curso"] :
          aggMode === "ies" ? ["ies"] :
          aggMode === "turno" ? ["turno"] :
          ["modalidade"]
        );
        const map = new Map<string, any>();
        filtered.forEach((r) => {
          const key = groupKeys.map((k) => String((r as any)[k] ?? "")).join("||");
          if (!map.has(key)) {
            const base: any = {};
            groupKeys.forEach((k) => (base[k] = (r as any)[k]));
            base.enturmado = 0;
            base.confirmado = 0;
            base.pendente = 0;
            map.set(key, base);
          }
          const agg = map.get(key);
          agg.enturmado += r.enturmado || 0;
          agg.confirmado += r.confirmado || 0;
          agg.pendente += r.pendente || 0;
        });
        rows = [...map.values()];
        columns = FIELDS.filter((f) =>
          groupKeys.includes(f.key) || ["enturmado", "confirmado", "pendente"].includes(f.key)
        );
      }

      ws.columns = columns.map((c) => ({ header: c.label, key: c.key, width: c.width }));
      ws.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
      ws.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF185FA5" } };
      ws.getRow(1).alignment = { vertical: "middle", horizontal: "center" };
      ws.getRow(1).height = 22;

      rows.forEach((r) => {
        const row: any = {};
        columns.forEach((c) => (row[c.key] = (r as any)[c.key] ?? ""));
        ws.addRow(row);
      });

      // Total row
      if (rows.length > 0) {
        const totalRow: any = {};
        columns.forEach((c, idx) => {
          if (idx === 0) totalRow[c.key] = "TOTAL";
          else if (["enturmado", "confirmado", "pendente"].includes(c.key)) {
            totalRow[c.key] = rows.reduce((s, r) => s + (Number((r as any)[c.key]) || 0), 0);
          } else totalRow[c.key] = "";
        });
        const tr = ws.addRow(totalRow);
        tr.font = { bold: true };
        tr.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFE5E7EB" } };
      }

      ws.views = [{ state: "frozen", ySplit: 1 }];
      ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: columns.length } };

      // Metadata sheet
      const meta = wb.addWorksheet("Filtros");
      meta.columns = [{ header: "Filtro", key: "f", width: 22 }, { header: "Valores", key: "v", width: 80 }];
      meta.getRow(1).font = { bold: true };
      const metaRows: [string, string][] = [
        ["Gerado em", new Date().toLocaleString("pt-BR")],
        ["Cidades", selCidades.join(", ") || "Todas"],
        ["IES", selIes.join(", ") || "Todas"],
        ["Turnos", selTurnos.join(", ") || "Todos"],
        ["Modalidades", selModalidades.join(", ") || "Todas"],
        ["Cursos", selCursos.join(", ") || "Todos"],
        ["Semestres", selSemestres.join(", ") || "Todos"],
        ["Agrupamento", AGG_OPTIONS.find((o) => o.value === aggMode)?.label ?? aggMode],
        ["Linhas exportadas", String(rows.length)],
      ];
      metaRows.forEach(([f, v]) => meta.addRow({ f, v }));

      const buffer = await wb.xlsx.writeBuffer();
      const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
      const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
      saveAs(blob, `relatorio_personalizado_${stamp}.xlsx`);
      toast.success("Relatório gerado com sucesso");
    } catch (e: any) {
      toast.error("Erro ao gerar: " + (e.message ?? e));
    } finally {
      setGenerating(false);
    }
  };

  const resetFilters = () => {
    setSelCidades([]); setSelIes([]); setSelTurnos([]);
    setSelModalidades([]); setSelCursos([]); setSelSemestres([]);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="gap-1.5 text-xs font-semibold"
          title="Relatório Personalizado"
        >
          <FileSpreadsheet className="h-3.5 w-3.5" />
          Relatório Personalizado
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-display">
            <FileSpreadsheet className="h-5 w-5 text-primary" />
            Relatório Personalizado em Excel
          </DialogTitle>
          <p className="text-xs text-muted-foreground">
            Monte um relatório com qualquer combinação de filtros — independente da cidade selecionada no dashboard.
          </p>
        </DialogHeader>

        {loading ? (
          <div className="flex items-center justify-center py-16 text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin mr-2" /> Carregando dados...
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <MultiPill label="Cidades" options={opts.cidades} selected={selCidades} onChange={setSelCidades} />
              <MultiPill label="IES" options={opts.ies} selected={selIes} onChange={setSelIes} />
              <MultiPill label="Turnos" options={opts.turnos} selected={selTurnos} onChange={setSelTurnos} />
              <MultiPill label="Modalidades" options={opts.modalidades} selected={selModalidades} onChange={setSelModalidades} />
              <MultiPill label="Cursos" options={opts.cursos} selected={selCursos} onChange={setSelCursos} />
              <MultiPill label="Semestres" options={opts.semestres} selected={selSemestres} onChange={setSelSemestres} />
            </div>

            <div className="border rounded-md p-3 bg-background">
              <p className="text-xs font-semibold mb-2">Agrupamento</p>
              <div className="flex flex-wrap gap-1.5">
                {AGG_OPTIONS.map((o) => {
                  const active = aggMode === o.value;
                  return (
                    <button
                      key={o.value}
                      type="button"
                      onClick={() => setAggMode(o.value)}
                      className={`text-[11px] px-2.5 py-1 rounded-full border transition-colors ${
                        active
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-card text-muted-foreground border-border hover:border-primary"
                      }`}
                    >
                      {o.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border rounded-md p-3 bg-background">
              <p className="text-xs font-semibold mb-2">
                Colunas {aggMode !== "none" && <span className="text-muted-foreground font-normal">(ajustadas automaticamente pelo agrupamento)</span>}
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {FIELDS.map((f) => (
                  <label key={f.key} className="flex items-center gap-2 text-xs cursor-pointer">
                    <Checkbox
                      checked={selFields.includes(f.key)}
                      onCheckedChange={() => toggleField(f.key)}
                      disabled={aggMode !== "none"}
                    />
                    <span className={aggMode !== "none" ? "text-muted-foreground" : ""}>{f.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between bg-muted/50 rounded-md p-3 text-xs">
              <div>
                <span className="font-semibold">{previewCount.toLocaleString("pt-BR")}</span> linhas ·{" "}
                <span className="font-semibold">{previewTotal.toLocaleString("pt-BR")}</span> enturmados
              </div>
              <button type="button" onClick={resetFilters} className="text-muted-foreground hover:text-primary">
                limpar todos os filtros
              </button>
            </div>
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)} disabled={generating}>Cancelar</Button>
          <Button onClick={generate} disabled={loading || generating || filtered.length === 0} className="gap-1.5">
            {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileSpreadsheet className="h-4 w-4" />}
            Gerar Excel
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
