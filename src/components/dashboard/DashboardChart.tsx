import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, Legend } from "recharts";
import { TURNO_ORDER, DashboardRecord } from "@/hooks/useDashboardData";

interface Props {
  cidade: string;
  data: DashboardRecord[];
  color: string;
}

export const DashboardChart = ({ cidade, data, color }: Props) => {
  if (data.length === 0) return null;

  // Aggregate by turno
  const map: Record<string, { matriculado: number; confirmado: number; pendente: number }> = {};
  data.forEach((r) => {
    if (!map[r.turno]) map[r.turno] = { matriculado: 0, confirmado: 0, pendente: 0 };
    map[r.turno].matriculado += r.enturmado;
    map[r.turno].confirmado += r.confirmado;
    map[r.turno].pendente += r.pendente;
  });

  const sorted = Object.entries(map)
    .map(([turno, v]) => ({ turno, ...v }))
    .filter((t) => t.matriculado > 0)
    .sort((a, b) => {
      const ia = TURNO_ORDER.indexOf(a.turno);
      const ib = TURNO_ORDER.indexOf(b.turno);
      return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
    });

  const hasConfirmadoPendente = sorted.some((t) => t.confirmado > 0 || t.pendente > 0);

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-semibold">Matriculados por Turno — {cidade}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={sorted} margin={{ top: 5, right: 10, left: 0, bottom: 60 }}>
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
                formatter={(value: number, name: string) => {
                  const label = name === "matriculado" ? "Matriculados" : name === "confirmado" ? "Confirmados" : "Pendentes";
                  return [value.toLocaleString("pt-BR"), label];
                }}
                contentStyle={{ borderRadius: 8, border: "1px solid hsl(0 0% 85%)" }}
              />
              {hasConfirmadoPendente && <Legend />}
              <Bar dataKey="matriculado" name="Matriculados" radius={[4, 4, 0, 0]}>
                {sorted.map((_, i) => (
                  <Cell key={i} fill={color} opacity={0.7 + (i % 3) * 0.1} />
                ))}
              </Bar>
              {hasConfirmadoPendente && (
                <>
                  <Bar dataKey="confirmado" name="Confirmados" fill="#16a34a" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="pendente" name="Pendentes" fill="#ca8a04" radius={[4, 4, 0, 0]} />
                </>
              )}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
};
