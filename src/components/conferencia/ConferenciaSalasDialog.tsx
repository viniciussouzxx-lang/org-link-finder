import React, { useState, useMemo, useRef } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertTriangle,
  UploadCloud,
  FileSpreadsheet,
  Download,
  CheckCircle2,
  Building2,
  Calendar,
  Clock,
  Search,
  Filter,
  RefreshCw,
  DoorOpen,
  Info,
} from "lucide-react";
import { toast } from "sonner";
import { fetchWithAuth } from "@/lib/authFetch";
import { useQueryClient } from "@tanstack/react-query";
import {
  parsePlanilhaConferencia,
  baixarPlanilhaModeloConferencia,
  exportarResultadoConferenciaXLSX,
  exportarSalasPorUnidadeXLSX,
  calcularTotaisSalasPorCidade,
  type ConferenciaResultado,
  type SalaResumo,
} from "@/lib/conferenciaSalas";

interface ConferenciaSalasDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ConferenciaSalasDialog({
  open,
  onOpenChange,
}: ConferenciaSalasDialogProps) {
  const [loading, setLoading] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [resultado, setResultado] = useState<ConferenciaResultado | null>(null);

  // Filtros
  const [search, setSearch] = useState("");
  const [filtroCidade, setFiltroCidade] = useState<string>("todas");
  const [filtroTurno, setFiltroTurno] = useState<string>("todos");
  const [apenasAlerta, setApenasAlerta] = useState<boolean>(false);

  const [sincronizando, setSincronizando] = useState(false);
  const queryClient = useQueryClient();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const sincronizarCards = async (res: ConferenciaResultado, silencioso = false) => {
    const cidades = calcularTotaisSalasPorCidade(res);
    if (cidades.length === 0) {
      if (!silencioso) toast.error("Nenhuma cidade encontrada para atualizar os cards.");
      return;
    }
    try {
      setSincronizando(true);
      const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/sync-room-cards`;
      const resp = await fetchWithAuth(url, {
        method: "POST",
        body: JSON.stringify({ cidades }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data?.error || "Falha ao atualizar os cards.");

      queryClient.invalidateQueries({ queryKey: ["room-cities"] });
      queryClient.invalidateQueries({ queryKey: ["room-data"] });
      toast.success(
        `Cards do dashboard atualizados: ${data.cidades} cidade(s) e ${data.turnos} turno(s).`
      );
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Não foi possível atualizar os cards do dashboard.");
    } finally {
      setSincronizando(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setLoading(true);
      setFileName(file.name);
      const res = await parsePlanilhaConferencia(file);
      setResultado(res);
      toast.success(
        `Planilha processada com sucesso! ${res.totalSalasUnicas} salas identificadas.`
      );
      if (res.totalSalasAlerta > 0) {
        toast.warning(
          `Atenção: ${res.totalSalasAlerta} sala(s) estão sendo usadas em apenas 1 turno e até 2 dias da semana!`,
          { duration: 6000 }
        );
      }
      // Atualiza automaticamente os cards de salas do dashboard
      await sincronizarCards(res, true);
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Erro ao processar planilha.");
      setResultado(null);
    } finally {
      setLoading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const limparDados = () => {
    setResultado(null);
    setFileName(null);
    setSearch("");
    setFiltroCidade("todas");
    setFiltroTurno("todos");
    setApenasAlerta(false);
  };

  // Filtragem de salas para a tabela
  const salasFiltradas = useMemo(() => {
    if (!resultado) return [];

    return resultado.salas.filter((sala) => {
      if (apenasAlerta && !sala.isAlerta) return false;

      if (filtroCidade !== "todas" && sala.cidade !== filtroCidade) {
        return false;
      }

      if (filtroTurno !== "todos" && !sala.turnosUsados.includes(filtroTurno)) {
        return false;
      }

      if (search.trim()) {
        const query = search.toLowerCase().trim();
        const matchNome = sala.salaBase.toLowerCase().includes(query);
        const matchOrig = sala.nomesOriginais.some((n) =>
          n.toLowerCase().includes(query)
        );
        const matchCidade = sala.cidade.toLowerCase().includes(query);
        const matchUnidade = sala.unidade.toLowerCase().includes(query);
        if (!matchNome && !matchOrig && !matchCidade && !matchUnidade) {
          return false;
        }
      }

      return true;
    });
  }, [resultado, search, filtroCidade, filtroTurno, apenasAlerta]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl w-[95vw] max-h-[92vh] flex flex-col p-6 overflow-hidden bg-card border-border shadow-2xl">
        <DialogHeader className="pb-3 border-b border-border/70 flex flex-row items-center justify-between">
          <div>
            <DialogTitle className="text-xl font-bold flex items-center gap-2 text-foreground">
              <span className="p-2 rounded-xl bg-primary/10 text-primary">
                <DoorOpen className="w-5 h-5" />
              </span>
              Conferência de Salas
              <Badge variant="secondary" className="text-[11px] font-medium ml-1">
                Apenas Administradores
              </Badge>
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground mt-1">
              Importe a planilha (Cidade / Unidade / Turno / Dias / Sala) para
              auditar o uso das salas, quantificar por turno e detectar salas subutilizadas.
            </DialogDescription>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={baixarPlanilhaModeloConferencia}
              className="text-xs flex items-center gap-1.5 h-8 border-border"
              title="Baixar planilha de exemplo pronta para teste"
            >
              <Download className="w-3.5 h-3.5" />
              Baixar Modelo (.xlsx)
            </Button>
          </div>
        </DialogHeader>

        {/* Conteúdo rolável */}
        <div className="flex-1 overflow-y-auto py-4 space-y-5 pr-1">
          {/* Zona de Upload */}
          {!resultado ? (
            <div className="flex flex-col items-center justify-center border-2 border-dashed border-border/80 hover:border-primary/50 bg-secondary/20 hover:bg-secondary/30 transition-all rounded-2xl p-10 text-center relative cursor-pointer group">
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls,.csv"
                aria-label="Selecionar planilha de conferência de salas"
                onChange={handleFileUpload}
                disabled={loading}
                className="absolute inset-0 z-10 opacity-0 cursor-pointer w-full h-full"
              />
              <div className="w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                {loading ? (
                  <RefreshCw className="w-8 h-8 animate-spin" />
                ) : (
                  <UploadCloud className="w-8 h-8" />
                )}
              </div>
              <h3 className="text-base font-semibold text-foreground">
                {loading ? "Processando planilha..." : "Clique ou arraste sua planilha aqui"}
              </h3>
              <p className="text-xs text-muted-foreground mt-1.5 max-w-md">
                Formatos aceitos: <strong>.xlsx, .xls ou .csv</strong>
                <br />
                Colunas esperadas: <em>Cidade / Unidade / Turno / Dias / Sala</em>
              </p>
              <div className="mt-4 flex items-center gap-2 text-[11px] text-muted-foreground/80 bg-background/80 px-3 py-1.5 rounded-lg border border-border">
                <Info className="w-3.5 h-3.5 text-primary" />
                Suporta identificação de turnos na sala como{" "}
                <code className="text-primary font-mono font-medium">Sala 01 (Em NAB)</code>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Barra superior de status do arquivo importado */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-secondary/30 border border-border p-3.5 rounded-xl">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg bg-primary/15 text-primary flex items-center justify-center">
                    <FileSpreadsheet className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">{fileName}</p>
                    <p className="text-xs text-muted-foreground">
                      {resultado.totalRegistros} alocações processadas com sucesso
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => exportarResultadoConferenciaXLSX(resultado)}
                    className="text-xs flex items-center gap-1.5 h-8 bg-card"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Exportar Relatório (.xlsx)
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => { void exportarSalasPorUnidadeXLSX(resultado); }}
                    className="text-xs flex items-center gap-1.5 h-8 bg-card"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Salas por Unidade/Turno (.xlsx)
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={sincronizando}
                    onClick={() => { void sincronizarCards(resultado); }}
                    className="text-xs flex items-center gap-1.5 h-8 bg-card"
                    title="Enviar os totais desta planilha para os cards de salas do dashboard"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${sincronizando ? "animate-spin" : ""}`} />
                    {sincronizando ? "Atualizando cards..." : "Atualizar cards do dashboard"}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={limparDados}
                    className="text-xs text-muted-foreground hover:text-destructive h-8"
                  >
                    Trocar Planilha
                  </Button>
                </div>
              </div>

              {/* Cards de Métricas Principais */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="bg-card border border-border rounded-xl p-3.5 shadow-sm">
                  <div className="flex items-center justify-between text-muted-foreground mb-1">
                    <span className="text-xs font-medium uppercase tracking-wide">
                      Salas Únicas
                    </span>
                    <Building2 className="w-4 h-4 text-primary" />
                  </div>
                  <p className="text-2xl font-bold text-foreground">
                    {resultado.totalSalasUnicas}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    Em {resultado.cidades.length} cidade(s)
                  </p>
                </div>

                <div
                  className={`border rounded-xl p-3.5 shadow-sm transition-all ${
                    resultado.totalSalasAlerta > 0
                      ? "bg-amber-500/10 border-amber-500/40 text-amber-700 dark:text-amber-400"
                      : "bg-card border-border"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-semibold uppercase tracking-wide">
                      Salas em Alerta
                    </span>
                    <AlertTriangle className="w-4 h-4 text-amber-500 animate-pulse" />
                  </div>
                  <p className="text-2xl font-bold">
                    {resultado.totalSalasAlerta}
                  </p>
                  <p className="text-[11px] opacity-90 mt-0.5">
                    Usadas em apenas 1 turno e até 2 dias
                  </p>
                </div>

                <div className="bg-card border border-border rounded-xl p-3.5 shadow-sm">
                  <div className="flex items-center justify-between text-muted-foreground mb-1">
                    <span className="text-xs font-medium uppercase tracking-wide">
                      Turnos Mapeados
                    </span>
                    <Clock className="w-4 h-4 text-primary" />
                  </div>
                  <p className="text-2xl font-bold text-foreground">
                    {resultado.turnosDisponiveis.length}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    Turnos com alocação ativa
                  </p>
                </div>

                <div className="bg-card border border-border rounded-xl p-3.5 shadow-sm">
                  <div className="flex items-center justify-between text-muted-foreground mb-1">
                    <span className="text-xs font-medium uppercase tracking-wide">
                      Alocações Totais
                    </span>
                    <Calendar className="w-4 h-4 text-primary" />
                  </div>
                  <p className="text-2xl font-bold text-foreground">
                    {resultado.totalRegistros}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    Linhas válidas da planilha
                  </p>
                </div>
              </div>

              {/* Alerta Destacado se houver salas subutilizadas */}
              {resultado.totalSalasAlerta > 0 && (
                <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 flex items-start gap-3 text-amber-950 dark:text-amber-200">
                  <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <div className="text-xs flex-1">
                    <p className="font-semibold text-sm text-amber-800 dark:text-amber-300">
                      Alerta de Subutilização de Salas ({resultado.totalSalasAlerta}{" "}
                      {resultado.totalSalasAlerta === 1 ? "sala" : "salas"})
                    </p>
                    <p className="mt-1 opacity-90 leading-relaxed">
                      Foram detectadas salas alocadas em <strong>apenas 1 turno e até 2 dias da semana</strong>.
                      Isso pode indicar salas ociosas no restante da semana ou potencial para otimização de turmas.
                    </p>
                    <div className="mt-2.5 flex items-center gap-2">
                      <Button
                        size="sm"
                        variant={apenasAlerta ? "default" : "outline"}
                        onClick={() => setApenasAlerta(!apenasAlerta)}
                        className={`h-7 text-xs ${
                          apenasAlerta
                            ? "bg-amber-600 hover:bg-amber-700 text-white"
                            : "border-amber-500/40 text-amber-800 dark:text-amber-300 bg-amber-500/5 hover:bg-amber-500/15"
                        }`}
                      >
                        {apenasAlerta
                          ? "Mostrando apenas salas em alerta (Clique para ver todas)"
                          : "Filtrar e ver apenas as salas em alerta"}
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              {/* Navegação em Abas */}
              <Tabs defaultValue="salas" className="w-full">
                <TabsList className="grid grid-cols-2 max-w-sm mb-3">
                  <TabsTrigger value="salas" className="text-xs">
                    Todas as Salas ({resultado.salas.length})
                  </TabsTrigger>
                  <TabsTrigger value="turnos" className="text-xs">
                    Salas por Turno ({resultado.salasPorTurno.length})
                  </TabsTrigger>
                </TabsList>

                {/* Aba 1: Tabela de Salas com Filtros */}
                <TabsContent value="salas" className="space-y-3 m-0">
                  {/* Barra de Filtros */}
                  <div className="flex flex-wrap items-center gap-2 bg-secondary/20 p-2.5 rounded-xl border border-border">
                    <div className="relative flex-1 min-w-[200px]">
                      <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        placeholder="Buscar por sala, cidade ou unidade..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-8 h-8 text-xs bg-card"
                      />
                    </div>

                    {/* Filtro Cidade */}
                    {resultado.cidades.length > 1 && (
                      <select
                        value={filtroCidade}
                        onChange={(e) => setFiltroCidade(e.target.value)}
                        className="h-8 px-2.5 rounded-md text-xs border border-border bg-card text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                      >
                        <option value="todas">Todas as Cidades ({resultado.cidades.length})</option>
                        {resultado.cidades.map((cid) => (
                          <option key={cid} value={cid}>
                            {cid}
                          </option>
                        ))}
                      </select>
                    )}

                    {/* Filtro Turno */}
                    <select
                      value={filtroTurno}
                      onChange={(e) => setFiltroTurno(e.target.value)}
                      className="h-8 px-2.5 rounded-md text-xs border border-border bg-card text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                    >
                      <option value="todos">Todos os Turnos ({resultado.turnosDisponiveis.length})</option>
                      {resultado.turnosDisponiveis.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>

                    {/* Toggle Apenas Alertas */}
                    <Button
                      variant={apenasAlerta ? "destructive" : "outline"}
                      size="sm"
                      onClick={() => setApenasAlerta(!apenasAlerta)}
                      className="h-8 text-xs flex items-center gap-1.5"
                    >
                      <AlertTriangle className="w-3.5 h-3.5" />
                      Apenas Alertas {apenasAlerta && `(${resultado.totalSalasAlerta})`}
                    </Button>
                  </div>

                  {/* Tabela de Salas */}
                  <div className="border border-border rounded-xl overflow-hidden bg-card shadow-sm">
                    <Table>
                      <TableHeader className="bg-secondary/40">
                        <TableRow className="border-border hover:bg-transparent">
                          <TableHead className="w-[120px] text-xs font-semibold">Status</TableHead>
                          <TableHead className="text-xs font-semibold">Cidade / Unidade</TableHead>
                          <TableHead className="text-xs font-semibold">Sala Base</TableHead>
                          <TableHead className="text-xs font-semibold">Turnos Usados</TableHead>
                          <TableHead className="text-xs font-semibold">Dias Usados</TableHead>
                          <TableHead className="w-[80px] text-center text-xs font-semibold">Ocorrências</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {salasFiltradas.length === 0 ? (
                          <TableRow>
                            <TableCell
                              colSpan={6}
                              className="text-center py-8 text-xs text-muted-foreground"
                            >
                              Nenhuma sala encontrada com os filtros selecionados.
                            </TableCell>
                          </TableRow>
                        ) : (
                          salasFiltradas.map((sala) => (
                            <TableRow
                              key={sala.id}
                              className={`text-xs border-border/60 transition-colors ${
                                sala.isAlerta ? "bg-amber-500/5 hover:bg-amber-500/10" : ""
                              }`}
                            >
                              {/* Status */}
                              <TableCell>
                                {sala.isAlerta ? (
                                  <Badge
                                    variant="outline"
                                    className="bg-amber-500/15 border-amber-500/40 text-amber-700 dark:text-amber-400 font-semibold gap-1 whitespace-nowrap text-[10px]"
                                  >
                                    <AlertTriangle className="w-3 h-3" />
                                    1 Turno e 1 Dia
                                  </Badge>
                                ) : (
                                  <Badge
                                    variant="outline"
                                    className="bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-400 gap-1 text-[10px]"
                                  >
                                    <CheckCircle2 className="w-3 h-3" />
                                    Regular
                                  </Badge>
                                )}
                              </TableCell>

                              {/* Cidade / Unidade */}
                              <TableCell>
                                <p className="font-medium text-foreground">{sala.cidade}</p>
                                <p className="text-[11px] text-muted-foreground">{sala.unidade}</p>
                              </TableCell>

                              {/* Sala Base */}
                              <TableCell>
                                <p className="font-bold text-foreground text-sm">
                                  {sala.salaBase}
                                </p>
                                {sala.nomesOriginais.length > 0 &&
                                  sala.nomesOriginais.some(
                                    (nome) => nome !== sala.salaBase
                                  ) && (
                                    <div className="flex flex-wrap gap-1 mt-0.5">
                                      {sala.nomesOriginais
                                        .filter((n) => n !== sala.salaBase)
                                        .map((n, idx) => (
                                          <span
                                            key={idx}
                                            className="text-[10px] text-muted-foreground/90 bg-secondary px-1.5 py-0.5 rounded font-mono"
                                          >
                                            {n}
                                          </span>
                                        ))}
                                    </div>
                                  )}
                              </TableCell>

                              {/* Turnos Usados */}
                              <TableCell>
                                <div className="flex flex-wrap gap-1">
                                  {sala.turnosUsados.map((t, idx) => (
                                    <Badge
                                      key={idx}
                                      variant="secondary"
                                      className="text-[10px] font-normal"
                                    >
                                      {t}
                                    </Badge>
                                  ))}
                                </div>
                                <span className="text-[10px] text-muted-foreground mt-0.5 block">
                                  {sala.turnosUsados.length}{" "}
                                  {sala.turnosUsados.length === 1 ? "turno" : "turnos"}
                                </span>
                              </TableCell>

                              {/* Dias Usados */}
                              <TableCell>
                                <div className="flex flex-wrap gap-1">
                                  {sala.diasUsados.map((d, idx) => (
                                    <Badge
                                      key={idx}
                                      variant="outline"
                                      className={`text-[10px] ${
                                        sala.isAlerta
                                          ? "border-amber-500/50 text-amber-800 dark:text-amber-300"
                                          : "border-border"
                                      }`}
                                    >
                                      {d}
                                    </Badge>
                                  ))}
                                </div>
                                <span className="text-[10px] text-muted-foreground mt-0.5 block">
                                  {sala.diasUsados.length}{" "}
                                  {sala.diasUsados.length === 1 ? "dia" : "dias"} na semana
                                </span>
                              </TableCell>

                              {/* Total Ocorrências */}
                              <TableCell className="text-center font-semibold text-muted-foreground">
                                {sala.totalOcorrencias}
                              </TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  </div>
                </TabsContent>

                {/* Aba 2: Visão Agrupada por Turno */}
                <TabsContent value="turnos" className="space-y-3 m-0">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {resultado.salasPorTurno.map((item) => (
                      <div
                        key={item.turno}
                        className="bg-card border border-border rounded-xl p-4 shadow-sm flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-center justify-between pb-2 border-b border-border/60">
                            <span className="text-sm font-bold text-foreground flex items-center gap-1.5">
                              <Clock className="w-4 h-4 text-primary" />
                              {item.turno}
                            </span>
                            <Badge variant="default" className="text-xs font-semibold">
                              {item.totalSalasUnicas}{" "}
                              {item.totalSalasUnicas === 1 ? "sala" : "salas"}
                            </Badge>
                          </div>

                          <p className="text-[11px] text-muted-foreground mt-2">
                            Salas ativas neste turno:
                          </p>
                          <div className="mt-1.5 flex flex-wrap gap-1 max-h-36 overflow-y-auto pr-1">
                            {item.salas.map((salaNome, idx) => (
                              <span
                                key={idx}
                                className="text-[10px] bg-secondary/80 text-foreground px-2 py-0.5 rounded border border-border"
                              >
                                {salaNome}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="mt-3 pt-2 border-t border-border/40 text-[11px] text-muted-foreground flex justify-between items-center">
                          <span>Ocupação no período</span>
                          <span className="font-semibold text-primary">
                            {Math.round(
                              (item.totalSalasUnicas / resultado.totalSalasUnicas) * 100
                            )}
                            % do total
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
