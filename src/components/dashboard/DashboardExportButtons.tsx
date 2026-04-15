import { FileDown, Printer, FileText } from "lucide-react";
import { DashboardRecord } from "@/hooks/useDashboardData";
import { TurnoAgg } from "@/pages/DashboardPage";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

interface Props {
  cidade: string;
  filtered: DashboardRecord[];
  byTurno: TurnoAgg[];
  total: number;
}

export const DashboardExportButtons = ({ cidade, filtered, byTurno, total }: Props) => {

  const handlePDF = () => {
    const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
    const pageW = doc.internal.pageSize.getWidth();
    const now = new Date().toLocaleString("pt-BR");

    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text(`Dashboard Acadêmico — ${cidade}`, 14, 18);
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.text(`Gerado em: ${now}`, 14, 24);

    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text("Resumo por Turno", 14, 34);

    autoTable(doc, {
      startY: 38,
      head: [["Turno", "Total Enturmados", "% do Total"]],
      body: [
        ...byTurno.map((t) => [
          t.turno,
          String(t.total),
          total > 0 ? `${Math.round((t.total / total) * 100)}%` : "0%",
        ]),
        ["TOTAL", String(total), "100%"],
      ],
      styles: { fontSize: 9 },
      headStyles: { fillColor: [37, 99, 235] },
      margin: { left: 14, right: 14 },
      didParseCell: (data) => {
        if (data.row.index === byTurno.length && data.section === "body") {
          data.cell.styles.fontStyle = "bold";
        }
      },
    });

    const finalY = (doc as any).lastAutoTable?.finalY ?? 80;
    const detailStartY = finalY + 12;

    if (detailStartY > doc.internal.pageSize.getHeight() - 30) {
      doc.addPage();
      doc.setFontSize(12);
      doc.setFont("helvetica", "bold");
      doc.text("Dados Detalhados", 14, 18);
      autoTable(doc, {
        startY: 22,
        head: [["Cidade", "IES", "Curso", "Turno", "Semestre", "Modalidade", "Enturmado", "Confirmado", "Pendente"]],
        body: filtered.map((r) => [
          r.cidade, r.ies, r.curso, r.turno, String(r.semestre),
          r.modalidade ?? "", String(r.enturmado), String(r.confirmado), String(r.pendente),
        ]),
        styles: { fontSize: 7 },
        headStyles: { fillColor: [37, 99, 235] },
        margin: { left: 14, right: 14 },
      });
    } else {
      doc.setFontSize(12);
      doc.setFont("helvetica", "bold");
      doc.text("Dados Detalhados", 14, detailStartY);
      autoTable(doc, {
        startY: detailStartY + 4,
        head: [["Cidade", "IES", "Curso", "Turno", "Semestre", "Modalidade", "Enturmado", "Confirmado", "Pendente"]],
        body: filtered.map((r) => [
          r.cidade, r.ies, r.curso, r.turno, String(r.semestre),
          r.modalidade ?? "", String(r.enturmado), String(r.confirmado), String(r.pendente),
        ]),
        styles: { fontSize: 7 },
        headStyles: { fillColor: [37, 99, 235] },
        margin: { left: 14, right: 14 },
      });
    }

    const totalPages = doc.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setFont("helvetica", "normal");
      doc.text(`Página ${i} de ${totalPages}`, pageW - 14, doc.internal.pageSize.getHeight() - 8, { align: "right" });
    }

    doc.save(`relatorio_${cidade.replace(/\s+/g, "_")}.pdf`);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExcel = async () => {
    const wb = new ExcelJS.Workbook();

    const ws1 = wb.addWorksheet("Resumo por Turno");
    ws1.columns = [
      { header: "Turno", key: "turno", width: 22 },
      { header: "Total Enturmados", key: "total", width: 18 },
      { header: "% do Total", key: "pct", width: 14 },
    ];
    ws1.getRow(1).font = { bold: true };
    byTurno.forEach((t) => {
      ws1.addRow({
        turno: t.turno,
        total: t.total,
        pct: total > 0 ? `${Math.round((t.total / total) * 100)}%` : "0%",
      });
    });
    ws1.addRow({});
    ws1.addRow({ turno: "TOTAL", total, pct: "100%" }).font = { bold: true };

    const ws2 = wb.addWorksheet("Dados Detalhados");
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
    filtered.forEach((r) => {
      ws2.addRow({
        cidade: r.cidade, ies: r.ies, curso: r.curso, turno: r.turno,
        semestre: r.semestre, modalidade: r.modalidade ?? "",
        enturmado: r.enturmado, confirmado: r.confirmado, pendente: r.pendente,
      });
    });

    const buffer = await wb.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    saveAs(blob, `dashboard_${cidade.replace(/\s+/g, "_")}.xlsx`);
  };

  const btnStyle: React.CSSProperties = {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    padding: "6px 14px",
    borderRadius: 8,
    fontSize: 12,
    fontWeight: 600,
    border: "1px solid #d1d5db",
    background: "#fff",
    color: "#374151",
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
