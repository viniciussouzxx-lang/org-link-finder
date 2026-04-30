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
    [
      [-69.96, -4.28],
      [-69.99, -4.32],
      [-70.01, -4.35],
    ]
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
      [-69.6, -4.32],
      [-69.0, -4.2],
      [-68.4, -4.05],
      [-67.8, -3.95],
      [-67.2, -3.85],
      [-66.6, -3.75],
      [-66.0, -3.65],
      [-65.4, -3.5],
      [-65.0, -3.42],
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
    [
      [-64.45, -3.45],
      [-64.1, -3.6],
      [-63.75, -3.78],
      [-63.45, -3.92],
    ]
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
      [-62.8, -3.95],
      [-62.4, -3.85],
      [-62.0, -3.78],
      [-61.5, -3.6],
      [-61.0, -3.4],
      [-60.6, -3.3],
      [-60.3, -3.2],
    ]
  ),
  seg(
    "solimoes-tefe-manaus",
    "Rio Solimões",
    "Tefé",
    "Manaus",
    [-64.72, -3.36],
    [-60.02, -3.10],
    720,
    // Reversed waypoints for Manaus -> Tefé orientation in source data (Tefé -> Manaus here)
    [
      [-64.4, -3.35],
      [-64.0, -3.38],
      [-63.5, -3.42],
      [-63.0, -3.48],
      [-62.5, -3.55],
      [-62.0, -3.58],
      [-61.5, -3.52],
      [-61.0, -3.45],
      [-60.5, -3.28],
    ]
  ),

  // === Rio Amazonas (Manaus -> Belém) ===
  seg(
    "amazonas-manaus-parintins",
    "Rio Amazonas",
    "Manaus",
    "Parintins",
    [-60.02, -3.10],
    [-56.73, -2.62],
    420,
    [
      [-59.3, -3.02],
      [-58.6, -2.95],
      [-57.9, -2.80],
      [-57.3, -2.68],
    ]
  ),
  seg(
    "amazonas-parintins-santarem",
    "Rio Amazonas",
    "Parintins",
    "Santarém",
    [-56.73, -2.62],
    [-54.70, -2.44],
    285,
    [
      [-56.0, -2.58],
      [-55.4, -2.50],
    ]
  ),
  seg(
    "amazonas-santarem-porto-moz",
    "Rio Amazonas",
    "Santarém",
    "Porto de Moz",
    [-54.7081, -2.4431],
    [-52.2389, -1.7475],
    320,
    [
      [-54.3, -2.35],
      [-53.8, -2.2],
      [-53.3, -2.05],
      [-52.8, -1.9],
      [-52.45, -1.8],
    ]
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
      [-51.8, -1.7],
      [-51.3, -1.65],
      [-50.8, -1.6],
      [-50.3, -1.55],
      [-49.8, -1.52],
      [-49.3, -1.5],
      [-48.9, -1.48],
    ]
  ),
  seg(
    "amazonas-santarem-belem",
    "Rio Amazonas",
    "Santarém",
    "Belém",
    [-54.70, -2.44],
    [-48.50, -1.46],
    830,
    [
      [-53.5, -2.20],
      [-52.2, -1.95],
      [-51.0, -1.75],
      [-49.8, -1.60],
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
      [-59.5, -3.0],
      [-58.8, -2.9],
      [-58.2, -2.75],
      [-57.5, -2.65],
      [-56.73, -2.62],
      [-56.0, -2.55],
      [-55.3, -2.48],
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
      [-59.5, -3.0],
      [-58.8, -2.9],
      [-58.2, -2.75],
      [-57.5, -2.65],
      [-56.73, -2.62],
      [-56.0, -2.55],
      [-55.3, -2.48],
      [-54.7, -2.44],
      [-53.8, -2.2],
      [-53.0, -2.0],
      [-52.24, -1.75],
      [-51.3, -1.65],
      [-50.3, -1.55],
      [-49.3, -1.5],
    ]
  ),

  // === Rio Negro (Manaus -> São Gabriel da Cachoeira) ===
  seg(
    "negro-manaus-barcelos",
    "Rio Negro",
    "Manaus",
    "Barcelos",
    [-60.02, -3.10],
    [-62.92, -0.98],
    495,
    [
      [-60.3, -2.70],
      [-60.8, -2.20],
      [-61.3, -1.70],
      [-61.8, -1.40],
      [-62.3, -1.15],
    ]
  ),
  seg(
    "negro-barcelos-sao-gabriel",
    "Rio Negro",
    "Barcelos",
    "São Gabriel da Cachoeira",
    [-62.92, -0.98],
    [-67.09, -0.13],
    540,
    [
      [-63.5, -0.85],
      [-64.2, -0.65],
      [-65.0, -0.45],
      [-65.8, -0.28],
      [-66.4, -0.18],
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
      [-60.3, -2.85],
      [-60.7, -2.55],
      [-61.1, -2.25],
      [-61.5, -1.95],
      [-62.0, -1.65],
      [-62.5, -1.35],
      [-62.92, -0.97],
      [-63.6, -0.8],
      [-64.4, -0.6],
      [-65.2, -0.4],
      [-66.0, -0.25],
      [-66.6, -0.18],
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
    [
      [-63.75, -8.5],
      [-63.55, -8.2],
      [-63.35, -7.95],
      [-63.15, -7.7],
    ]
  ),
  seg(
    "madeira-humaita-manicore",
    "Rio Madeira",
    "Humaitá",
    "Manicoré",
    [-63.0208, -7.5125],
    [-61.3, -5.8089],
    320,
    [
      [-62.7, -7.2],
      [-62.4, -6.85],
      [-62.0, -6.5],
      [-61.7, -6.2],
      [-61.45, -5.95],
    ]
  ),
  seg(
    "madeira-manicore-borba",
    "Rio Madeira",
    "Manicoré",
    "Borba",
    [-61.3, -5.8089],
    [-59.5908, -4.3886],
    280,
    [
      [-61.0, -5.5],
      [-60.7, -5.2],
      [-60.4, -4.9],
      [-60.1, -4.65],
      [-59.8, -4.5],
    ]
  ),
  seg(
    "madeira-borba-manaus",
    "Rio Madeira",
    "Borba",
    "Manaus",
    [-59.5908, -4.3886],
    [-60.025, -3.1019],
    180,
    [
      [-59.65, -4.1],
      [-59.75, -3.85],
      [-59.85, -3.6],
      [-59.95, -3.35],
    ]
  ),
  seg(
    "madeira-porto-velho-manaus",
    "Rio Madeira",
    "Porto Velho",
    "Manaus",
    [-63.90, -8.76],
    [-60.02, -3.10],
    1060,
    // Reversed (source is Manaus -> Porto Velho); applied here as Porto Velho -> Manaus
    [
      [-63.7, -8.55],
      [-63.3, -8.20],
      [-62.8, -7.80],
      [-62.0, -7.20],
      [-61.3, -6.60],
      [-60.5, -5.90],
      [-60.0, -5.20],
      [-59.6, -4.40],
    ]
  ),

  // Additional Madeira direct shortcuts
  seg(
    "madeira-manaus-borba",
    "Rio Madeira",
    "Manaus",
    "Borba",
    [-60.02, -3.10],
    [-59.59, -4.39],
    190,
    [
      [-59.80, -3.50],
      [-59.70, -3.90],
      [-59.62, -4.20],
    ]
  ),
  seg(
    "madeira-borba-manicore",
    "Rio Madeira",
    "Borba",
    "Manicoré",
    [-59.59, -4.39],
    [-61.30, -5.81],
    250,
    [
      [-59.80, -4.70],
      [-60.20, -5.10],
      [-60.70, -5.50],
      [-61.00, -5.70],
    ]
  ),
  seg(
    "madeira-manaus-manicore",
    "Rio Madeira",
    "Manaus",
    "Manicoré",
    [-60.02, -3.10],
    [-61.30, -5.81],
    440,
    [
      [-59.80, -3.50],
      [-59.70, -3.90],
      [-59.62, -4.20],
      [-59.59, -4.39],
      [-59.80, -4.70],
      [-60.20, -5.10],
      [-60.70, -5.50],
      [-61.00, -5.70],
    ]
  ),
  seg(
    "madeira-manicore-humaita",
    "Rio Madeira",
    "Manicoré",
    "Humaitá",
    [-61.30, -5.81],
    [-63.02, -7.51],
    280,
    [
      [-61.60, -6.10],
      [-61.90, -6.50],
      [-62.30, -6.90],
      [-62.70, -7.20],
      [-62.90, -7.40],
    ]
  ),

  // === Rio Purus (extended) ===
  seg(
    "purus-manaus-beruri",
    "Rio Purus",
    "Manaus",
    "Beruri",
    [-60.02, -3.10],
    [-61.52, -3.90],
    180,
    [
      [-60.50, -3.40],
      [-61.00, -3.65],
      [-61.30, -3.80],
    ]
  ),
  seg(
    "purus-beruri-tapaua",
    "Rio Purus",
    "Beruri",
    "Tapauá",
    [-61.52, -3.90],
    [-63.18, -5.63],
    280,
    [
      [-61.90, -4.30],
      [-62.30, -4.80],
      [-62.70, -5.20],
      [-63.00, -5.50],
    ]
  ),
  seg(
    "purus-tapaua-labrea",
    "Rio Purus",
    "Tapauá",
    "Lábrea",
    [-63.18, -5.63],
    [-64.79, -7.26],
    280,
    [
      [-63.50, -6.00],
      [-63.90, -6.40],
      [-64.20, -6.80],
      [-64.60, -7.10],
    ]
  ),

  // === Rio Juruá (extended) ===
  seg(
    "jurua-cruzeiro-jurua",
    "Rio Juruá",
    "Cruzeiro do Sul",
    "Juruá",
    [-72.67, -7.63],
    [-66.08, -3.47],
    900,
    [
      [-71.50, -7.20],
      [-70.20, -6.50],
      [-69.00, -5.80],
      [-68.00, -5.00],
      [-67.00, -4.20],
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
      [-57.55, -5.9],
      [-57.3, -5.55],
      [-57.0, -5.2],
      [-56.7, -4.9],
      [-56.4, -4.6],
      [-56.15, -4.4],
    ]
  ),
  seg(
    "tapajos-itaituba-santarem",
    "Rio Tapajós",
    "Itaituba",
    "Santarém",
    [-55.98, -4.28],
    [-54.70, -2.44],
    330,
    // Source is Santarém -> Itaituba; applied here reversed as Itaituba -> Santarém
    [
      [-55.72, -4.05],
      [-55.40, -3.75],
      [-55.10, -3.30],
      [-54.90, -2.85],
    ]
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
      [-72.0, -7.2],
      [-71.3, -6.7],
      [-70.6, -6.2],
      [-69.9, -5.7],
      [-69.2, -5.2],
      [-68.5, -4.8],
      [-67.8, -4.4],
      [-67.0, -4.1],
      [-66.2, -3.85],
      [-65.4, -3.55],
    ]
  ),

  // === Rio Maués-Açu (Maués -> Amazonas) ===
  seg(
    "maues-maues-manaus",
    "Rio Maués-Açu",
    "Maués",
    "Manaus",
    [-57.72, -3.38],
    [-60.02, -3.10],
    280,
    [
      [-58.2, -3.30],
      [-58.8, -3.20],
      [-59.3, -3.10],
      [-59.7, -3.08],
    ]
  ),

  // === Rio Purus (Coari -> Manaus) ===
  seg(
    "purus-coari",
    "Rio Purus",
    "Coari",
    "Manaus",
    [-63.1411, -4.085],
    [-60.025, -3.1019],
    430,
    [
      [-62.7, -3.95],
      [-62.2, -3.8],
      [-61.7, -3.65],
      [-61.2, -3.5],
      [-60.7, -3.35],
      [-60.3, -3.2],
    ]
  ),

  // === Rio Tocantins ===
  seg(
    "tocantins-maraba-tucurui",
    "Rio Tocantins",
    "Marabá",
    "Tucuruí",
    [-49.1175, -5.3686],
    [-49.6722, -3.7656],
    230,
    [
      [-49.2, -5.05],
      [-49.3, -4.7],
      [-49.45, -4.35],
      [-49.55, -4.05],
    ]
  ),
  seg(
    "tocantins-tucurui-belem",
    "Rio Tocantins",
    "Tucuruí",
    "Belém",
    [-49.6722, -3.7656],
    [-48.5044, -1.4558],
    340,
    [
      [-49.55, -3.45],
      [-49.4, -3.1],
      [-49.2, -2.75],
      [-49.0, -2.4],
      [-48.85, -2.05],
      [-48.7, -1.75],
    ]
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
    [
      [-52.18, -2.95],
      [-52.2, -2.7],
      [-52.22, -2.45],
      [-52.24, -2.2],
      [-52.24, -1.95],
    ]
  ),
];

