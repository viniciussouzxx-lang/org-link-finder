import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Clock } from "lucide-react";
import { TURNO_ORDER } from "@/hooks/useDashboardData";

interface Props {
  cidade: string;
  total: number;
  byTurno: { turno: string; total: number }[];
}

export const DashboardStats = ({ cidade, total, byTurno }: Props) => {
  const sorted = [...byTurno].sort(
    (a, b) => TURNO_ORDER.indexOf(a.turno) - TURNO_ORDER.indexOf(b.turno)
  );

  return (
    <div className="space-y-3">
      <Card className="border-l-4 border-l-accent">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Users className="h-4 w-4 text-accent" />
            {cidade}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold text-accent">{total.toLocaleString("pt-BR")}</p>
          <p className="text-xs text-muted-foreground">Total de enturmados</p>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {sorted.map((t) => (
          <Card key={t.turno} className="p-3">
            <div className="flex items-center gap-1.5 mb-1">
              <Clock className="h-3 w-3 text-primary" />
              <span className="text-xs font-medium text-muted-foreground truncate">{t.turno}</span>
            </div>
            <p className="text-lg font-bold">{t.total.toLocaleString("pt-BR")}</p>
          </Card>
        ))}
      </div>
    </div>
  );
};
