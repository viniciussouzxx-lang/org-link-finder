import type { TurnoAgg } from "@/pages/DashboardPage";

interface Props {
  byTurno: TurnoAgg[];
  cidade: string;
}

const TURNO_ABBREV: Record<string, string> = {
  "MANHÃ M1": "M1",
  "MANHÃ M2": "M2",
  "MANHÃ M3": "M3",
  "MANHÃ": "MAH",
  "TARDE T1": "T1",
  "TARDE T2": "T2",
  "TARDE": "TAR",
  "NOITE N1": "N1",
  "NOITE N2": "N2",
  "NOITE N3": "N3",
  "NOITE": "NOT",
  "NOITE AB": "NAB",
  "NOITE CD": "NCD",
  "NOITE EF": "NEF",
  "FLEX": "FLX",
  "EAD": "EAD",
  "SEMIPRESENCIAL": "SEM",
};

export const DashboardBarChart = ({ byTurno, cidade }: Props) => {
  if (byTurno.length === 0) return null;

  const sorted = [...byTurno].sort((a, b) => b.total - a.total);
  const max = sorted[0]?.total || 1;

  const chartH = 220;
  const logMax = Math.log10(max + 1);

  const getBarColor = (turno: string, rank: number) => {
    if (turno === "FLEX") return "#22c55e";
    return rank < 3 ? "#1d4ed8" : "#93c5fd";
  };

  // Rank map for colors
  const rankMap = new Map(sorted.map((t, i) => [t.turno, i]));

  return (
    <div
      style={{
        background: "#fff",
        border: "0.5px solid #e5e7eb",
        borderRadius: 12,
        padding: "16px 20px 12px",
      }}
    >
      <p
        style={{
          fontSize: 11,
          fontWeight: 500,
          letterSpacing: "0.05em",
          textTransform: "uppercase",
          color: "#9ca3af",
          marginBottom: 2,
        }}
      >
        Enturmados por turno — {cidade}
      </p>
      <p style={{ fontSize: 11, color: "#d1d5db", marginBottom: 16 }}>
        escala logarítmica · diferenças visíveis entre todos os turnos
      </p>

      <div style={{ position: "relative", height: chartH + 40, display: "flex", alignItems: "flex-end", gap: 4, paddingBottom: 30 }}>
        {byTurno.map((t) => {
          const logH = t.total > 0 ? (Math.log10(t.total + 1) / logMax) * chartH : 0;
          const rank = rankMap.get(t.turno) ?? 99;
          const abbrev = TURNO_ABBREV[t.turno] || t.turno.substring(0, 3);
          return (
            <div
              key={t.turno}
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "flex-end",
                height: chartH,
                position: "relative",
              }}
            >
              {/* Value label */}
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 500,
                  color: "#6b7280",
                  marginBottom: 3,
                  whiteSpace: "nowrap",
                }}
              >
                {t.total.toLocaleString("pt-BR")}
              </span>
              {/* Bar */}
              <div
                style={{
                  width: "70%",
                  maxWidth: 40,
                  height: Math.max(logH, 2),
                  borderRadius: "4px 4px 0 0",
                  background: getBarColor(t.turno, rank),
                  transition: "height 0.4s ease",
                }}
              />
              {/* Turno label */}
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 500,
                  color: "#9ca3af",
                  position: "absolute",
                  bottom: -24,
                  whiteSpace: "nowrap",
                }}
              >
                {abbrev}
              </span>
            </div>
          );
        })}
      </div>
      {/* Axis line */}
      <div style={{ height: 1, background: "#e5e7eb", marginTop: -30 }} />
    </div>
  );
};
