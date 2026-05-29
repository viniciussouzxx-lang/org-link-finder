import type { TurnoAgg } from "@/pages/DashboardPage";
import { getTurnoColor } from "@/lib/turnoColors";
import { useDashboardTheme } from "@/hooks/useDashboardTheme";


interface Props {
  byTurno: TurnoAgg[];
  color?: string;
  cidade?: string;
}

export const DashboardRanking = ({ byTurno, color = "#185FA5", cidade }: Props) => {
  const theme = useDashboardTheme();
  if (byTurno.length === 0) return null;

  // Keep the order provided by parent (custom ranking order), don't re-sort by total
  const sorted = byTurno;
  const max = Math.max(...byTurno.map((t) => t.total), 1);

  return (
    <div
      style={{
        background: theme.cardBg,
        border: `0.5px solid ${theme.cardBorder}`,
        borderRadius: 12,
        padding: "16px 20px",
      }}
    >
      <p
        style={{
          fontSize: 11,
          fontWeight: 500,
          letterSpacing: "0.05em",
          textTransform: "uppercase",
          color: theme.textSubtle,
          marginBottom: 12,
        }}
      >
        Ranking por turno{cidade ? ` — ${cidade}` : ""}
      </p>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {sorted.map((t) => {
          const pct = (t.total / max) * 100;
          const barColor = getTurnoColor(t.turno, color);
          return (
            <div key={t.turno} style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 500,
                  color: theme.textSecondary,
                  minWidth: 90,
                  flexShrink: 0,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
                title={t.turno}
              >
                {t.turno}
              </span>
              <div style={{ flex: 1, height: 6, background: theme.barTrack, borderRadius: 3, overflow: "hidden" }}>
                <div
                  style={{
                    width: `${pct}%`,
                    height: "100%",
                    borderRadius: 3,
                    background: barColor,
                    transition: "width 0.4s ease",
                  }}
                />
              </div>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 500,
                  color: theme.textMuted,
                  minWidth: 36,
                  textAlign: "right",
                }}
              >
                {t.total.toLocaleString("pt-BR")}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
