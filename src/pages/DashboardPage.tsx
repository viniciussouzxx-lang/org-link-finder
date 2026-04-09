import { useState, useMemo } from "react";
import { NavigationMenu } from "@/components/NavigationMenu";
import { useCidades, useDashboardData, DashboardRecord, TURNO_ORDER } from "@/hooks/useDashboardData";
import { CitySelector } from "@/components/dashboard/CitySelector";
import { DashboardFilters } from "@/components/dashboard/DashboardFilters";
import { DashboardStats } from "@/components/dashboard/DashboardStats";
import { DashboardChart } from "@/components/dashboard/DashboardChart";

import { BarChart3 } from "lucide-react";

function applyFilters(data: DashboardRecord[], filters: Record<string, string[]>) {
  return data.filter((r) => {
    if (filters.curso?.length && !filters.curso.includes(r.curso)) return false;
    if (filters.ies?.length && !filters.ies.includes(r.ies)) return false;
    if (filters.grupo?.length && !filters.grupo.includes(r.grupo)) return false;
    if (filters.turno?.length && !filters.turno.includes(r.turno)) return false;
    if (filters.semestre?.length && !filters.semestre.includes(String(r.semestre))) return false;
    return true;
  });
}

function aggregateByTurno(data: DashboardRecord[]) {
  const map: Record<string, number> = {};
  data.forEach((r) => {
    map[r.turno] = (map[r.turno] || 0) + r.enturmado;
  });
  return Object.entries(map)
    .map(([turno, total]) => ({ turno, total }))
    .sort((a, b) => TURNO_ORDER.indexOf(a.turno) - TURNO_ORDER.indexOf(b.turno));
}

const DashboardPage = () => {
  const { data: cidades = [], isLoading: loadingCidades } = useCidades();
  const [cidade1, setCidade1] = useState<string | null>(null);
  const [cidade2, setCidade2] = useState<string | null>(null);
  const [filters, setFilters] = useState<Record<string, string[]>>({});

  const { data: data1 = [], isLoading: loading1 } = useDashboardData(cidade1);
  const { data: data2 = [], isLoading: loading2 } = useDashboardData(cidade2);

  const filtered1 = useMemo(() => applyFilters(data1, filters), [data1, filters]);
  const filtered2 = useMemo(() => applyFilters(data2, filters), [data2, filters]);

  const byTurno1 = useMemo(() => aggregateByTurno(filtered1), [filtered1]);
  const byTurno2 = useMemo(() => aggregateByTurno(filtered2), [filtered2]);

  // Total = sum of turno subtotals
  const total1 = useMemo(() => byTurno1.reduce((s, r) => s + r.total, 0), [byTurno1]);
  const total2 = useMemo(() => byTurno2.reduce((s, r) => s + r.total, 0), [byTurno2]);

  const filterOptions = useMemo(() => {
    const filterKeys = ["curso", "ies", "grupo", "turno", "semestre"] as const;
    const result: Record<string, string[]> = {};

    const extractVals = (data: DashboardRecord[], key: typeof filterKeys[number]) => {
      const otherFilters = { ...filters };
      delete otherFilters[key];
      const subset = applyFilters(data, otherFilters);
      const vals = new Set<string>();
      subset.forEach((r) => {
        const v = key === "semestre" ? String(r[key]) : (r as any)[key];
        if (v) vals.add(v);
      });
      return vals;
    };

    for (const key of filterKeys) {
      const vals1 = extractVals(data1, key);
      // If comparing, intersect with city 2 values
      let finalVals: Set<string>;
      if (cidade2 && data2.length > 0) {
        const vals2 = extractVals(data2, key);
        finalVals = new Set([...vals1].filter((v) => vals2.has(v)));
      } else {
        finalVals = vals1;
      }

      if (key === "turno") {
        result[key] = TURNO_ORDER.filter((t) => finalVals.has(t));
      } else if (key === "semestre") {
        result[key] = [...finalVals].sort((a, b) => Number(a) - Number(b));
      } else {
        result[key] = [...finalVals].sort();
      }
    }
    return result;
  }, [data1, data2, cidade2, filters]);

  const handleFilterChange = (key: string, values: string[]) => {
    setFilters((prev) => {
      const next = { ...prev };
      if (values.length === 0) delete next[key];
      else next[key] = values;
      return next;
    });
  };

  const isComparing = !!cidade2;
  const isLoading = loading1 || (isComparing && loading2);

  return (
    <div className="min-h-screen bg-background">
      
      <header className="sticky top-0 z-50 bg-accent text-accent-foreground shadow-md">
        <div className="flex items-center gap-3 px-4 py-3">
          <NavigationMenu />
          <BarChart3 className="h-5 w-5" />
          <h1 className="text-lg font-bold">Dashboard Acadêmico</h1>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <CitySelector
            label="Cidade Principal"
            cidades={cidades}
            value={cidade1}
            onChange={(v) => { setCidade1(v); setFilters({}); }}
            loading={loadingCidades}
          />
          <CitySelector
            label="Comparar com (opcional)"
            cidades={cidades.filter((c) => c !== cidade1)}
            value={cidade2}
            onChange={setCidade2}
            loading={loadingCidades}
            allowClear
          />
        </div>

        {!cidade1 ? (
          <div className="flex flex-col items-center justify-center py-20 text-muted-foreground gap-3">
            <BarChart3 className="h-16 w-16 opacity-30" />
            <p className="text-lg font-medium">Selecione uma cidade para visualizar os dados</p>
          </div>
        ) : (
          <>
            <DashboardFilters
              options={filterOptions}
              filters={filters}
              onChange={handleFilterChange}
            />

            {isLoading ? (
              <div className="text-center py-10 text-muted-foreground">Carregando dados...</div>
            ) : filtered1.length === 0 && filtered2.length === 0 ? (
              <div className="text-center py-10 text-muted-foreground">
                Nenhum dado encontrado com os filtros selecionados.
              </div>
            ) : (
              <div className={`grid gap-6 ${isComparing ? "grid-cols-1 lg:grid-cols-2" : "grid-cols-1"}`}>
                <div className="space-y-4">
                  <DashboardStats cidade={cidade1} total={total1} byTurno={byTurno1} />
                  <DashboardChart cidade={cidade1} byTurno={byTurno1} color="hsl(217, 91%, 50%)" />
                </div>

                {isComparing && cidade2 && (
                  <div className="space-y-4">
                    <DashboardStats cidade={cidade2} total={total2} byTurno={byTurno2} />
                    <DashboardChart cidade={cidade2} byTurno={byTurno2} color="hsl(24, 95%, 53%)" />
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
};

export default DashboardPage;
