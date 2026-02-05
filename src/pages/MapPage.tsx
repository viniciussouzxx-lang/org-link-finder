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
// City coordinates mapping - comprehensive list for all units
const cityCoordinates: Record<string, [number, number]> = {
  // AC
  "Cruzeiro do Sul": [-72.6756, -7.6306],
  "Rio Branco": [-67.8103, -9.9753],
  // AL
  "Arapiraca": [-36.6611, -9.7525],
  "Maceió": [-35.7350, -9.6658],
  "Palmeira dos Índios": [-36.6275, -9.4056],
  // AM
  "Coari": [-63.1411, -4.0850],
  "Itacoatiara": [-58.4442, -3.1428],
  "Manacapuru": [-60.6206, -3.2997],
  "Manaus": [-60.0217, -3.1190],
  "Manicoré": [-61.3003, -5.8092],
  "Maués": [-57.7186, -3.3839],
  "Parintins": [-56.7358, -2.6286],
  "Tefé": [-64.7108, -3.3539],
  // AP
  "Macapá": [-51.0669, 0.0349],
  "Santana": [-51.1725, -0.0583],
  // BA
  "Alagoinhas": [-38.4194, -12.1356],
  "Barreiras": [-44.9900, -12.1528],
  "Bom Jesus da Lapa": [-43.4178, -13.2550],
  "Brumado": [-41.6653, -14.2036],
  "Euclides da Cunha": [-38.9589, -10.5078],
  "Eunápolis": [-39.5803, -16.3775],
  "Feira de Santana": [-38.9667, -12.2667],
  "Ilhéus": [-39.0494, -14.7889],
  "Irecê": [-41.8558, -11.3033],
  "Itaberaba": [-40.3069, -12.5275],
  "Itabuna": [-39.2803, -14.7856],
  "Itapetinga": [-40.2478, -15.2489],
  "Jacobina": [-40.5178, -11.1811],
  "Jequié": [-40.0836, -13.8578],
  "Juazeiro": [-40.5003, -9.4133],
  "Luis Eduardo Magalhães": [-45.7978, -12.0958],
  "Paulo Afonso": [-38.2139, -9.4006],
  "Salvador": [-38.5108, -12.9714],
  "Santo Antônio de Jesus": [-39.2614, -12.9689],
  "Senhor do Bonfim": [-40.1894, -10.4614],
  "Serrinha": [-39.0078, -11.6644],
  "Teixeira de Freitas": [-39.7419, -17.5392],
  "Valença": [-39.0711, -13.3703],
  "Vitória da Conquista": [-40.8392, -14.8619],
  // CE
  "Aquiraz": [-38.3875, -3.9011],
  "Aracati": [-37.7697, -4.5617],
  "Camocim": [-40.8419, -2.9022],
  "Canindé": [-39.3117, -4.3589],
  "Caucaia": [-38.6531, -3.7361],
  "Crateús": [-40.6778, -5.1783],
  "Crato": [-39.4097, -7.2342],
  "Fortaleza": [-38.5267, -3.7172],
  "Fortaleza - AVP": [-38.5267, -3.7172],
  "Fortaleza - UNG": [-38.5367, -3.7272],
  "Horizonte": [-38.4881, -4.0992],
  "Iguatu": [-39.2986, -6.3594],
  "Itapipoca": [-39.5783, -3.4944],
  "Juazeiro do Norte": [-39.3153, -7.2131],
  "Maracanaú": [-38.6256, -3.8769],
  "Maranguape": [-38.6831, -3.8917],
  "Quixadá": [-39.0153, -4.9711],
  "Russas": [-37.9756, -4.9406],
  "Sobral": [-40.3481, -3.6894],
  "Tauá": [-40.2928, -6.0028],
  "Tianguá": [-40.9922, -3.7294],
  // DF
  "Gama": [-48.0606, -16.0167],
  "Taguatinga": [-48.0567, -15.8356],
  // ES
  "Cachoeiro de Itapemirim": [-41.1128, -20.8489],
  "Linhares": [-40.0722, -19.3911],
  "São Mateus": [-39.8589, -18.7156],
  "Vila Velha": [-40.2922, -20.3297],
  "Vitória": [-40.3378, -20.3155],
  // GO
  "Anápolis": [-48.9528, -16.3281],
  "Goianésia": [-49.1178, -15.3119],
  "Goiânia": [-49.2539, -16.6869],
  // MA
  "Açailândia": [-47.5006, -4.9472],
  "Bacabal": [-44.7828, -4.2244],
  "Balsas": [-46.0356, -7.5325],
  "Barra do Corda": [-45.2428, -5.5056],
  "Barreirinhas": [-42.8256, -2.7578],
  "Buriticupu": [-46.4408, -4.3250],
  "Caxias": [-43.3561, -4.8589],
  "Chapadinha": [-43.3542, -3.7417],
  "Codó": [-43.8856, -4.4556],
  "Grajaú": [-46.1378, -5.8194],
  "Imperatriz": [-47.4919, -5.5189],
  "Penalva": [-45.1744, -3.2781],
  "Pinheiro": [-45.0822, -2.5217],
  "Presidente Dutra": [-44.4903, -5.2897],
  "Santa Inês": [-45.3803, -3.6667],
  "São Luis": [-44.2825, -2.5297],
  "São Luís": [-44.2825, -2.5297],
  // MG
  "Barbacena": [-43.7733, -21.2256],
  "Belo Horizonte": [-43.9378, -19.9167],
  "Divinópolis": [-44.8836, -20.1389],
  "Governador Valadares": [-41.9500, -18.8508],
  "Ipatinga": [-42.5367, -19.4686],
  "Itabira": [-43.2269, -19.6192],
  "Itajubá": [-45.4525, -22.4256],
  "Ituiutaba": [-49.4639, -18.9689],
  "Muriaé": [-42.3656, -21.1306],
  "Pará de Minas": [-44.6078, -19.8608],
  "Paracatu": [-46.8711, -17.2222],
  "Patos de Minas": [-46.5181, -18.5789],
  "Pouso Alegre": [-45.9367, -22.2300],
  "Sete Lagoas": [-44.2467, -19.4656],
  "Teófilo Otoni": [-41.5050, -17.8575],
  "Ubá": [-42.9428, -21.1200],
  "Uberaba": [-47.9319, -19.7478],
  "Unaí": [-46.9022, -16.3594],
  "Varginha": [-45.4303, -21.5506],
  "Viçosa": [-42.8822, -20.7539],
  // MS
  "Campo Grande": [-54.6164, -20.4697],
  "Corumbá": [-57.6533, -19.0089],
  "Dourados": [-54.8056, -22.2231],
  "Três Lagoas": [-51.6786, -20.7511],
  // MT
  "Cáceres": [-57.6833, -16.0706],
  "Cuiabá": [-56.0967, -15.5989],
  "Lucas do Rio Verde": [-55.9106, -13.0500],
  "Primavera do Leste": [-54.2961, -15.5600],
  "Rondonópolis": [-54.6356, -16.4711],
  "Tangará da Serra": [-57.4978, -14.6228],
  // PA
  "Abaetetuba": [-48.8786, -1.7181],
  "Altamira": [-52.2100, -3.2017],
  "Ananindeua": [-48.3722, -1.3656],
  "Barcarena": [-48.6208, -1.5058],
  "Belém": [-48.4902, -1.4558],
  "Bragança": [-46.7656, -1.0536],
  "Breves": [-50.4806, -1.6822],
  "Capanema": [-47.1808, -1.1958],
  "Castanhal": [-47.9261, -1.2939],
  "Marabá": [-49.1178, -5.3686],
  "Marituba": [-48.3419, -1.3606],
  "Paragominas": [-47.3528, -2.9628],
  "Parauapebas": [-49.9036, -6.0678],
  "Redenção": [-50.0314, -8.0286],
  "Santarém": [-54.7081, -2.4431],
  "Tucuruí": [-49.6725, -3.7661],
  // PB
  "Campina Grande": [-35.8811, -7.2306],
  "Cajazeiras": [-38.5575, -6.8903],
  "João Pessoa": [-34.8631, -7.1195],
  "Patos": [-37.2747, -7.0175],
  "Sousa": [-38.2286, -6.7594],
  // PE
  "Caruaru": [-35.9761, -8.2844],
  "Garanhuns": [-36.4928, -8.8906],
  "Petrolina": [-40.5008, -9.3986],
  "Recife": [-34.8811, -8.0476],
  "Serra Talhada": [-38.2956, -7.9856],
  "Vitória de Santo Antão": [-35.2914, -8.1178],
  // PI
  "Floriano": [-43.0233, -6.7669],
  "Parnaíba": [-41.7767, -2.9050],
  "Picos": [-41.4669, -7.0769],
  "Piripiri": [-41.7769, -4.2736],
  "Teresina": [-42.8019, -5.0920],
  // PR
  "Cascavel": [-53.4581, -24.9578],
  "Curitiba": [-49.2731, -25.4284],
  "Foz do Iguaçu": [-54.5858, -25.5478],
  "Guarapuava": [-51.4581, -25.3903],
  "Londrina": [-51.1628, -23.3045],
  "Maringá": [-51.9386, -23.4253],
  "Paranaguá": [-48.5097, -25.5161],
  "Ponta Grossa": [-50.1628, -25.0950],
  "Umuarama": [-53.3206, -23.7656],
  // RJ
  "Campos dos Goytacazes": [-41.3269, -21.7528],
  "Duque de Caxias": [-43.3117, -22.7858],
  "Macaé": [-41.7869, -22.3708],
  "Niterói": [-43.1036, -22.8831],
  "Nova Friburgo": [-42.5311, -22.2819],
  "Nova Iguaçu": [-43.4511, -22.7592],
  "Petrópolis": [-43.1789, -22.5047],
  "Rio de Janeiro": [-43.1729, -22.9068],
  "São Gonçalo": [-43.0536, -22.8269],
  "Volta Redonda": [-44.1042, -22.5231],
  // RN
  "Caicó": [-37.0978, -6.4583],
  "Mossoró": [-37.3442, -5.1878],
  "Natal": [-35.2094, -5.7945],
  "Parnamirim": [-35.2628, -5.9156],
  // RO
  "Ji-Paraná": [-61.9517, -10.8853],
  "Porto Velho": [-63.9004, -8.7612],
  // RR
  "Boa Vista": [-60.6753, 2.8235],
  // RS
  "Bagé": [-54.1069, -31.3311],
  "Caxias do Sul": [-51.1792, -29.1683],
  "Passo Fundo": [-52.4067, -28.2622],
  "Pelotas": [-52.3425, -31.7719],
  "Porto Alegre": [-51.2177, -30.0346],
  "Rio Grande": [-52.0986, -32.0350],
  "Santa Cruz do Sul": [-52.4258, -29.7175],
  "Santa Maria": [-53.8069, -29.6842],
  "Uruguaiana": [-57.0853, -29.7547],
  // SC
  "Blumenau": [-49.0661, -26.9194],
  "Chapecó": [-52.6158, -27.1006],
  "Criciúma": [-49.3697, -28.6775],
  "Florianópolis": [-48.5482, -27.5954],
  "Itajaí": [-48.6617, -26.9078],
  "Jaraguá do Sul": [-49.0672, -26.4858],
  "Joinville": [-48.8456, -26.3044],
  "Lages": [-50.3264, -27.8161],
  // SE
  "Aracaju": [-37.0714, -10.9472],
  "Itabaiana": [-37.4253, -10.6850],
  "Lagarto": [-37.6519, -10.9183],
  // SP
  "Bauru": [-49.0606, -22.3147],
  "Campinas": [-47.0608, -22.9099],
  "Franca": [-47.4006, -20.5386],
  "Guarulhos": [-46.5333, -23.4628],
  "Jundiaí": [-46.8842, -23.1861],
  "Piracicaba": [-47.6492, -22.7253],
  "Presidente Prudente": [-51.3889, -22.1256],
  "Ribeirão Preto": [-47.8103, -21.1767],
  "Santos": [-46.3289, -23.9608],
  "São José do Rio Preto": [-49.3794, -20.8197],
  "São José dos Campos": [-45.8869, -23.1789],
  "São Paulo": [-46.6333, -23.5505],
  "Sorocaba": [-47.4581, -23.5015],
  "Taubaté": [-45.5556, -23.0256],
  "Uberlândia": [-48.2772, -18.9186],
  // TO
  "Araguaína": [-48.2072, -7.1911],
  "Gurupi": [-49.0686, -11.7294],
  "Palmas": [-48.3558, -10.1689],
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
