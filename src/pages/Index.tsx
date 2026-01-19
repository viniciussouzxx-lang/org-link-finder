import { useState, useMemo } from "react";
import { units, Unit } from "@/data/units";
import { CityButton } from "@/components/CityButton";
import { UnitDetailModal } from "@/components/UnitDetailModal";
import { SearchHeader } from "@/components/SearchHeader";

const Index = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedState, setSelectedState] = useState("all");
  const [selectedUnit, setSelectedUnit] = useState<Unit | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  // Get unique states sorted alphabetically
  const states = useMemo(() => {
    const uniqueStates = [...new Set(units.map((unit) => unit.estado))];
    return uniqueStates.sort();
  }, []);

  // Filter units based on search term and selected state
  const filteredUnits = useMemo(() => {
    return units.filter((unit) => {
      const searchLower = searchTerm.toLowerCase();
      const matchesSearch =
        searchTerm === "" ||
        unit.cidade.toLowerCase().includes(searchLower) ||
        unit.codigo.toLowerCase().includes(searchLower) ||
        unit.estado.toLowerCase().includes(searchLower) ||
        unit.universidade.toLowerCase().includes(searchLower) ||
        unit.coordenador.nome.toLowerCase().includes(searchLower) ||
        unit.gerente.nome.toLowerCase().includes(searchLower) ||
        unit.endereco.toLowerCase().includes(searchLower);

      const matchesState =
        selectedState === "all" || unit.estado === selectedState;

      return matchesSearch && matchesState;
    });
  }, [searchTerm, selectedState]);

  // Group units by state for better organization
  const groupedUnits = useMemo(() => {
    const groups: Record<string, typeof units> = {};
    filteredUnits.forEach((unit) => {
      if (!groups[unit.estado]) {
        groups[unit.estado] = [];
      }
      groups[unit.estado].push(unit);
    });
    return Object.entries(groups).sort(([a], [b]) => a.localeCompare(b));
  }, [filteredUnits]);

  const handleUnitClick = (unit: Unit) => {
    setSelectedUnit(unit);
    setModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-background">
      <SearchHeader
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        selectedState={selectedState}
        onStateChange={setSelectedState}
        states={states}
        totalUnits={units.length}
        filteredCount={filteredUnits.length}
      />

      <main className="container mx-auto px-4 py-8">
        {filteredUnits.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-24 h-24 rounded-full bg-muted flex items-center justify-center mb-4">
              <svg
                className="w-12 h-12 text-muted-foreground"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-foreground mb-2">
              Nenhuma unidade encontrada
            </h3>
            <p className="text-muted-foreground max-w-md">
              Não encontramos unidades que correspondam à sua pesquisa. Tente
              usar outros termos ou limpe os filtros.
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {groupedUnits.map(([state, stateUnits]) => (
              <section key={state}>
                <div className="flex items-center gap-3 mb-4">
                  <h2 className="text-lg font-bold text-foreground">{state}</h2>
                  <span className="px-2.5 py-0.5 text-xs font-medium rounded-full bg-primary/10 text-primary">
                    {stateUnits.length}{" "}
                    {stateUnits.length === 1 ? "unidade" : "unidades"}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                  {stateUnits.map((unit) => (
                    <CityButton
                      key={unit.id}
                      unit={unit}
                      onClick={() => handleUnitClick(unit)}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </main>

      {/* Unit Detail Modal */}
      <UnitDetailModal
        unit={selectedUnit}
        open={modalOpen}
        onOpenChange={setModalOpen}
      />

      {/* Footer */}
      <footer className="border-t border-border bg-card mt-12">
        <div className="container mx-auto px-4 py-6">
          <p className="text-center text-sm text-muted-foreground">
            Grupo AVP - Sistema de Pesquisa de Unidades © 2026
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
