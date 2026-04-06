import { useState, useMemo } from "react";
import { NavigationMenu } from "@/components/NavigationMenu";
import { useCidades, useDashboardData, DashboardRecord } from "@/hooks/useDashboardData";
import { CitySelector } from "@/components/dashboard/CitySelector";
import { DashboardFilters } from "@/components/dashboard/DashboardFilters";
import { DashboardStats } from "@/components/dashboard/DashboardStats";
import { DashboardChart } from "@/components/dashboard/DashboardChart";
import { BarChart3 } from "lucide-react";

function applyFilters(data: DashboardRecord[], filters: Record<string, string>) {
  return data.filter((r) => {
    if (filters.curso_serie && r.curso_serie !== filters.curso_serie) return false;
    if (filters.turma && r.turma !== filters.turma) return false;
    if (filters.turno && r.turno !== filters.turno) return false;
    if (filters.sala && r.sala !== filters.sala) return false;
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
    .sort((a, b) => b.total - a.total);
}

const DashboardPage = () => {
  const { data: cidades = [], isLoading: loadingCidades } = useCidades();
  const [cidade1, setCidade1] = useState<string | null>(null);
  const [cidade2, setCidade2] = useState<string | null>(null);
  const [filters, setFilters] = useState<Record<string, string>>({});

  const { data: data1 = [], isLoading: loading1 } = useDashboardData(cidade1);
  const { data: data2 = [], isLoading: loading2 } = useDashboardData(cidade2);

  const filtered1 = useMemo(() => applyFilters(data1, filters), [data1, filters]);
  const filtered2 = useMemo(() => applyFilters(data2, filters), [data2, filters]);

  const byTurno1 = useMemo(() => aggregateByTurno(filtered1), [filtered1]);
  const byTurno2 = useMemo(() => aggregateByTurno(filtered2), [filtered2]);

  const total1 = useMemo(() => filtered1.reduce((s, r) => s + r.enturmado, 0), [filtered1]);
  const total2 = useMemo(() => filtered2.reduce((s, r) => s + r.enturmado, 0), [filtered2]);

  // Collect filter options from city 1 data
  const filterOptions = useMemo(() => {
    const opts = { curso_serie: new Set<string>(), turma: new Set<string>(), turno: new Set<string>(), sala: new Set<string>() };
    data1.forEach((r) => {
      opts.curso_serie.add(r.curso_serie);
      opts.turma.add(r.turma);
      opts.turno.add(r.turno);
      opts.sala.add(r.sala);
    });
    return {
      curso_serie: [...opts.curso_serie].sort(),
      turma: [...opts.turma].sort(),
      turno: [...opts.turno].sort(),
      sala: [...opts.sala].sort(),
    };
  }, [data1]);

  const handleFilterChange = (key: string, value: string) => {
    setFilters((prev) => {
      const next = { ...prev };
      if (value === "") delete next[key];
      else next[key] = value;
      return next;
    });
  };

  const isComparing = !!cidade2;
  const isLoading = loading1 || (isComparing && loading2);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-accent text-accent-foreground shadow-md">
        <div className="flex items-center gap-3 px-4 py-3">
          <NavigationMenu />
          <BarChart3 className="h-5 w-5" />
          <h1 className="text-lg font-bold">Dashboard Acadêmico</h1>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        {/* City selectors */}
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
            {/* Filters */}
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
                {/* City 1 */}
                <div className="space-y-4">
                  <DashboardStats cidade={cidade1} total={total1} byTurno={byTurno1} />
                  <DashboardChart cidade={cidade1} byTurno={byTurno1} color="hsl(217, 91%, 50%)" />
                </div>

                {/* City 2 */}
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
