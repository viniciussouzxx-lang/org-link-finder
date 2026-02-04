import { useMemo } from "react";
import {
  ComposableMap,
  Geographies,
  Geography,
  Marker,
  ZoomableGroup,
} from "react-simple-maps";
import { useUnits } from "@/hooks/useUnits";
import { NavigationMenu } from "@/components/NavigationMenu";
import { Button } from "@/components/ui/button";
import { LogOut, Building2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

// Brazil TopoJSON
const BRAZIL_GEO_URL =
  "https://raw.githubusercontent.com/codeforamerica/click_that_hood/master/public/data/brazil-states.geojson";

// City coordinates mapping (Brazilian cities)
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
  "São Gonçalo": [-43.0567, -22.8269],
  "Maceió": [-35.7350, -9.6658],
  "Duque de Caxias": [-43.3117, -22.7856],
  "Natal": [-35.2094, -5.7945],
  "Teresina": [-42.8019, -5.0920],
  "Campo Grande": [-54.6164, -20.4697],
  "São Bernardo do Campo": [-46.5500, -23.6939],
  "João Pessoa": [-34.8631, -7.1195],
  "Santo André": [-46.5394, -23.6639],
  "Osasco": [-46.7917, -23.5325],
  "Ribeirão Preto": [-47.8103, -21.1767],
  "Uberlândia": [-48.2772, -18.9186],
  "Sorocaba": [-47.4581, -23.5015],
  "Contagem": [-44.0539, -19.9319],
  "Aracaju": [-37.0714, -10.9472],
  "Feira de Santana": [-38.9667, -12.2667],
  "Cuiabá": [-56.0967, -15.5989],
  "Joinville": [-48.8456, -26.3044],
  "Juiz de Fora": [-43.3503, -21.7642],
  "Londrina": [-51.1628, -23.3045],
  "Niterói": [-43.1033, -22.8833],
  "Ananindeua": [-48.3722, -1.3656],
  "Belford Roxo": [-43.3992, -22.7642],
  "Aparecida de Goiânia": [-49.2469, -16.8228],
  "Porto Velho": [-63.9004, -8.7612],
  "Serra": [-40.3078, -20.1286],
  "Caxias do Sul": [-51.1792, -29.1683],
  "Florianópolis": [-48.5482, -27.5954],
  "Macapá": [-51.0669, 0.0349],
  "Vila Velha": [-40.2922, -20.3297],
  "São João de Meriti": [-43.3725, -22.8050],
  "Mauá": [-46.4608, -23.6678],
  "Pelotas": [-52.3422, -31.7654],
  "Canoas": [-51.1808, -29.9178],
  "São José dos Campos": [-45.8869, -23.1789],
  "Vitória": [-40.3378, -20.3155],
  "Piracicaba": [-47.6492, -22.7253],
  "Bauru": [-49.0606, -22.3147],
  "Santos": [-46.3289, -23.9608],
  "Jundiaí": [-46.8842, -23.1861],
  "Carapicuíba": [-46.8356, -23.5225],
  "Franca": [-47.4006, -20.5386],
  "Montes Claros": [-43.8617, -16.7350],
  "Anápolis": [-48.9528, -16.3281],
  "Petrópolis": [-43.1789, -22.5050],
  "Ponta Grossa": [-50.1628, -25.0950],
  "Blumenau": [-49.0661, -26.9194],
  "Limeira": [-47.4017, -22.5647],
  "Cascavel": [-53.4581, -24.9578],
  "Vitória da Conquista": [-40.8392, -14.8619],
  "Paulista": [-34.8728, -7.9394],
  "Santa Maria": [-53.8069, -29.6842],
  "Maringá": [-51.9386, -23.4253],
  "Uberaba": [-47.9319, -19.7478],
  "Gravataí": [-50.9917, -29.9444],
  "Caruaru": [-35.9761, -8.2844],
  "Novo Hamburgo": [-51.1308, -29.6783],
  "Caucaia": [-38.6533, -3.7361],
  "Foz do Iguaçu": [-54.5858, -25.5478],
  "Petrolina": [-40.5008, -9.3986],
  "Praia Grande": [-46.4022, -24.0058],
  "Várzea Grande": [-56.1322, -15.6469],
  "São Vicente": [-46.3878, -23.9633],
  "Cariacica": [-40.4200, -20.2639],
  "Taubaté": [-45.5556, -23.0267],
  "Olinda": [-34.8556, -8.0089],
  "Americana": [-47.3331, -22.7392],
  "Sumaré": [-47.2669, -22.8217],
  "Rio Branco": [-67.8103, -9.9753],
  "Boa Vista": [-60.6753, 2.8235],
  "Palmas": [-48.3558, -10.1689],
  "Imperatriz": [-47.4919, -5.5189],
  "Divinópolis": [-44.8836, -20.1389],
  "Governador Valadares": [-41.9500, -18.8508],
  "Ipatinga": [-42.5367, -19.4686],
  "Itabuna": [-39.2803, -14.7856],
  "Parnaíba": [-41.7767, -2.9036],
  "Sobral": [-40.3481, -3.6894],
  "Mossoró": [-37.3442, -5.1878],
  "Garanhuns": [-36.4928, -8.8903],
  "Campina Grande": [-35.8811, -7.2306],
  "Juazeiro do Norte": [-39.3153, -7.2131],
  "Crato": [-39.4097, -7.2342],
  "Ilhéus": [-39.0494, -14.7889],
  "Itabira": [-43.2264, -19.6189],
  "Sete Lagoas": [-44.2467, -19.4656],
  "Patos de Minas": [-46.5181, -18.5789],
  "Varginha": [-45.4303, -21.5506],
  "Poços de Caldas": [-46.5617, -21.7878],
  "Teófilo Otoni": [-41.5050, -17.8575],
  "Barbacena": [-43.7711, -21.2261],
  "Sabará": [-43.8067, -19.8886],
  "Conselheiro Lafaiete": [-43.7861, -20.6603],
  "São João del-Rei": [-44.2617, -21.1350],
  "Lavras": [-45.0000, -21.2450],
  "Muriaé": [-42.3664, -21.1306],
  "Araguari": [-48.1878, -18.6478],
  "Passos": [-46.6094, -20.7189],
  "Patrocínio": [-46.9928, -18.9439],
  "Ituiutaba": [-49.4636, -18.9692],
  "Iturama": [-50.1961, -19.7281],
  "Frutal": [-48.9403, -20.0253],
  "Araxá": [-46.9406, -19.5933],
  "Viçosa": [-42.8822, -20.7539],
  "Cataguases": [-42.6969, -21.3894],
  "Manhuaçu": [-42.0289, -20.2578],
  "Caratinga": [-42.1389, -19.7900],
  "Três Corações": [-45.2556, -21.6947],
  "São Sebastião do Paraíso": [-46.9911, -20.9167],
  "Alfenas": [-45.9472, -21.4286],
  "Machado": [-45.9211, -21.6756],
  "Pouso Alegre": [-45.9367, -22.2300],
  "Itajubá": [-45.4525, -22.4256],
  "Três Pontas": [-45.5125, -21.3697],
  "Nova Serrana": [-44.9869, -19.8744],
  "João Monlevade": [-43.1736, -19.8128],
  "Coronel Fabriciano": [-42.6283, -19.5183],
  "Timóteo": [-42.6450, -19.5833],
  "Mariana": [-43.4158, -20.3775],
  "Ouro Preto": [-43.5036, -20.3856],
  "Congonhas": [-43.8567, -20.5000],
  "Betim": [-44.1981, -19.9678],
  "Ribeirão das Neves": [-44.0867, -19.7678],
  "Ibirité": [-44.0586, -20.0217],
  "Santa Luzia": [-43.8514, -19.7697],
  "Vespasiano": [-43.9217, -19.6922],
  "Pedro Leopoldo": [-44.0428, -19.6178],
  "Lagoa Santa": [-43.8917, -19.6261],
  "Itabirito": [-43.8017, -20.2528],
  "Nova Lima": [-43.8467, -19.9856],
};

