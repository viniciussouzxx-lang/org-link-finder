import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Truck, X, Route as RouteIcon, Clock, MapPin, Loader2, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cityCoordinates } from "@/data/brazilMapData";
import type { Unit } from "@/hooks/useUnits";

const PRIMARY = "#185FA5";
const SIDEBAR_CARD_BG = "#F1EFE8";
const ORS_API_KEY = import.meta.env.VITE_ORS_API_KEY as string | undefined;

// Load Leaflet CSS + JS once from CDN
let leafletPromise: Promise<any> | null = null;
function loadLeaflet(): Promise<any> {
  if (typeof window === "undefined") return Promise.reject("no window");
  // @ts-ignore
  if ((window as any).L) return Promise.resolve((window as any).L);
  if (leafletPromise) return leafletPromise;

  leafletPromise = new Promise((resolve, reject) => {
    if (!document.querySelector('link[data-leaflet]')) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      link.setAttribute("data-leaflet", "true");
      document.head.appendChild(link);
    }
    const existing = document.querySelector<HTMLScriptElement>('script[data-leaflet]');
    if (existing) {
      existing.addEventListener("load", () => resolve((window as any).L));
      existing.addEventListener("error", reject);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    script.async = true;
    script.setAttribute("data-leaflet", "true");
    script.onload = () => resolve((window as any).L);
    script.onerror = reject;
    document.body.appendChild(script);
  });
  return leafletPromise;
}

function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.round((seconds % 3600) / 60);
  if (h <= 0) return `${m}min`;
  return `${h}h ${m.toString().padStart(2, "0")}min`;
}

function formatDistance(meters: number): string {
  const km = meters / 1000;
  return `${km.toLocaleString("pt-BR", { maximumFractionDigits: 0 })} km`;
}

function haversineMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.asin(Math.sqrt(a)) * 1000;
}

function fetchWithTimeout(url: string, options: RequestInit = {}, timeoutMs = 8000): Promise<Response> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  return fetch(url, { ...options, signal: controller.signal }).finally(() => clearTimeout(id));
}

interface RouteResult {
  coords: [number, number][]; // [lat, lng]
  distance: number; // meters
  duration: number; // seconds
  isStraightLine: boolean;
}

async function tryOSRM(o: { lat: number; lng: number }, d: { lat: number; lng: number }): Promise<RouteResult | null> {
  const endpoints = [
    `https://router.project-osrm.org/route/v1/driving/${o.lng},${o.lat};${d.lng},${d.lat}?overview=full&geometries=geojson`,
    `https://routing.openstreetmap.de/routed-car/route/v1/driving/${o.lng},${o.lat};${d.lng},${d.lat}?overview=full&geometries=geojson`,
  ];
  for (const url of endpoints) {
    try {
      const res = await fetchWithTimeout(url, {}, 8000);
      const data = await res.json();
      if (data.code === "Ok" && data.routes?.length) {
        const route = data.routes[0];
        const coords: [number, number][] = route.geometry.coordinates.map(
          (c: [number, number]) => [c[1], c[0]]
        );
        return {
          coords,
          distance: route.distance,
          duration: route.duration,
          isStraightLine: false,
        };
      }
    } catch {
      // try next endpoint
    }
  }
  return null;
}

async function tryORS(o: { lat: number; lng: number }, d: { lat: number; lng: number }): Promise<RouteResult | null> {
  if (!ORS_API_KEY) return null;
  try {
    const res = await fetchWithTimeout(
      "https://api.openrouteservice.org/v2/directions/driving-hgv/geojson",
      {
        method: "POST",
        headers: {
          Authorization: ORS_API_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          coordinates: [
            [o.lng, o.lat],
            [d.lng, d.lat],
          ],
        }),
      },
      10000
    );
    const data = await res.json();
    const feature = data?.features?.[0];
    if (!feature) return null;
    const coords: [number, number][] = feature.geometry.coordinates.map(
      (c: [number, number]) => [c[1], c[0]]
    );
    const summary = feature.properties?.summary;
    return {
      coords,
      distance: summary?.distance ?? 0,
      duration: summary?.duration ?? 0,
      isStraightLine: false,
    };
  } catch {
    return null;
  }
}

interface Props {
  units: Unit[];
}

interface CityOption {
  city: string;
  estado: string;
  lng: number;
  lat: number;
}

