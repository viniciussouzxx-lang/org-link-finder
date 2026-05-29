import { useDashboardTheme } from "@/hooks/useDashboardTheme";

interface Props {
  cidade: string;
  total: number;
  color?: string;
}

export const DashboardTotalCard = ({ cidade, total, color = "#185FA5" }: Props) => {
  const theme = useDashboardTheme();
  return (
    <div
      style={{
        background: theme.cardBg,
        border: `0.5px solid ${theme.cardBorder}`,
        borderRadius: 12,
        padding: "20px 20px 18px",
      }}
    >
      <p
        style={{
          fontSize: 11,
          fontWeight: 500,
          letterSpacing: "0.05em",
          textTransform: "uppercase",
          color: theme.textSubtle,
          marginBottom: 4,
        }}
      >
        {cidade}
      </p>
      <p
        style={{
          fontSize: 40,
          fontWeight: 500,
          color,
          lineHeight: 1.1,
        }}
      >
        {total.toLocaleString("pt-BR")}
      </p>
    </div>
  );
};
