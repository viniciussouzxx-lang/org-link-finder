import { useState, useMemo } from "react";
import { NavigationMenu } from "@/components/NavigationMenu";
import { useDashboardData, DashboardRecord, TURNO_ORDER } from "@/hooks/useDashboardData";
import { DashboardFilters } from "@/components/dashboard/DashboardFilters";
import { DashboardStats } from "@/components/dashboard/DashboardStats";
import { DashboardChart } from "@/components/dashboard/DashboardChart";
import { BarChart3 } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const MODOS = ["Todos", "AVP", "UNIGRANDE"];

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
  const [modo, setModo] = useState<string>("Todos");
  const [filters, setFilters] = useState<Record<string, string[]>>({});

  const { data: allData = [], isLoading } = useDashboardData(modo);

  const filtered = useMemo(() => applyFilters(allData, filters), [allData, filters]);

  const filterOptions = useMemo(() => {
    const keys = ["turno", "serie", "modalidade", "curso"] as const;
    const result: Record<string, string[]> = {};

    for (const key of keys) {
      const otherFilters = { ...filters };
      delete otherFilters[key];
      const subset = applyFilters(allData, otherFilters);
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
  }, [allData, filters]);

  const handleFilterChange = (key: string, values: string[]) => {
    setFilters((prev) => {
      const next = { ...prev };
      if (values.length === 0) delete next[key];
      else next[key] = values;
      return next;
    });
  };

  // Aggregate by sede for display
  const bySede = useMemo(() => {
    const map: Record<string, DashboardRecord[]> = {};
    filtered.forEach((r) => {
      if (!map[r.cidade]) map[r.cidade] = [];
      map[r.cidade].push(r);
    });
    return Object.entries(map).sort(([a], [b]) => a.localeCompare(b));
  }, [filtered]);

  const total = filtered.reduce((s, r) => s + r.enturmado, 0);
  const totalConfirmado = filtered.reduce((s, r) => s + r.confirmado, 0);
  const totalPendente = filtered.reduce((s, r) => s + r.pendente, 0);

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
        {/* MODO selector */}
        <div className="max-w-xs">
          <label className="text-xs font-medium text-muted-foreground mb-1 block">Modo</label>
          <Select value={modo} onValueChange={(v) => { setModo(v); setFilters({}); }}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {MODOS.map((m) => (
                <SelectItem key={m} value={m}>{m}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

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
            {/* Global summary */}
            <DashboardStats cidade={`Total ${modo}`} data={filtered} />
            <DashboardChart cidade={`Total ${modo}`} data={filtered} color="hsl(217, 91%, 50%)" />
          </div>
        )}
      </main>
    </div>
  );
};

export default DashboardPage;
