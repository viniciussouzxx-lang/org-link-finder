import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { units } from "@/data/units";
import { CityButton } from "@/components/CityButton";
import { SearchHeader } from "@/components/SearchHeader";

const Index = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();

  // Filter units based on search term only
  const filteredUnits = useMemo(() => {
    if (searchTerm === "") return units;
    
    const searchLower = searchTerm.toLowerCase();
    return units.filter((unit) => {
      return (
        unit.cidade.toLowerCase().includes(searchLower) ||
        unit.codigo.toLowerCase().includes(searchLower) ||
        unit.estado.toLowerCase().includes(searchLower) ||
        unit.universidade.toLowerCase().includes(searchLower) ||
        unit.coordenador.nome.toLowerCase().includes(searchLower) ||
        unit.gerente.nome.toLowerCase().includes(searchLower) ||
        unit.endereco.toLowerCase().includes(searchLower)
      );
    });
  }, [searchTerm]);

  // Sort units alphabetically by city name
  const sortedUnits = useMemo(() => {
    return [...filteredUnits].sort((a, b) => a.cidade.localeCompare(b.cidade));
  }, [filteredUnits]);

  const handleUnitClick = (unitId: string) => {
    navigate(`/unidade/${unitId}`);
  };

  return (
    <div className="min-h-screen bg-background">
      <SearchHeader
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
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
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
            {sortedUnits.map((unit) => (
              <CityButton
                key={unit.id}
                unit={unit}
                onClick={() => handleUnitClick(unit.id)}
              />
            ))}
          </div>
        )}
      </main>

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
