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
  ExternalLink,
  Download,
  FileText,
  ArrowLeft,
  Copy,
  Check,
  Building2,
  FolderArchive,
  MapPin,
  FileCheck,
  Layers,
} from "lucide-react";
import { useUnits, Unit } from "@/hooks/useUnits";
import { toast } from "sonner";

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
  return `https://aquivocepode-my.sharepoint.com/personal/adm_acad2_grupoavp_com_br/Documents/Documeentos%20Unidades?id=${encodedPath}&csf=1&web=1`;
};

export const getSharepointCityDirectUrl = (cidade: string) => {
  const cleanCity = cidade.trim();
  return `https://aquivocepode-my.sharepoint.com/:f:/r/personal/adm_acad2_grupoavp_com_br/Documents/Documeentos%20Unidades/${encodeURIComponent(
    cleanCity
  )}?csf=1&web=1`;
};

export const DocumentosUnidadesDialog = ({ open, onOpenChange }: Props) => {
  const { data: units = [], isLoading } = useUnits();
  const [search, setSearch] = useState("");
  const [selectedCity, setSelectedCity] = useState<Unit | null>(null);
  const [copied, setCopied] = useState(false);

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

  const handleCopyLink = (url: string) => {
    navigator.clipboard.writeText(url);
    setCopied(true);
    toast.success("Link do SharePoint copiado para a área de transferência!");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleClose = (newOpen: boolean) => {
    if (!newOpen) {
      setSelectedCity(null);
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
                    SharePoint AVP
                  </Badge>
                </DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                  Acesse e baixe os documentos oficiais de cada cidade no repositório institucional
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

        {/* Conteúdo Dinâmico */}
        <div className="flex-1 overflow-hidden p-6 flex flex-col gap-4">
          {!selectedCity ? (
            /* VISÃO 1: LISTAGEM DE CIDADES */
            <>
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
                  {filteredCities.length === 1 ? "cidade" : "cidades"} encontrada
                  {filteredCities.length === 1 ? "" : "s"}
                </div>
              </div>

              {/* Botão de destaque para abrir a pasta geral no mobile */}
              <div className="sm:hidden">
                <Button
                  variant="outline"
                  size="sm"
                  asChild
                  className="w-full text-xs flex items-center justify-center gap-2"
                >
                  <a
                    href={SHAREPOINT_ROOT_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Abrir Repositório Geral no SharePoint
                  </a>
                </Button>
              </div>

              {/* Grid de Botões de Cidades */}
              <ScrollArea className="flex-1 -mx-2 px-2 max-h-[50vh]">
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
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 pt-1">
                    {filteredCities.map((unit) => (
                      <button
                        key={unit.id}
                        type="button"
                        onClick={() => setSelectedCity(unit)}
                        className="group flex items-center justify-between p-3 rounded-xl border border-border/70 bg-card hover:bg-accent/10 hover:border-primary/40 hover:shadow-sm transition-all duration-200 text-left cursor-pointer"
                      >
                        <div className="min-w-0 pr-2">
                          <p className="text-sm font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                            {unit.cidade}
                          </p>
                          <p className="text-[11px] text-muted-foreground truncate">
                            {unit.codigo}
                          </p>
                        </div>
                        <Badge
                          variant="secondary"
                          className="shrink-0 text-[10px] font-bold px-1.5 py-0.5"
                        >
                          {unit.estado}
                        </Badge>
                      </button>
                    ))}
                  </div>
                )}
              </ScrollArea>
            </>
          ) : (
            /* VISÃO 2: DOCUMENTOS DA CIDADE SELECIONADA */
            <div className="flex flex-col gap-4 animate-in fade-in-50 duration-200">
              {/* Barra superior de navegação */}
              <div className="flex items-center justify-between pb-3 border-b border-border">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedCity(null)}
                  className="gap-2 text-xs text-muted-foreground hover:text-foreground -ml-2"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Voltar para todas as cidades
                </Button>

                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-xs font-semibold">
                    {selectedCity.codigo}
                  </Badge>
                  <Badge variant="secondary" className="text-xs font-bold">
                    {selectedCity.estado}
                  </Badge>
                </div>
              </div>

              {/* Informações da Cidade */}
              <div className="flex items-center gap-3 p-4 rounded-xl bg-muted/40 border border-border/80">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-home-blue-soft text-avp-blue shadow-2xs shrink-0">
                  <MapPin className="h-6 w-6" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-lg font-bold text-foreground tracking-tight truncate">
                    {selectedCity.cidade} - {selectedCity.estado}
                  </h3>
                  <p className="text-xs text-muted-foreground truncate">
                    {selectedCity.universidade
                      ? `${selectedCity.universidade} • `
                      : ""}
                    {selectedCity.endereco || "Endereço cadastrado na unidade"}
                  </p>
                </div>
              </div>

              {/* Ação Principal: Abrir Pasta da Cidade no SharePoint */}
              <div className="p-4 rounded-xl border-2 border-primary/20 bg-primary/5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <FolderArchive className="h-4 w-4 text-primary" />
                    <span className="text-sm font-semibold text-foreground">
                      Pasta de {selectedCity.cidade} no SharePoint
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Acesse todos os documentos da cidade com permissão institucional e baixe a pasta inteira ou arquivos individuais.
                  </p>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      handleCopyLink(getSharepointCityUrl(selectedCity.cidade))
                    }
                    className="flex-1 sm:flex-none text-xs gap-1.5"
                    title="Copiar link da pasta"
                  >
                    {copied ? (
                      <Check className="h-3.5 w-3.5 text-green-600" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    <span>{copied ? "Copiado!" : "Copiar"}</span>
                  </Button>

                  <Button
                    size="sm"
                    asChild
                    className="flex-1 sm:flex-none text-xs gap-1.5 bg-avp-blue hover:bg-avp-blue/90 text-white font-medium shadow-xs"
                  >
                    <a
                      href={getSharepointCityUrl(selectedCity.cidade)}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Baixar / Abrir Pasta</span>
                      <ExternalLink className="h-3 w-3 opacity-70" />
                    </a>
                  </Button>
                </div>
              </div>

              {/* Seção de Documentos Comuns Disponíveis */}
              <div className="space-y-2 mt-1">
                <p className="text-xs font-semibold uppercase text-muted-foreground tracking-wider">
                  Documentos disponíveis da unidade
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {/* Card 1: Contrato de Locação */}
                  <a
                    href={getSharepointCityUrl(selectedCity.cidade)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-3 rounded-xl border border-border bg-card hover:bg-accent/10 hover:border-primary/40 transition-all text-left group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="h-8 w-8 rounded-lg bg-home-blue-soft text-avp-blue flex items-center justify-center shrink-0">
                        <FileText className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                          Contrato de Locação / Termo
                        </p>
                        <p className="text-[11px] text-muted-foreground truncate">
                          Contrato vigente e aditivos
                        </p>
                      </div>
                    </div>
                    <Download className="h-4 w-4 text-muted-foreground group-hover:text-primary shrink-0 ml-2" />
                  </a>

                  {/* Card 2: Alvará de Funcionamento */}
                  <a
                    href={getSharepointCityUrl(selectedCity.cidade)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-3 rounded-xl border border-border bg-card hover:bg-accent/10 hover:border-primary/40 transition-all text-left group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="h-8 w-8 rounded-lg bg-home-green-soft text-home-green-strong flex items-center justify-center shrink-0">
                        <FileCheck className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                          Alvará de Funcionamento
                        </p>
                        <p className="text-[11px] text-muted-foreground truncate">
                          Licenças municipais
                        </p>
                      </div>
                    </div>
                    <Download className="h-4 w-4 text-muted-foreground group-hover:text-primary shrink-0 ml-2" />
                  </a>

                  {/* Card 3: AVCB / Bombeiros */}
                  <a
                    href={getSharepointCityUrl(selectedCity.cidade)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-3 rounded-xl border border-border bg-card hover:bg-accent/10 hover:border-primary/40 transition-all text-left group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="h-8 w-8 rounded-lg bg-home-orange-soft text-home-orange-strong flex items-center justify-center shrink-0">
                        <FileText className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                          AVCB / Bombeiros
                        </p>
                        <p className="text-[11px] text-muted-foreground truncate">
                          Vistoria contra incêndio
                        </p>
                      </div>
                    </div>
                    <Download className="h-4 w-4 text-muted-foreground group-hover:text-primary shrink-0 ml-2" />
                  </a>

                  {/* Card 4: Planta & Mapa de Salas */}
                  <a
                    href={getSharepointCityUrl(selectedCity.cidade)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-3 rounded-xl border border-border bg-card hover:bg-accent/10 hover:border-primary/40 transition-all text-left group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="h-8 w-8 rounded-lg bg-home-purple-soft text-home-purple-strong flex items-center justify-center shrink-0">
                        <Layers className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                          Planta & Mapa de Salas
                        </p>
                        <p className="text-[11px] text-muted-foreground truncate">
                          Layout da infraestrutura física
                        </p>
                      </div>
                    </div>
                    <Download className="h-4 w-4 text-muted-foreground group-hover:text-primary shrink-0 ml-2" />
                  </a>
                </div>
              </div>

              {/* Dica / Link alternativo */}
              <div className="pt-2 text-center text-xs text-muted-foreground">
                Caso a pasta direta ainda não exista para esta cidade, você pode{" "}
                <a
                  href={SHAREPOINT_ROOT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline font-medium inline-flex items-center gap-1"
                >
                  acessar a pasta raiz "Documeentos Unidades" no SharePoint
                  <ExternalLink className="h-3 w-3 inline" />
                </a>
                .
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

