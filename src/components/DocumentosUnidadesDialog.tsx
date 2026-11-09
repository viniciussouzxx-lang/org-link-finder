import { useState, useMemo } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  FolderDown,
  Search,
  Download,
  FileText,
  ArrowLeft,
  Building2,
  FolderArchive,
  MapPin,
  FileCheck,
  Layers,
  FileSpreadsheet,
  CheckCircle2,
} from "lucide-react";
import { useUnits, Unit } from "@/hooks/useUnits";
import { toast } from "sonner";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const SHAREPOINT_ROOT_URL =
  "https://aquivocepode-my.sharepoint.com/:f:/r/personal/adm_acad2_grupoavp_com_br/Documents/Documeentos%20Unidades?d=w3e80475e007c4e5c92d3bcf2290d3011&csf=1&e=yE5VZ1";

/**
 * Converte a URL do SharePoint para forçar o download direto de arquivo/pasta
 * sem abrir a interface web do OneDrive/SharePoint.
 */
export const getDirectDownloadUrl = (url: string) => {
  let downloadUrl = url.replace(/([?&])web=1/g, "");
  if (!downloadUrl.includes("download=1")) {
    downloadUrl += downloadUrl.includes("?") ? "&download=1" : "?download=1";
  }
  return downloadUrl;
};

/**
 * Dispara o download direto silenciosamente na mesma página (sem abrir nova aba nem redirecionar).
 */
export const triggerDirectDownload = (url: string, filename?: string) => {
  const directUrl = getDirectDownloadUrl(url);

  // Disparo via link invisível
  const link = document.createElement("a");
  link.href = directUrl;
  if (filename) {
    link.download = filename;
  }
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();

  // Disparo via iframe oculto para navegadores com bloqueio de clique em link externo de download
  const iframe = document.createElement("iframe");
  iframe.style.display = "none";
  iframe.src = directUrl;
  document.body.appendChild(iframe);

  setTimeout(() => {
    try {
      if (document.body.contains(link)) document.body.removeChild(link);
      if (document.body.contains(iframe)) document.body.removeChild(iframe);
    } catch {
      // ignore
    }
  }, 10000);
};

export const getSharepointCityUrl = (cidade: string) => {
  const cleanCity = cidade.trim();
  const encodedPath = encodeURIComponent(
    `/personal/adm_acad2_grupoavp_com_br/Documents/Documeentos Unidades/${cleanCity}`
  );
  return `https://aquivocepode-my.sharepoint.com/personal/adm_acad2_grupoavp_com_br/Documents/Documeentos%20Unidades?id=${encodedPath}`;
};

