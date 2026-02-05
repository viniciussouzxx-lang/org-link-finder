import { useMemo, useState } from "react";
import {
  ComposableMap,
  Geographies,
  Geography,
  Marker,
  Annotation,
} from "react-simple-maps";
import { useUnits } from "@/hooks/useUnits";
import { NavigationMenu } from "@/components/NavigationMenu";
import { Button } from "@/components/ui/button";
import { LogOut, Building2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Skeleton } from "@/components/ui/skeleton";

// Brazil TopoJSON
const BRAZIL_GEO_URL =
  "https://raw.githubusercontent.com/codeforamerica/click_that_hood/master/public/data/brazil-states.geojson";

// Region colors (matching reference image)
const regionColors: Record<string, string> = {
  // Norte - Verde
  AC: "#4a7c59",
  AM: "#4a7c59",
  AP: "#4a7c59",
  PA: "#4a7c59",
  RO: "#4a7c59",
  RR: "#4a7c59",
  TO: "#4a7c59",
  // Nordeste - Azul
  AL: "#2563eb",
  BA: "#2563eb",
  CE: "#2563eb",
  MA: "#2563eb",
  PB: "#2563eb",
  PE: "#2563eb",
  PI: "#2563eb",
  RN: "#2563eb",
  SE: "#2563eb",
  // Centro-Oeste - Laranja
  DF: "#e8913a",
  GO: "#e8913a",
  MS: "#e8913a",
  MT: "#e8913a",
  // Sudeste - Amarelo
  ES: "#d4c84a",
  MG: "#d4c84a",
  RJ: "#d4c84a",
  SP: "#d4c84a",
  // Sul - Roxo/Azul
  PR: "#7b6b9e",
  RS: "#7b6b9e",
  SC: "#7b6b9e",
};

// State center coordinates for labels
const stateLabels: Record<string, { coords: [number, number]; offset?: [number, number] }> = {
  AC: { coords: [-70.5, -9.0], offset: [-15, -5] },
  AL: { coords: [-36.6, -9.5], offset: [20, 0] },
  AM: { coords: [-64.5, -4.5] },
  AP: { coords: [-51.5, 1.5] },
  BA: { coords: [-41.5, -12.5] },
  CE: { coords: [-39.5, -5.2] },
  DF: { coords: [-47.9, -15.8], offset: [15, 0] },
  ES: { coords: [-40.3, -19.5], offset: [20, 0] },
  GO: { coords: [-49.5, -16.0] },
  MA: { coords: [-45.0, -5.0] },
  MG: { coords: [-44.5, -18.5] },
  MS: { coords: [-54.8, -20.5] },
  MT: { coords: [-55.5, -13.0] },
  PA: { coords: [-53.0, -4.5] },
  PB: { coords: [-36.8, -7.1], offset: [20, 0] },
  PE: { coords: [-37.5, -8.3], offset: [20, 0] },
  PI: { coords: [-42.5, -7.5] },
  PR: { coords: [-51.5, -24.8] },
  RJ: { coords: [-43.2, -22.5], offset: [20, 5] },
  RN: { coords: [-36.5, -5.8], offset: [20, 0] },
  RO: { coords: [-63.0, -10.8] },
  RR: { coords: [-61.0, 2.5] },
  RS: { coords: [-53.5, -29.5] },
  SC: { coords: [-50.5, -27.2] },
  SE: { coords: [-37.4, -10.6], offset: [20, 5] },
  SP: { coords: [-48.5, -22.5] },
  TO: { coords: [-48.3, -10.0] },
};

