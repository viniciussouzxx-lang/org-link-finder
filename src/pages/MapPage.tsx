import { useMemo, useState, useCallback } from "react";
import {
  ComposableMap,
  Geographies,
  Geography,
  Marker,
  Annotation,
  ZoomableGroup,
} from "react-simple-maps";
import { useUnits } from "@/hooks/useUnits";
import { NavigationMenu } from "@/components/NavigationMenu";
import { Button } from "@/components/ui/button";
import { LogOut, Building2, ZoomIn, ZoomOut, RotateCcw, Home } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Skeleton } from "@/components/ui/skeleton";
import {
  regionColors,
  stateLabels,
  cityCoordinates,
  stateToRegion,
  regionInfo,
  getStateCoordinates,
  BRAZIL_GEO_URL,
} from "@/data/brazilMapData";

const MapPage = () => {
  const { data: units = [], isLoading } = useUnits();
  const { signOut, email } = useAuth();
  const navigate = useNavigate();
  const [hoveredMarker, setHoveredMarker] = useState<{
    label: string;
    count: number;
    x: number;
    y: number;
  } | null>(null);

  const [zoom, setZoom] = useState(1);
  const [center, setCenter] = useState<[number, number]>([-54, -15]);

  const handleZoomIn = useCallback(() => {
    setZoom((z) => Math.min(z * 1.5, 16));
  }, []);

  const handleZoomOut = useCallback(() => {
    setZoom((z) => Math.max(z / 1.5, 1));
  }, []);

  const handleReset = useCallback(() => {
    setZoom(1);
    setCenter([-54, -15]);
  }, []);

  const handleMoveEnd = useCallback(
    (position: { coordinates: [number, number]; zoom: number }) => {
      setCenter(position.coordinates);
      setZoom(position.zoom);
    },
    []
  );

  // Build marker data
  const markers = useMemo(() => {
    const cityMap = new Map<string, { city: string; estado: string; count: number; coordinates: [number, number] }>();

    units.forEach((unit) => {
      const key = `${unit.cidade}-${unit.estado}`;
      if (cityMap.has(key)) {
        cityMap.get(key)!.count++;
      } else {
        let coords = cityCoordinates[unit.cidade];
        if (!coords) {
          coords = getStateCoordinates[unit.estado] || [-47.9292, -15.7801];
        }
        cityMap.set(key, {
          city: unit.cidade,
          estado: unit.estado,
          count: 1,
          coordinates: coords,
        });
      }
    });

    return Array.from(cityMap.values());
  }, [units]);


  // Calculate region ranking
  const regionRanking = useMemo(() => {
    const regionCounts: Record<string, number> = {
      Norte: 0,
      Nordeste: 0,
      "Centro-Oeste": 0,
      Sudeste: 0,
      Sul: 0,
    };

    units.forEach((unit) => {
      const region = stateToRegion[unit.estado];
      if (region) regionCounts[region]++;
    });

    return Object.entries(regionCounts)
      .map(([region, count]) => ({
        region,
        count,
        color: regionInfo[region].color,
      }))
      .sort((a, b) => b.count - a.count);
  }, [units]);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background border-b border-border">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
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

          <h1 className="text-2xl md:text-3xl font-bold text-foreground text-center mt-4">
            Mapa do Brasil
          </h1>
          <p className="text-center text-muted-foreground mt-2">
            {markers.length} cidades com unidades
          </p>
        </div>
      </header>

      {/* Map */}
      <main className="container mx-auto px-4 py-8">
        {isLoading ? (
          <div className="flex items-center justify-center h-[600px]">
            <Skeleton className="w-full h-full rounded-lg" />
          </div>
        ) : (
          <div className="relative bg-card rounded-lg border border-border p-4 shadow-sm">
            {/* Zoom controls */}
            <div className="absolute top-4 left-4 z-10 flex flex-col gap-1">
              <Button
                variant="outline"
                size="icon"
                onClick={handleZoomIn}
                className="h-8 w-8 bg-background/90 backdrop-blur-sm"
              >
                <ZoomIn className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={handleZoomOut}
                className="h-8 w-8 bg-background/90 backdrop-blur-sm"
              >
                <ZoomOut className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={handleReset}
                className="h-8 w-8 bg-background/90 backdrop-blur-sm"
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
            </div>

            <ComposableMap
              projection="geoMercator"
              projectionConfig={{
                scale: 850,
                center: [-54, -15],
              }}
              style={{ width: "100%", height: "auto" }}
            >
              <ZoomableGroup
                zoom={zoom}
                center={center}
                onMoveEnd={handleMoveEnd}
                minZoom={1}
                maxZoom={16}
              >
                {/* States with region colors */}
                <Geographies geography={BRAZIL_GEO_URL}>
                  {({ geographies }) =>
                    geographies.map((geo) => {
                      const stateCode =
                        geo.properties.sigla || geo.properties.UF;
                      const fillColor = regionColors[stateCode] || "#ccc";

                      return (
                        <Geography
                          key={geo.rsmKey}
                          geography={geo}
                          fill={fillColor}
                          stroke="#fff"
                          strokeWidth={0.5 / zoom}
                          style={{
                            default: { fill: fillColor, outline: "none" },
                            hover: { fill: fillColor, outline: "none", opacity: 0.8 },
                            pressed: { fill: fillColor, outline: "none" },
                          }}
                        />
                      );
                    })
                  }
                </Geographies>

                {/* State labels - hide when zoomed in a lot */}
                {zoom < 4 &&
                  Object.entries(stateLabels).map(
                    ([state, { coords, offset }]) => (
                      <Annotation
                        key={state}
                        subject={coords}
                        dx={(offset?.[0] || 0) / zoom}
                        dy={(offset?.[1] || 0) / zoom}
                        connectorProps={{ stroke: "none" }}
                      >
                        <text
                          textAnchor="middle"
                          alignmentBaseline="middle"
                          style={{
                            fontSize: `${10 / zoom}px`,
                            fontWeight: "bold",
                            fill: "#fff",
                            textShadow: "1px 1px 2px rgba(0,0,0,0.5)",
                          }}
                        >
                          {state}
                        </text>
                      </Annotation>
                    )
                  )}

                {/* City markers */}
                {markers.map((marker) => {
                  const r = 3.5 / zoom;

                  return (
                    <Marker
                      key={`${marker.city}-${marker.estado}`}
                      coordinates={marker.coordinates}
                    >
                      <circle
                        r={r}
                        fill="#000"
                        stroke="#fff"
                        strokeWidth={1 / zoom}
                        opacity={0.9}
                        style={{ cursor: "pointer" }}
                        onMouseEnter={(e) => {
                          const rect = (
                            e.target as SVGCircleElement
                          ).getBoundingClientRect();
                          setHoveredMarker({
                            label: `${marker.city} - ${marker.estado}`,
                            count: marker.count,
                            x: rect.left + rect.width / 2,
                            y: rect.top - 10,
                          });
                        }}
                        onMouseLeave={() => setHoveredMarker(null)}
                      />
                    </Marker>
                  );
                })}
              </ZoomableGroup>
            </ComposableMap>

            {/* Hover tooltip */}
            {hoveredMarker && (
              <div
                className="fixed z-50 px-3 py-2 bg-popover text-popover-foreground rounded-md shadow-lg border border-border pointer-events-none"
                style={{
                  left: hoveredMarker.x,
                  top: hoveredMarker.y,
                  transform: "translate(-50%, -100%)",
                }}
              >
                <p className="font-medium text-sm">{hoveredMarker.label}</p>
                <p className="text-xs text-muted-foreground">
                  {hoveredMarker.count} unidade(s)
                </p>
              </div>
            )}

            {/* Region Ranking - Bottom Right */}
            <div className="absolute bottom-6 right-6 bg-background/95 backdrop-blur-sm rounded-lg border border-border p-4 shadow-lg">
              <h3 className="text-sm font-bold text-foreground mb-3">
                Ranking por Região
              </h3>
              <div className="space-y-2">
                {regionRanking.map((item, index) => (
                  <div
                    key={item.region}
                    className="flex items-center gap-3 text-sm"
                  >
                    <span className="w-5 h-5 flex items-center justify-center rounded-full bg-muted text-xs font-bold">
                      {index + 1}
                    </span>
                    <div
                      className="w-4 h-4 rounded"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="flex-1 font-medium">{item.region}</span>
                    <span className="font-bold text-primary">{item.count}</span>
                  </div>
                ))}
              </div>
            </div>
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

export default MapPage;
