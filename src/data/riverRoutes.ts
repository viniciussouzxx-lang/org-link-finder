// River navigation data for the Brazilian Amazon basin and Northern rivers.
// Coordinates are [lng, lat] to match cityCoordinates in brazilMapData.
// Distances are approximate fluvial (river) distances in km.
// Average boat speed assumed: 15 km/h.

export interface RiverSegment {
  id: string;
  river: string;
  fromCity: string;
  toCity: string;
  fromCoords: [number, number]; // [lng, lat]
  toCoords: [number, number]; // [lng, lat]
  distanceKm: number;
  durationHours: number; // distanceKm / 15
  waypoints: [number, number][]; // intermediate [lng, lat] points to draw the river path
}

const BOAT_SPEED_KMH = 15;

const seg = (
  id: string,
  river: string,
  fromCity: string,
  toCity: string,
  fromCoords: [number, number],
  toCoords: [number, number],
  distanceKm: number,
  waypoints: [number, number][] = []
): RiverSegment => ({
  id,
  river,
  fromCity,
  toCity,
  fromCoords,
  toCoords,
  distanceKm,
  durationHours: +(distanceKm / BOAT_SPEED_KMH).toFixed(2),
  waypoints,
});

export const RIVER_SEGMENTS: RiverSegment[] = [
  // === Rio Solimões (Tabatinga -> Manaus) ===
  seg(
    "solimoes-tabatinga-benjamin",
    "Rio Solimões",
    "Tabatinga",
    "Benjamin Constant",
    [-69.9389, -4.2528],
    [-70.0319, -4.3756],
    25,
    [[-69.985, -4.31]]
  ),
  seg(
    "solimoes-benjamin-tefe",
    "Rio Solimões",
    "Benjamin Constant",
    "Tefé",
    [-70.0319, -4.3756],
    [-64.7211, -3.3544],
    1050,
    [
      [-68.5, -4.1],
      [-66.8, -3.7],
      [-65.5, -3.5],
    ]
  ),
  seg(
    "solimoes-tefe-coari",
    "Rio Solimões",
    "Tefé",
    "Coari",
    [-64.7211, -3.3544],
    [-63.1411, -4.085],
    365,
    [[-63.9, -3.7]]
  ),
  seg(
    "solimoes-coari-manaus",
    "Rio Solimões",
    "Coari",
    "Manaus",
    [-63.1411, -4.085],
    [-60.025, -3.1019],
    420,
    [
      [-62.0, -3.8],
      [-60.9, -3.4],
    ]
  ),
  seg(
    "solimoes-tefe-manaus",
    "Rio Solimões",
    "Tefé",
    "Manaus",
    [-64.7211, -3.3544],
    [-60.025, -3.1019],
    720,
    [
      [-63.5, -3.5],
      [-62.0, -3.4],
      [-60.9, -3.2],
    ]
  ),

  // === Rio Amazonas (Manaus -> Belém) ===
  seg(
    "amazonas-manaus-parintins",
    "Rio Amazonas",
    "Manaus",
    "Parintins",
    [-60.025, -3.1019],
    [-56.7356, -2.6283],
    420,
    [
      [-59.0, -3.0],
      [-58.0, -2.8],
    ]
  ),
  seg(
    "amazonas-parintins-santarem",
    "Rio Amazonas",
    "Parintins",
    "Santarém",
    [-56.7356, -2.6283],
    [-54.7081, -2.4431],
    285,
    [[-55.7, -2.5]]
  ),
  seg(
    "amazonas-santarem-porto-moz",
    "Rio Amazonas",
    "Santarém",
    "Porto de Moz",
    [-54.7081, -2.4431],
    [-52.2389, -1.7475],
    320,
    [[-53.5, -2.0]]
  ),
  seg(
    "amazonas-porto-moz-belem",
    "Rio Amazonas",
    "Porto de Moz",
    "Belém",
    [-52.2389, -1.7475],
    [-48.5044, -1.4558],
    520,
    [
      [-50.8, -1.6],
      [-49.5, -1.5],
    ]
  ),
  seg(
    "amazonas-santarem-belem",
    "Rio Amazonas",
    "Santarém",
    "Belém",
    [-54.7081, -2.4431],
    [-48.5044, -1.4558],
    830,
    [
      [-52.5, -2.0],
      [-50.0, -1.6],
    ]
  ),
  seg(
    "amazonas-manaus-santarem",
    "Rio Amazonas",
    "Manaus",
    "Santarém",
    [-60.025, -3.1019],
    [-54.7081, -2.4431],
    705,
    [
      [-58.5, -2.9],
      [-56.5, -2.6],
    ]
  ),
  seg(
    "amazonas-manaus-belem",
    "Rio Amazonas",
    "Manaus",
    "Belém",
    [-60.025, -3.1019],
    [-48.5044, -1.4558],
    1535,
    [
      [-57.5, -2.7],
      [-54.7, -2.4],
      [-50.5, -1.7],
    ]
  ),

  // === Rio Negro (Manaus -> São Gabriel da Cachoeira) ===
  seg(
    "negro-manaus-barcelos",
    "Rio Negro",
    "Manaus",
    "Barcelos",
    [-60.025, -3.1019],
    [-62.9239, -0.9744],
    495,
    [
      [-61.0, -2.4],
      [-62.0, -1.5],
    ]
  ),
  seg(
    "negro-barcelos-sao-gabriel",
    "Rio Negro",
    "Barcelos",
    "São Gabriel da Cachoeira",
    [-62.9239, -0.9744],
    [-66.985, -0.1303],
    540,
    [
      [-64.5, -0.6],
      [-65.8, -0.3],
    ]
  ),
  seg(
    "negro-manaus-sao-gabriel",
    "Rio Negro",
    "Manaus",
    "São Gabriel da Cachoeira",
    [-60.025, -3.1019],
    [-66.985, -0.1303],
    855,
    [
      [-61.5, -2.0],
      [-63.0, -1.0],
      [-65.5, -0.3],
    ]
  ),

  // === Rio Madeira (Porto Velho -> Manaus) ===
  seg(
    "madeira-porto-velho-humaita",
    "Rio Madeira",
    "Porto Velho",
    "Humaitá",
    [-63.9039, -8.7619],
    [-63.0208, -7.5125],
    210,
    [[-63.5, -8.2]]
  ),
  seg(
    "madeira-humaita-manicore",
    "Rio Madeira",
    "Humaitá",
    "Manicoré",
    [-63.0208, -7.5125],
    [-61.3000, -5.8089],
    320,
    [[-62.2, -6.7]]
  ),
  seg(
    "madeira-manicore-borba",
    "Rio Madeira",
    "Manicoré",
    "Borba",
    [-61.3000, -5.8089],
    [-59.5908, -4.3886],
    280,
    [[-60.4, -5.1]]
  ),
  seg(
    "madeira-borba-manaus",
    "Rio Madeira",
    "Borba",
    "Manaus",
    [-59.5908, -4.3886],
    [-60.025, -3.1019],
    180,
    [[-59.8, -3.8]]
  ),
  seg(
    "madeira-porto-velho-manaus",
    "Rio Madeira",
    "Porto Velho",
    "Manaus",
    [-63.9039, -8.7619],
    [-60.025, -3.1019],
    1060,
    [
      [-63.0, -7.5],
      [-61.3, -5.8],
      [-59.6, -4.4],
    ]
  ),

  // === Rio Tapajós (Itaituba -> Santarém / Jacareacanga) ===
  seg(
    "tapajos-jacareacanga-itaituba",
    "Rio Tapajós",
    "Jacareacanga",
    "Itaituba",
    [-57.7522, -6.2225],
    [-55.9836, -4.2761],
    420,
    [
      [-57.0, -5.4],
      [-56.4, -4.7],
    ]
  ),
  seg(
    "tapajos-itaituba-santarem",
    "Rio Tapajós",
    "Itaituba",
    "Santarém",
    [-55.9836, -4.2761],
    [-54.7081, -2.4431],
    330,
    [[-55.3, -3.4]]
  ),

  // === Rio Juruá (Cruzeiro do Sul -> Solimões) ===
  seg(
    "jurua-cruzeiro-tefe",
    "Rio Juruá",
    "Cruzeiro do Sul",
    "Tefé",
    [-72.6691, -7.6275],
    [-64.7211, -3.3544],
    1450,
    [
      [-71.0, -6.5],
      [-68.5, -5.0],
      [-66.0, -4.0],
    ]
  ),

  // === Rio Maués-Açu (Maués -> Amazonas) ===
  seg(
    "maues-maues-parintins",
    "Rio Maués-Açu",
    "Maués",
    "Parintins",
    [-57.7194, -3.3839],
    [-56.7356, -2.6283],
    160,
    [[-57.2, -3.0]]
  ),

  // === Rio Purus (Lábrea/region -> Solimões) ===
  seg(
    "purus-coari",
    "Rio Purus",
    "Coari",
    "Manaus",
    [-63.1411, -4.085],
    [-60.025, -3.1019],
    430,
    [[-61.5, -3.6]]
  ),

  // === Rio Tocantins (Tucuruí <-> Marabá <-> Belém via Pará waterways) ===
  seg(
    "tocantins-maraba-tucurui",
    "Rio Tocantins",
    "Marabá",
    "Tucuruí",
    [-49.1175, -5.3686],
    [-49.6722, -3.7656],
    230,
    [[-49.4, -4.6]]
  ),
  seg(
    "tocantins-tucurui-belem",
    "Rio Tocantins",
    "Tucuruí",
    "Belém",
    [-49.6722, -3.7656],
    [-48.5044, -1.4558],
    340,
    [[-49.0, -2.6]]
  ),

  // === Rio Xingu (Altamira -> Porto de Moz -> Amazonas) ===
  seg(
    "xingu-altamira-porto-moz",
    "Rio Xingu",
    "Altamira",
    "Porto de Moz",
    [-52.2069, -3.2025],
    [-52.2389, -1.7475],
    280,
    [[-52.2, -2.5]]
  ),
];

