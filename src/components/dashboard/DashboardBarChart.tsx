import type { TurnoAgg } from "@/pages/DashboardPage";
import { getTurnoColor } from "@/lib/turnoColors";
import { useDashboardTheme } from "@/hooks/useDashboardTheme";


interface Props {
  byTurno: TurnoAgg[];
  cidade: string;
  color?: string;
}

const TURNO_ABBREV: Record<string, string> = {
  "MANHÃ M1": "M1", "MANHÃ M2": "M2", "MANHÃ M3": "M3", "MANHÃ": "MAH",
  "TARDE T1": "T1", "TARDE T2": "T2", "TARDE": "TAR",
  "NOITE N1": "N1", "NOITE N2": "N2", "NOITE N3": "N3", "NOITE": "NOT",
  "NOITE AB": "NAB", "NOITE CD": "NCD", "NOITE EF": "NEF",
  "FLEX": "FLX", "EAD": "EAD", "SEMIPRESENCIAL": "SEM",
};

export const DashboardBarChart = ({ byTurno, cidade, color = "#185FA5" }: Props) => {
  const theme = useDashboardTheme();
  if (byTurno.length === 0) return null;

  const max = Math.max(...byTurno.map((t) => t.total), 1);
  const chartH = 220;
  const logMax = Math.log10(max + 1);

  const getBarColor = (t: TurnoAgg) => getTurnoColor(t.turno, color);

  return (
    <div
      style={{
        background: theme.cardBg,
        border: `0.5px solid ${theme.cardBorder}`,
        borderRadius: 12,
        padding: "16px 20px 12px",
      }}
    >
      <p style={{ fontSize: 11, fontWeight: 500, letterSpacing: "0.05em", textTransform: "uppercase", color: theme.textSubtle, marginBottom: 2 }}>
        Enturmados por turno — {cidade}
      </p>
      <p style={{ fontSize: 11, color: theme.textSubtle, marginBottom: 16 }}>
        escala logarítmica · diferenças visíveis entre todos os turnos
      </p>

      <div style={{ position: "relative", height: chartH + 40, display: "flex", alignItems: "flex-end", gap: 4, paddingBottom: 30 }}>
        {byTurno.map((t) => {
          const logH = t.total > 0 ? (Math.log10(t.total + 1) / logMax) * chartH : 0;
          const abbrev = TURNO_ABBREV[t.turno] || t.turno.substring(0, 3);
          return (
            <div
              key={t.turno}
              style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", height: chartH, position: "relative" }}
            >
              <span style={{ fontSize: 10, fontWeight: 500, color: theme.textMuted, marginBottom: 3, whiteSpace: "nowrap" }}>
                {t.total.toLocaleString("pt-BR")}
              </span>
              <div
                style={{
                  width: "70%", maxWidth: 40, height: Math.max(logH, 2),
                  borderRadius: "4px 4px 0 0", background: getBarColor(t),
                  transition: "height 0.4s ease",
                }}
              />
              <span style={{ fontSize: 10, fontWeight: 500, color: theme.textSubtle, position: "absolute", bottom: -24, whiteSpace: "nowrap" }}>
                {abbrev}
              </span>
            </div>
          );
        })}
      </div>
      <div style={{ height: 1, background: theme.cardBorder, marginTop: -30 }} />
    </div>
  );
};
