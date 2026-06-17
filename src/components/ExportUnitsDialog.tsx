import { useState, useMemo, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Loader2, Download } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import ExcelJS from "exceljs";

interface UnitRow {
  id: string;
  codigo: string;
  cidade: string;
  estado: string;
  endereco: string | null;
  universidade: string | null;
  aluguel: string | null;
  coordenador_nome: string | null;
  coordenador_telefone: string | null;
  coordenador_email: string | null;
  gerente_nome: string | null;
  gerente_telefone: string | null;
  gerente_email: string | null;
  responsavel_rh: string | null;
  responsavel_calendario: string | null;
  responsavel_cap: string | null;
}

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const ExportUnitsDialog = ({ open, onOpenChange }: Props) => {
  const [units, setUnits] = useState<UnitRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [filterRh, setFilterRh] = useState<string>("__all__");
  const [filterCalendario, setFilterCalendario] = useState<string>("__all__");
  const [filterCap, setFilterCap] = useState<string>("__all__");

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    supabase
      .from("units")
      .select("*")
      .order("cidade", { ascending: true })
      .then(({ data, error }) => {
        if (!error && data) {
          setUnits(data as UnitRow[]);
          setSelected(new Set(data.map((u: UnitRow) => u.id)));
        }
        setLoading(false);
      });
  }, [open]);

  const uniqVals = (vals: (string | null)[]) =>
    Array.from(new Set(vals.map((v) => (v ?? "").trim()).filter(Boolean))).sort((a, b) =>
      a.localeCompare(b, "pt-BR"),
    );
  const rhOptions = useMemo(() => uniqVals(units.map((u) => u.responsavel_rh)), [units]);
  const calendarioOptions = useMemo(() => uniqVals(units.map((u) => u.responsavel_calendario)), [units]);
  const capOptions = useMemo(() => uniqVals(units.map((u) => u.responsavel_cap)), [units]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return units.filter((u) => {
      if (q) {
        const m =
          u.cidade.toLowerCase().includes(q) ||
          u.codigo.toLowerCase().includes(q) ||
          u.estado.toLowerCase().includes(q);
        if (!m) return false;
      }
      if (filterRh !== "__all__" && (u.responsavel_rh ?? "").trim() !== filterRh) return false;
      if (filterCalendario !== "__all__" && (u.responsavel_calendario ?? "").trim() !== filterCalendario) return false;
      if (filterCap !== "__all__" && (u.responsavel_cap ?? "").trim() !== filterCap) return false;
      return true;
    });
  }, [units, search, filterRh, filterCalendario, filterCap]);


  const allFilteredSelected = filtered.length > 0 && filtered.every((u) => selected.has(u.id));

  const toggleAllFiltered = () => {
    const next = new Set(selected);
    if (allFilteredSelected) {
      filtered.forEach((u) => next.delete(u.id));
    } else {
      filtered.forEach((u) => next.add(u.id));
    }
    setSelected(next);
  };

  const toggleOne = (id: string) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelected(next);
  };

  const handleExport = async () => {
    const chosen = units.filter((u) => selected.has(u.id));
    if (chosen.length === 0) return;
    setExporting(true);
    try {
      const wb = new ExcelJS.Workbook();
      const ws = wb.addWorksheet("Unidades");
      ws.columns = [
        { header: "Código", key: "codigo", width: 10 },
        { header: "Cidade", key: "cidade", width: 20 },
        { header: "Estado", key: "estado", width: 5 },
        { header: "Endereço", key: "endereco", width: 40 },
        { header: "Universidade", key: "universidade", width: 30 },
        { header: "Aluguel", key: "aluguel", width: 15 },
        { header: "Coordenador - Nome", key: "coordenador_nome", width: 25 },
        { header: "Coordenador - Telefone", key: "coordenador_telefone", width: 15 },
        { header: "Coordenador - Email", key: "coordenador_email", width: 30 },
        { header: "Gerente - Nome", key: "gerente_nome", width: 25 },
        { header: "Gerente - Telefone", key: "gerente_telefone", width: 15 },
        { header: "Gerente - Email", key: "gerente_email", width: 30 },
        { header: "Responsável RH", key: "responsavel_rh", width: 20 },
        { header: "Responsável Calendário", key: "responsavel_calendario", width: 20 },
        { header: "Responsável CAP", key: "responsavel_cap", width: 20 },
      ];
      chosen.forEach((u) => {
        ws.addRow({
          codigo: u.codigo,
          cidade: u.cidade,
          estado: u.estado,
          endereco: u.endereco || "",
          universidade: u.universidade || "",
          aluguel: u.aluguel || "",
          coordenador_nome: u.coordenador_nome || "",
          coordenador_telefone: u.coordenador_telefone || "",
          coordenador_email: u.coordenador_email || "",
          gerente_nome: u.gerente_nome || "",
          gerente_telefone: u.gerente_telefone || "",
          gerente_email: u.gerente_email || "",
          responsavel_rh: u.responsavel_rh || "",
          responsavel_calendario: u.responsavel_calendario || "",
          responsavel_cap: u.responsavel_cap || "",
        });
      });
      const buffer = await wb.xlsx.writeBuffer();
      const blob = new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Unidades_GrupoAVP_${new Date().toISOString().split("T")[0]}.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
      onOpenChange(false);
    } finally {
      setExporting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Exportar Unidades para Excel</DialogTitle>
          <DialogDescription>
            Selecione as unidades que deseja incluir na planilha.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <Input
            placeholder="Buscar por cidade, código ou estado..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <Select value={filterCalendario} onValueChange={setFilterCalendario}>
              <SelectTrigger><SelectValue placeholder="Resp. Calendário" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="__all__">Todos - Resp. Calendário</SelectItem>
                {calendarioOptions.map((v) => (
                  <SelectItem key={v} value={v}>{v}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterRh} onValueChange={setFilterRh}>
              <SelectTrigger><SelectValue placeholder="Resp. RH" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="__all__">Todos - Resp. RH</SelectItem>
                {rhOptions.map((v) => (
                  <SelectItem key={v} value={v}>{v}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterCap} onValueChange={setFilterCap}>
              <SelectTrigger><SelectValue placeholder="Resp. CAP" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="__all__">Todos - Resp. CAP</SelectItem>
                {capOptions.map((v) => (
                  <SelectItem key={v} value={v}>{v}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between text-sm flex-wrap gap-2">
            <label className="flex items-center gap-2 cursor-pointer text-foreground">
              <Checkbox
                checked={allFilteredSelected}
                onCheckedChange={toggleAllFiltered}
              />
              <span>Selecionar todos ({filtered.length})</span>
            </label>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSelected(new Set(filtered.map((u) => u.id)))}
                className="text-xs text-primary hover:underline"
              >
                Selecionar apenas filtrados
              </button>
              <span className="text-muted-foreground">
                {selected.size} selecionada{selected.size === 1 ? "" : "s"}
              </span>
            </div>
          </div>

          <ScrollArea className="h-80 rounded border border-border">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : filtered.length === 0 ? (
              <div className="py-12 text-center text-muted-foreground text-sm">
                Nenhuma unidade encontrada.
              </div>
            ) : (
              <div className="p-2 space-y-1">
                {filtered.map((u) => (
                  <label
                    key={u.id}
                    className="flex items-center gap-3 p-2 rounded hover:bg-muted cursor-pointer text-foreground"
                  >
                    <Checkbox
                      checked={selected.has(u.id)}
                      onCheckedChange={() => toggleOne(u.id)}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium truncate">
                        {u.codigo} — {u.cidade}/{u.estado}
                      </div>
                      {u.universidade && (
                        <div className="text-xs text-muted-foreground truncate">
                          {u.universidade}
                        </div>
                      )}
                    </div>
                  </label>
                ))}
              </div>
            )}
          </ScrollArea>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={exporting}>
            Cancelar
          </Button>
          <Button onClick={handleExport} disabled={exporting || selected.size === 0}>
            {exporting ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : (
              <Download className="h-4 w-4 mr-2" />
            )}
            Exportar {selected.size > 0 ? `(${selected.size})` : ""}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
