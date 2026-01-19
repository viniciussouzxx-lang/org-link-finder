import { Search, Building2, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface SearchHeaderProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  selectedState: string;
  onStateChange: (value: string) => void;
  states: string[];
  totalUnits: number;
  filteredCount: number;
}

export const SearchHeader = ({
  searchTerm,
  onSearchChange,
  selectedState,
  onStateChange,
  states,
  totalUnits,
  filteredCount,
}: SearchHeaderProps) => {
  return (
    <header className="sticky top-0 z-50 gradient-hero border-b border-border/50 backdrop-blur-sm">
      <div className="container mx-auto px-4 py-8">
        {/* Title Section */}
        <div className="flex items-center justify-center gap-3 mb-6">
          <div className="p-3 rounded-xl gradient-primary shadow-lg">
            <Building2 className="h-8 w-8 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              Pesquisa de Unidades
            </h1>
            <p className="text-muted-foreground text-sm">
              Encontre informações de coordenadores e gerentes
            </p>
          </div>
        </div>

        {/* Search Controls */}
        <div className="max-w-4xl mx-auto">
          <div className="flex flex-col sm:flex-row gap-3">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Pesquisar por cidade, código, coordenador, gerente..."
                value={searchTerm}
                onChange={(e) => onSearchChange(e.target.value)}
                className="pl-12 h-12 text-base bg-card border-border shadow-card focus-visible:ring-primary"
              />
            </div>

            {/* State Filter */}
            <Select value={selectedState} onValueChange={onStateChange}>
              <SelectTrigger className="w-full sm:w-48 h-12 bg-card border-border shadow-card">
                <Filter className="h-4 w-4 mr-2 text-muted-foreground" />
                <SelectValue placeholder="Filtrar por estado" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os estados</SelectItem>
                {states.map((state) => (
                  <SelectItem key={state} value={state}>
                    {state}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Results Counter */}
          <div className="mt-4 text-center">
            <span className="text-sm text-muted-foreground">
              Mostrando{" "}
              <span className="font-semibold text-primary">{filteredCount}</span>{" "}
              de{" "}
              <span className="font-semibold text-foreground">{totalUnits}</span>{" "}
              unidades
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};
