import { Search, LogOut, Building2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { NavigationMenu } from "@/components/NavigationMenu";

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
  const { signOut, email } = useAuth();

  return (
    <header className="sticky top-0 z-50 bg-background border-b border-border">
      <div className="container mx-auto px-4 py-4">
        {/* Top Bar with Logo and Logout */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <NavigationMenu />
            <Building2 className="h-6 w-6 text-primary" />
            <span className="font-semibold text-foreground">Grupo AVP</span>
          </div>
          
          <div className="flex items-center gap-4">
            {email && (
              <span className="text-sm text-muted-foreground hidden sm:inline">
                {email}
              </span>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={signOut}
              className="text-muted-foreground hover:text-foreground"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Sair
            </Button>
          </div>
        </div>

        {/* Title */}
        <h1 className="text-2xl md:text-3xl font-bold text-foreground text-center mb-6">
          Pesquisa de Unidades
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
