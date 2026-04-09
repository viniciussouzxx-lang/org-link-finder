import { useState, useMemo } from "react";
import { NavigationMenu } from "@/components/NavigationMenu";
import { useCidades, useDashboardData, DashboardRecord, TURNO_ORDER, MODALIDADES } from "@/hooks/useDashboardData";
import { CitySelector } from "@/components/dashboard/CitySelector";
import { DashboardFilters } from "@/components/dashboard/DashboardFilters";
import { DashboardStats } from "@/components/dashboard/DashboardStats";
import { DashboardChart } from "@/components/dashboard/DashboardChart";
import { BarChart3 } from "lucide-react";

function applyFilters(data: DashboardRecord[], filters: Record<string, string[]>) {
  return data.filter((r) => {
    if (filters.curso?.length && !filters.curso.includes(r.curso)) return false;
    if (filters.modo?.length && !filters.modo.includes(r.ies)) return false;
    if (filters.grupo?.length && !filters.grupo.includes(r.grupo)) return false;
    if (filters.turno?.length && !filters.turno.includes(r.turno)) return false;
    if (filters.serie?.length && !filters.serie.includes(String(r.semestre))) return false;
    if (filters.modalidade?.length) {
      const mod = r.modalidade ?? "Sem modalidade";
      if (!filters.modalidade.includes(mod)) return false;
    }
    if (filters.area?.length && !filters.area.includes(r.area)) return false;
    return true;
  });
}

function filterByModalidades(data: DashboardRecord[], active: string[]): DashboardRecord[] {
  return data.filter((r) => {
    const mod = r.modalidade ?? "Sem modalidade";
    return active.includes(mod);
  });
}

const DashboardPage = () => {
  const { data: cidades = [], isLoading: loadingCidades } = useCidades();
  const [cidade1, setCidade1] = useState<string | null>(null);
  const [cidade2, setCidade2] = useState<string | null>(null);
  const [filters, setFilters] = useState<Record<string, string[]>>({});
  const [modalidades1, setModalidades1] = useState<string[]>([...MODALIDADES]);
  const [modalidades2, setModalidades2] = useState<string[]>([...MODALIDADES]);

  const { data: data1 = [], isLoading: loading1 } = useDashboardData(cidade1);
  const { data: data2 = [], isLoading: loading2 } = useDashboardData(cidade2);

  // Apply global filters first, then modalidade toggles
  const filtered1 = useMemo(() => filterByModalidades(applyFilters(data1, filters), modalidades1), [data1, filters, modalidades1]);
  const filtered2 = useMemo(() => filterByModalidades(applyFilters(data2, filters), modalidades2), [data2, filters, modalidades2]);

  const filterOptions = useMemo(() => {
    const filterKeys = ["curso", "modo", "grupo", "turno", "serie", "modalidade", "area"] as const;
    const result: Record<string, string[]> = {};

    const extractVals = (data: DashboardRecord[], modalidades: string[], key: typeof filterKeys[number]) => {
      const otherFilters = { ...filters };
      delete otherFilters[key];
      let subset = applyFilters(data, otherFilters);
      // Also apply the modalidade toggle filter
      subset = filterByModalidades(subset, modalidades);
      const vals = new Set<string>();
      subset.forEach((r) => {
        let v: string;
        if (key === "serie") v = String(r.semestre);
        else if (key === "modo") v = r.ies;
        else if (key === "modalidade") v = r.modalidade ?? "Sem modalidade";
        else v = (r as any)[key];
        if (v) vals.add(v);
      });
      return vals;
    };

    for (const key of filterKeys) {
      const vals1 = extractVals(data1, modalidades1, key);
      let finalVals: Set<string>;
      if (cidade2 && data2.length > 0) {
        const vals2 = extractVals(data2, modalidades2, key);
        finalVals = new Set([...vals1].filter((v) => vals2.has(v)));
      } else {
        finalVals = vals1;
      }

      if (key === "turno") {
        result[key] = TURNO_ORDER.filter((t) => finalVals.has(t));
        const extra = [...finalVals].filter((t) => !TURNO_ORDER.includes(t)).sort();
        result[key] = [...result[key], ...extra];
      } else if (key === "serie") {
        result[key] = [...finalVals].sort((a, b) => Number(a) - Number(b));
      } else {
        result[key] = [...finalVals].sort();
      }
    }
    return result;
  }, [data1, data2, cidade2, filters, modalidades1, modalidades2]);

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
            label="Sede Principal"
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
            ) : filtered1.length === 0 && filtered2.length === 0 ? (
              <div className="text-center py-10 text-muted-foreground">
                Nenhum dado encontrado com os filtros selecionados.
              </div>
            ) : (
              <div className={`grid gap-6 ${isComparing ? "grid-cols-1 lg:grid-cols-2" : "grid-cols-1"}`}>
                <div className="space-y-4">
                  <DashboardStats cidade={cidade1} data={filtered1} modalidadesAtivas={modalidades1} onModalidadesChange={setModalidades1} allData={applyFilters(data1, filters)} />
                   <DashboardChart cidade={cidade1} data={filtered1} color="hsl(217, 91%, 50%)" />
                </div>

                {isComparing && cidade2 && (
                   <div className="space-y-4">
                     <DashboardStats cidade={cidade2} data={filtered2} modalidadesAtivas={modalidades2} onModalidadesChange={setModalidades2} allData={applyFilters(data2, filters)} />
                     <DashboardChart cidade={cidade2} data={filtered2} color="hsl(24, 95%, 53%)" />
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
