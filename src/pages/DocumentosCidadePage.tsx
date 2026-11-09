import { useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  FolderDown,
  FileText,
  FileSpreadsheet,
  FileCheck,
  Layers,
  Download,
  ExternalLink,
  MapPin,
  Building2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useUnits } from "@/hooks/useUnits";
import { toast } from "sonner";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";

export const SHAREPOINT_ROOT_URL =
  "https://aquivocepode-my.sharepoint.com/:f:/r/personal/adm_acad2_grupoavp_com_br/Documents/Documeentos%20Unidades?d=w3e80475e007c4e5c92d3bcf2290d3011&csf=1&web=1&e=yE5VZ1";

/** Monta o link direto para a pasta da cidade no SharePoint (download=1 força o .zip) */
export const getSharepointCityDownloadUrl = (cidade: string) => {
  const cleanCity = cidade.trim();
  return `https://aquivocepode-my.sharepoint.com/:f:/r/personal/adm_acad2_grupoavp_com_br/Documents/Documeentos%20Unidades/${encodeURIComponent(cleanCity)}?csf=1&web=1&e=yE5VZ1&download=1`;
};

/** Link para navegar/visualizar a pasta no SharePoint */
export const getSharepointCityViewUrl = (cidade: string) => {
  const cleanCity = cidade.trim();
  const encodedPath = encodeURIComponent(
    `/personal/adm_acad2_grupoavp_com_br/Documents/Documeentos Unidades/${cleanCity}`
  );
  return `https://aquivocepode-my.sharepoint.com/personal/adm_acad2_grupoavp_com_br/Documents/Documeentos%20Unidades?id=${encodedPath}&csf=1&web=1&e=yE5VZ1`;
};

