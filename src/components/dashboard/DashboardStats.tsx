import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Clock, TrendingUp, TrendingDown } from "lucide-react";
import { TURNO_ORDER, MODALIDADES, DashboardRecord } from "@/hooks/useDashboardData";

interface TurnoData {
  turno: string;
  total: number;
  confirmado: number;
  pendente: number;
}

interface Props {
  cidade: string;
  data: DashboardRecord[];
  allData: DashboardRecord[];
  modalidadesAtivas: string[];
  onModalidadesChange: (vals: string[]) => void;
  color?: string;
}

function toggleMod(prev: string[], mod: string): string[] {
  if (prev.includes(mod)) {
    if (prev.length === 1) return prev;
    return prev.filter((m) => m !== mod);
  }
  return [...prev, mod];
}

function filterByModalidade(data: DashboardRecord[], active: string[]): DashboardRecord[] {
  return data.filter((r) => {
    const mod = r.modalidade ?? "Sem modalidade";
    return active.includes(mod);
  });
}

function aggregateByTurno(data: DashboardRecord[]): TurnoData[] {
  const map: Record<string, { total: number; confirmado: number; pendente: number }> = {};
  data.forEach((r) => {
    if (!map[r.turno]) map[r.turno] = { total: 0, confirmado: 0, pendente: 0 };
    map[r.turno].total += r.enturmado;
    map[r.turno].confirmado += r.confirmado;
    map[r.turno].pendente += r.pendente;
  });
  return Object.entries(map)
    .map(([turno, v]) => ({ turno, ...v }))
    .sort((a, b) => {
      const ia = TURNO_ORDER.indexOf(a.turno);
      const ib = TURNO_ORDER.indexOf(b.turno);
      return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
    })
    .filter((t) => t.total > 0);
}

export const DashboardStats = ({ cidade, data, allData, modalidadesAtivas, onModalidadesChange }: Props) => {
  // data is already filtered by modalidade from parent
  const byTurno = aggregateByTurno(data);

  const total = data.reduce((s, r) => s + r.enturmado, 0);
  const totalConfirmado = data.reduce((s, r) => s + r.confirmado, 0);
  const totalPendente = data.reduce((s, r) => s + r.pendente, 0);

  const maiorTurno = byTurno.length > 0 ? byTurno.reduce((a, b) => (a.total >= b.total ? a : b)) : null;
  const menorTurno = byTurno.length > 0 ? byTurno.reduce((a, b) => (a.total <= b.total ? a : b)) : null;

  // Only show modalidades that exist in city data (before modalidade filter)
  const cityModalidades = new Set(allData.map((r) => r.modalidade ?? "Sem modalidade"));
  const availableModalidades = MODALIDADES.filter((m) => cityModalidades.has(m));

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
          <p className="text-xs text-muted-foreground mb-1">Total de matriculados</p>
          
          {(totalConfirmado > 0 || totalPendente > 0) && (
            <div className="flex gap-3 mb-3">
              {totalConfirmado > 0 && (
                <span className="text-green-600 text-sm font-medium">
                  ✅ {totalConfirmado.toLocaleString("pt-BR")} confirmados
                </span>
              )}
              {totalPendente > 0 && (
                <span className="text-yellow-600 text-sm font-medium">
                  ⏳ {totalPendente.toLocaleString("pt-BR")} pendentes
                </span>
              )}
            </div>
          )}

          {/* Modalidade toggle buttons */}
          <div className="flex flex-wrap gap-1.5 mb-3">
            {availableModalidades.map((mod) => {
              const isActive = modalidadesAtivas.includes(mod);
              return (
                 <button
                   key={mod}
                   onClick={() => onModalidadesChange(toggleMod(modalidadesAtivas, mod))}
                  className={`px-3 py-1 rounded-full text-xs font-semibold border-2 transition-colors ${
                    isActive
                      ? "border-blue-600 bg-blue-600 text-white"
                      : "border-gray-300 bg-white text-gray-400"
                  }`}
                >
                  {mod}
                </button>
              );
            })}
          </div>

          {maiorTurno && menorTurno && (
            <div className="flex gap-4 text-sm">
              <span className="flex items-center gap-1 text-green-600">
                <TrendingUp className="h-3.5 w-3.5" />
                <strong>{maiorTurno.turno}</strong> ({maiorTurno.total.toLocaleString("pt-BR")})
              </span>
              <span className="flex items-center gap-1 text-red-500">
                <TrendingDown className="h-3.5 w-3.5" />
                <strong>{menorTurno.turno}</strong> ({menorTurno.total.toLocaleString("pt-BR")})
              </span>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {byTurno.map((t) => (
          <Card key={t.turno} className="p-3">
            <div className="flex items-center gap-1.5 mb-1">
              <Clock className="h-3 w-3 text-primary" />
              <span className="text-xs font-medium text-muted-foreground truncate">{t.turno}</span>
            </div>
            <p className="text-lg font-bold">{t.total.toLocaleString("pt-BR")}</p>
            {(t.confirmado > 0 || t.pendente > 0) && (
              <div className="flex gap-2 mt-0.5">
                {t.confirmado > 0 && (
                  <span className="text-green-600 text-xs">✅ {t.confirmado.toLocaleString("pt-BR")} conf.</span>
                )}
                {t.pendente > 0 && (
                  <span className="text-yellow-600 text-xs">⏳ {t.pendente.toLocaleString("pt-BR")} pend.</span>
                )}
              </div>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
};