// City coordinates mapping
const cityCoordinates: Record<string, [number, number]> = {
  "São Paulo": [-46.6333, -23.5505],
  "Rio de Janeiro": [-43.1729, -22.9068],
  "Belo Horizonte": [-43.9378, -19.9167],
  "Brasília": [-47.9292, -15.7801],
  "Salvador": [-38.5108, -12.9714],
  "Fortaleza": [-38.5267, -3.7172],
  "Curitiba": [-49.2731, -25.4284],
  "Recife": [-34.8811, -8.0476],
  "Porto Alegre": [-51.2177, -30.0346],
  "Manaus": [-60.0217, -3.1190],
  "Belém": [-48.4902, -1.4558],
  "Goiânia": [-49.2539, -16.6869],
  "Guarulhos": [-46.5333, -23.4628],
  "Campinas": [-47.0608, -22.9099],
  "São Luís": [-44.2825, -2.5297],
  "Maceió": [-35.7350, -9.6658],
  "Natal": [-35.2094, -5.7945],
  "Teresina": [-42.8019, -5.0920],
  "Campo Grande": [-54.6164, -20.4697],
  "João Pessoa": [-34.8631, -7.1195],
  "Ribeirão Preto": [-47.8103, -21.1767],
  "Uberlândia": [-48.2772, -18.9186],
  "Sorocaba": [-47.4581, -23.5015],
  "Aracaju": [-37.0714, -10.9472],
  "Feira de Santana": [-38.9667, -12.2667],
  "Cuiabá": [-56.0967, -15.5989],
  "Joinville": [-48.8456, -26.3044],
  "Juiz de Fora": [-43.3503, -21.7642],
  "Londrina": [-51.1628, -23.3045],
  "Porto Velho": [-63.9004, -8.7612],
  "Caxias do Sul": [-51.1792, -29.1683],
  "Florianópolis": [-48.5482, -27.5954],
  "Macapá": [-51.0669, 0.0349],
  "Vitória": [-40.3378, -20.3155],
  "Piracicaba": [-47.6492, -22.7253],
  "Bauru": [-49.0606, -22.3147],
  "Santos": [-46.3289, -23.9608],
  "Jundiaí": [-46.8842, -23.1861],
  "Franca": [-47.4006, -20.5386],
  "Montes Claros": [-43.8617, -16.7350],
  "Anápolis": [-48.9528, -16.3281],
  "Ponta Grossa": [-50.1628, -25.0950],
  "Blumenau": [-49.0661, -26.9194],
  "Cascavel": [-53.4581, -24.9578],
  "Vitória da Conquista": [-40.8392, -14.8619],
  "Santa Maria": [-53.8069, -29.6842],
  "Maringá": [-51.9386, -23.4253],
  "Uberaba": [-47.9319, -19.7478],
  "Caruaru": [-35.9761, -8.2844],
  "Foz do Iguaçu": [-54.5858, -25.5478],
  "Petrolina": [-40.5008, -9.3986],
  "Rio Branco": [-67.8103, -9.9753],
  "Boa Vista": [-60.6753, 2.8235],
  "Palmas": [-48.3558, -10.1689],
  "Imperatriz": [-47.4919, -5.5189],
  "Divinópolis": [-44.8836, -20.1389],
  "Governador Valadares": [-41.9500, -18.8508],
  "Ipatinga": [-42.5367, -19.4686],
  "Itabuna": [-39.2803, -14.7856],
  "Sobral": [-40.3481, -3.6894],
  "Mossoró": [-37.3442, -5.1878],
  "Campina Grande": [-35.8811, -7.2306],
  "Juazeiro do Norte": [-39.3153, -7.2131],
  "Ilhéus": [-39.0494, -14.7889],
  "Sete Lagoas": [-44.2467, -19.4656],
  "Patos de Minas": [-46.5181, -18.5789],
  "Varginha": [-45.4303, -21.5506],
  "Poços de Caldas": [-46.5617, -21.7878],
  "Teófilo Otoni": [-41.5050, -17.8575],
  "Lavras": [-45.0000, -21.2450],
  "Araguari": [-48.1878, -18.6478],
  "Passos": [-46.6094, -20.7189],
  "Viçosa": [-42.8822, -20.7539],
  "Manhuaçu": [-42.0289, -20.2578],
  "Caratinga": [-42.1389, -19.7900],
  "Pouso Alegre": [-45.9367, -22.2300],
  "Itajubá": [-45.4525, -22.4256],
  "Betim": [-44.1981, -19.9678],
  "Contagem": [-44.0539, -19.9319],
};

// State to region mapping
const stateToRegion: Record<string, string> = {
  AC: "Norte", AM: "Norte", AP: "Norte", PA: "Norte", RO: "Norte", RR: "Norte", TO: "Norte",
  AL: "Nordeste", BA: "Nordeste", CE: "Nordeste", MA: "Nordeste", PB: "Nordeste",
  PE: "Nordeste", PI: "Nordeste", RN: "Nordeste", SE: "Nordeste",
  DF: "Centro-Oeste", GO: "Centro-Oeste", MS: "Centro-Oeste", MT: "Centro-Oeste",
  ES: "Sudeste", MG: "Sudeste", RJ: "Sudeste", SP: "Sudeste",
  PR: "Sul", RS: "Sul", SC: "Sul",
};

// Region order for ranking display with colors
const regionInfo: Record<string, { order: number; color: string }> = {
  "Norte": { order: 1, color: "#4a7c59" },
  "Nordeste": { order: 2, color: "#2563eb" },
  "Centro-Oeste": { order: 3, color: "#e8913a" },
  "Sudeste": { order: 4, color: "#d4c84a" },
  "Sul": { order: 5, color: "#7b6b9e" },
};

// Get state coordinates for cities without specific coords
const getStateCoordinates: Record<string, [number, number]> = {
  AC: [-70.4722, -9.0238],
  AL: [-36.6167, -9.6658],
  AP: [-51.0669, 0.0349],
  AM: [-63.0217, -3.4168],
  BA: [-41.2506, -12.5797],
  CE: [-39.0106, -5.4984],
  DF: [-47.9292, -15.7801],
  ES: [-40.3378, -20.3155],
  GO: [-49.2539, -16.0867],
  MA: [-45.2783, -4.9609],
  MT: [-55.9228, -12.6819],
  MS: [-54.6164, -20.5060],
  MG: [-44.5550, -18.5122],
  PA: [-52.2978, -3.4168],
  PB: [-36.8208, -7.2399],
  PR: [-51.4428, -24.8920],
  PE: [-36.6111, -8.8137],
  PI: [-42.8019, -7.7183],
  RJ: [-43.1964, -22.9083],
  RN: [-36.5275, -5.7945],
  RS: [-53.2090, -30.0331],
  RO: [-63.5803, -10.9472],
  RR: [-61.3958, 2.7376],
  SC: [-49.5806, -27.2423],
  SP: [-48.5500, -22.2667],
  SE: [-37.4500, -10.5741],
  TO: [-48.3558, -10.1689],
};

