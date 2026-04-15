import { FileDown, Printer } from "lucide-react";
import { DashboardRecord } from "@/hooks/useDashboardData";
import { TurnoAgg } from "@/pages/DashboardPage";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";

interface Props {
  cidade: string;
  filtered: DashboardRecord[];
  byTurno: TurnoAgg[];
  total: number;
}

export const DashboardExportButtons = ({ cidade, filtered, byTurno, total }: Props) => {

  const handlePrint = () => {
    window.print();
  };

  const handleExcel = async () => {
    const wb = new ExcelJS.Workbook();

    // Sheet 1: Resumo por turno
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

    // Sheet 2: Dados detalhados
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
        cidade: r.cidade,
        ies: r.ies,
        curso: r.curso,
        turno: r.turno,
        semestre: r.semestre,
        modalidade: r.modalidade ?? "",
        enturmado: r.enturmado,
        confirmado: r.confirmado,
        pendente: r.pendente,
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
      <button type="button" onClick={handlePrint} style={btnStyle} title="Imprimir / Salvar PDF">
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
