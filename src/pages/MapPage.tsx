import { useMemo, useState, useCallback } from "react";
import {
  ComposableMap,
  Geographies,
  Geography,
  Marker,
  ZoomableGroup,
} from "react-simple-maps";
import { useUnits, type Unit } from "@/hooks/useUnits";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  LogOut,
  Building2,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Home,
  ArrowLeft,
  MousePointerClick,
  Phone,
  User as UserIcon,
  PanelLeft,
  Search,
  X,
  ExternalLink,
  Layers,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Skeleton } from "@/components/ui/skeleton";
import { NavigationMenu } from "@/components/NavigationMenu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  regionColors,
  cityCoordinates,
  stateToRegion,
  regionInfo,
  getStateCoordinates,
  stateLabels,
  BRAZIL_GEO_URL,
  getDensityColor,
} from "@/data/brazilMapData";
import { RouteCalculatorPanel } from "@/components/map/RouteCalculatorPanel";
import { computeSpreadPositions } from "@/utils/spreadMarkers";
import { useThemePrimary } from "@/hooks/useThemePrimary";
import { useUserTheme } from "@/hooks/useUserTheme";

const WhatsAppIcon = ({ className = "h-3.5 w-3.5" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

const formatPhoneForWhatsApp = (phone: string): string => phone.replace(/\D/g, "");

const ACTIVE_PILL_TEXT = "#E6F1FB";

type RegionKey = "Norte" | "Nordeste" | "Centro-Oeste" | "Sudeste" | "Sul";

const REGION_ORDER: RegionKey[] = [
  "Nordeste",
  "Norte",
  "Sudeste",
  "Centro-Oeste",
  "Sul",
];

// Centers + zoom levels for each region (focus when filtering)
const REGION_VIEW: Record<
  RegionKey,
  { center: [number, number]; zoom: number }
> = {
  Nordeste: { center: [-40, -8], zoom: 2.4 },
  Norte: { center: [-60, -4], zoom: 1.8 },
  Sudeste: { center: [-44, -20], zoom: 3.2 },
  "Centro-Oeste": { center: [-52, -14], zoom: 2.4 },
  Sul: { center: [-52, -28], zoom: 3.2 },
};

const REGION_STATES: Record<RegionKey, string[]> = {
  Norte: ["AC", "AM", "AP", "PA", "RO", "RR", "TO"],
  Nordeste: ["AL", "BA", "CE", "MA", "PB", "PE", "PI", "RN", "SE"],
  "Centro-Oeste": ["DF", "GO", "MS", "MT"],
  Sudeste: ["ES", "MG", "RJ", "SP"],
  Sul: ["PR", "RS", "SC"],
};

const DEFAULT_VIEW: { center: [number, number]; zoom: number } = {
  center: [-54, -15],
  zoom: 1,
};

interface MarkerData {
  city: string;
  estado: string;
  count: number;
  coordinates: [number, number];
  region: RegionKey | null;
  color: string;
  unit: Unit;
}

const MapPage = () => {
  const { data: units = [], isLoading } = useUnits();
  const { signOut, email } = useAuth();
  const navigate = useNavigate();
  const HEADER_BG = useThemePrimary();
  const { prefs } = useUserTheme();
  const isDark = prefs?.mode === "dark";
  const SIDEBAR_CARD_BG = isDark ? "hsl(var(--card))" : "#F1EFE8";
  const MAP_BG = isDark ? "hsl(var(--background))" : "#F4F7FA";

  const [hoveredMarker, setHoveredMarker] = useState<{
    label: string;
    x: number;
    y: number;
  } | null>(null);

  const [selectedMarker, setSelectedMarker] = useState<MarkerData | null>(null);
  const [activeRegion, setActiveRegion] = useState<RegionKey | "all">("all");
  const [viewMode, setViewMode] = useState<"regions" | "density">("regions");

  // Search state
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);

  const [zoom, setZoom] = useState(DEFAULT_VIEW.zoom);
  const [center, setCenter] = useState<[number, number]>(DEFAULT_VIEW.center);

  const handleZoomIn = useCallback(() => {
    setZoom((z) => Math.min(z * 1.5, 16));
  }, []);

  const handleZoomOut = useCallback(() => {
    setZoom((z) => Math.max(z / 1.5, 1));
  }, []);

  const handleReset = useCallback(() => {
    setZoom(DEFAULT_VIEW.zoom);
    setCenter(DEFAULT_VIEW.center);
    setActiveRegion("all");
    setSelectedMarker(null);
  }, []);

  const handleMoveEnd = useCallback(
    (position: { coordinates: [number, number]; zoom: number }) => {
      setCenter(position.coordinates);
      setZoom(position.zoom);
    },
    []
  );

  const handleSelectRegion = useCallback((region: RegionKey | "all") => {
    setActiveRegion(region);
    if (region === "all") {
      setZoom(DEFAULT_VIEW.zoom);
      setCenter(DEFAULT_VIEW.center);
    } else {
      const view = REGION_VIEW[region];
      setZoom(view.zoom);
      setCenter(view.center);
    }
  }, []);

  // Build marker data — one per unit (so click reveals coordinator/phone)
  const allMarkers = useMemo<MarkerData[]>(() => {
    return units.map((unit) => {
      let coords = cityCoordinates[unit.cidade];
      if (!coords) {
        coords = getStateCoordinates[unit.estado] || [-47.9292, -15.7801];
      }
      const region = (stateToRegion[unit.estado] as RegionKey) || null;
      const color = region ? regionInfo[region].color : "#888";
      return {
        city: unit.cidade,
        estado: unit.estado,
        count: 1,
        coordinates: coords,
        region,
        color,
        unit,
      };
    });
  }, [units]);

  const visibleMarkers = useMemo(() => {
    if (activeRegion === "all") return allMarkers;
    return allMarkers.filter((m) => m.region === activeRegion);
  }, [allMarkers, activeRegion]);

  // Units in the same city (or in cities that sit close together, like
  // Eusébio / Aquiraz / Fortaleza) land on the same spot and become one blob.
  // Spread those groups out so every unit stays visible and clickable.
  const spreadPositions = useMemo(
    () =>
      computeSpreadPositions(
        visibleMarkers.map((m) => ({
          id: m.unit.id,
          coordinates: m.coordinates,
        })),
        zoom,
      ),
    [visibleMarkers, zoom],
  );

  // Unit count per state for density mode
  const stateCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    units.forEach((u) => {
      counts[u.estado] = (counts[u.estado] || 0) + 1;
    });
    return counts;
  }, [units]);

  // Search results
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

    return allMarkers
      .filter((m) => {
        const cityNorm = m.city
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "");
        const codeNorm = (m.unit.codigo || "").toLowerCase();
        const ufNorm = m.estado.toLowerCase();
        return (
          cityNorm.includes(q) ||
          codeNorm.includes(q) ||
          ufNorm.includes(q)
        );
      })
      .slice(0, 7);
  }, [searchQuery, allMarkers]);

  const handleFlyTo = useCallback((marker: MarkerData) => {
    setSelectedMarker(marker);
    setCenter(marker.coordinates);
    setZoom(3.8);
    setSearchQuery("");
    setSearchOpen(false);
  }, []);

  // Region ranking
  const regionRanking = useMemo(() => {
    const counts: Record<RegionKey, number> = {
      Norte: 0,
      Nordeste: 0,
      "Centro-Oeste": 0,
      Sudeste: 0,
      Sul: 0,
    };
    units.forEach((u) => {
      const r = stateToRegion[u.estado] as RegionKey | undefined;
      if (r) counts[r]++;
    });
    return (Object.keys(counts) as RegionKey[])
      .map((r) => ({
        region: r,
        count: counts[r],
        color: regionInfo[r].color,
      }))
      .sort((a, b) => b.count - a.count);
  }, [units]);

  const totalUnits = units.length;
  const totalRegions = 5;
  const totalStates = useMemo(
    () => new Set(units.map((u) => u.estado)).size,
    [units]
  );

  const activeRegionStats = useMemo(() => {
    if (activeRegion === "all") return null;
    const states = REGION_STATES[activeRegion];
    const presentStates = new Set(
      units
        .filter((u) => stateToRegion[u.estado] === activeRegion)
        .map((u) => u.estado)
    );
    return {
      count: visibleMarkers.length,
      states: states.filter((s) => presentStates.has(s)),
    };
  }, [activeRegion, units, visibleMarkers.length]);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const sidebarBody = (
    <div className="p-4 space-y-6">
      {/* RESUMO */}
      <section className="space-y-2">
        <h3 className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
          Resumo
        </h3>
        <div className="grid grid-cols-2 gap-2">
          <div
            className="p-3 rounded-lg border border-border/40 shadow-2xs"
            style={{ backgroundColor: SIDEBAR_CARD_BG }}
          >
            <div className="text-xl font-semibold text-foreground leading-tight">
              {isLoading ? "—" : totalUnits}
            </div>
            <div className="text-[11px] text-muted-foreground mt-0.5">
              Unidades
            </div>
          </div>
          <div
            className="p-3 rounded-lg border border-border/40 shadow-2xs"
            style={{ backgroundColor: SIDEBAR_CARD_BG }}
          >
            <div className="text-xl font-semibold text-foreground leading-tight">
              {totalRegions}
            </div>
            <div className="text-[11px] text-muted-foreground mt-0.5">
              Regiões
            </div>
          </div>
        </div>
        <div
          className="p-3 rounded-lg border border-border/40 shadow-2xs"
          style={{ backgroundColor: SIDEBAR_CARD_BG }}
        >
          <div className="text-xl font-semibold text-foreground leading-tight">
            {isLoading ? "—" : totalStates}
          </div>
          <div className="text-[11px] text-muted-foreground mt-0.5">
            Estados cobertos
          </div>
        </div>
      </section>

      {/* RANKING */}
      <section className="space-y-2">
        <h3 className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
          Ranking por região
        </h3>
        <ul className="space-y-1.5">
          {regionRanking.map((item, idx) => (
            <li
              key={item.region}
              className="flex items-center gap-2 text-sm p-1.5 rounded-md hover:bg-muted/40 transition-colors"
            >
              <span className="w-4 text-xs text-muted-foreground font-medium">
                {idx + 1}
              </span>
              <span
                className="w-3 h-3 rounded-sm shrink-0 shadow-2xs"
                style={{ backgroundColor: item.color }}
              />
              <span className="flex-1 text-foreground font-normal truncate">
                {item.region}
              </span>
              <span className="text-primary font-semibold tabular-nums">
                {item.count}
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* DETALHE DA SELEÇÃO NA SIDEBAR */}
      <section className="space-y-2">
        <h3 className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
          Unidade Selecionada
        </h3>
        {selectedMarker ? (
          <div
            className="p-3 rounded-lg space-y-2.5 border border-primary/20 shadow-xs animate-fade-in"
            style={{ backgroundColor: SIDEBAR_CARD_BG }}
          >
            <div>
              <div className="text-sm font-semibold text-foreground">
                {selectedMarker.city}
              </div>
              <div className="text-[11px] text-muted-foreground font-normal">
                {selectedMarker.estado}
                {selectedMarker.unit.codigo
                  ? ` · ${selectedMarker.unit.codigo}`
                  : ""}
              </div>
            </div>
            {selectedMarker.unit.coordenador?.nome && (
              <div className="flex items-start gap-1.5 text-xs text-foreground font-normal">
                <UserIcon className="h-3.5 w-3.5 mt-0.5 text-muted-foreground shrink-0" />
                <span className="truncate">
                  {selectedMarker.unit.coordenador.nome}
                </span>
              </div>
            )}
            {selectedMarker.unit.coordenador?.telefone && (
              <div className="flex items-center justify-between gap-2 pt-1 border-t border-border/40">
                <a
                  href={`tel:${selectedMarker.unit.coordenador.telefone}`}
                  className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors font-normal truncate"
                >
                  <Phone className="h-3 w-3 shrink-0" />
                  <span className="truncate">{selectedMarker.unit.coordenador.telefone}</span>
                </a>
                <a
                  href={`https://wa.me/55${formatPhoneForWhatsApp(selectedMarker.unit.coordenador.telefone)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-[#25D366]/15 text-[#128C7E] dark:text-[#25D366] hover:bg-[#25D366]/25 transition-colors shrink-0"
                >
                  <WhatsAppIcon className="h-2.5 w-2.5" />
                  Whats
                </a>
              </div>
            )}
            <Button
              size="sm"
              variant="outline"
              className="w-full h-7 text-xs mt-1"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate(`/unidade/${selectedMarker.unit.id}`);
              }}
            >
              Ver detalhes completos
            </Button>
          </div>
        ) : (
          <div
            className="p-3 rounded-lg text-xs text-muted-foreground font-normal flex items-start gap-2 border border-border/30"
            style={{ backgroundColor: SIDEBAR_CARD_BG }}
          >
            <MousePointerClick className="h-3.5 w-3.5 mt-0.5 shrink-0" />
            <span>
              Clique em um ponto no mapa ou busque uma cidade no topo para ver os detalhes.
            </span>
          </div>
        )}
      </section>

      {/* CALCULAR TRAJETO */}
      <RouteCalculatorPanel units={units} />

      {/* Active region detail */}
      {activeRegionStats && activeRegion !== "all" && (
        <section className="space-y-2 animate-fade-in">
          <h3 className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            Região: {activeRegion}
          </h3>
          <div
            className="p-3 rounded-lg border border-border/40"
            style={{ backgroundColor: SIDEBAR_CARD_BG }}
          >
            <div className="text-sm font-semibold text-foreground">
              {activeRegionStats.count} unidades
            </div>
            <div className="text-[11px] text-muted-foreground font-normal mt-1">
              {activeRegionStats.states.join(" · ")}
            </div>
          </div>
        </section>
      )}
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header
        className="sticky top-0 z-50 text-white shadow-xs"
        style={{ backgroundColor: HEADER_BG }}
      >
        <div className="px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <NavigationMenu />
              <Building2 className="h-5 w-5 text-white" />
              <span className="font-semibold text-white tracking-tight">Grupo AVP — Mapa</span>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => navigate("/")}
                className="text-white hover:bg-white/10 hover:text-white h-8 w-8"
                title="Voltar ao Início"
              >
                <Home className="h-4 w-4" />
              </Button>
              {email && (
                <span className="text-xs text-white/80 hidden sm:inline font-mono">
                  {email}
                </span>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={signOut}
                className="text-white hover:bg-white/10 hover:text-white h-8 text-xs"
              >
                <LogOut className="h-3.5 w-3.5 mr-1.5" />
                Sair
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Body */}
      <div className="flex-1 flex min-h-0">
        {/* Sidebar (desktop) */}
        <aside
          className="hidden md:flex flex-col w-[250px] shrink-0 bg-card overflow-y-auto"
          style={{ borderRight: "0.5px solid hsl(var(--border))" }}
        >
          {sidebarBody}
        </aside>

        {/* Sidebar (mobile drawer) */}
        <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
          <SheetContent
            side="left"
            className="p-0 w-[280px] sm:w-[310px] overflow-y-auto md:hidden"
          >
            <SheetHeader className="px-4 pt-4 pb-2 text-left">
              <SheetTitle className="text-sm font-semibold">
                Painel do mapa
              </SheetTitle>
            </SheetHeader>
            {sidebarBody}
          </SheetContent>
        </Sheet>

        {/* Right column */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Top Toolbar: Filter pills + View mode toggle */}
          <div className="px-4 py-2.5 bg-card/80 backdrop-blur-sm border-b border-border flex items-center justify-between flex-wrap gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setMobileMenuOpen(true)}
                className="md:hidden h-8 px-2.5 text-xs gap-1.5 mr-1"
                title="Abrir painel"
              >
                <PanelLeft className="h-3.5 w-3.5" />
                Painel
              </Button>

              {(["all", ...REGION_ORDER] as const).map((r) => {
                const isActive = activeRegion === r;
                const label = r === "all" ? "Todas as regiões" : r;
                const regColor = r !== "all" ? regionInfo[r]?.color : undefined;

                return (
                  <button
                    key={r}
                    onClick={() => handleSelectRegion(r)}
                    className="px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 flex items-center gap-1.5 shadow-2xs"
                    style={
                      isActive
                        ? {
                            backgroundColor: HEADER_BG,
                            color: ACTIVE_PILL_TEXT,
                            border: "0.5px solid transparent",
                          }
                        : {
                            backgroundColor: "hsl(var(--card))",
                            color: "hsl(var(--muted-foreground))",
                            border: "0.5px solid hsl(var(--border))",
                          }
                    }
                  >
                    {regColor && (
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: regColor }}
                      />
                    )}
                    {label}
                  </button>
                );
              })}
            </div>

            {/* Alternador de Modo de Cores */}
            <div className="flex items-center gap-1 bg-muted/60 p-0.5 rounded-full border border-border/60 text-[11px]">
              <button
                type="button"
                onClick={() => setViewMode("regions")}
                className={`px-2.5 py-1 rounded-full font-medium transition-all duration-150 ${
                  viewMode === "regions"
                    ? "bg-background text-foreground shadow-2xs font-semibold"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Regiões
              </button>
              <button
                type="button"
                onClick={() => setViewMode("density")}
                className={`px-2.5 py-1 rounded-full font-medium transition-all duration-150 flex items-center gap-1 ${
                  viewMode === "density"
                    ? "bg-background text-foreground shadow-2xs font-semibold"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Layers className="h-3 w-3" />
                Densidade
              </button>
            </div>
          </div>

          {/* Map area */}
          <div
            className="relative flex-1 min-h-[520px] overflow-hidden select-none"
            style={{
              backgroundColor: MAP_BG,
              backgroundImage: isDark
                ? "radial-gradient(circle, rgba(255,255,255,0.07) 1px, transparent 1px)"
                : "radial-gradient(circle, rgba(15,23,42,0.06) 1px, transparent 1px)",
              backgroundSize: "22px 22px",
            }}
          >
            {/* Top Bar on Map: Zoom controls + Fast search */}
            <div
              className="absolute z-20 flex items-center gap-2"
              style={{ top: 12, left: 12 }}
            >
              {/* Zoom buttons */}
              <div className="flex flex-col gap-1">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handleZoomIn}
                  className="h-8 w-8 bg-background/95 backdrop-blur-md shadow-xs hover:bg-accent"
                  title="Aproximar"
                >
                  <ZoomIn className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handleZoomOut}
                  className="h-8 w-8 bg-background/95 backdrop-blur-md shadow-xs hover:bg-accent"
                  title="Afastar"
                >
                  <ZoomOut className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handleReset}
                  className="h-8 w-8 bg-background/95 backdrop-blur-md shadow-xs hover:bg-accent"
                  title="Resetar visualização"
                >
                  <RotateCcw className="h-4 w-4" />
                </Button>
              </div>

              {/* Floating search input */}
              <div className="relative w-56 sm:w-64">
                <div className="relative flex items-center">
                  <Search className="absolute left-2.5 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
                  <input
                    type="text"
                    placeholder="Buscar cidade ou unidade..."
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setSearchOpen(true);
                    }}
                    onFocus={() => setSearchOpen(true)}
                    className="w-full h-8 pl-8 pr-7 text-xs rounded-lg border border-border/80 bg-background/95 backdrop-blur-md shadow-xs focus:outline-none focus:ring-1 focus:ring-primary text-foreground placeholder:text-muted-foreground"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery("");
                        setSearchOpen(false);
                      }}
                      className="absolute right-2 text-muted-foreground hover:text-foreground p-0.5"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>

                {/* Autocomplete dropdown */}
                {searchOpen && searchResults.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-1.5 bg-popover/95 backdrop-blur-md rounded-lg border border-border shadow-xl overflow-hidden z-40 animate-in fade-in duration-150">
                    {searchResults.map((m) => (
                      <button
                        key={m.unit.id}
                        type="button"
                        onClick={() => handleFlyTo(m)}
                        className="w-full px-3 py-2 text-left text-xs hover:bg-accent/80 flex items-center justify-between gap-2 border-b border-border/30 last:border-0 transition-colors"
                      >
                        <div className="truncate">
                          <div className="font-semibold text-foreground truncate">
                            {m.city} - {m.estado}
                          </div>
                          <div className="text-[10px] text-muted-foreground truncate">
                            {m.unit.codigo ? `Cód: ${m.unit.codigo}` : "Unidade"} · {m.unit.universidade || "AVP"}
                          </div>
                        </div>
                        <span
                          className="h-2 w-2 rounded-full shrink-0 shadow-2xs"
                          style={{ backgroundColor: m.color }}
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Back to Brasil button when filtered */}
            {activeRegion !== "all" && (
              <div
                className="absolute z-20 animate-fade-in"
                style={{ top: 12, right: 12 }}
              >
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleSelectRegion("all")}
                  className="h-8 bg-background/95 backdrop-blur-md shadow-xs text-xs font-medium"
                >
                  <ArrowLeft className="h-3.5 w-3.5 mr-1.5" />
                  Voltar ao Brasil
                </Button>
              </div>
            )}

            {/* Densidade Legend (Bottom-Left) */}
            {viewMode === "density" && (
              <div className="absolute bottom-4 left-4 z-20 bg-background/90 backdrop-blur-md border border-border/70 rounded-lg p-2.5 shadow-sm text-[11px] space-y-1">
                <div className="font-semibold text-foreground text-[10px] uppercase tracking-wider">
                  Unidades por Estado
                </div>
                <div className="flex items-center gap-1.5 pt-0.5">
                  <div className="flex items-center gap-1">
                    <span className="w-3 h-3 rounded-2xs" style={{ backgroundColor: getDensityColor(0, isDark) }} />
                    <span className="text-[10px] text-muted-foreground">0</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="w-3 h-3 rounded-2xs" style={{ backgroundColor: getDensityColor(2, isDark) }} />
                    <span className="text-[10px] text-muted-foreground">1-2</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="w-3 h-3 rounded-2xs" style={{ backgroundColor: getDensityColor(5, isDark) }} />
                    <span className="text-[10px] text-muted-foreground">3-5</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="w-3 h-3 rounded-2xs" style={{ backgroundColor: getDensityColor(10, isDark) }} />
                    <span className="text-[10px] text-muted-foreground">6-10</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="w-3 h-3 rounded-2xs" style={{ backgroundColor: getDensityColor(15, isDark) }} />
                    <span className="text-[10px] text-muted-foreground">10+</span>
                  </div>
                </div>
              </div>
            )}

            {/* MAP RENDERING */}
            {isLoading ? (
              <div className="absolute inset-0 p-6">
                <Skeleton className="w-full h-full rounded-lg" />
              </div>
            ) : (
              <ComposableMap
                shapeRendering="geometricPrecision"
                projection="geoMercator"
                projectionConfig={{
                  scale: 850,
                  center: [-54, -15],
                }}
                style={{
                  width: "100%",
                  height: "100%",
                  transition: "all 0.4s ease",
                }}
              >
                {/* SVG Filter for map elevation drop-shadow */}
                <defs>
                  <filter id="brazil-elevation" x="-20%" y="-20%" width="140%" height="140%">
                    <feDropShadow
                      dx="0"
                      dy="7"
                      stdDeviation="9"
                      floodColor={isDark ? "#000000" : "#0f172a"}
                      floodOpacity={isDark ? "0.6" : "0.15"}
                    />
                  </filter>
                </defs>

                <ZoomableGroup
                  zoom={zoom}
                  center={center}
                  onMoveEnd={handleMoveEnd}
                  minZoom={1}
                  maxZoom={16}
                >
                  {/* Group with elevation shadow */}
                  <g filter="url(#brazil-elevation)">
                    <Geographies geography={BRAZIL_GEO_URL}>
                      {({ geographies }) =>
                        geographies.map((geo) => {
                          const stateCode =
                            geo.properties.sigla || geo.properties.UF;
                          const fillColor =
                            viewMode === "density"
                              ? getDensityColor(stateCounts[stateCode] || 0, isDark)
                              : regionColors[stateCode] || "#ccc";
                          const stateRegion = stateToRegion[
                            stateCode
                          ] as RegionKey | undefined;
                          const isInActive =
                            activeRegion === "all" ||
                            stateRegion === activeRegion;
                          const opacity = isInActive ? 1 : 0.12;

                          return (
                            <Geography
                              key={geo.rsmKey}
                              geography={geo}
                              fill={fillColor}
                              stroke={isDark ? "rgba(15, 23, 42, 0.85)" : "#ffffff"}
                              strokeWidth={0.7 / zoom}
                              style={{
                                default: {
                                  fill: fillColor,
                                  outline: "none",
                                  opacity,
                                  transition: "opacity 0.2s ease, fill 0.2s ease",
                                },
                                hover: {
                                  fill: fillColor,
                                  outline: "none",
                                  opacity: isInActive ? 0.88 : 0.15,
                                  filter: "brightness(1.08)",
                                  cursor: "pointer",
                                },
                                pressed: {
                                  fill: fillColor,
                                  outline: "none",
                                  opacity,
                                },
                              }}
                            />
                          );
                        })
                      }
                    </Geographies>
                  </g>

                  {/* State labels (UF) */}
                  {Object.entries(stateLabels).map(([uf, info]) => {
                    const stateRegion = stateToRegion[uf] as RegionKey | undefined;
                    const isInActive =
                      activeRegion === "all" || stateRegion === activeRegion;
                    const fontSize = 8.5 / zoom;

                    return (
                      <Marker key={`label-${uf}`} coordinates={info.coords}>
                        <text
                          textAnchor="middle"
                          dy={fontSize / 3}
                          style={{
                            fontFamily: "system-ui, -apple-system, sans-serif",
                            fontWeight: 700,
                            fontSize,
                            fill: "#ffffff",
                            stroke: "rgba(0,0,0,0.55)",
                            strokeWidth: 0.7 / zoom,
                            paintOrder: "stroke",
                            pointerEvents: "none",
                            opacity: isInActive ? 0.95 : 0.2,
                            transition: "opacity 0.4s ease",
                          }}
                        >
                          {uf}
                        </text>
                      </Marker>
                    );
                  })}

                  {/* Markers with pulse animation and glowing rings */}
                  {visibleMarkers.map((marker, idx) => {
                    const r = 3.6 / zoom;
                    const isSelected =
                      selectedMarker?.unit.id === marker.unit.id;
                    const drawnAt =
                      spreadPositions.get(marker.unit.id) ?? marker.coordinates;

                    return (
                      <Marker
                        key={`${marker.unit.id}-${idx}`}
                        coordinates={drawnAt}
                      >
                        {/* Outer pulse aura */}
                        <circle
                          r={isSelected ? r * 2.8 : r * 1.8}
                          fill={marker.color}
                          opacity={isSelected ? 0.4 : 0.16}
                          style={{
                            pointerEvents: "none",
                            transition: "all 0.3s ease",
                          }}
                        />

                        {/* Main clickable marker */}
                        <circle
                          r={isSelected ? r * 1.5 : r}
                          fill="#ffffff"
                          stroke={isSelected ? "#0f172a" : marker.color}
                          strokeWidth={(isSelected ? 2.4 : 1.5) / zoom}
                          style={{
                            cursor: "pointer",
                            filter: isSelected
                              ? "drop-shadow(0 2px 5px rgba(0,0,0,0.4))"
                              : "drop-shadow(0 1px 2px rgba(0,0,0,0.2))",
                            transition: "transform 0.15s ease, opacity 0.15s ease",
                          }}
                          onMouseEnter={(e) => {
                            const rect = (
                              e.target as SVGCircleElement
                            ).getBoundingClientRect();
                            setHoveredMarker({
                              label: `${marker.city} - ${marker.estado}${marker.unit.codigo ? ` (${marker.unit.codigo})` : ""}`,
                              x: rect.left + rect.width / 2,
                              y: rect.top - 10,
                            });
                            (e.target as SVGCircleElement).setAttribute(
                              "r",
                              String(r * 1.6)
                            );
                          }}
                          onMouseLeave={(e) => {
                            setHoveredMarker(null);
                            if (!isSelected) {
                              (e.target as SVGCircleElement).setAttribute(
                                "r",
                                String(r)
                              );
                            }
                          }}
                          onClick={() => setSelectedMarker(marker)}
                        />

                        {/* Center core dot if selected */}
                        {isSelected && (
                          <circle
                            r={r * 0.7}
                            fill={marker.color}
                            style={{ pointerEvents: "none" }}
                          />
                        )}
                      </Marker>
                    );
                  })}
                </ZoomableGroup>
              </ComposableMap>
            )}

            {/* Hover tooltip */}
            {hoveredMarker && !selectedMarker && (
              <div
                className="fixed z-50 px-2.5 py-1 bg-popover/95 text-popover-foreground rounded-md shadow-md border border-border/80 pointer-events-none text-xs font-medium backdrop-blur-xs"
                style={{
                  left: hoveredMarker.x,
                  top: hoveredMarker.y,
                  transform: "translate(-50%, -100%)",
                }}
              >
                {hoveredMarker.label}
              </div>
            )}

            {/* FLOATING INTERACTIVE POPUP CARD OVER MAP */}
            {selectedMarker && (
              <div className="absolute bottom-4 right-4 z-30 w-80 max-w-[calc(100vw-32px)] bg-card/95 backdrop-blur-md rounded-xl shadow-2xl border border-border/80 p-4 animate-in fade-in slide-in-from-bottom-3 duration-200">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-semibold text-sm text-foreground">
                        {selectedMarker.city}
                      </span>
                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-muted text-muted-foreground border border-border/50">
                        {selectedMarker.estado}
                      </span>
                      {selectedMarker.unit.codigo && (
                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-primary/10 text-primary border border-primary/20">
                          {selectedMarker.unit.codigo}
                        </span>
                      )}
                    </div>
                    {selectedMarker.unit.universidade && (
                      <p className="text-xs text-muted-foreground truncate mt-0.5">
                        {selectedMarker.unit.universidade}
                      </p>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted"
                    onClick={() => setSelectedMarker(null)}
                    title="Fechar"
                  >
                    <X className="h-3.5 w-3.5" />
                  </Button>
                </div>

                {/* Coordinator & Contact Info */}
                <div className="bg-muted/40 rounded-lg p-2.5 space-y-2 mb-3 border border-border/50">
                  {selectedMarker.unit.coordenador?.nome ? (
                    <div className="flex items-center gap-2 text-xs">
                      <UserIcon className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                      <span className="font-medium text-foreground truncate">
                        {selectedMarker.unit.coordenador.nome}
                      </span>
                      <span className="text-[10px] text-muted-foreground ml-auto shrink-0">Coord.</span>
                    </div>
                  ) : (
                    <div className="text-xs text-muted-foreground italic">
                      Sem coordenador cadastrado
                    </div>
                  )}

                  {selectedMarker.unit.coordenador?.telefone && (
                    <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-border/50">
                      <a
                        href={`tel:${selectedMarker.unit.coordenador.telefone}`}
                        className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors font-medium truncate"
                      >
                        <Phone className="h-3 w-3 shrink-0" />
                        <span className="truncate">{selectedMarker.unit.coordenador.telefone}</span>
                      </a>

                      <a
                        href={`https://wa.me/55${formatPhoneForWhatsApp(selectedMarker.unit.coordenador.telefone)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#25D366]/15 text-[#128C7E] dark:text-[#25D366] hover:bg-[#25D366]/25 transition-colors shadow-2xs shrink-0"
                        title="Conversar no WhatsApp"
                      >
                        <WhatsAppIcon className="h-3.5 w-3.5" />
                        <span>WhatsApp</span>
                      </a>
                    </div>
                  )}
                </div>

                {/* Action button */}
                <Button
                  size="sm"
                  className="w-full h-8 text-xs font-medium gap-1.5 shadow-2xs"
                  onClick={() => navigate(`/unidade/${selectedMarker.unit.id}`)}
                >
                  <span>Ver página da unidade</span>
                  <ExternalLink className="h-3 w-3" />
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MapPage;
