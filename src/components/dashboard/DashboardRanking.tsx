import type { TurnoAgg } from "@/pages/DashboardPage";

interface Props {
  byTurno: TurnoAgg[];
}

export const DashboardRanking = ({ byTurno }: Props) => {
  if (byTurno.length === 0) return null;

  const sorted = [...byTurno].sort((a, b) => b.total - a.total);
  const max = sorted[0]?.total || 1;

  const getBarColor = (turno: string, rank: number) => {
    if (turno === "FLEX") return "#22c55e";
    return rank < 3 ? "#1d4ed8" : "#93c5fd";
  };

  return (
    <div
      style={{
        background: "#fff",
        border: "0.5px solid #e5e7eb",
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
          color: "#9ca3af",
          marginBottom: 12,
        }}
      >
        Ranking por turno
      </p>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {sorted.map((t, i) => {
          const pct = (t.total / max) * 100;
          return (
            <div key={t.turno} style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 500,
                  color: "#374151",
                  width: 56,
                  flexShrink: 0,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
                title={t.turno}
              >
                {t.turno}
              </span>
              <div style={{ flex: 1, height: 6, background: "#f3f4f6", borderRadius: 3, overflow: "hidden" }}>
                <div
                  style={{
                    width: `${pct}%`,
                    height: "100%",
                    borderRadius: 3,
                    background: getBarColor(t.turno, i),
                    transition: "width 0.4s ease",
                  }}
                />
              </div>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 500,
                  color: "#6b7280",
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
