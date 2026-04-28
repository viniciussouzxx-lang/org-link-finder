import jsPDF from "jspdf";
import type { TurnoAgg } from "@/pages/DashboardPage";

type ReportFilters = Record<string, string[]>;

interface DashboardPdfReportProps {
  cidade: string;
  byTurno: TurnoAgg[];
  total: number;
  filters?: ReportFilters;
  userName?: string;
  tipo?: string | null;
}

const BLUE = "#185FA5";
const BLUE_LIGHT = "#B5D4F4";
const ORANGE = "#F97316";
const GRAY_BG = "#F9FAFB";
const TEXT = "#374151";
const MUTED = "#6B7280";
const BORDER = "#E5E7EB";

const hexToRgb = (hex: string): [number, number, number] => {
  const value = hex.replace("#", "");
  return [parseInt(value.slice(0, 2), 16), parseInt(value.slice(2, 4), 16), parseInt(value.slice(4, 6), 16)];
};

const setFill = (doc: jsPDF, hex: string) => doc.setFillColor(...hexToRgb(hex));
const setDraw = (doc: jsPDF, hex: string) => doc.setDrawColor(...hexToRgb(hex));
const setText = (doc: jsPDF, hex: string) => doc.setTextColor(...hexToRgb(hex));

const formatNumber = (value: number) => value.toLocaleString("pt-BR");

