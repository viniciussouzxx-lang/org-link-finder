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
    if (filters.turno?.length && !filters.turno.includes(r.turno)) return false;
    if (filters.serie?.length && !filters.serie.includes(String(r.semestre))) return false;
    if (filters.modalidade?.length) {
      const mod = r.modalidade ?? "";
      if (!filters.modalidade.includes(mod)) return false;
    }
    if (filters.curso?.length && !filters.curso.includes(r.curso)) return false;
    return true;
  });
}

const DashboardPage = () => {
  const { data: cidades = [], isLoading: loadingCidades } = useCidades();
  const [cidade, setCidade] = useState<string | null>(null);
  const [modo, setModo] = useState<string>("Todos");
  const [filters, setFilters] = useState<Record<string, string[]>>({});

  const { data: rawData = [], isLoading: loadingData } = useDashboardData(cidade);

  // Apply modo filter — only AVP and UNIGRANDE
  const modoFiltered = useMemo(() => {
    const base = rawData.filter((r) => r.ies === "AVP" || r.ies === "UNIGRANDE");
    if (modo === "Todos") return base;
    return base.filter((r) => r.ies === modo);
  }, [rawData, modo]);

  const filtered = useMemo(() => applyFilters(modoFiltered, filters), [modoFiltered, filters]);

  const filterOptions = useMemo(() => {
    const keys = ["turno", "serie", "modalidade", "curso"] as const;
    const result: Record<string, string[]> = {};

    for (const key of keys) {
      const otherFilters = { ...filters };
      delete otherFilters[key];
      const subset = applyFilters(modoFiltered, otherFilters);
      const vals = new Set<string>();
      subset.forEach((r) => {
        let v: string;
        if (key === "serie") v = String(r.semestre);
        else if (key === "modalidade") v = r.modalidade ?? "";
        else v = (r as any)[key];
        if (v) vals.add(v);
      });

      if (key === "turno") {
        result[key] = TURNO_ORDER.filter((t) => vals.has(t));
        const extra = [...vals].filter((t) => !TURNO_ORDER.includes(t)).sort();
        result[key] = [...result[key], ...extra];
      } else if (key === "serie") {
        result[key] = [...vals].sort((a, b) => Number(a) - Number(b));
      } else {
        result[key] = [...vals].sort();
      }
    }
    return result;
  }, [modoFiltered, filters]);

  const handleFilterChange = (key: string, values: string[]) => {
    setFilters((prev) => {
      const next = { ...prev };
      if (values.length === 0) delete next[key];
      else next[key] = values;
      return next;
    });
  };

  const isLoading = loadingData;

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
        <div className="max-w-md">
          <CitySelector
            label="Sede"
            cidades={cidades}
            value={cidade}
            onChange={(v) => { setCidade(v); setFilters({}); setModo("Todos"); }}
            loading={loadingCidades}
          />
        </div>

        {!cidade ? (
          <div className="flex flex-col items-center justify-center py-20 text-muted-foreground gap-3">
            <BarChart3 className="h-16 w-16 opacity-30" />
            <p className="text-lg font-medium">Selecione uma sede para visualizar os dados</p>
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
            ) : filtered.length === 0 ? (
              <div className="text-center py-10 text-muted-foreground">
                Nenhum dado encontrado com os filtros selecionados.
              </div>
            ) : (
              <div className="space-y-4">
                <DashboardStats cidade={cidade} data={filtered} modo={modo} onModoChange={setModo} availableModos={[...new Set(rawData.map((r) => r.ies))].sort()} />
                <DashboardChart cidade={cidade} data={filtered} color="hsl(217, 91%, 50%)" />
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
};

export default DashboardPage;
