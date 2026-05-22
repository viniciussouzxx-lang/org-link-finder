import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { BarChart3, Home, FileDown, Printer, FileText, Layers } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, LabelList } from "recharts";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

import { DashboardCitySelect } from "@/components/dashboard/DashboardCitySelect";
import { useRoomCities, useRoomData } from "@/hooks/useRoomData";

const COLOR_PRIMARY = "#185FA5";
const COLOR_ACCENT = "#10b981";
const COLOR_ORANGE = "#f97316";
const TURNO_COLORS = [
  "#185FA5",
  "#2563eb",
  "#3b82f6",
  "#f97316",
  "#fb923c",
  "#fdba74",
  "#8b5cf6",
  "#a78bfa",
  "#c4b5fd",
  "#7c3aed",
  "#10b981",
  "#34d399",
  "#6ee7b7",
];

const ClassCountsPage = () => {
  const navigate = useNavigate();
  const { data: cidades = [], isLoading: loadingCidades } = useRoomCities();
  const [cidade, setCidade] = useState<string | null>(null);
  const { data, isLoading } = useRoomData(cidade);

  const totalSalas = data?.totalSalas ?? 0;
  const usage = data?.usage ?? [];

  const peakUsage = useMemo(() => {
    const get = (turno: string) => usage.find((u) => u.turno === turno)?.salas_usadas ?? 0;

    const noiteGeral = get("Noite");

    const par1 = get("Noite N1") + get("Noite AB");
    const par2 = get("Noite N2") + get("Noite CD");
    const par3 = get("Noite N3") + get("Noite EF");

    const maiorPar = Math.max(par1, par2, par3);
    const picoNoturno = maiorPar + noiteGeral;

    const picoManha = Math.max(get("Manhã M1"), get("Manhã M2"), get("Manhã"));
    const picoTarde = Math.max(get("Tarde T1"), get("Tarde T2"), get("Tarde"));

    return Math.max(picoNoturno, picoManha, picoTarde);
  }, [usage]);

  const totalUtilizadas = peakUsage;
  const totalDisponiveis = Math.max(0, totalSalas - peakUsage);

  const chartData = useMemo(
    () => usage.map((u) => ({ turno: u.turno, qtd: u.salas_usadas })).filter((u) => u.qtd > 0),
    [usage],
  );

  // -------- EXPORTS --------
  const handlePDF = () => {
    if (!cidade) return;
    const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
    const now = new Date().toLocaleString("pt-BR");
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text(`Contagem de Salas — ${cidade}`, 14, 18);
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.text(`Gerado em: ${now}`, 14, 24);
    doc.text(
      `Total de Salas: ${totalSalas}  ·  Utilizadas: ${totalUtilizadas}  ·  Disponíveis: ${totalDisponiveis}`,
      14,
      30,
    );

    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text("Salas usadas por Turno", 14, 40);
    autoTable(doc, {
      startY: 44,
      head: [["Turno", "Salas Usadas"]],
      body: chartData.map((r) => [r.turno, String(r.qtd)]),
      styles: { fontSize: 10 },
      headStyles: { fillColor: [24, 95, 165] },
      margin: { left: 14, right: 14 },
    });

    const totalPages = doc.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setFont("helvetica", "normal");
      doc.text(
        `Página ${i} de ${totalPages}`,
        doc.internal.pageSize.getWidth() - 14,
        doc.internal.pageSize.getHeight() - 8,
        { align: "right" },
      );
    }
    doc.save(`contagem_salas_${cidade.replace(/\s+/g, "_")}.pdf`);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExcel = async () => {
    if (!cidade) return;
    const wb = new ExcelJS.Workbook();

    const ws1 = wb.addWorksheet("Resumo");
    ws1.columns = [
      { header: "Métrica", key: "k", width: 24 },
      { header: "Valor", key: "v", width: 14 },
    ];
    ws1.getRow(1).font = { bold: true };
    ws1.addRow({ k: "Cidade", v: cidade });
    ws1.addRow({ k: "Total de Salas", v: totalSalas });
    ws1.addRow({ k: "Total de Salas Utilizadas", v: totalUtilizadas });
    ws1.addRow({ k: "Total Disponíveis", v: totalDisponiveis });

    const ws2 = wb.addWorksheet("Salas usadas por Turno");
    ws2.columns = [
      { header: "Turno", key: "turno", width: 22 },
      { header: "Salas Usadas", key: "qtd", width: 16 },
    ];
    ws2.getRow(1).font = { bold: true };
    chartData.forEach((c) => ws2.addRow({ turno: c.turno, qtd: c.qtd }));

    const buf = await wb.xlsx.writeBuffer();
    saveAs(
      new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }),
      `contagem_salas_${cidade.replace(/\s+/g, "_")}.xlsx`,
    );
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
  };

  return (
    <div className="min-h-screen" style={{ background: "#f3f4f6" }}>
      <header className="sticky top-0 z-50 bg-accent text-accent-foreground shadow-md print:hidden">
        <div className="flex items-center gap-3 px-4 py-3">
          <Layers className="h-5 w-5" />
          <div>
            <h1 className="text-lg font-bold leading-tight">Contagem de Salas</h1>
            <p style={{ fontSize: 10, opacity: 0.8, marginTop: 1 }}>Presencial - Ativos</p>
          </div>
          <div style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
            <button
              onClick={() => navigate("/dashboard")}
              className="px-3 py1.5 rounded text-xs font-semibold hover:bg-white/10 transition-colors border border-white/30"
            >
              ← Dashboard
            </button>
            <button
              onClick={() => navigate("/")}
              className="p-2 rounded hover:bg-white/10 transition-colors"
              title="Voltar ao Início"
            >
              <Home className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 print:hidden">
          <DashboardCitySelect
            label="Cidade"
            cidades={cidades}
            value={cidade}
            onChange={setCidade}
            loading={loadingCidades}
            allowClear
          />
        </div>

        {cidade && !isLoading && (
          <div className="flex items-center justify-end gap-2 print:hidden">
            <button type="button" onClick={handlePDF} style={btnStyle} title="Exportar Relatório PDF">
              <FileText size={14} /> Relatório
            </button>
            <button type="button" onClick={handlePrint} style={btnStyle} title="Imprimir">
              <Printer size={14} /> Imprimir
            </button>
            <button type="button" onClick={handleExcel} style={btnStyle} title="Exportar Excel">
              <FileDown size={14} /> Excel
            </button>
          </div>
        )}

        {!cidade ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3" style={{ color: "#9ca3af" }}>
            <BarChart3 className="h-16 w-16 opacity-30" />
            <p style={{ fontSize: 13, fontWeight: 500 }}>Selecione uma cidade para visualizar a contagem de salas</p>
          </div>
        ) : isLoading ? (
          <div className="text-center py-10" style={{ color: "#9ca3af", fontSize: 13 }}>
            Carregando dados...
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { label: "Total de Salas", value: totalSalas, color: COLOR_PRIMARY },
                { label: "Total de Salas Utilizadas", value: totalUtilizadas, color: COLOR_ORANGE },
                { label: "Total Disponíveis", value: totalDisponiveis, color: COLOR_ACCENT },
              ].map((c) => (
                <div
                  key={c.label}
                  style={{
                    background: "#fff",
                    borderRadius: 12,
                    padding: 16,
                    borderLeft: `4px solid ${c.color}`,
                    boxShadow: "0 1px 2px rgba(0,0,0,0.04)",
                  }}
                >
                  <div
                    style={{
                      fontSize: 11,
                      fontWeight: 600,
                      color: "#6b7280",
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                    }}
                  >
                    {c.label}
                  </div>
                  <div style={{ fontSize: 28, fontWeight: 700, color: "#111827", marginTop: 4 }}>
                    {c.value.toLocaleString("pt-BR")}
                  </div>
                </div>
              ))}
            </div>

            <div style={{ background: "#fff", borderRadius: 12, padding: 16, boxShadow: "0 1px 2px rgba(0,0,0,0.04)" }}>
              <h3 style={{ fontSize: 14, fontWeight: 700, color: "#111827", marginBottom: 12 }}>
                Salas usadas por Turno
              </h3>
              <ResponsiveContainer width="100%" height={340}>
                <BarChart data={chartData} margin={{ top: 16, right: 16, bottom: 8, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis
                    dataKey="turno"
                    tick={{ fontSize: 11 }}
                    angle={-25}
                    textAnchor="end"
                    height={70}
                    interval={0}
                  />
                  <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="qtd" name="Salas Usadas" radius={[6, 6, 0, 0]}>
                    {chartData.map((_, i) => (
                      <Cell key={i} fill={TURNO_COLORS[i % TURNO_COLORS.length]} />
                    ))}
                    <LabelList
                      dataKey="qtd"
                      position="top"
                      style={{ fontSize: 11, fill: "#374151", fontWeight: 600 }}
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default ClassCountsPage;