// Cities that are reachable ONLY by river (no road connection).
export const RIVER_ONLY_CITIES: string[] = [
  "Tefé",
  "Coari",
  "Maués",
  "Borba",
  "Manicoré",
  "Barcelos",
  "São Gabriel da Cachoeira",
  "Tabatinga",
  "Benjamin Constant",
  "Jacareacanga",
  "Porto de Moz",
];

// Cities that are reachable BOTH by river AND by road (river hubs).
export const RIVER_HUB_CITIES: string[] = [
  "Manaus",
  "Santarém",
  "Belém",
  "Porto Velho",
  "Parintins",
  "Itaituba",
  "Marabá",
  "Altamira",
  "Tucuruí",
  "Cruzeiro do Sul",
  "Humaitá",
];

export function isRiverOnlyCity(city: string): boolean {
  return RIVER_ONLY_CITIES.includes(city);
}

export function isRiverHubCity(city: string): boolean {
  return RIVER_HUB_CITIES.includes(city);
}

export function hasRoadAccess(city: string): boolean {
  return !isRiverOnlyCity(city);
}

/**
 * Find a direct river segment between two cities (either direction).
 */
export function findDirectRiverSegment(
  cityA: string,
  cityB: string
): RiverSegment | null {
  return (
    RIVER_SEGMENTS.find(
      (s) =>
        (s.fromCity === cityA && s.toCity === cityB) ||
        (s.fromCity === cityB && s.toCity === cityA)
    ) ?? null
  );
}

