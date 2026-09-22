import { useState, useMemo, useDeferredValue, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useUnits } from "@/hooks/useUnits";
import { CityButton } from "@/components/CityButton";
import { SearchHeader } from "@/components/SearchHeader";
import { Skeleton } from "@/components/ui/skeleton";
import { ChangesNotificationDialog, useChangesNotification } from "@/components/ChangesNotificationDialog";

const Index = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();
  const { data: units = [], isLoading, error } = useUnits();
  const changesNotification = useChangesNotification();

  const deferredSearchTerm = useDeferredValue(searchTerm);

  // Filter units based on deferred search term (60fps responsive input)
  const filteredUnits = useMemo(() => {
    if (deferredSearchTerm === "") return units;
    
    const searchLower = deferredSearchTerm.toLowerCase();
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
  }, [deferredSearchTerm, units]);

  // Sort units alphabetically by city name
  const sortedUnits = useMemo(() => {
    return [...filteredUnits].sort((a, b) => a.cidade.localeCompare(b.cidade));
  }, [filteredUnits]);

  const handleUnitClick = useCallback((unitId: string) => {
    navigate(`/unidade/${unitId}`);
  }, [navigate]);

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center text-destructive">
          <p>Erro ao carregar unidades: {error.message}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <ChangesNotificationDialog
        open={changesNotification.open}
        changes={changesNotification.changes}
        onClose={changesNotification.handleClose}
      />
      <SearchHeader
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        totalUnits={units.length}
        filteredCount={filteredUnits.length}
        onOpenChanges={changesNotification.openDialog}
        hasChanges={changesNotification.changes.length > 0}
      />

      <main className="container mx-auto px-4 py-8">
        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-2 content-auto">
            {Array.from({ length: 32 }).map((_, i) => (
              <Skeleton key={i} className="h-8 w-full rounded" />
            ))}
          </div>
        ) : filteredUnits.length === 0 ? (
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
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-2">
            {sortedUnits.map((unit) => (
              <CityButton
                key={unit.id}
                unit={unit}
                onClick={handleUnitClick}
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