// Function to get approximate coordinates based on state if city not found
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
      // Try to find coordinates for the city
      let coords = cityCoordinates[item.city];
      
      // If not found, use state center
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
          <div className="bg-card rounded-lg border border-border p-4 shadow-sm">
            <ComposableMap
              projection="geoMercator"
              projectionConfig={{
                scale: 850,
                center: [-54, -15],
              }}
              style={{ width: "100%", height: "auto" }}
            >
              <ZoomableGroup>
                <Geographies geography={BRAZIL_GEO_URL}>
                  {({ geographies }) =>
                    geographies.map((geo) => (
                      <Geography
                        key={geo.rsmKey}
                        geography={geo}
                        fill="hsl(var(--muted))"
                        stroke="hsl(var(--border))"
                        strokeWidth={0.5}
                        style={{
                          default: { outline: "none" },
                          hover: { fill: "hsl(var(--secondary))", outline: "none" },
                          pressed: { outline: "none" },
                        }}
                      />
                    ))
                  }
                </Geographies>
                
                {markers.map((marker, index) => (
                  <Tooltip key={index}>
                    <TooltipTrigger asChild>
                      <Marker coordinates={marker.coordinates}>
                        <circle
                          r={Math.min(4 + marker.count, 10)}
                          fill="hsl(var(--primary))"
                          stroke="hsl(var(--primary-foreground))"
                          strokeWidth={1}
                          style={{ cursor: "pointer" }}
                        />
                      </Marker>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="font-semibold">{marker.city}</p>
                      <p className="text-xs text-muted-foreground">
                        {marker.estado} • {marker.count} unidade{marker.count > 1 ? "s" : ""}
                      </p>
                    </TooltipContent>
                  </Tooltip>
                ))}
              </ZoomableGroup>
            </ComposableMap>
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