export const DocumentosUnidadesDialog = ({ open, onOpenChange }: Props) => {
  const { data: units = [], isLoading } = useUnits();
  const [search, setSearch] = useState("");
  const [selectedCity, setSelectedCity] = useState<Unit | null>(null);
  const [downloading, setDownloading] = useState<string | null>(null);

  // Agrupa cidades únicas ordenadas alfabeticamente
  const uniqueCities = useMemo(() => {
    const map = new Map<string, Unit>();
    units.forEach((u) => {
      const key = u.cidade.trim().toLowerCase();
      if (!map.has(key)) {
        map.set(key, u);
      }
    });
    return Array.from(map.values()).sort((a, b) =>
      a.cidade.localeCompare(b.cidade, "pt-BR")
    );
  }, [units]);

  // Filtra cidades pelo termo de busca
  const filteredCities = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return uniqueCities;
    return uniqueCities.filter(
      (u) =>
        u.cidade.toLowerCase().includes(q) ||
        u.estado.toLowerCase().includes(q) ||
        u.codigo.toLowerCase().includes(q)
    );
  }, [uniqueCities, search]);

  const handleClose = (newOpen: boolean) => {
    if (!newOpen) {
      setSelectedCity(null);
      setSearch("");
      setDownloading(null);
    }
    onOpenChange(newOpen);
  };

  /**
   * Baixa a pasta de documentos do SharePoint diretamente sem abrir nova aba.
   */
  const handleDownloadSharepointDocs = (cidade: string) => {
    setDownloading(cidade);
    toast.success(`Iniciando download dos documentos de ${cidade}...`, {
      description: "O arquivo será salvo diretamente na sua pasta de Downloads.",
    });

    const cityUrl = getSharepointCityUrl(cidade);
    triggerDirectDownload(cityUrl, `Documentos_${cidade}.zip`);

    setTimeout(() => setDownloading(null), 2500);
  };

  /**
   * Baixa todo o repositório geral de documentos diretamente.
   */
  const handleDownloadAllDocs = () => {
    toast.success("Iniciando download do pacote geral de documentos...", {
      description: "O arquivo será salvo na sua pasta de Downloads.",
    });
    triggerDirectDownload(SHAREPOINT_ROOT_URL, "Documeentos_Unidades.zip");
  };

  /**
   * Gera e baixa diretamente a Ficha Cadastral da Unidade em PDF.
   */
  const handleDownloadUnitPdf = (unit: Unit) => {
    try {
      const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

      // Cabeçalho institucional azul
      doc.setFillColor(30, 64, 175);
      doc.rect(0, 0, 210, 22, "F");

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.text("GRUPO AVP - DOCUMENTO CADASTRAL DA UNIDADE", 14, 14);

      doc.setFontSize(9);
      doc.setFont("helvetica", "normal");
      doc.text(`Data: ${new Date().toLocaleDateString("pt-BR")}`, 165, 14);

      // Título da unidade
      doc.setTextColor(30, 41, 59);
      doc.setFontSize(16);
      doc.setFont("helvetica", "bold");
      doc.text(`${unit.cidade} - ${unit.estado}`, 14, 32);

      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(100, 116, 139);
      doc.text(
        `Código: ${unit.codigo} | Instituição: ${unit.universidade || "Não informada"}`,
        14,
        38
      );

      // Tabela de dados cadastrais
      autoTable(doc, {
        startY: 44,
        head: [["Item / Campo", "Informação Cadastrada"]],
        body: [
          ["Código da Unidade", unit.codigo || "-"],
          ["Cidade / UF", `${unit.cidade} / ${unit.estado}`],
          ["Universidade / Faculdade", unit.universidade || "-"],
          ["Endereço Completo", unit.endereco || "-"],
          ["Contrato de Locação / Aluguel", unit.aluguel || "-"],
          ["Nome do Coordenador(a)", unit.coordenador?.nome || "-"],
          ["Telefone do Coordenador", unit.coordenador?.telefone || "-"],
          ["E-mail do Coordenador", unit.coordenador?.email || "-"],
          ["Nome do Gerente", unit.gerente?.nome || "-"],
          ["Telefone do Gerente", unit.gerente?.telefone || "-"],
          ["E-mail do Gerente", unit.gerente?.email || "-"],
          ["Responsável RH", unit.responsavelRH || "-"],
          ["Responsável Calendário", unit.responsavelCalendario || "-"],
          ["Responsável Contas a Pagar (CAP)", unit.responsavelCAP || "-"],
        ],
        theme: "striped",
        headStyles: {
          fillColor: [30, 64, 175],
          textColor: [255, 255, 255],
          fontStyle: "bold",
          fontSize: 10,
        },
        styles: {
          fontSize: 9,
          cellPadding: 3.5,
          textColor: [51, 65, 85],
        },
        columnStyles: {
          0: { fontStyle: "bold", cellWidth: 60 },
        },
      });

      doc.save(`Documento_Unidade_${unit.cidade}_${unit.codigo}.pdf`);
      toast.success(`Ficha em PDF de ${unit.cidade} baixada com sucesso!`);
    } catch {
      toast.error("Erro ao gerar o documento PDF.");
    }
  };

  /**
   * Gera e baixa diretamente a Planilha da Unidade em Excel (.xlsx).
   */
  const handleDownloadUnitExcel = async (unit: Unit) => {
    try {
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet("Dados da Unidade");

      worksheet.columns = [
        { header: "Campo", key: "campo", width: 28 },
        { header: "Informação Cadastrada", key: "valor", width: 50 },
      ];

      worksheet.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
      worksheet.getRow(1).fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FF1E40AF" },
      };

      worksheet.addRows([
        { campo: "Código da Unidade", valor: unit.codigo || "-" },
        { campo: "Cidade", valor: unit.cidade },
        { campo: "Estado", valor: unit.estado },
        { campo: "Universidade", valor: unit.universidade || "-" },
        { campo: "Endereço", valor: unit.endereco || "-" },
        { campo: "Aluguel / Contrato", valor: unit.aluguel || "-" },
        { campo: "Coordenador(a)", valor: unit.coordenador?.nome || "-" },
        { campo: "Telefone Coordenador", valor: unit.coordenador?.telefone || "-" },
        { campo: "E-mail Coordenador", valor: unit.coordenador?.email || "-" },
        { campo: "Gerente", valor: unit.gerente?.nome || "-" },
        { campo: "Telefone Gerente", valor: unit.gerente?.telefone || "-" },
        { campo: "E-mail Gerente", valor: unit.gerente?.email || "-" },
        { campo: "Responsável RH", valor: unit.responsavelRH || "-" },
        { campo: "Responsável Calendário", valor: unit.responsavelCalendario || "-" },
        { campo: "Responsável CAP", valor: unit.responsavelCAP || "-" },
      ]);

      const buffer = await workbook.xlsx.writeBuffer();
      saveAs(
        new Blob([buffer]),
        `Documento_Unidade_${unit.cidade}_${unit.codigo}.xlsx`
      );
      toast.success(`Planilha Excel de ${unit.cidade} baixada com sucesso!`);
    } catch {
      toast.error("Erro ao gerar a planilha Excel.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] flex flex-col p-0 overflow-hidden bg-card border-border">
        {/* Cabeçalho do Modal */}
        <DialogHeader className="p-6 pb-4 border-b border-border bg-muted/20">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-home-blue-soft text-avp-blue shadow-2xs">
                <FolderDown className="h-6 w-6" />
              </div>
              <div>
                <DialogTitle className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
                  Documentos das Unidades
                  <Badge variant="outline" className="text-xs font-normal">
                    Download Direto
                  </Badge>
                </DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                  Baixe os documentos oficiais de cada cidade diretamente pelo site, sem sair da página
                </DialogDescription>
              </div>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={handleDownloadAllDocs}
              className="hidden sm:flex items-center gap-1.5 text-xs hover:border-primary/50"
              title="Baixar pacote completo de documentos"
            >
              <Download className="h-3.5 w-3.5 text-primary" />
              <span>Baixar Todos</span>
            </Button>
          </div>
        </DialogHeader>

        {/* Conteúdo Dinâmico */}
        <div className="flex-1 overflow-hidden p-6 flex flex-col gap-4">
          {!selectedCity ? (
            /* VISÃO 1: LISTAGEM DE CIDADES COM BOTÃO DE DOWNLOAD DIRETO */
            <>
              <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Pesquisar cidade por nome, estado ou código..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-9 h-10 text-sm bg-background"
                    autoFocus
                  />
                </div>
                <div className="text-xs text-muted-foreground whitespace-nowrap self-center">
                  {filteredCities.length}{" "}
                  {filteredCities.length === 1 ? "cidade" : "cidades"}
                </div>
              </div>

              {/* Botão de download geral visível em mobile */}
              <div className="sm:hidden">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleDownloadAllDocs}
                  className="w-full text-xs flex items-center justify-center gap-2"
                >
                  <Download className="h-3.5 w-3.5 text-primary" />
                  Baixar Todos os Documentos (.zip)
                </Button>
              </div>

              {/* Grid de Botões de Cidades */}
              <ScrollArea className="flex-1 -mx-2 px-2 max-h-[52vh]">
                {isLoading ? (
                  <div className="py-12 text-center text-sm text-muted-foreground animate-pulse">
                    Carregando cidades...
                  </div>
                ) : filteredCities.length === 0 ? (
                  <div className="py-12 text-center flex flex-col items-center justify-center">
                    <Building2 className="h-10 w-10 text-muted-foreground/40 mb-2" />
                    <p className="text-sm font-medium text-foreground">
                      Nenhuma cidade encontrada
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Tente outro termo de pesquisa.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 pt-1">
                    {filteredCities.map((unit) => (
                      <div
                        key={unit.id}
                        className="group flex items-center justify-between p-2.5 rounded-xl border border-border/70 bg-card hover:border-primary/40 hover:bg-muted/30 transition-all text-left"
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedCity(unit)}
                          className="flex-1 min-w-0 pr-2 cursor-pointer text-left"
                        >
                          <p className="text-sm font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                            {unit.cidade}
                          </p>
                          <p className="text-[11px] text-muted-foreground truncate">
                            {unit.codigo} • {unit.estado}
                          </p>
                        </button>

                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDownloadSharepointDocs(unit.cidade)}
                          className="h-8 w-8 text-muted-foreground hover:text-primary hover:bg-primary/10 shrink-0"
                          title={`Baixar documentos de ${unit.cidade} diretamente`}
                        >
                          <Download className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </ScrollArea>
            </>
          ) : (
            /* VISÃO 2: DOCUMENTOS DA CIDADE SELECIONADA PARA DOWNLOAD DIRETO */
            <div className="flex flex-col gap-4 animate-in fade-in-50 duration-200">
              {/* Barra superior de navegação */}
              <div className="flex items-center justify-between pb-3 border-b border-border">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedCity(null)}
                  className="gap-2 text-xs text-muted-foreground hover:text-foreground -ml-2"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Voltar para todas as cidades
                </Button>

                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-xs font-semibold">
                    {selectedCity.codigo}
                  </Badge>
                  <Badge variant="secondary" className="text-xs font-bold">
                    {selectedCity.estado}
                  </Badge>
                </div>
              </div>

              {/* Informações da Cidade */}
              <div className="flex items-center gap-3 p-4 rounded-xl bg-muted/40 border border-border/80">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-home-blue-soft text-avp-blue shadow-2xs shrink-0">
                  <MapPin className="h-6 w-6" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-lg font-bold text-foreground tracking-tight truncate">
                    {selectedCity.cidade} - {selectedCity.estado}
                  </h3>
                  <p className="text-xs text-muted-foreground truncate">
                    {selectedCity.universidade
                      ? `${selectedCity.universidade} • `
                      : ""}
                    {selectedCity.endereco || "Endereço cadastrado na unidade"}
                  </p>
                </div>
              </div>

              {/* Ação Principal: Baixar Pasta de Documentos Diretamente */}
              <div className="p-4 rounded-xl border-2 border-primary/20 bg-primary/5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <FolderArchive className="h-4 w-4 text-primary" />
                    <span className="text-sm font-semibold text-foreground">
                      Documentos Oficiais de {selectedCity.cidade}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Clique abaixo para iniciar o download direto de todos os arquivos da cidade para o seu computador.
                  </p>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
                  <Button
                    size="sm"
                    onClick={() => handleDownloadSharepointDocs(selectedCity.cidade)}
                    disabled={downloading === selectedCity.cidade}
                    className="w-full sm:w-auto text-xs gap-1.5 bg-avp-blue hover:bg-avp-blue/90 text-white font-medium shadow-xs"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>
                      {downloading === selectedCity.cidade
                        ? "Baixando..."
                        : "Baixar Documentos (.zip)"}
                    </span>
                  </Button>
                </div>
              </div>

              {/* Seção de Arquivos Disponíveis para Download Direto */}
              <div className="space-y-2 mt-1">
                <p className="text-xs font-semibold uppercase text-muted-foreground tracking-wider">
                  Downloads disponíveis desta unidade
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {/* Item 1: Ficha Cadastral Oficial em PDF */}
                  <button
                    type="button"
                    onClick={() => handleDownloadUnitPdf(selectedCity)}
                    className="flex items-center justify-between p-3 rounded-xl border border-border bg-card hover:bg-accent/10 hover:border-primary/40 transition-all text-left group cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="h-8 w-8 rounded-lg bg-home-blue-soft text-avp-blue flex items-center justify-center shrink-0">
                        <FileText className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                          Ficha Cadastral Oficial (.pdf)
                        </p>
                        <p className="text-[11px] text-muted-foreground truncate">
                          Gerado direto pelo sistema
                        </p>
                      </div>
                    </div>
                    <Download className="h-4 w-4 text-muted-foreground group-hover:text-primary shrink-0 ml-2" />
                  </button>

                  {/* Item 2: Dados em Planilha Excel */}
                  <button
                    type="button"
                    onClick={() => handleDownloadUnitExcel(selectedCity)}
                    className="flex items-center justify-between p-3 rounded-xl border border-border bg-card hover:bg-accent/10 hover:border-primary/40 transition-all text-left group cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="h-8 w-8 rounded-lg bg-home-green-soft text-home-green-strong flex items-center justify-center shrink-0">
                        <FileSpreadsheet className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                          Dados da Unidade (.xlsx)
                        </p>
                        <p className="text-[11px] text-muted-foreground truncate">
                          Planilha técnica completa
                        </p>
                      </div>
                    </div>
                    <Download className="h-4 w-4 text-muted-foreground group-hover:text-primary shrink-0 ml-2" />
                  </button>

                  {/* Item 3: Contrato de Locação & Alvará */}
                  <button
                    type="button"
                    onClick={() => handleDownloadSharepointDocs(selectedCity.cidade)}
                    className="flex items-center justify-between p-3 rounded-xl border border-border bg-card hover:bg-accent/10 hover:border-primary/40 transition-all text-left group cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="h-8 w-8 rounded-lg bg-home-orange-soft text-home-orange-strong flex items-center justify-center shrink-0">
                        <FileCheck className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                          Contrato & Licenças
                        </p>
                        <p className="text-[11px] text-muted-foreground truncate">
                          Alvará, AVCB e aditivos
                        </p>
                      </div>
                    </div>
                    <Download className="h-4 w-4 text-muted-foreground group-hover:text-primary shrink-0 ml-2" />
                  </button>

                  {/* Item 4: Mapa de Salas & Layout */}
                  <button
                    type="button"
                    onClick={() => handleDownloadSharepointDocs(selectedCity.cidade)}
                    className="flex items-center justify-between p-3 rounded-xl border border-border bg-card hover:bg-accent/10 hover:border-primary/40 transition-all text-left group cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="h-8 w-8 rounded-lg bg-home-purple-soft text-home-purple-strong flex items-center justify-center shrink-0">
                        <Layers className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                          Planta Baixa & Salas
                        </p>
                        <p className="text-[11px] text-muted-foreground truncate">
                          Estrutura física e layout
                        </p>
                      </div>
                    </div>
                    <Download className="h-4 w-4 text-muted-foreground group-hover:text-primary shrink-0 ml-2" />
                  </button>
                </div>
              </div>

              {/* Mensagem informativa de download direto */}
              <div className="pt-2 flex items-center justify-center gap-2 text-center text-xs text-muted-foreground">
                <CheckCircle2 className="h-3.5 w-3.5 text-green-600 shrink-0" />
                <span>
                  O download é realizado diretamente pelo navegador sem redirecionamento externo.
                </span>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
