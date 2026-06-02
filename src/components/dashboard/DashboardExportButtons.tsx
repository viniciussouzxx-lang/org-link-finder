import { FileDown, Printer, FileText } from "lucide-react";
import { DashboardRecord } from "@/hooks/useDashboardData";
import { TurnoAgg } from "@/pages/DashboardPage";
import { generateDashboardPdf } from "@/components/dashboard/DashboardPdfReport";
import { useDashboardTheme } from "@/hooks/useDashboardTheme";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

interface Props {
  cidade: string;
  filtered: DashboardRecord[];
  byTurno: TurnoAgg[];
  total: number;
  cidade2?: string;
  filtered2?: DashboardRecord[];
  byTurno2?: TurnoAgg[];
  total2?: number;
  filters?: Record<string, string[]>;
  userName?: string;
  tipo?: string | null;
}

export const DashboardExportButtons = ({
  cidade, filtered, byTurno, total,
  cidade2, filtered2, byTurno2, total2,
  filters, userName, tipo,
}: Props) => {
  const theme = useDashboardTheme();

  const comparing = !!cidade2 && !!filtered2 && !!byTurno2 && total2 !== undefined;

  const addCityPDF = (
    doc: jsPDF,
    cidadeLabel: string,
    byTurnoData: TurnoAgg[],
    totalVal: number,
    filteredData: DashboardRecord[],
    startY: number,
  ) => {
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text(cidadeLabel, 14, startY);

    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text("Resumo por Turno", 14, startY + 10);

    autoTable(doc, {
      startY: startY + 14,
      head: [["Turno", "Total Enturmados", "% do Total"]],
      body: [
        ...byTurnoData.map((t) => [
          t.turno,
          String(t.total),
          totalVal > 0 ? `${Math.round((t.total / totalVal) * 100)}%` : "0%",
        ]),
        ["TOTAL", String(totalVal), "100%"],
      ],
      styles: { fontSize: 9 },
      headStyles: { fillColor: [37, 99, 235] },
      margin: { left: 14, right: 14 },
      didParseCell: (data) => {
        if (data.row.index === byTurnoData.length && data.section === "body") {
          data.cell.styles.fontStyle = "bold";
        }
      },
    });

    const afterTurno = (doc as any).lastAutoTable?.finalY ?? startY + 60;
    const detailY = afterTurno + 10;

    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text("Dados Detalhados", 14, detailY);

    autoTable(doc, {
      startY: detailY + 4,
      head: [["Cidade", "IES", "Curso", "Turno", "Semestre", "Modalidade", "Enturmado", "Confirmado", "Pendente"]],
      body: filteredData.map((r) => [
        r.cidade, r.ies, r.curso, r.turno, String(r.semestre),
        r.modalidade ?? "", String(r.enturmado), String(r.confirmado), String(r.pendente),
      ]),
      styles: { fontSize: 7 },
      headStyles: { fillColor: [37, 99, 235] },
      margin: { left: 14, right: 14 },
    });

    return (doc as any).lastAutoTable?.finalY ?? detailY + 40;
  };

  const handlePDF = () => {
    const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
    const pageW = doc.internal.pageSize.getWidth();
    const now = new Date().toLocaleString("pt-BR");

    const title = comparing
      ? `Relatório Comparativo — ${cidade} × ${cidade2}`
      : `Dashboard Acadêmico — ${cidade}`;

    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text(title, 14, 18);
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.text(`Gerado em: ${now}`, 14, 24);

    addCityPDF(doc, cidade, byTurno, total, filtered, 34);

    if (comparing) {
      doc.addPage();
      addCityPDF(doc, cidade2!, byTurno2!, total2!, filtered2!, 18);
    }

    const totalPages = doc.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setFont("helvetica", "normal");
      doc.text(`Página ${i} de ${totalPages}`, pageW - 14, doc.internal.pageSize.getHeight() - 8, { align: "right" });
    }

    const filename = comparing
      ? `relatorio_${cidade.replace(/\s+/g, "_")}_vs_${cidade2!.replace(/\s+/g, "_")}.pdf`
      : `relatorio_${cidade.replace(/\s+/g, "_")}.pdf`;
    doc.save(filename);
  };

  const handlePrint = () => {
    generateDashboardPdf({ cidade, byTurno, total, filters, userName, tipo });
  };

  const addCityExcel = (
    wb: ExcelJS.Workbook,
    cidadeLabel: string,
    byTurnoData: TurnoAgg[],
    totalVal: number,
    filteredData: DashboardRecord[],
    suffix: string,
  ) => {
    const ws1 = wb.addWorksheet(`Resumo ${suffix}`);
    ws1.columns = [
      { header: "Turno", key: "turno", width: 22 },
      { header: "Total Enturmados", key: "total", width: 18 },
      { header: "% do Total", key: "pct", width: 14 },
    ];
    ws1.getRow(1).font = { bold: true };
    byTurnoData.forEach((t) => {
      ws1.addRow({
        turno: t.turno,
        total: t.total,
        pct: totalVal > 0 ? `${Math.round((t.total / totalVal) * 100)}%` : "0%",
      });
    });
    ws1.addRow({});
    ws1.addRow({ turno: "TOTAL", total: totalVal, pct: "100%" }).font = { bold: true };

    const ws2 = wb.addWorksheet(`Detalhado ${suffix}`);
    ws2.columns = [
      { header: "Cidade", key: "cidade", width: 18 },
      { header: "IES", key: "ies", width: 14 },
      { header: "Curso", key: "curso", width: 32 },
      { header: "Turno", key: "turno", width: 18 },
      { header: "Semestre", key: "semestre", width: 12 },
      { header: "Modalidade", key: "modalidade", width: 16 },
      { header: "Enturmado", key: "enturmado", width: 14 },
      { header: "Confirmado", key: "confirmado", width: 14 },
      { header: "Pendente", key: "pendente", width: 14 },
    ];
    ws2.getRow(1).font = { bold: true };
    filteredData.forEach((r) => {
      ws2.addRow({
        cidade: r.cidade, ies: r.ies, curso: r.curso, turno: r.turno,
        semestre: r.semestre, modalidade: r.modalidade ?? "",
        enturmado: r.enturmado, confirmado: r.confirmado, pendente: r.pendente,
      });
    });
  };

  const handleExcel = async () => {
    const wb = new ExcelJS.Workbook();

    if (comparing) {
      addCityExcel(wb, cidade, byTurno, total, filtered, cidade);
      addCityExcel(wb, cidade2!, byTurno2!, total2!, filtered2!, cidade2!);
    } else {
      addCityExcel(wb, cidade, byTurno, total, filtered, cidade);
    }

    const buffer = await wb.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    const filename = comparing
      ? `dashboard_${cidade.replace(/\s+/g, "_")}_vs_${cidade2!.replace(/\s+/g, "_")}.xlsx`
      : `dashboard_${cidade.replace(/\s+/g, "_")}.xlsx`;
    saveAs(blob, filename);
  };

  const btnStyle: React.CSSProperties = {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    padding: "6px 14px",
    borderRadius: 8,
    fontSize: 12,
    fontWeight: 600,
    border: `1px solid ${theme.cardBorder}`,
    background: theme.cardBg,
    color: theme.textSecondary,
    cursor: "pointer",
    transition: "all 0.15s",
  };

  return (
    <div style={{ display: "flex", gap: 8 }} className="print:hidden">
      <button type="button" onClick={handlePDF} style={btnStyle} title="Exportar Relatório PDF">
        <FileText size={14} />
        Relatório
      </button>
      <button type="button" onClick={handlePrint} style={btnStyle} title="Imprimir Dashboard">
        <Printer size={14} />
        Imprimir
      </button>
      <button type="button" onClick={handleExcel} style={btnStyle} title="Exportar Excel">
        <FileDown size={14} />
        Excel
      </button>
    </div>
  );
};
