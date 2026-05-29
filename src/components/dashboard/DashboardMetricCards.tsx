import type { TurnoAgg } from "@/pages/DashboardPage";
import { useDashboardTheme } from "@/hooks/useDashboardTheme";


interface Props {
  byTurno: TurnoAgg[];
  total: number;
  color?: string;
  cidade?: string;
}

export const DashboardMetricCards = ({ byTurno, total, color = "#185FA5", cidade }: Props) => {
  const theme = useDashboardTheme();
  if (byTurno.length === 0) return null;

  const sorted = [...byTurno].sort((a, b) => b.total - a.total);
  const maior = sorted[0];
  const menor = sorted[sorted.length - 1];

  const pct = (v: number) => total > 0 ? Math.round((v / total) * 100) : 0;

  const cardStyle: React.CSSProperties = {
    background: theme.surfaceBg,
    borderRadius: 12,
    padding: "16px 20px",
    border: "none",
  };

  const labelStyle: React.CSSProperties = {
    fontSize: 11,
    fontWeight: 500,
    letterSpacing: "0.05em",
    textTransform: "uppercase",
    color: theme.textSubtle,
    marginBottom: 4,
  };

  return (
    <div>
      {cidade && (
        <p style={{ fontSize: 11, fontWeight: 500, letterSpacing: "0.05em", textTransform: "uppercase", color, marginBottom: 8 }}>
          {cidade}
        </p>
      )}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <div style={cardStyle}>
          <p style={labelStyle}>Maior turno</p>
          <p style={{ fontSize: 26, fontWeight: 500, color: theme.textPrimary, lineHeight: 1.2 }}>
            {maior.total.toLocaleString("pt-BR")}
          </p>
          <p style={{ fontSize: 13, color: theme.textMuted, marginTop: 2 }}>
            {maior.turno} · {pct(maior.total)}% do total
          </p>
        </div>
        <div style={cardStyle}>
          <p style={labelStyle}>Menor turno</p>
          <p style={{ fontSize: 26, fontWeight: 500, color: theme.textPrimary, lineHeight: 1.2 }}>
            {menor.total.toLocaleString("pt-BR")}
          </p>
          <p style={{ fontSize: 13, color: theme.textMuted, marginTop: 2 }}>
            {menor.turno} · {pct(menor.total)}% do total
          </p>
        </div>
      </div>
    </div>
  );
};
