import { useState, useMemo, useDeferredValue } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Search, Building2, ExternalLink, FolderDown } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useUnits, Unit } from "@/hooks/useUnits";

export const SHAREPOINT_ROOT_URL =
  "https://aquivocepode-my.sharepoint.com/:f:/r/personal/adm_acad2_grupoavp_com_br/Documents/Documeentos%20Unidades?d=w3e80475e007c4e5c92d3bcf2290d3011&csf=1&web=1&e=yE5VZ1";

export const getSharepointCityUrl = (cidade: string) => {
  const cleanCity = cidade.trim();
  const encodedPath = encodeURIComponent(
    `/personal/adm_acad2_grupoavp_com_br/Documents/Documeentos Unidades/${cleanCity}`
  );
  return `https://aquivocepode-my.sharepoint.com/personal/adm_acad2_grupoavp_com_br/Documents/Documeentos%20Unidades?id=${encodedPath}&csf=1&web=1&e=yE5VZ1`;
};

const DocumentosPage = () => {
  const navigate = useNavigate();
  const { data: units = [], isLoading } = useUnits();
  const [searchTerm, setSearchTerm] = useState("");
  const deferredSearch = useDeferredValue(searchTerm);

  // Cidades únicas ordenadas alfabeticamente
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

  // Filtro responsivo com useDeferredValue
  const filteredCities = useMemo(() => {
    const q = deferredSearch.toLowerCase().trim();
    if (!q) return uniqueCities;
    return uniqueCities.filter(
      (u) =>
        u.cidade.toLowerCase().includes(q) ||
        u.estado.toLowerCase().includes(q) ||
        u.codigo.toLowerCase().includes(q)
    );
  }, [uniqueCities, deferredSearch]);

  return (
    <div className="min-h-screen bg-home-surface text-foreground">
      {/* Top Header */}
      <header className="border-b border-border bg-card sticky top-0 z-40 shadow-2xs">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate("/")}
              className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Voltar</span>
            </button>
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-home-blue-soft text-avp-blue">
                <FolderDown className="h-4 w-4" />
              </div>
              <h1 className="text-[15px] font-semibold text-foreground">Documentos das Unidades</h1>
            </div>
          </div>

          <Button
            variant="outline"
            size="sm"
            asChild
            className="text-xs gap-1.5 hover:border-primary/50"
          >
            <a
              href={SHAREPOINT_ROOT_URL}
              target="_blank"
              rel="noopener noreferrer"
              title="Abrir pasta raiz no SharePoint"
            >
              <ExternalLink className="h-3.5 w-3.5 text-primary" />
              <span className="hidden sm:inline">Repositório Geral</span>
            </a>
          </Button>
        </div>
      </header>

      {/* Conteúdo Principal */}
      <main className="mx-auto max-w-6xl px-6 py-8">
        {/* Barra de Pesquisa */}
        <div className="mb-6 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Pesquisar cidade por nome, estado ou código..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 h-11 text-sm bg-card border-border shadow-2xs focus-visible:ring-primary"
              autoFocus
            />
          </div>

          <div className="text-xs text-muted-foreground whitespace-nowrap self-center px-1">
            {filteredCities.length}{" "}
            {filteredCities.length === 1 ? "cidade" : "cidades"}
          </div>
        </div>

        {/* Grid de Cidades - Abre diretamente em nova aba sem pop-ups e sem botão de download */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
            {Array.from({ length: 24 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full rounded-xl" />
            ))}
          </div>
        ) : filteredCities.length === 0 ? (
          <div className="py-16 text-center flex flex-col items-center justify-center">
            <Building2 className="h-12 w-12 text-muted-foreground/40 mb-3" />
            <h3 className="text-base font-semibold text-foreground">
              Nenhuma cidade encontrada
            </h3>
            <p className="text-xs text-muted-foreground mt-1 max-w-sm">
              Não encontramos cidades com o termo digitado. Tente pesquisar por outro nome ou código.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
            {filteredCities.map((unit) => (
              <a
                key={unit.id}
                href={`/documentos/${encodeURIComponent(unit.cidade)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between p-3.5 rounded-xl border border-border/80 bg-card hover:bg-muted/40 hover:border-primary/50 hover:shadow-xs transition-all duration-200 text-left cursor-pointer"
                title={`Ver documentos de ${unit.cidade}`}
              >
                <div className="min-w-0 pr-2">
                  <p className="text-sm font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                    {unit.cidade}
                  </p>
                  <p className="text-[12px] text-muted-foreground truncate mt-0.5">
                    {unit.codigo} • {unit.estado}
                  </p>
                </div>

                <Badge
                  variant="secondary"
                  className="shrink-0 text-[10px] font-bold px-2 py-0.5 text-muted-foreground group-hover:text-foreground transition-colors"
                >
                  {unit.estado}
                </Badge>
              </a>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default DocumentosPage;