/**
 * Build an oriented copy of a segment (waypoints + endpoints) flowing from -> to.
 */
export function orientSegment(
  segment: RiverSegment,
  fromCity: string
): {
  river: string;
  fromCity: string;
  toCity: string;
  fromCoords: [number, number];
  toCoords: [number, number];
  pathCoords: [number, number][]; // [lng, lat], includes endpoints
  distanceKm: number;
  durationHours: number;
} {
  const forward = segment.fromCity === fromCity;
  const fromCoords = forward ? segment.fromCoords : segment.toCoords;
  const toCoords = forward ? segment.toCoords : segment.fromCoords;
  const wp = forward ? segment.waypoints : [...segment.waypoints].reverse();
  return {
    river: segment.river,
    fromCity: forward ? segment.fromCity : segment.toCity,
    toCity: forward ? segment.toCity : segment.fromCity,
    fromCoords,
    toCoords,
    pathCoords: [fromCoords, ...wp, toCoords],
    distanceKm: segment.distanceKm,
    durationHours: segment.durationHours,
  };
}

/**
 * For a river-only city, find the closest river hub city (by direct segment first, else by graph distance).
 * Returns the hub city name and the chain of segments to reach it.
 */
export function findNearestRiverHub(city: string): {
  hub: string;
  segments: RiverSegment[];
} | null {
  if (!isRiverOnlyCity(city)) return null;

  // Simple BFS over river segments to find nearest hub.
  const visited = new Set<string>([city]);
  const queue: { node: string; path: RiverSegment[] }[] = [
    { node: city, path: [] },
  ];

  while (queue.length) {
    const { node, path } = queue.shift()!;
    if (node !== city && isRiverHubCity(node)) {
      return { hub: node, segments: path };
    }
    for (const s of RIVER_SEGMENTS) {
      let next: string | null = null;
      if (s.fromCity === node) next = s.toCity;
      else if (s.toCity === node) next = s.fromCity;
      if (!next || visited.has(next)) continue;
      visited.add(next);
      queue.push({ node: next, path: [...path, s] });
    }
  }
  return null;
}
