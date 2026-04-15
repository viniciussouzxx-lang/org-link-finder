import { Search, LogOut, Building2, Bell, Home } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { NavigationMenu } from "@/components/NavigationMenu";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

interface SearchHeaderProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  totalUnits: number;
  filteredCount: number;
  onOpenChanges?: () => void;
  hasChanges?: boolean;
}

export const SearchHeader = ({
  searchTerm,
  onSearchChange,
  totalUnits,
  filteredCount,
  onOpenChanges,
  hasChanges,
}: SearchHeaderProps) => {
  const { signOut, email } = useAuth();
  const navigate = useNavigate();

  const { data: lastUpdated } = useQuery({
    queryKey: ["units-last-updated"],
    queryFn: async () => {
      const { data } = await supabase
        .from("units")
        .select("updated_at")
        .order("updated_at", { ascending: false })
        .limit(1);
      return data?.[0]?.updated_at ?? null;
    },
  });

  const formattedDate = lastUpdated
    ? new Date(lastUpdated).toLocaleString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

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
          
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate("/")}
              className="text-muted-foreground hover:text-foreground"
              title="Voltar ao Início"
            >
              <Home className="h-5 w-5" />
            </Button>
            {onOpenChanges && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onOpenChanges}
                className="text-muted-foreground hover:text-foreground relative"
                title="Alterações recentes"
              >
                <Bell className="h-4 w-4" />
                {hasChanges && (
                  <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-destructive" />
                )}
              </Button>
            )}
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
            {formattedDate && (
              <p className="text-xs text-muted-foreground text-right">
                Última atualização: {formattedDate}
              </p>
            )}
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
