import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";

interface SearchHeaderProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  totalUnits: number;
  filteredCount: number;
}

export const SearchHeader = ({
  searchTerm,
  onSearchChange,
  totalUnits,
  filteredCount,
}: SearchHeaderProps) => {
  return (
    <header className="sticky top-0 z-50 bg-background border-b border-border">
      <div className="container mx-auto px-4 py-6">
        {/* Logos Section */}
        <div className="flex items-center justify-center gap-6 mb-4">
          <div className="flex items-center gap-2">
            <span className="text-accent font-bold text-lg">Aqui</span>
            <span className="text-primary font-bold text-lg">você</span>
            <span className="text-accent font-bold text-lg">pode</span>
          </div>
          <div className="text-accent font-black text-2xl tracking-tight">
            UNIP
            <span className="text-xs font-normal block text-muted-foreground">UNIVERSIDADE PAULISTA</span>
          </div>
          <div className="text-accent font-black text-2xl tracking-tight">
            UNIPLAN
            <span className="text-xs font-normal block text-muted-foreground">CENTRO UNIVERSITÁRIO</span>
          </div>
        </div>

        {/* Title */}
        <h1 className="text-2xl md:text-3xl font-bold text-primary text-center mb-6 uppercase tracking-wide">
          Escolha a Unidade e Garanta seu Futuro.
        </h1>

        {/* Search Controls */}
        <div className="max-w-xl mx-auto">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Pesquisar por cidade, código, coordenador..."
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-12 h-12 text-base bg-card border-border shadow-sm focus-visible:ring-primary"
            />
          </div>

          {/* Results Counter */}
          <div className="mt-3 text-center">
            <span className="text-sm text-muted-foreground">
              Mostrando{" "}
              <span className="font-semibold text-accent">{filteredCount}</span>{" "}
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