const formatBrasiliaNow = () =>
  new Date()
    .toLocaleString("pt-BR", {
      timeZone: "America/Sao_Paulo",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
    .replace(",", " ·");

const filterSummary = (filters?: ReportFilters) => {
  const cursos = filters?.curso?.length ? `${filters.curso.length} curso(s)` : "Todos os cursos";
  const turnos = filters?.turno?.length ? `${filters.turno.length} turno(s)` : "Todos os turnos";
  const series = filters?.serie?.length ? `${filters.serie.length} série(s)` : "Todas as séries";
  return `${cursos} · ${turnos} · ${series}`;
};

const safeFileName = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");

export const DashboardPdfReport = ({ cidade, byTurno, total, filters, userName, tipo }: DashboardPdfReportProps) => {
  const sorted = [...byTurno].sort((a, b) => b.total - a.total);
  const max = sorted[0]?.total || 1;

  return (
    <div id="pdf-report" aria-hidden="true">
      <header className="pdf-report-header">
        <div className="pdf-report-brand"><span className="pdf-report-logo" />Grupo AVP</div>
        <div className="pdf-report-title">Relatório Acadêmico</div>
        <div className="pdf-report-city"><strong>{cidade}</strong><span>{tipo || "BR"}</span></div>
      </header>
      <div className="pdf-report-accent" />
      <section className="pdf-report-meta">
        <span>Gerado em: {formatBrasiliaNow()} (Horário de Brasília)</span>
        <span>Usuário: {userName || "Vinicius"}</span>
        <span>Filtros aplicados: {filterSummary(filters)}</span>
      </section>
      <svg className="pdf-report-chart" viewBox="0 0 720 180" role="img">
        {sorted.map((item, index) => {
          const width = 28;
          const gap = sorted.length > 1 ? (640 - sorted.length * width) / (sorted.length - 1) : 0;
          const x = 40 + index * (width + Math.max(gap, 8));
          const h = Math.max(8, (item.total / max) * 110);
          return (
            <g key={item.turno}>
              <rect x={x} y={136 - h} width={width} height={h} fill={index < 3 ? BLUE : BLUE_LIGHT} />
              <text x={x + width / 2} y={136 - h - 8} textAnchor="middle" fontSize="10" fill={TEXT}>{formatNumber(item.total)}</text>
              <text x={x + width / 2} y="154" textAnchor="middle" fontSize="9" fill={MUTED}>{item.turno}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

export const generateDashboardPdf = ({ cidade, byTurno, total, filters, userName, tipo }: DashboardPdfReportProps) => {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const sorted = [...byTurno].sort((a, b) => b.total - a.total);
  const max = sorted[0]?.total || 1;
  const top = sorted[0];
  const bottom = sorted[sorted.length - 1];
  const pageW = 210;
  const pageH = 297;

  setFill(doc, BLUE);
  doc.rect(0, 0, pageW, 24, "F");
  setFill(doc, "#FFFFFF");
  doc.roundedRect(12, 6, 10, 10, 1, 1, "F");
  setFill(doc, BLUE);
  [0, 1].forEach((row) => [0, 1].forEach((col) => doc.rect(14 + col * 3.2, 8 + row * 3.2, 2, 2, "F")));
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  setText(doc, "#FFFFFF");
  doc.text("Grupo AVP", 26, 13.5);
  doc.setFontSize(14);
  setText(doc, BLUE_LIGHT);
  doc.text("Relatório Acadêmico", pageW / 2, 13.5, { align: "center" });
  doc.setFontSize(12);
  setText(doc, "#FFFFFF");
  doc.text(cidade, 184, 11.5, { align: "right" });
  setFill(doc, "#0F4D85");
  doc.roundedRect(187, 6.5, 12, 7, 1.5, 1.5, "F");
  doc.setFontSize(7);
  setText(doc, BLUE_LIGHT);
  doc.text(tipo || "BR", 193, 11.2, { align: "center" });
  setFill(doc, ORANGE);
  doc.rect(0, 24, pageW, 3, "F");

  setFill(doc, GRAY_BG);
  doc.rect(0, 27, pageW, 18, "F");
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  setText(doc, MUTED);
  doc.text(`Gerado em: ${formatBrasiliaNow()} (Horário de Brasília)`, 12, 36);
  doc.text(`Usuário: ${userName || "Vinicius"}`, 92, 36);
  doc.text(`Filtros aplicados: ${filterSummary(filters)}`, 125, 36, { maxWidth: 72 });

  const metrics = [
    { label: "Total enturmados", value: formatNumber(total), sub: "" },
    { label: "Maior turno", value: top ? `${formatNumber(top.total)}` : "0", sub: top ? `${top.turno} · ${Math.round((top.total / total) * 100) || 0}% do total` : "" },
    { label: "Menor turno", value: bottom ? `${formatNumber(bottom.total)}` : "0", sub: bottom ? `${bottom.turno} · ${Math.round((bottom.total / total) * 100) || 0}% do total` : "" },
  ];
  metrics.forEach((card, index) => {
    const x = 12 + index * 63;
    setFill(doc, "#FFFFFF");
    setDraw(doc, BORDER);
    doc.rect(x, 54, 57, 31, "FD");
    setFill(doc, BLUE);
    doc.rect(x, 54, 1.5, 31, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7);
    setText(doc, MUTED);
    doc.text(card.label.toUpperCase(), x + 5, 63);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(22);
    setText(doc, TEXT);
    doc.text(card.value, x + 5, 75);
    doc.setFontSize(8);
    setText(doc, MUTED);
    if (card.sub) doc.text(card.sub, x + 5, 81);
  });

  let y = 98;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  setText(doc, TEXT);
  doc.text("Ranking por turno", 12, y);
  y += 5;
  const cols = [12, 76, 106, 137];
  setFill(doc, BLUE);
  doc.rect(12, y, 186, 8, "F");
  doc.setFontSize(7);
  setText(doc, "#FFFFFF");
  ["TURNO", "ENTURMADOS", "% DO TOTAL", "BARRA VISUAL"].forEach((h, i) => doc.text(h, cols[i] + 2, y + 5.3));
  y += 8;
  sorted.forEach((item, index) => {
    const rowH = 7;
    if (index % 2 === 1) {
      setFill(doc, GRAY_BG);
      doc.rect(12, y, 186, rowH, "F");
    }
    const pct = total > 0 ? item.total / total : 0;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    setText(doc, TEXT);
    doc.text(item.turno, cols[0] + 2, y + 4.7, { maxWidth: 55 });
    doc.text(formatNumber(item.total), cols[1] + 2, y + 4.7);
    doc.text(`${Math.round(pct * 100)}%`, cols[2] + 2, y + 4.7);
    setFill(doc, "#E5E7EB");
    doc.rect(cols[3] + 2, y + 2.2, 52, 2.5, "F");
    setFill(doc, BLUE);
    doc.rect(cols[3] + 2, y + 2.2, Math.max(1, 52 * (item.total / max)), 2.5, "F");
    y += rowH;
  });

  y += 11;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  setText(doc, TEXT);
  doc.text("Enturmados por Turno", 12, y);
  const chartX = 17;
  const chartY = y + 54;
  const chartW = 176;
  const chartH = 42;
  setDraw(doc, BORDER);
  doc.line(chartX, chartY, chartX + chartW, chartY);
  const barW = Math.min(9, chartW / Math.max(sorted.length, 1) - 3);
  const gap = sorted.length > 1 ? (chartW - sorted.length * barW) / (sorted.length - 1) : 0;
  sorted.forEach((item, index) => {
    const barH = Math.max(2, (item.total / max) * chartH);
    const x = chartX + index * (barW + gap);
    setFill(doc, index < 3 ? BLUE : BLUE_LIGHT);
    doc.rect(x, chartY - barH, barW, barH, "F");
    doc.setFont("helvetica", "normal");
    doc.setFontSize(6);
    setText(doc, TEXT);
    doc.text(formatNumber(item.total), x + barW / 2, chartY - barH - 2, { align: "center" });
    setText(doc, MUTED);
    doc.setFontSize(5);
    doc.text(item.turno, x + barW / 2, chartY + 4, { align: "center" });
  });

  setDraw(doc, BORDER);
  doc.line(12, pageH - 16, 198, pageH - 16);
  doc.setFontSize(10);
  setText(doc, MUTED);
  doc.text("Grupo AVP · Dashboard Acadêmico", 12, pageH - 9);
  doc.text("Página 1 de 1", 198, pageH - 9, { align: "right" });

  doc.save(`relatorio_academico_${safeFileName(cidade)}.pdf`);
};