const MapPage = () => {
  const { data: units = [], isLoading } = useUnits();
  const { signOut, email } = useAuth();
  const [hoveredCity, setHoveredCity] = useState<{ city: string; count: number; x: number; y: number } | null>(null);

  // Get unique cities with coordinates
  const markers = useMemo(() => {
    const cityMap = new Map<string, { city: string; estado: string; count: number }>();
    
    units.forEach((unit) => {
      const key = `${unit.cidade}-${unit.estado}`;
      if (cityMap.has(key)) {
        const existing = cityMap.get(key)!;
        existing.count++;
      } else {
        cityMap.set(key, { city: unit.cidade, estado: unit.estado, count: 1 });
      }
    });

    return Array.from(cityMap.values()).map((item) => {
      let coords = cityCoordinates[item.city];
      if (!coords) {
        coords = getStateCoordinates[item.estado] || [-47.9292, -15.7801];
      }
      
      return {
        city: item.city,
        estado: item.estado,
        count: item.count,
        coordinates: coords,
      };
    });
  }, [units]);

  // Calculate region ranking
  const regionRanking = useMemo(() => {
    const regionCounts: Record<string, number> = {
      "Norte": 0,
      "Nordeste": 0,
      "Centro-Oeste": 0,
      "Sudeste": 0,
      "Sul": 0,
    };

    units.forEach((unit) => {
      const region = stateToRegion[unit.estado];
      if (region) {
        regionCounts[region]++;
      }
    });

    return Object.entries(regionCounts)
      .map(([region, count]) => ({ region, count, color: regionInfo[region].color }))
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
            <ComposableMap
              projection="geoMercator"
              projectionConfig={{
                scale: 850,
                center: [-54, -15],
              }}
              style={{ width: "100%", height: "auto" }}
            >
              {/* States with region colors */}
              <Geographies geography={BRAZIL_GEO_URL}>
                {({ geographies }) =>
                  geographies.map((geo) => {
                    const stateCode = geo.properties.sigla || geo.properties.UF;
                    const fillColor = regionColors[stateCode] || "#ccc";
                    
                    return (
                      <Geography
                        key={geo.rsmKey}
                        geography={geo}
                        fill={fillColor}
                        stroke="#fff"
                        strokeWidth={1}
                        style={{
                          default: { outline: "none" },
                          hover: { outline: "none", opacity: 0.8 },
                          pressed: { outline: "none" },
                        }}
                      />
                    );
                  })
                }
              </Geographies>

              {/* State labels */}
              {Object.entries(stateLabels).map(([state, { coords, offset }]) => (
                <Annotation
                  key={state}
                  subject={coords}
                  dx={offset?.[0] || 0}
                  dy={offset?.[1] || 0}
                  connectorProps={{
                    stroke: "none",
                  }}
                >
                  <text
                    textAnchor="middle"
                    alignmentBaseline="middle"
                    style={{
                      fontSize: "10px",
                      fontWeight: "bold",
                      fill: "#fff",
                      textShadow: "1px 1px 2px rgba(0,0,0,0.5)",
                    }}
                  >
                    {state}
                  </text>
                </Annotation>
              ))}

              {/* City markers with hover */}
              {markers.map((marker) => (
                <Marker key={`${marker.city}-${marker.estado}`} coordinates={marker.coordinates}>
                  <circle
                    r={5}
                    fill="#000"
                    stroke="#fff"
                    strokeWidth={2}
                    style={{ cursor: "pointer" }}
                    onMouseEnter={(e) => {
                      const rect = (e.target as SVGCircleElement).getBoundingClientRect();
                      setHoveredCity({
                        city: marker.city,
                        count: marker.count,
                        x: rect.left + rect.width / 2,
                        y: rect.top - 10,
                      });
                    }}
                    onMouseLeave={() => setHoveredCity(null)}
                  />
                </Marker>
              ))}
            </ComposableMap>

            {/* Hover tooltip */}
            {hoveredCity && (
              <div
                className="fixed z-50 px-3 py-2 bg-popover text-popover-foreground rounded-md shadow-lg border border-border pointer-events-none"
                style={{
                  left: hoveredCity.x,
                  top: hoveredCity.y,
                  transform: "translate(-50%, -100%)",
                }}
              >
                <p className="font-medium text-sm">{hoveredCity.city}</p>
                <p className="text-xs text-muted-foreground">{hoveredCity.count} unidade(s)</p>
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
