// Smart routing engine: tries road, river, hybrid, then straight-line fallback.
// Coordinates use [lng, lat] to match cityCoordinates / Leaflet expectations
// will convert to [lat, lng] when needed.

import { cityCoordinates } from "@/data/brazilMapData";
import {
  RIVER_SEGMENTS,
  findDirectRiverSegment,
  findNearestRiverHub,
  findTwoHopRiverRoute,
  hasRoadAccess,
  isRiverHubCity,
  isRiverOnlyCity,
  orientSegment,
  type RiverSegment,
} from "@/data/riverRoutes";

const ORS_API_KEY = (import.meta as any).env?.VITE_ORS_API_KEY as
  | string
  | undefined;

const ROAD_AVG_SPEED_KMH = 70; // for fallback duration estimates if API gives none

export type RouteSegmentType = "road" | "river" | "straight";

export interface RouteSegment {
  type: RouteSegmentType;
  fromCity: string;
  toCity: string;
  fromCoords: [number, number]; // [lng, lat]
  toCoords: [number, number]; // [lng, lat]
  pathCoords: [number, number][]; // [lng, lat] polyline including endpoints
  distanceKm: number;
  durationMinutes: number;
  river?: string;
  isStraightLine?: boolean;
}

export interface RouteResult {
  type: "road" | "river" | "hybrid" | "straight";
  totalDistanceKm: number;
  totalDurationMinutes: number;
  segments: RouteSegment[];
  warning?: string;
}

// ---------- helpers ----------

function fetchWithTimeout(
  url: string,
  options: RequestInit = {},
  timeoutMs = 8000
): Promise<Response> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  return fetch(url, { ...options, signal: controller.signal }).finally(() =>
    clearTimeout(id)
  );
}

function haversineKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.asin(Math.sqrt(a));
}

function getCityCoords(city: string): [number, number] | null {
  const c = cityCoordinates[city];
  return c ? [c[0], c[1]] : null;
}

// ---------- road providers ----------

async function tryOSRMRoad(
  from: [number, number],
  to: [number, number],
  endpoint: string
): Promise<{
  pathCoords: [number, number][];
  distanceKm: number;
  durationMinutes: number;
} | null> {
  const url = `${endpoint}/${from[0]},${from[1]};${to[0]},${to[1]}?overview=full&geometries=geojson`;
  try {
    const res = await fetchWithTimeout(url, {}, 10000);
    const data = await res.json();
    if (data.code === "Ok" && data.routes?.length) {
      const route = data.routes[0];
      const pathCoords: [number, number][] = route.geometry.coordinates.map(
        (c: [number, number]) => [c[0], c[1]]
      );
      return {
        pathCoords,
        distanceKm: route.distance / 1000,
        durationMinutes: route.duration / 60,
      };
    }
  } catch {
    // ignore
  }
  return null;
}

async function tryORSRoad(
  from: [number, number],
  to: [number, number],
  profile: "driving-hgv" | "driving-car"
): Promise<{
  pathCoords: [number, number][];
  distanceKm: number;
  durationMinutes: number;
} | null> {
  if (!ORS_API_KEY) return null;
  try {
    const res = await fetchWithTimeout(
      `https://api.openrouteservice.org/v2/directions/${profile}/geojson`,
      {
        method: "POST",
        headers: {
          Authorization: ORS_API_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          coordinates: [from, to],
        }),
      },
      10000
    );
    const data = await res.json();
    const feature = data?.features?.[0];
    if (!feature) return null;
    const pathCoords: [number, number][] = feature.geometry.coordinates.map(
      (c: [number, number]) => [c[0], c[1]]
    );
    const summary = feature.properties?.summary;
    return {
      pathCoords,
      distanceKm: (summary?.distance ?? 0) / 1000,
      durationMinutes: (summary?.duration ?? 0) / 60,
    };
  } catch {
    return null;
  }
}