export function RouteCalculatorPanel({ units }: Props) {
  const [expanded, setExpanded] = useState(false);
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [routeInfo, setRouteInfo] = useState<{
    distance: number;
    duration: number;
    originCity: string;
    destCity: string;
    isStraightLine: boolean;
  } | null>(null);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<any>(null);
  const layersRef = useRef<any[]>([]);

  const cityOptions = useMemo<CityOption[]>(() => {
    const seen = new Map<string, CityOption>();
    units.forEach((u) => {
      const coords = cityCoordinates[u.cidade];
      if (!coords) return;
      const key = `${u.cidade}-${u.estado}`;
      if (!seen.has(key)) {
        seen.set(key, {
          city: u.cidade,
          estado: u.estado,
          lng: coords[0],
          lat: coords[1],
        });
      }
    });
    return Array.from(seen.values()).sort((a, b) =>
      a.city.localeCompare(b.city, "pt-BR")
    );
  }, [units]);

  const handleCalculate = async () => {
    setError(null);
    setWarning(null);
    if (!origin || !destination) {
      setError("Selecione origem e destino");
      return;
    }
    if (origin === destination) {
      setError("Selecione cidades diferentes.");
      return;
    }
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      setError("Sem conexão. Verifique sua internet.");
      return;
    }
    const o = cityOptions.find((c) => `${c.city}-${c.estado}` === origin);
    const d = cityOptions.find((c) => `${c.city}-${c.estado}` === destination);
    if (!o || !d) {
      setError("Cidade não encontrada");
      return;
    }

    setLoading(true);
    let result: RouteResult | null = null;
    let timedOut = false;

    try {
      result = await tryOSRM(o, d);
      if (!result) result = await tryORS(o, d);
    } catch (e: any) {
      if (e?.name === "AbortError") timedOut = true;
    }

    if (!result) {
      // Straight-line fallback
      const dist = haversineMeters(o.lat, o.lng, d.lat, d.lng);
      result = {
        coords: [
          [o.lat, o.lng],
          [d.lat, d.lng],
        ],
        distance: dist,
        duration: 0,
        isStraightLine: true,
      };
      if (timedOut) {
        setError("Tempo de resposta excedido. Tente novamente.");
      } else {
        setWarning(
          `Rota rodoviária indisponível entre essas cidades. Exibindo linha reta: ${formatDistance(dist)}.`
        );
      }
    }

    setRouteInfo({
      distance: result.distance,
      duration: result.duration,
      originCity: o.city,
      destCity: d.city,
      isStraightLine: result.isStraightLine,
    });
    setPanelOpen(true);

    setTimeout(async () => {
      try {
        const L = await loadLeaflet();
        if (!mapContainerRef.current) return;
        if (!mapRef.current) {
          mapRef.current = L.map(mapContainerRef.current).setView([-15, -54], 4);
          L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
            attribution: "© OpenStreetMap contributors",
            maxZoom: 19,
          }).addTo(mapRef.current);
        }
        layersRef.current.forEach((l) => mapRef.current.removeLayer(l));
        layersRef.current = [];

        const polyline = L.polyline(result!.coords, {
          color: result!.isStraightLine ? "#dc2626" : PRIMARY,
          weight: 4,
          dashArray: result!.isStraightLine ? "8, 8" : undefined,
        }).addTo(mapRef.current);
        layersRef.current.push(polyline);

        const greenIcon = L.divIcon({
          className: "",
          html: `<div style="background:#16a34a;width:14px;height:14px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px #16a34a;"></div>`,
          iconSize: [14, 14],
          iconAnchor: [7, 7],
        });
        const redIcon = L.divIcon({
          className: "",
          html: `<div style="background:#dc2626;width:14px;height:14px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px #dc2626;"></div>`,
          iconSize: [14, 14],
          iconAnchor: [7, 7],
        });

        const originMarker = L.marker([o.lat, o.lng], { icon: greenIcon })
          .addTo(mapRef.current)
          .bindTooltip(o.city, { permanent: false, direction: "top" });
        const destMarker = L.marker([d.lat, d.lng], { icon: redIcon })
          .addTo(mapRef.current)
          .bindTooltip(d.city, { permanent: false, direction: "top" });
        layersRef.current.push(originMarker, destMarker);

        mapRef.current.fitBounds(polyline.getBounds(), { padding: [40, 40] });
        mapRef.current.invalidateSize();
      } catch {
        // ignore map errors
      } finally {
        setLoading(false);
      }
    }, 100);
  };

  const handleClose = () => {
    setPanelOpen(false);
  };

  useEffect(() => {
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  return (
    <>
      <section className="space-y-2">
        <button
          onClick={() => setExpanded((e) => !e)}
          className="w-full flex items-center justify-between text-[11px] font-medium uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors"
        >
          <span className="flex items-center gap-1.5">
            <Truck className="h-3.5 w-3.5" />
            Calcular trajeto
          </span>
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform ${expanded ? "rotate-180" : ""}`}
          />
        </button>

        {expanded && (
          <div
            className="p-3 rounded-lg space-y-2 animate-fade-in"
            style={{ backgroundColor: SIDEBAR_CARD_BG }}
          >
            <div className="space-y-1">
              <label className="text-[11px] text-muted-foreground">
                Cidade de origem
              </label>
              <input
                list="route-cities"
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                placeholder="Selecione…"
                className="w-full h-8 px-2 text-xs rounded-md border border-input bg-background"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] text-muted-foreground">
                Cidade de destino
              </label>
              <input
                list="route-cities"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="Selecione…"
                className="w-full h-8 px-2 text-xs rounded-md border border-input bg-background"
              />
            </div>
            <datalist id="route-cities">
              {cityOptions.map((c) => (
                <option
                  key={`${c.city}-${c.estado}`}
                  value={`${c.city}-${c.estado}`}
                  label={`${c.city} - ${c.estado}`}
                />
              ))}
            </datalist>

            {error && (
              <div className="text-[11px] text-destructive">{error}</div>
            )}

            <Button
              onClick={handleCalculate}
              disabled={loading}
              className="w-full h-9 text-xs text-white hover:opacity-90 disabled:opacity-70"
              style={{ backgroundColor: PRIMARY, borderRadius: 8 }}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Calculando…
                </span>
              ) : (
                "Calcular rota"
              )}
            </Button>
          </div>
        )}
      </section>

      {/* Slide-in side panel */}
      <div
        className="fixed top-0 right-0 h-full bg-white shadow-2xl z-[60] flex flex-col"
        style={{
          width: 480,
          maxWidth: "100vw",
          borderLeft: "1px solid #E5E7EB",
          transform: panelOpen ? "translateX(0)" : "translateX(100%)",
          transition: "transform 0.3s ease",
        }}
      >
        <div
          className="flex items-center justify-between px-4 py-3"
          style={{ borderBottom: "1px solid #E5E7EB" }}
        >
          <span className="text-[14px] font-medium text-foreground">
            {routeInfo
              ? `Trajeto — ${routeInfo.originCity} → ${routeInfo.destCity}`
              : "Trajeto"}
          </span>
          <button
            onClick={handleClose}
            className="text-muted-foreground hover:text-foreground"
            aria-label="Fechar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {warning && (
          <div
            className="mx-4 mt-3 px-3 py-2 flex items-start gap-2 text-[12px]"
            style={{
              backgroundColor: "#FEF3C7",
              border: "1px solid #FCD34D",
              borderRadius: 8,
              color: "#92400E",
            }}
          >
            <AlertTriangle className="h-3.5 w-3.5 mt-0.5 shrink-0" />
            <span>{warning}</span>
          </div>
        )}

        {routeInfo && (
          <div className="px-4 py-3 grid grid-cols-3 gap-2">
            <div
              className="p-2 bg-white"
              style={{ border: "1px solid #E5E7EB", borderRadius: 8 }}
            >
              <div className="text-[11px] text-muted-foreground flex items-center gap-1">
                <RouteIcon className="h-3 w-3" /> Distância
              </div>
              <div className="text-[13px] font-medium">
                {formatDistance(routeInfo.distance)}
              </div>
            </div>
            <div
              className="p-2 bg-white"
              style={{ border: "1px solid #E5E7EB", borderRadius: 8 }}
            >
              <div className="text-[11px] text-muted-foreground flex items-center gap-1">
                <Clock className="h-3 w-3" /> Tempo
              </div>
              <div className="text-[13px] font-medium">
                {routeInfo.isStraightLine ? "—" : formatDuration(routeInfo.duration)}
              </div>
            </div>
            <div
              className="p-2 bg-white"
              style={{ border: "1px solid #E5E7EB", borderRadius: 8 }}
            >
              <div className="text-[11px] text-muted-foreground flex items-center gap-1">
                <MapPin className="h-3 w-3" /> Tipo
              </div>
              <div className="text-[13px] font-medium">
                {routeInfo.isStraightLine ? "Linha reta" : "Rota rodoviária"}
              </div>
            </div>
          </div>
        )}

        <div ref={mapContainerRef} className="flex-1 min-h-0" />
      </div>
    </>
  );
}
