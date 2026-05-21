import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { BarChart3, Home, FileDown, Printer, FileText, Layers } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, LabelList,
  PieChart, Pie, Legend,
} from "recharts";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

import { DashboardCitySelect } from "@/components/dashboard/DashboardCitySelect";
import { useClassCounts, useClassCountsCidades, ClassCountRecord } from "@/hooks/useClassCounts";
import { RANKING_ORDER } from "@/pages/DashboardPage";

const COLOR_PRIMARY = "#185FA5";
const COLOR_ACCENT = "#f97316";
const TURNO_COLORS = [
  "#185FA5", "#2563eb", "#3b82f6", "#60a5fa", "#93c5fd",
  "#f97316", "#fb923c", "#fdba74",
  "#8b5cf6", "#a78bfa", "#c4b5fd",
  "#10b981", "#34d399", "#6ee7b7",
  "#ef4444",
];

const sortTurnos = (a: string, b: string) => {
  const ia = RANKING_ORDER.indexOf(a);
  const ib = RANKING_ORDER.indexOf(b);
  return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
};

const ClassCountsPage = () => {
  const navigate = useNavigate();
  const { data: cidades = [], isLoading: loadingCidades } = useClassCountsCidades();
  const [cidade, setCidade] = useState<string | null>(null);
  const { data: rows = [], isLoading } = useClassCounts(cidade);

  const totalTurmas = useMemo(() => rows.reduce((s, r) => s + r.qtd_turmas, 0), [rows]);
  const totalCursos = useMemo(() => new Set(rows.map((r) => r.curso)).size, [rows]);
  const totalTurnos = useMemo(() => new Set(rows.map((r) => r.turno)).size, [rows]);

  const byTurno = useMemo(() => {
    const m: Record<string, number> = {};
    rows.forEach((r) => { m[r.turno] = (m[r.turno] || 0) + r.qtd_turmas; });
    return Object.entries(m)
      .map(([turno, qtd]) => ({ turno, qtd }))
      .sort((a, b) => sortTurnos(a.turno, b.turno));
  }, [rows]);

  const byCurso = useMemo(() => {
    const m: Record<string, number> = {};
    rows.forEach((r) => { m[r.curso] = (m[r.curso] || 0) + r.qtd_turmas; });
    return Object.entries(m)
      .map(([curso, qtd]) => ({ curso, qtd }))
      .sort((a, b) => b.qtd - a.qtd);
  }, [rows]);

  const sortedRows = useMemo(
    () => [...rows].sort((a, b) => a.curso.localeCompare(b.curso) || sortTurnos(a.turno, b.turno)),
    [rows]
  );

  // -------- EXPORTS --------
  const handlePDF = () => {
    if (!cidade) return;
    const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
    const now = new Date().toLocaleString("pt-BR");
    doc.setFontSize(16); doc.setFont("helvetica", "bold");
    doc.text(`Contagem de Turmas — ${cidade}`, 14, 18);
    doc.setFontSize(9); doc.setFont("helvetica", "normal");
    doc.text(`Gerado em: ${now}`, 14, 24);
    doc.text(`Total de turmas: ${totalTurmas}  ·  Cursos: ${totalCursos}  ·  Turnos: ${totalTurnos}`, 14, 30);

    doc.setFontSize(12); doc.setFont("helvetica", "bold");
    doc.text("Resumo por Turno", 14, 40);
    autoTable(doc, {
      startY: 44,
      head: [["Turno", "Qtd. Turmas", "% do Total"]],
      body: [
        ...byTurno.map((t) => [t.turno, String(t.qtd), totalTurmas > 0 ? `${Math.round((t.qtd / totalTurmas) * 100)}%` : "0%"]),
        ["TOTAL", String(totalTurmas), "100%"],
      ],
      styles: { fontSize: 9 },
      headStyles: { fillColor: [24, 95, 165] },
      margin: { left: 14, right: 14 },
      didParseCell: (d) => { if (d.row.index === byTurno.length && d.section === "body") d.cell.styles.fontStyle = "bold"; },
    });

    const afterY = (doc as any).lastAutoTable?.finalY ?? 80;
    doc.setFontSize(12); doc.setFont("helvetica", "bold");
    doc.text("Detalhado por Curso e Turno", 14, afterY + 10);
    autoTable(doc, {
      startY: afterY + 14,
      head: [["Curso", "Turno", "Qtd. Turmas"]],
      body: sortedRows.map((r) => [r.curso, r.turno, String(r.qtd_turmas)]),
      styles: { fontSize: 8 },
      headStyles: { fillColor: [24, 95, 165] },
      margin: { left: 14, right: 14 },
    });

    const totalPages = doc.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      doc.setFontSize(8); doc.setFont("helvetica", "normal");
      doc.text(`Página ${i} de ${totalPages}`, doc.internal.pageSize.getWidth() - 14,
        doc.internal.pageSize.getHeight() - 8, { align: "right" });
    }
    doc.save(`contagem_turmas_${cidade.replace(/\s+/g, "_")}.pdf`);
  };

  const handlePrint = () => { window.print(); };

  const handleExcel = async () => {
    if (!cidade) return;
    const wb = new ExcelJS.Workbook();

    const ws1 = wb.addWorksheet("Resumo por Turno");
    ws1.columns = [
      { header: "Turno", key: "turno", width: 22 },
      { header: "Qtd. Turmas", key: "qtd", width: 16 },
      { header: "% do Total", key: "pct", width: 14 },
    ];
    ws1.getRow(1).font = { bold: true };
    byTurno.forEach((t) => ws1.addRow({
      turno: t.turno, qtd: t.qtd,
      pct: totalTurmas > 0 ? `${Math.round((t.qtd / totalTurmas) * 100)}%` : "0%",
    }));
    ws1.addRow({});
    ws1.addRow({ turno: "TOTAL", qtd: totalTurmas, pct: "100%" }).font = { bold: true };

    const ws2 = wb.addWorksheet("Por Curso");
    ws2.columns = [
      { header: "Curso", key: "curso", width: 50 },
      { header: "Qtd. Turmas", key: "qtd", width: 16 },
    ];
    ws2.getRow(1).font = { bold: true };
    byCurso.forEach((c) => ws2.addRow({ curso: c.curso, qtd: c.qtd }));

    const ws3 = wb.addWorksheet("Detalhado");
    ws3.columns = [
      { header: "Cidade", key: "cidade", width: 22 },
      { header: "Curso", key: "curso", width: 50 },
      { header: "Turno", key: "turno", width: 18 },
      { header: "Qtd. Turmas", key: "qtd", width: 14 },
    ];
    ws3.getRow(1).font = { bold: true };
    sortedRows.forEach((r) => ws3.addRow({ cidade: r.cidade, curso: r.curso, turno: r.turno, qtd: r.qtd_turmas }));

    const buf = await wb.xlsx.writeBuffer();
    saveAs(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }),
      `contagem_turmas_${cidade.replace(/\s+/g, "_")}.xlsx`);
  };

  const btnStyle: React.CSSProperties = {
    display: "inline-flex", alignItems: "center", gap: 6,
    padding: "6px 14px", borderRadius: 8, fontSize: 12, fontWeight: 600,
    border: "1px solid #d1d5db", background: "#fff", color: "#374151", cursor: "pointer",
  };

  return (
    <div className="min-h-screen" style={{ background: "#f3f4f6" }}>
      <header className="sticky top-0 z-50 bg-accent text-accent-foreground shadow-md print:hidden">
        <div className="flex items-center gap-3 px-4 py-3">
          <Layers className="h-5 w-5" />
          <div>
            <h1 className="text-lg font-bold leading-tight">Contagem de Turmas</h1>
            <p style={{ fontSize: 10, opacity: 0.8, marginTop: 1 }}>Presencial - Ativos</p>
          </div>
          <div style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
            <button
              onClick={() => navigate("/dashboard")}
              className="px-3 py-1.5 rounded text-xs font-semibold hover:bg-white/10 transition-colors border border-white/30"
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

        {cidade && rows.length > 0 && (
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
            <p style={{ fontSize: 13, fontWeight: 500 }}>Selecione uma cidade para visualizar a contagem de turmas</p>
          </div>
        ) : isLoading ? (
          <div className="text-center py-10" style={{ color: "#9ca3af", fontSize: 13 }}>Carregando dados...</div>
        ) : rows.length === 0 ? (
          <div className="text-center py-10" style={{ color: "#9ca3af", fontSize: 13 }}>Nenhum dado encontrado para esta cidade.</div>
        ) : (
          <div className="space-y-4">
            {/* Summary cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { label: "Total de Turmas", value: totalTurmas, color: COLOR_PRIMARY },
                { label: "Cursos Distintos", value: totalCursos, color: COLOR_ACCENT },
                { label: "Turnos Ativos", value: totalTurnos, color: "#10b981" },
              ].map((c) => (
                <div key={c.label} style={{
                  background: "#fff", borderRadius: 12, padding: 16,
                  borderLeft: `4px solid ${c.color}`, boxShadow: "0 1px 2px rgba(0,0,0,0.04)",
                }}>
                  <div style={{ fontSize: 11, fontWeight: 600, color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.05em" }}>{c.label}</div>
                  <div style={{ fontSize: 28, fontWeight: 700, color: "#111827", marginTop: 4 }}>{c.value.toLocaleString("pt-BR")}</div>
                </div>
              ))}
            </div>

            {/* Bar: turmas por turno */}
            <div style={{ background: "#fff", borderRadius: 12, padding: 16, boxShadow: "0 1px 2px rgba(0,0,0,0.04)" }}>
              <h3 style={{ fontSize: 14, fontWeight: 700, color: "#111827", marginBottom: 12 }}>Turmas por Turno</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={byTurno} margin={{ top: 16, right: 16, bottom: 8, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="turno" tick={{ fontSize: 11 }} angle={-25} textAnchor="end" height={70} interval={0} />
                  <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="qtd" name="Turmas" radius={[6, 6, 0, 0]}>
                    {byTurno.map((_, i) => (<Cell key={i} fill={TURNO_COLORS[i % TURNO_COLORS.length]} />))}
                    <LabelList dataKey="qtd" position="top" style={{ fontSize: 11, fill: "#374151", fontWeight: 600 }} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Two-col: top cursos + pie */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div style={{ background: "#fff", borderRadius: 12, padding: 16, boxShadow: "0 1px 2px rgba(0,0,0,0.04)" }}>
                <h3 style={{ fontSize: 14, fontWeight: 700, color: "#111827", marginBottom: 12 }}>
                  Top {Math.min(10, byCurso.length)} Cursos por Nº de Turmas
                </h3>
                <ResponsiveContainer width="100%" height={Math.max(280, Math.min(10, byCurso.length) * 32)}>
                  <BarChart data={byCurso.slice(0, 10)} layout="vertical" margin={{ top: 8, right: 32, bottom: 8, left: 8 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis type="number" tick={{ fontSize: 11 }} allowDecimals={false} />
                    <YAxis type="category" dataKey="curso" tick={{ fontSize: 10 }} width={180} interval={0} />
                    <Tooltip />
                    <Bar dataKey="qtd" name="Turmas" fill={COLOR_PRIMARY} radius={[0, 4, 4, 0]}>
                      <LabelList dataKey="qtd" position="right" style={{ fontSize: 11, fill: "#374151", fontWeight: 600 }} />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div style={{ background: "#fff", borderRadius: 12, padding: 16, boxShadow: "0 1px 2px rgba(0,0,0,0.04)" }}>
                <h3 style={{ fontSize: 14, fontWeight: 700, color: "#111827", marginBottom: 12 }}>Distribuição por Turno</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={byTurno}
                      dataKey="qtd"
                      nameKey="turno"
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      label={(e: any) => `${e.turno} (${e.qtd})`}
                      labelLine={{ stroke: "#9ca3af" }}
                    >
                      {byTurno.map((_, i) => (<Cell key={i} fill={TURNO_COLORS[i % TURNO_COLORS.length]} />))}
                    </Pie>
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Detail table */}
            <div style={{ background: "#fff", borderRadius: 12, padding: 16, boxShadow: "0 1px 2px rgba(0,0,0,0.04)" }}>
              <h3 style={{ fontSize: 14, fontWeight: 700, color: "#111827", marginBottom: 12 }}>Detalhado por Curso</h3>
              <div style={{ maxHeight: 480, overflow: "auto", border: "1px solid #e5e7eb", borderRadius: 8 }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
                  <thead style={{ position: "sticky", top: 0, background: COLOR_PRIMARY, color: "#fff" }}>
                    <tr>
                      <th style={{ padding: "8px 12px", textAlign: "left", fontWeight: 600 }}>Curso</th>
                      <th style={{ padding: "8px 12px", textAlign: "left", fontWeight: 600 }}>Turno</th>
                      <th style={{ padding: "8px 12px", textAlign: "right", fontWeight: 600 }}>Turmas</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sortedRows.map((r, i) => (
                      <tr key={i} style={{ background: i % 2 === 1 ? "#f9fafb" : "#fff" }}>
                        <td style={{ padding: "6px 12px", color: "#374151" }}>{r.curso}</td>
                        <td style={{ padding: "6px 12px", color: "#374151" }}>{r.turno}</td>
                        <td style={{ padding: "6px 12px", color: "#111827", fontWeight: 600, textAlign: "right" }}>{r.qtd_turmas}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default ClassCountsPage;
