import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";

interface Props {
  cidade: string;
  byTurno: { turno: string; total: number }[];
  color: string;
}

export const DashboardChart = ({ cidade, byTurno, color }: Props) => {
  if (byTurno.length === 0) return null;

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-semibold">Enturmados por Turno — {cidade}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={byTurno} margin={{ top: 5, right: 10, left: 0, bottom: 60 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(0 0% 90%)" />
              <XAxis
                dataKey="turno"
                tick={{ fontSize: 11 }}
                angle={-35}
                textAnchor="end"
                interval={0}
              />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip
                formatter={(value: number) => [value.toLocaleString("pt-BR"), "Enturmados"]}
                contentStyle={{ borderRadius: 8, border: "1px solid hsl(0 0% 85%)" }}
              />
              <Bar dataKey="total" radius={[4, 4, 0, 0]}>
                {byTurno.map((_, i) => (
                  <Cell key={i} fill={color} opacity={0.7 + (i % 3) * 0.1} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
};
