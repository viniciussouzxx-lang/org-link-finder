import { FileDown, Printer, FileText } from "lucide-react";
import { DashboardRecord } from "@/hooks/useDashboardData";
import { TurnoAgg } from "@/pages/DashboardPage";
import { generateDashboardPdf } from "@/components/dashboard/DashboardPdfReport";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";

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

  const comparing = !!cidade2 && !!filtered2 && !!byTurno2 && total2 !== undefined;

  const handlePDF = () => {
    generateDashboardPdf({ cidade, byTurno, total, filters, userName, tipo });
  };

  const handlePrint = () => {
    window.print();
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