const DocumentosCidadePage = () => {
  const { cidade: cidadeParam } = useParams<{ cidade: string }>();
  const navigate = useNavigate();
  const { data: units = [], isLoading } = useUnits();

  const cidade = cidadeParam ? decodeURIComponent(cidadeParam) : "";

  const unit = useMemo(
    () => units.find((u) => u.cidade.trim().toLowerCase() === cidade.toLowerCase()),
    [units, cidade]
  );

  /** Baixa a pasta da cidade direto do SharePoint como .zip */
  const handleDownloadPastaSharepoint = () => {
    const url = getSharepointCityDownloadUrl(cidade);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Documentos_${cidade}.zip`;
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    toast.success(`Download iniciado — Documentos de ${cidade}`);
  };

  /** Gera e baixa a Ficha Cadastral em PDF */
  const handleDownloadPdf = () => {
    if (!unit) return;
    try {
      const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

      // Cabeçalho azul institucional
      doc.setFillColor(30, 64, 175);
      doc.rect(0, 0, 210, 22, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.text("GRUPO AVP — FICHA CADASTRAL DA UNIDADE", 14, 14);
      doc.setFontSize(9);
      doc.setFont("helvetica", "normal");
      doc.text(`Emitido em: ${new Date().toLocaleDateString("pt-BR")}`, 158, 14);

      // Título da unidade
      doc.setTextColor(30, 41, 59);
      doc.setFontSize(16);
      doc.setFont("helvetica", "bold");
      doc.text(`${unit.cidade} — ${unit.estado}`, 14, 32);
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(100, 116, 139);
      doc.text(
        `Código: ${unit.codigo}${unit.universidade ? " | " + unit.universidade : ""}`,
        14,
        38
      );

      // Tabela de dados
      autoTable(doc, {
        startY: 44,
        head: [["Campo", "Informação"]],
        body: [
          ["Código da Unidade", unit.codigo || "—"],
          ["Cidade / UF", `${unit.cidade} / ${unit.estado}`],
          ["Universidade / Faculdade", unit.universidade || "—"],
          ["Endereço Completo", unit.endereco || "—"],
          ["Contrato / Aluguel", unit.aluguel || "—"],
          ["Coordenador(a)", unit.coordenador?.nome || "—"],
          ["Telefone Coordenador", unit.coordenador?.telefone || "—"],
          ["E-mail Coordenador", unit.coordenador?.email || "—"],
          ["Gerente", unit.gerente?.nome || "—"],
          ["Telefone Gerente", unit.gerente?.telefone || "—"],
          ["E-mail Gerente", unit.gerente?.email || "—"],
          ["Responsável RH", unit.responsavelRH || "—"],
          ["Responsável Calendário", unit.responsavelCalendario || "—"],
          ["Responsável CAP", unit.responsavelCAP || "—"],
        ],
        theme: "striped",
        headStyles: {
          fillColor: [30, 64, 175],
          textColor: [255, 255, 255],
          fontStyle: "bold",
          fontSize: 10,
        },
        styles: { fontSize: 9, cellPadding: 3.5, textColor: [51, 65, 85] },
        columnStyles: { 0: { fontStyle: "bold", cellWidth: 60 } },
      });

      doc.save(`Ficha_${unit.cidade}_${unit.codigo}.pdf`);
      toast.success("Ficha PDF gerada com sucesso!");
    } catch {
      toast.error("Erro ao gerar o PDF.");
    }
  };

  /** Gera e baixa os dados da unidade em Excel */
  const handleDownloadExcel = async () => {
    if (!unit) return;
    try {
      const wb = new ExcelJS.Workbook();
      const ws = wb.addWorksheet("Dados da Unidade");
      ws.columns = [
        { header: "Campo", key: "campo", width: 30 },
        { header: "Informação", key: "valor", width: 50 },
      ];
      ws.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
      ws.getRow(1).fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FF1E40AF" },
      };
      ws.addRows([
        { campo: "Código da Unidade", valor: unit.codigo || "—" },
        { campo: "Cidade", valor: unit.cidade },
        { campo: "Estado", valor: unit.estado },
        { campo: "Universidade", valor: unit.universidade || "—" },
        { campo: "Endereço", valor: unit.endereco || "—" },
        { campo: "Aluguel / Contrato", valor: unit.aluguel || "—" },
        { campo: "Coordenador(a)", valor: unit.coordenador?.nome || "—" },
        { campo: "Telefone Coordenador", valor: unit.coordenador?.telefone || "—" },
        { campo: "E-mail Coordenador", valor: unit.coordenador?.email || "—" },
        { campo: "Gerente", valor: unit.gerente?.nome || "—" },
        { campo: "Telefone Gerente", valor: unit.gerente?.telefone || "—" },
        { campo: "E-mail Gerente", valor: unit.gerente?.email || "—" },
        { campo: "Responsável RH", valor: unit.responsavelRH || "—" },
        { campo: "Responsável Calendário", valor: unit.responsavelCalendario || "—" },
        { campo: "Responsável CAP", valor: unit.responsavelCAP || "—" },
      ]);
      const buffer = await wb.xlsx.writeBuffer();
      saveAs(new Blob([buffer]), `Dados_${unit.cidade}_${unit.codigo}.xlsx`);
      toast.success("Planilha Excel gerada com sucesso!");
    } catch {
      toast.error("Erro ao gerar o Excel.");
    }
  };

  return (
    <div className="min-h-screen bg-home-surface text-foreground">
      {/* Header */}
      <header className="border-b border-border bg-card sticky top-0 z-40 shadow-2xs">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-6 py-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate("/documentos")}
              className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">Documentos</span>
            </button>

            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-home-blue-soft text-avp-blue">
                <FolderDown className="h-4 w-4" />
              </div>
              <h1 className="text-[15px] font-semibold text-foreground truncate max-w-[200px] sm:max-w-none">
                {cidade || "Documentos"}
              </h1>
            </div>
          </div>

          <Button
            variant="outline"
            size="sm"
            asChild
            className="text-xs gap-1.5 hover:border-primary/50"
          >
            <a
              href={SHAREPOINT_ROOT_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              <ExternalLink className="h-3.5 w-3.5 text-primary" />
              <span className="hidden sm:inline">Repositório Geral</span>
            </a>
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-8 space-y-6">
        {/* Painel da Unidade */}
        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-20 w-full rounded-xl" />
            <Skeleton className="h-14 w-full rounded-xl" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-20 w-full rounded-xl" />
              ))}
            </div>
          </div>
        ) : !unit ? (
          <div className="py-20 text-center flex flex-col items-center">
            <Building2 className="h-14 w-14 text-muted-foreground/40 mb-3" />
            <h2 className="text-base font-semibold text-foreground">
              Cidade não encontrada
            </h2>
            <p className="text-xs text-muted-foreground mt-1">
              Não encontramos a unidade "{cidade}" na base de dados.
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={() => navigate("/documentos")}
            >
              Voltar para Documentos
            </Button>
          </div>
        ) : (
          <>
            {/* Card de identificação da unidade */}
            <div className="flex items-center gap-4 p-5 rounded-2xl border border-border bg-card shadow-2xs">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-home-blue-soft text-avp-blue shadow-2xs shrink-0">
                <MapPin className="h-7 w-7" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-xl font-bold text-foreground tracking-tight">
                    {unit.cidade}
                  </h2>
                  <Badge variant="secondary" className="text-xs font-bold">
                    {unit.estado}
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    {unit.codigo}
                  </Badge>
                </div>
                {unit.universidade && (
                  <p className="text-xs text-muted-foreground mt-0.5 truncate">
                    {unit.universidade}
                  </p>
                )}
                {unit.endereco && (
                  <p className="text-xs text-muted-foreground truncate">{unit.endereco}</p>
                )}
              </div>
            </div>

            {/* Ação principal: Baixar pasta completa do SharePoint */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl border-2 border-primary/20 bg-primary/5">
              <div>
                <p className="text-sm font-semibold text-foreground flex items-center gap-2">
                  <FolderDown className="h-4 w-4 text-primary" />
                  Pasta Completa de {unit.cidade} — SharePoint
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Baixe todos os arquivos da cidade em um único arquivo .zip
                </p>
              </div>
              <div className="flex gap-2 w-full sm:w-auto shrink-0">
                <Button
                  size="sm"
                  onClick={handleDownloadPastaSharepoint}
                  className="flex-1 sm:flex-none gap-1.5 bg-avp-blue hover:bg-avp-blue/90 text-white text-xs font-medium"
                >
                  <Download className="h-3.5 w-3.5" />
                  Baixar Pasta (.zip)
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  asChild
                  className="flex-1 sm:flex-none gap-1.5 text-xs"
                >
                  <a
                    href={getSharepointCityViewUrl(unit.cidade)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Abrir no SharePoint
                  </a>
                </Button>
              </div>
            </div>

            {/* Downloads gerados pelo sistema */}
            <div>
              <p className="text-xs font-semibold uppercase text-muted-foreground tracking-wider mb-3">
                Downloads gerados pelo sistema
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Ficha PDF */}
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  className="group flex items-center justify-between p-4 rounded-xl border border-border bg-card hover:bg-muted/40 hover:border-primary/50 hover:shadow-xs transition-all text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="h-10 w-10 rounded-xl bg-home-blue-soft text-avp-blue flex items-center justify-center shrink-0">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                        Ficha Cadastral (.pdf)
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Gerado pelo sistema — dados completos da unidade
                      </p>
                    </div>
                  </div>
                  <Download className="h-4 w-4 text-muted-foreground group-hover:text-primary shrink-0 ml-3" />
                </button>

                {/* Planilha Excel */}
                <button
                  type="button"
                  onClick={handleDownloadExcel}
                  className="group flex items-center justify-between p-4 rounded-xl border border-border bg-card hover:bg-muted/40 hover:border-primary/50 hover:shadow-xs transition-all text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="h-10 w-10 rounded-xl bg-home-green-soft text-home-green-strong flex items-center justify-center shrink-0">
                      <FileSpreadsheet className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                        Dados da Unidade (.xlsx)
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Planilha com todos os campos cadastrais
                      </p>
                    </div>
                  </div>
                  <Download className="h-4 w-4 text-muted-foreground group-hover:text-primary shrink-0 ml-3" />
                </button>
              </div>
            </div>

            {/* Downloads do SharePoint por tipo */}
            <div>
              <p className="text-xs font-semibold uppercase text-muted-foreground tracking-wider mb-3">
                Documentos do SharePoint — por categoria
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  {
                    label: "Contrato de Locação & Aditivos",
                    desc: "Contrato vigente e histórico de aditivos",
                    icon: FileText,
                    iconClass: "bg-home-orange-soft text-home-orange-strong",
                  },
                  {
                    label: "Alvará & Licenças Municipais",
                    desc: "Alvará de funcionamento e demais licenças",
                    icon: FileCheck,
                    iconClass: "bg-home-green-soft text-home-green-strong",
                  },
                  {
                    label: "AVCB / Auto de Vistoria de Bombeiros",
                    desc: "Vistoria e laudo de incêndio vigente",
                    icon: FileCheck,
                    iconClass: "bg-home-orange-soft text-home-orange-strong",
                  },
                  {
                    label: "Planta Baixa & Mapa de Salas",
                    desc: "Layout e estrutura física da unidade",
                    icon: Layers,
                    iconClass: "bg-home-purple-soft text-home-purple-strong",
                  },
                ].map(({ label, desc, icon: Icon, iconClass }) => (
                  <button
                    key={label}
                    type="button"
                    onClick={handleDownloadPastaSharepoint}
                    className="group flex items-center justify-between p-4 rounded-xl border border-border bg-card hover:bg-muted/40 hover:border-primary/50 hover:shadow-xs transition-all text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${iconClass}`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                          {label}
                        </p>
                        <p className="text-xs text-muted-foreground">{desc}</p>
                      </div>
                    </div>
                    <Download className="h-4 w-4 text-muted-foreground group-hover:text-primary shrink-0 ml-3" />
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default DocumentosCidadePage;