async function calculateRoadSegment(
  fromCity: string,
  toCity: string
): Promise<RouteSegment | null> {
  const from = getCityCoords(fromCity);
  const to = getCityCoords(toCity);
  if (!from || !to) return null;

  // Cascade: OSRM public -> OSRM alt -> ORS HGV -> ORS car -> Haversine estimate
  let r =
    (await tryOSRMRoad(from, to, "https://router.project-osrm.org/route/v1/driving")) ||
    (await tryOSRMRoad(
      from,
      to,
      "https://routing.openstreetmap.de/routed-car/route/v1/driving"
    )) ||
    (await tryORSRoad(from, to, "driving-hgv")) ||
    (await tryORSRoad(from, to, "driving-car"));

  if (!r) {
    // Final fallback: estimated road via Haversine * 1.4 tortuosity factor
    const straightKm = haversineKm(from[1], from[0], to[1], to[0]);
    const distanceKm = straightKm * 1.4;
    return {
      type: "road",
      fromCity,
      toCity,
      fromCoords: from,
      toCoords: to,
      pathCoords: [from, to],
      distanceKm,
      durationMinutes: (distanceKm / ROAD_AVG_SPEED_KMH) * 60,
      isStraightLine: true,
    };
  }

  return {
    type: "road",
    fromCity,
    toCity,
    fromCoords: from,
    toCoords: to,
    pathCoords: r.pathCoords,
    distanceKm: r.distanceKm,
    durationMinutes: r.durationMinutes || (r.distanceKm / ROAD_AVG_SPEED_KMH) * 60,
  };
}

// ---------- river ----------

function riverSegmentToRouteSegment(
  segment: RiverSegment,
  fromCity: string
): RouteSegment {
  const oriented = orientSegment(segment, fromCity);
  return {
    type: "river",
    river: oriented.river,
    fromCity: oriented.fromCity,
    toCity: oriented.toCity,
    fromCoords: oriented.fromCoords,
    toCoords: oriented.toCoords,
    pathCoords: oriented.pathCoords,
    distanceKm: oriented.distanceKm,
    durationMinutes: oriented.durationHours * 60,
  };
}

function buildRiverChain(
  segments: RiverSegment[],
  startCity: string
): RouteSegment[] {
  const out: RouteSegment[] = [];
  let cursor = startCity;
  for (const s of segments) {
    const rs = riverSegmentToRouteSegment(s, cursor);
    out.push(rs);
    cursor = rs.toCity;
  }
  return out;
}

// ---------- straight line ----------

function buildStraightSegment(
  fromCity: string,
  toCity: string
): RouteSegment | null {
  const from = getCityCoords(fromCity);
  const to = getCityCoords(toCity);
  if (!from || !to) return null;
  const distanceKm = haversineKm(from[1], from[0], to[1], to[0]);
  return {
    type: "straight",
    fromCity,
    toCity,
    fromCoords: from,
    toCoords: to,
    pathCoords: [from, to],
    distanceKm,
    durationMinutes: 0,
    isStraightLine: true,
  };
}

// ---------- main ----------

function summarize(
  segments: RouteSegment[]
): { totalDistanceKm: number; totalDurationMinutes: number } {
  return segments.reduce(
    (acc, s) => ({
      totalDistanceKm: acc.totalDistanceKm + s.distanceKm,
      totalDurationMinutes: acc.totalDurationMinutes + s.durationMinutes,
    }),
    { totalDistanceKm: 0, totalDurationMinutes: 0 }
  );
}

/**
 * Try to compute the smartest route between two Brazilian cities.
 * Cascade: road -> direct river -> hybrid (road + river) -> straight line.
 */
