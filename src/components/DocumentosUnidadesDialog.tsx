import { useState, useMemo } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  FolderDown,
  Search,
  Building2,
  ExternalLink,
} from "lucide-react";
import { useUnits, Unit } from "@/hooks/useUnits";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const SHAREPOINT_ROOT_URL =
  "https://aquivocepode-my.sharepoint.com/:f:/r/personal/adm_acad2_grupoavp_com_br/Documents/Documeentos%20Unidades?d=w3e80475e007c4e5c92d3bcf2290d3011&csf=1&web=1&e=yE5VZ1";

export const getSharepointCityUrl = (cidade: string) => {
  const cleanCity = cidade.trim();
  const encodedPath = encodeURIComponent(
    `/personal/adm_acad2_grupoavp_com_br/Documents/Documeentos Unidades/${cleanCity}`
  );
  return `https://aquivocepode-my.sharepoint.com/personal/adm_acad2_grupoavp_com_br/Documents/Documeentos%20Unidades?id=${encodedPath}&csf=1&web=1&e=yE5VZ1`;
};

export const DocumentosUnidadesDialog = ({ open, onOpenChange }: Props) => {
  const { data: units = [], isLoading } = useUnits();
  const [search, setSearch] = useState("");

  // Agrupa cidades únicas ordenadas alfabeticamente
  const uniqueCities = useMemo(() => {
    const map = new Map<string, Unit>();
    units.forEach((u) => {
      const key = u.cidade.trim().toLowerCase();
      if (!map.has(key)) {
        map.set(key, u);
      }
    });
    return Array.from(map.values()).sort((a, b) =>
      a.cidade.localeCompare(b.cidade, "pt-BR")
    );
  }, [units]);

  // Filtra cidades pelo termo de busca
  const filteredCities = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return uniqueCities;
    return uniqueCities.filter(
      (u) =>
        u.cidade.toLowerCase().includes(q) ||
        u.estado.toLowerCase().includes(q) ||
        u.codigo.toLowerCase().includes(q)
    );
  }, [uniqueCities, search]);

  const handleClose = (newOpen: boolean) => {
    if (!newOpen) {
      setSearch("");
    }
    onOpenChange(newOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] flex flex-col p-0 overflow-hidden bg-card border-border">
        {/* Cabeçalho do Modal */}
        <DialogHeader className="p-6 pb-4 border-b border-border bg-muted/20">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-home-blue-soft text-avp-blue shadow-2xs">
                <FolderDown className="h-6 w-6" />
              </div>
              <div>
                <DialogTitle className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
                  Documentos das Unidades
                  <Badge variant="outline" className="text-xs font-normal">
                    SharePoint
                  </Badge>
                </DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                  Clique na cidade para abrir os documentos em uma nova aba
                </DialogDescription>
              </div>
            </div>

            <Button
              variant="outline"
              size="sm"
              asChild
              className="hidden sm:flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
            >
              <a
                href={SHAREPOINT_ROOT_URL}
                target="_blank"
                rel="noopener noreferrer"
                title="Abrir pasta raiz no SharePoint"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Repositório Geral</span>
              </a>
            </Button>
          </div>
        </DialogHeader>

        {/* Conteúdo: Listagem de Cidades com link para nova aba */}
        <div className="flex-1 overflow-hidden p-6 flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Pesquisar cidade por nome, estado ou código..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 h-10 text-sm bg-background"
                autoFocus
              />
            </div>
            <div className="text-xs text-muted-foreground whitespace-nowrap self-center">
              {filteredCities.length}{" "}
              {filteredCities.length === 1 ? "cidade" : "cidades"}
            </div>
          </div>

          {/* Grid de Cidades - Abre em nova aba sem pop-up e sem botão de download */}
          <ScrollArea className="flex-1 -mx-2 px-2 max-h-[55vh]">
            {isLoading ? (
              <div className="py-12 text-center text-sm text-muted-foreground animate-pulse">
                Carregando cidades...
              </div>
            ) : filteredCities.length === 0 ? (
              <div className="py-12 text-center flex flex-col items-center justify-center">
                <Building2 className="h-10 w-10 text-muted-foreground/40 mb-2" />
                <p className="text-sm font-medium text-foreground">
                  Nenhuma cidade encontrada
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Tente outro termo de pesquisa.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 pt-1">
                {filteredCities.map((unit) => (
                  <a
                    key={unit.id}
                    href={getSharepointCityUrl(unit.cidade)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between p-3 rounded-xl border border-border/70 bg-card hover:bg-muted/40 hover:border-primary/50 hover:shadow-2xs transition-all duration-200 text-left cursor-pointer"
                    title={`Abrir documentos de ${unit.cidade} em nova aba`}
                  >
                    <div className="min-w-0 pr-2">
                      <p className="text-sm font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                        {unit.cidade}
                      </p>
                      <p className="text-[11px] text-muted-foreground truncate mt-0.5">
                        {unit.codigo} • {unit.estado}
                      </p>
                    </div>

                    <Badge
                      variant="secondary"
                      className="shrink-0 text-[10px] font-bold px-1.5 py-0.5 text-muted-foreground group-hover:text-foreground transition-colors"
                    >
                      {unit.estado}
                    </Badge>
                  </a>
                ))}
              </div>
            )}
          </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  );
};