// Cities that are reachable ONLY by river (no road connection).
export const RIVER_ONLY_CITIES: string[] = [
  "Tefé",
  "Coari",
  "Maués",
  "Manicoré",
  "Barcelos",
  "São Gabriel da Cachoeira",
  "Tabatinga",
  "Benjamin Constant",
  "Jacareacanga",
  "Porto de Moz",
  "Beruri",
  "Tapauá",
  "Lábrea",
  "Novo Aripuanã",
  "Apuí",
  "Humaitá",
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
  "Borba",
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

/**
 * Find a 2-hop river route between two cities via an intermediate node.
 * Returns the chain of segments (already orientable from `cityA`) with the
 * smallest total distance, or null if none exists.
 */
export function findTwoHopRiverRoute(
  cityA: string,
  cityB: string
): RiverSegment[] | null {
  const firstHops = RIVER_SEGMENTS.filter(
    (s) => s.fromCity === cityA || s.toCity === cityA
  );

  let best: { segs: RiverSegment[]; dist: number } | null = null;

  for (const s1 of firstHops) {
    const mid = s1.fromCity === cityA ? s1.toCity : s1.fromCity;
    if (mid === cityB) continue;
    const s2 = RIVER_SEGMENTS.find(
      (s) =>
        s.id !== s1.id &&
        ((s.fromCity === mid && s.toCity === cityB) ||
          (s.toCity === mid && s.fromCity === cityB))
    );
    if (!s2) continue;
    const dist = s1.distanceKm + s2.distanceKm;
    if (!best || dist < best.dist) {
      best = { segs: [s1, s2], dist };
    }
  }

  return best?.segs ?? null;
}