export async function calculateSmartRoute(
  originCity: string,
  destCity: string
): Promise<RouteResult> {
  // 1) Pure road if both cities have road access
  if (hasRoadAccess(originCity) && hasRoadAccess(destCity)) {
    const road = await calculateRoadSegment(originCity, destCity);
    if (road) {
      const sum = summarize([road]);
      return {
        type: "road",
        segments: [road],
        ...sum,
      };
    }
  }

  // 2) Direct river segment
  const direct = findDirectRiverSegment(originCity, destCity);
  if (direct) {
    const seg = riverSegmentToRouteSegment(direct, originCity);
    const sum = summarize([seg]);
    return {
      type: "river",
      segments: [seg],
      ...sum,
    };
  }

  // 2b) Two-hop river route via an intermediate node
  const twoHop = findTwoHopRiverRoute(originCity, destCity);
  if (twoHop) {
    const segs = buildRiverChain(twoHop, originCity);
    const sum = summarize(segs);
    return {
      type: "river",
      segments: segs,
      ...sum,
    };
  }

  // 3) Hybrid (road + river) — when one or both endpoints are river-only
  // Try: origin road -> hub -> river -> dest, OR origin river -> hub -> road -> dest.
  const hybridCandidates: RouteSegment[][] = [];

  // Case A: origin is river-only, dest has road access
  if (isRiverOnlyCity(originCity) && hasRoadAccess(destCity)) {
    const nearest = findNearestRiverHub(originCity);
    if (nearest) {
      const riverChain = buildRiverChain(nearest.segments, originCity);
      const lastHub = riverChain[riverChain.length - 1]?.toCity ?? nearest.hub;
      const road = await calculateRoadSegment(lastHub, destCity);
      if (road) hybridCandidates.push([...riverChain, road]);
    }
  }

  // Case B: dest is river-only, origin has road access
  if (isRiverOnlyCity(destCity) && hasRoadAccess(originCity)) {
    const nearest = findNearestRiverHub(destCity);
    if (nearest) {
      // road from origin -> hub, then river hub -> dest (reverse the chain)
      const road = await calculateRoadSegment(originCity, nearest.hub);
      if (road) {
        const riverChainFromHub: RouteSegment[] = [];
        let cursor = nearest.hub;
        // Reverse the BFS path so it goes hub -> dest
        const reversed = [...nearest.segments].reverse();
        for (const s of reversed) {
          const rs = riverSegmentToRouteSegment(s, cursor);
          riverChainFromHub.push(rs);
          cursor = rs.toCity;
        }
        hybridCandidates.push([road, ...riverChainFromHub]);
      }
    }
  }

  // Case C: both river-only — river origin -> hub -> river dest (uncommon, try anyway)
  if (isRiverOnlyCity(originCity) && isRiverOnlyCity(destCity)) {
    const o = findNearestRiverHub(originCity);
    const d = findNearestRiverHub(destCity);
    if (o && d && o.hub === d.hub) {
      const partA = buildRiverChain(o.segments, originCity);
      const partB: RouteSegment[] = [];
      let cursor = o.hub;
      const reversed = [...d.segments].reverse();
      for (const s of reversed) {
        const rs = riverSegmentToRouteSegment(s, cursor);
        partB.push(rs);
        cursor = rs.toCity;
      }
      hybridCandidates.push([...partA, ...partB]);
    }
  }

  if (hybridCandidates.length) {
    // Pick the shortest by total distance
    const best = hybridCandidates.sort(
      (a, b) => summarize(a).totalDistanceKm - summarize(b).totalDistanceKm
    )[0];
    const sum = summarize(best);
    const hasRoad = best.some((s) => s.type === "road");
    const hasRiver = best.some((s) => s.type === "river");
    return {
      type: hasRoad && hasRiver ? "hybrid" : hasRiver ? "river" : "road",
      segments: best,
      ...sum,
    };
  }

  // 4) Straight-line fallback
  const straight = buildStraightSegment(originCity, destCity);
  if (straight) {
    const sum = summarize([straight]);
    return {
      type: "straight",
      segments: [straight],
      warning:
        "Não foi possível calcular uma rota rodoviária ou fluvial. Exibindo distância em linha reta.",
      ...sum,
    };
  }

  return {
    type: "straight",
    segments: [],
    totalDistanceKm: 0,
    totalDurationMinutes: 0,
    warning: "Não foi possível calcular a rota.",
  };
}
