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
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Skeleton } from "@/components/ui/skeleton";
import { NavigationMenu } from "@/components/NavigationMenu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  regionColors,
  cityCoordinates,
  stateToRegion,
  regionInfo,
  getStateCoordinates,
  BRAZIL_GEO_URL,
} from "@/data/brazilMapData";

const HEADER_BG = "#185FA5";
const ACTIVE_PILL_TEXT = "#E6F1FB";
const SIDEBAR_CARD_BG = "#F1EFE8";
const MAP_BG = "#F0F4F8";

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

  const [hoveredMarker, setHoveredMarker] = useState<{
    label: string;
    x: number;
    y: number;
  } | null>(null);

  const [selectedMarker, setSelectedMarker] = useState<MarkerData | null>(null);
  const [activeRegion, setActiveRegion] = useState<RegionKey | "all">("all");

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
            className="p-3 rounded-lg"
            style={{ backgroundColor: SIDEBAR_CARD_BG }}
          >
            <div className="text-xl font-medium text-foreground leading-tight">
              {isLoading ? "—" : totalUnits}
            </div>
            <div className="text-[11px] text-muted-foreground mt-0.5">
              Unidades
            </div>
          </div>
          <div
            className="p-3 rounded-lg"
            style={{ backgroundColor: SIDEBAR_CARD_BG }}
          >
            <div className="text-xl font-medium text-foreground leading-tight">
              {totalRegions}
            </div>
            <div className="text-[11px] text-muted-foreground mt-0.5">
              Regiões
            </div>
          </div>
        </div>
        <div
          className="p-3 rounded-lg"
          style={{ backgroundColor: SIDEBAR_CARD_BG }}
        >
          <div className="text-xl font-medium text-foreground leading-tight">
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
              className="flex items-center gap-2 text-sm"
            >
              <span className="w-4 text-xs text-muted-foreground font-normal">
                {idx + 1}
              </span>
              <span
                className="w-3 h-3 rounded-sm shrink-0"
                style={{ backgroundColor: item.color }}
              />
              <span className="flex-1 text-foreground font-normal truncate">
                {item.region}
              </span>
              <span className="text-primary font-medium tabular-nums">
                {item.count}
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* CLIQUE EM UM PONTO */}
      <section className="space-y-2">
        <h3 className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
          Clique em um ponto
        </h3>
        {selectedMarker ? (
          <div
            className="p-3 rounded-lg space-y-2 animate-fade-in"
            style={{ backgroundColor: SIDEBAR_CARD_BG }}
          >
            <div>
              <div className="text-sm font-medium text-foreground">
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
                <UserIcon className="h-3 w-3 mt-0.5 text-muted-foreground shrink-0" />
                <span className="truncate">
                  {selectedMarker.unit.coordenador.nome}
                </span>
              </div>
            )}
            {selectedMarker.unit.coordenador?.telefone && (
              <a
                href={`tel:${selectedMarker.unit.coordenador.telefone}`}
                className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors font-normal"
              >
                <Phone className="h-3 w-3" />
                {selectedMarker.unit.coordenador.telefone}
              </a>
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
              Ver detalhes
            </Button>
          </div>
        ) : (
          <div
            className="p-3 rounded-lg text-xs text-muted-foreground font-normal flex items-start gap-2"
            style={{ backgroundColor: SIDEBAR_CARD_BG }}
          >
            <MousePointerClick className="h-3.5 w-3.5 mt-0.5 shrink-0" />
            <span>
              Selecione uma unidade no mapa para ver cidade, coordenador
              e telefone.
            </span>
          </div>
        )}
      </section>

      {/* Active region detail */}
      {activeRegionStats && activeRegion !== "all" && (
        <section className="space-y-2 animate-fade-in">
          <h3 className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            Região: {activeRegion}
          </h3>
          <div
            className="p-3 rounded-lg"
            style={{ backgroundColor: SIDEBAR_CARD_BG }}
          >
            <div className="text-sm font-medium text-foreground">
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
        className="sticky top-0 z-50 text-white"
        style={{ backgroundColor: HEADER_BG }}
      >
        <div className="px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <NavigationMenu />
              <Building2 className="h-5 w-5 text-white" />
              <span className="font-medium text-white">Grupo AVP — Mapa</span>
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
                <span className="text-xs text-white/80 hidden sm:inline">
                  {email}
                </span>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={signOut}
                className="text-white hover:bg-white/10 hover:text-white h-8"
              >
                <LogOut className="h-4 w-4 mr-1.5" />
                Sair
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Body */}
      <div className="flex-1 flex min-h-0">
        {/* Sidebar */}
        <aside
          className="hidden md:flex flex-col w-[240px] shrink-0 bg-card overflow-y-auto"
          style={{ borderRight: "0.5px solid hsl(var(--border))" }}
        >
          <div className="p-4 space-y-6">
            {/* RESUMO */}
            <section className="space-y-2">
              <h3 className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                Resumo
              </h3>
              <div className="grid grid-cols-2 gap-2">
                <div
                  className="p-3 rounded-lg"
                  style={{ backgroundColor: SIDEBAR_CARD_BG }}
                >
                  <div className="text-xl font-medium text-foreground leading-tight">
                    {isLoading ? "—" : totalUnits}
                  </div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">
                    Unidades
                  </div>
                </div>
                <div
                  className="p-3 rounded-lg"
                  style={{ backgroundColor: SIDEBAR_CARD_BG }}
                >
                  <div className="text-xl font-medium text-foreground leading-tight">
                    {totalRegions}
                  </div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">
                    Regiões
                  </div>
                </div>
              </div>
              <div
                className="p-3 rounded-lg"
                style={{ backgroundColor: SIDEBAR_CARD_BG }}
              >
                <div className="text-xl font-medium text-foreground leading-tight">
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
                    className="flex items-center gap-2 text-sm"
                  >
                    <span className="w-4 text-xs text-muted-foreground font-normal">
                      {idx + 1}
                    </span>
                    <span
                      className="w-3 h-3 rounded-sm shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="flex-1 text-foreground font-normal truncate">
                      {item.region}
                    </span>
                    <span className="text-primary font-medium tabular-nums">
                      {item.count}
                    </span>
                  </li>
                ))}
              </ul>
            </section>

            {/* CLIQUE EM UM PONTO */}
            <section className="space-y-2">
              <h3 className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                Clique em um ponto
              </h3>
              {selectedMarker ? (
                <div
                  className="p-3 rounded-lg space-y-2 animate-fade-in"
                  style={{ backgroundColor: SIDEBAR_CARD_BG }}
                >
                  <div>
                    <div className="text-sm font-medium text-foreground">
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
                      <UserIcon className="h-3 w-3 mt-0.5 text-muted-foreground shrink-0" />
                      <span className="truncate">
                        {selectedMarker.unit.coordenador.nome}
                      </span>
                    </div>
                  )}
                  {selectedMarker.unit.coordenador?.telefone && (
                    <a
                      href={`tel:${selectedMarker.unit.coordenador.telefone}`}
                      className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors font-normal"
                    >
                      <Phone className="h-3 w-3" />
                      {selectedMarker.unit.coordenador.telefone}
                    </a>
                  )}
                  <Button
                    size="sm"
                    variant="outline"
                    className="w-full h-7 text-xs mt-1"
                    onClick={() =>
                      navigate(`/unidade/${selectedMarker.unit.id}`)
                    }
                  >
                    Ver detalhes
                  </Button>
                </div>
              ) : (
                <div
                  className="p-3 rounded-lg text-xs text-muted-foreground font-normal flex items-start gap-2"
                  style={{ backgroundColor: SIDEBAR_CARD_BG }}
                >
                  <MousePointerClick className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                  <span>
                    Selecione uma unidade no mapa para ver cidade, coordenador
                    e telefone.
                  </span>
                </div>
              )}
            </section>

            {/* Active region detail */}
            {activeRegionStats && activeRegion !== "all" && (
              <section className="space-y-2 animate-fade-in">
                <h3 className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  Região: {activeRegion}
                </h3>
                <div
                  className="p-3 rounded-lg"
                  style={{ backgroundColor: SIDEBAR_CARD_BG }}
                >
                  <div className="text-sm font-medium text-foreground">
                    {activeRegionStats.count} unidades
                  </div>
                  <div className="text-[11px] text-muted-foreground font-normal mt-1">
                    {activeRegionStats.states.join(" · ")}
                  </div>
                </div>
              </section>
            )}
          </div>
        </aside>

        {/* Right column */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Filter pills */}
          <div className="px-4 py-3 bg-card border-b border-border">
            <div className="flex flex-wrap items-center gap-2">
              {(["all", ...REGION_ORDER] as const).map((r) => {
                const isActive = activeRegion === r;
                const label = r === "all" ? "Todas as regiões" : r;
                return (
                  <button
                    key={r}
                    onClick={() => handleSelectRegion(r)}
                    className="px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200"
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
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Map area */}
          <div
            className="relative flex-1 min-h-[500px] overflow-hidden"
            style={{ backgroundColor: MAP_BG }}
          >
            {/* Top-left controls */}
            <div
              className="absolute z-20 flex flex-col gap-1"
              style={{ top: 8, left: 8 }}
            >
              <Button
                variant="outline"
                size="icon"
                onClick={handleZoomIn}
                className="h-8 w-8 bg-background/95 backdrop-blur-sm shadow-sm"
                title="Aproximar"
              >
                <ZoomIn className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={handleZoomOut}
                className="h-8 w-8 bg-background/95 backdrop-blur-sm shadow-sm"
                title="Afastar"
              >
                <ZoomOut className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={handleReset}
                className="h-8 w-8 bg-background/95 backdrop-blur-sm shadow-sm"
                title="Resetar"
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
            </div>

            {/* Back to Brasil button when filtered */}
            {activeRegion !== "all" && (
              <div
                className="absolute z-20 animate-fade-in"
                style={{ top: 8, right: 8 }}
              >
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleSelectRegion("all")}
                  className="h-8 bg-background/95 backdrop-blur-sm shadow-sm text-xs"
                >
                  <ArrowLeft className="h-3.5 w-3.5 mr-1.5" />
                  Voltar ao Brasil
                </Button>
              </div>
            )}

            {isLoading ? (
              <div className="absolute inset-0 p-6">
                <Skeleton className="w-full h-full rounded-lg" />
              </div>
            ) : (
              <ComposableMap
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
                <ZoomableGroup
                  zoom={zoom}
                  center={center}
                  onMoveEnd={handleMoveEnd}
                  minZoom={1}
                  maxZoom={16}
                >
                  <Geographies geography={BRAZIL_GEO_URL}>
                    {({ geographies }) =>
                      geographies.map((geo) => {
                        const stateCode =
                          geo.properties.sigla || geo.properties.UF;
                        const fillColor = regionColors[stateCode] || "#ccc";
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
                            stroke="#fff"
                            strokeWidth={0.5 / zoom}
                            style={{
                              default: {
                                fill: fillColor,
                                outline: "none",
                                opacity,
                                transition: "opacity 0.4s ease",
                              },
                              hover: {
                                fill: fillColor,
                                outline: "none",
                                opacity: isInActive ? 0.85 : 0.12,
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

                  {/* Markers */}
                  {visibleMarkers.map((marker, idx) => {
                    const r = 3.5 / zoom;
                    const isSelected =
                      selectedMarker?.unit.id === marker.unit.id;
                    return (
                      <Marker
                        key={`${marker.unit.id}-${idx}`}
                        coordinates={marker.coordinates}
                      >
                        <circle
                          r={isSelected ? r * 1.6 : r}
                          fill="#fff"
                          stroke={marker.color}
                          strokeWidth={(isSelected ? 2 : 1.4) / zoom}
                          style={{
                            cursor: "pointer",
                            transition: "all 0.2s ease",
                          }}
                          onMouseEnter={(e) => {
                            const rect = (
                              e.target as SVGCircleElement
                            ).getBoundingClientRect();
                            setHoveredMarker({
                              label: `${marker.city} - ${marker.estado}`,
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
                      </Marker>
                    );
                  })}
                </ZoomableGroup>
              </ComposableMap>
            )}

            {/* Hover tooltip */}
            {hoveredMarker && (
              <div
                className="fixed z-50 px-2.5 py-1.5 bg-popover text-popover-foreground rounded-md shadow-md border border-border pointer-events-none text-xs font-medium"
                style={{
                  left: hoveredMarker.x,
                  top: hoveredMarker.y,
                  transform: "translate(-50%, -100%)",
                }}
              >
                {hoveredMarker.label}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MapPage;
