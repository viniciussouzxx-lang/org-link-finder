import { useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronDown,
  Truck,
  X,
  Route as RouteIcon,
  Clock,
  MapPin,
  Loader2,
  AlertTriangle,
  Ship,
  Shuffle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cityCoordinates } from "@/data/brazilMapData";
import type { Unit } from "@/hooks/useUnits";
import {
  calculateSmartRoute,
  type RouteResult,
  type RouteSegment,
} from "@/utils/routeEngine";
import { useThemePrimary } from "@/hooks/useThemePrimary";

const RIVER_COLOR = "#0891b2";
const STRAIGHT_COLOR = "#dc2626";
const SIDEBAR_CARD_BG = "#F1EFE8";

// --- Leaflet loader ---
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

// --- formatters ---
function formatDurationMinutes(min: number): string {
  if (!min || min <= 0) return "—";
  const totalMin = Math.round(min);
  const days = Math.floor(totalMin / (60 * 24));
  const hours = Math.floor((totalMin % (60 * 24)) / 60);
  const minutes = totalMin % 60;
  const parts: string[] = [];
  if (days) parts.push(`${days}d`);
  if (hours) parts.push(`${hours}h`);
  if (!days && minutes) parts.push(`${minutes}min`);
  return parts.join(" ") || `${totalMin}min`;
}

function formatKm(km: number): string {
  return `${km.toLocaleString("pt-BR", { maximumFractionDigits: 0 })} km`;
}

function routeTypeLabel(type: RouteResult["type"]): {
  icon: string;
  label: string;
} {
  switch (type) {
    case "road":
      return { icon: "🚛", label: "Rodoviária" };
    case "river":
      return { icon: "⛵", label: "Fluvial" };
    case "hybrid":
      return { icon: "🔀", label: "Híbrida (Rodovia + Balsa)" };
    default:
      return { icon: "📍", label: "Linha reta" };
  }
}

function segmentColor(seg: RouteSegment, primary: string): string {
  if (seg.type === "road") return primary;
  if (seg.type === "river") return RIVER_COLOR;
  return STRAIGHT_COLOR;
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
  const PRIMARY = useThemePrimary();
  const [expanded, setExpanded] = useState(false);
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [routeResult, setRouteResult] = useState<RouteResult | null>(null);
  const [routeMeta, setRouteMeta] = useState<{
    originCity: string;
    destCity: string;
  } | null>(null);
  const [nearestRoutes, setNearestRoutes] = useState<
    { destCity: string; estado: string; result: RouteResult }[] | null
  >(null);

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

  const haversineKm = (
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ) => {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.asin(Math.sqrt(a));
  };

  const drawRoutesOnMap = async (
    routes: { result: RouteResult; destCoords: [number, number]; destCity: string }[],
    o: CityOption
  ) => {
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

      const allLatLng: [number, number][] = [];
      for (const r of routes) {
        for (const seg of r.result.segments) {
          const latLng: [number, number][] = seg.pathCoords.map((c) => [c[1], c[0]]);
          allLatLng.push(...latLng);
          const polyline = L.polyline(latLng, {
            color: segmentColor(seg, PRIMARY),
            weight: 4,
            dashArray:
              seg.type === "river" ? "10 6" : seg.type === "straight" ? "8, 8" : undefined,
          }).addTo(mapRef.current);
          layersRef.current.push(polyline);
        }
      }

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
      layersRef.current.push(originMarker);
      for (const r of routes) {
        const m = L.marker([r.destCoords[1], r.destCoords[0]], { icon: redIcon })
          .addTo(mapRef.current)
          .bindTooltip(r.destCity, { permanent: false, direction: "top" });
        layersRef.current.push(m);
      }

      if (allLatLng.length) {
        const bounds = L.latLngBounds(allLatLng);
        mapRef.current.fitBounds(bounds, { padding: [40, 40] });
      }
      mapRef.current.invalidateSize();
    } catch {
      // ignore
    }
  };

  const handleCalculate = async () => {
    setError(null);
    setWarning(null);
    setNearestRoutes(null);
    setRouteResult(null);
    setRouteMeta(null);

    if (!origin) {
      setError("Selecione ao menos a cidade de origem");
      return;
    }
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      setError("Sem conexão. Verifique sua internet.");
      return;
    }
    const o = cityOptions.find((c) => `${c.city}-${c.estado}` === origin);
    if (!o) {
      setError("Cidade de origem não encontrada");
      return;
    }

    // Mode A: origem + destino → rota única
    if (destination) {
      if (origin === destination) {
        setError("Selecione cidades diferentes.");
        return;
      }
      const d = cityOptions.find((c) => `${c.city}-${c.estado}` === destination);
      if (!d) {
        setError("Cidade de destino não encontrada");
        return;
      }
      setLoading(true);
      let result: RouteResult | null = null;
      try {
        result = await calculateSmartRoute(o.city, d.city);
      } catch {
        result = null;
      }
      if (!result || !result.segments.length) {
        setError("Não foi possível calcular a rota entre essas cidades.");
        setLoading(false);
        return;
      }
      if (result.warning) setWarning(result.warning);
      setRouteResult(result);
      setRouteMeta({ originCity: o.city, destCity: d.city });
      setPanelOpen(true);
      setTimeout(async () => {
        await drawRoutesOnMap(
          [{ result, destCoords: [d.lng, d.lat], destCity: d.city }],
          o
        );
        setLoading(false);
      }, 100);
      return;
    }

    // Mode B: somente origem → 5 unidades mais próximas
    setLoading(true);
    const candidates = cityOptions
      .filter((c) => `${c.city}-${c.estado}` !== origin)
      .map((c) => ({
        c,
        dist: haversineKm(o.lat, o.lng, c.lat, c.lng),
      }))
      .sort((a, b) => a.dist - b.dist)
      .slice(0, 5);

    const computed: { destCity: string; estado: string; result: RouteResult }[] = [];
    const drawn: { result: RouteResult; destCoords: [number, number]; destCity: string }[] = [];
    for (const { c } of candidates) {
      try {
        const r = await calculateSmartRoute(o.city, c.city);
        if (r && r.segments.length) {
          computed.push({ destCity: c.city, estado: c.estado, result: r });
          drawn.push({ result: r, destCoords: [c.lng, c.lat], destCity: c.city });
        }
      } catch {
        // skip
      }
    }

    if (!computed.length) {
      setError("Não foi possível calcular rotas para as cidades próximas.");
      setLoading(false);
      return;
    }

    computed.sort((a, b) => a.result.totalDistanceKm - b.result.totalDistanceKm);
    drawn.sort((a, b) => a.result.totalDistanceKm - b.result.totalDistanceKm);

    setNearestRoutes(computed);
    setRouteMeta({ originCity: o.city, destCity: "5 unidades mais próximas" });
    setPanelOpen(true);
    setTimeout(async () => {
      await drawRoutesOnMap(drawn, o);
      setLoading(false);
    }, 100);
  };

  const handleClose = () => setPanelOpen(false);

  useEffect(() => {
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  const typeInfo = routeResult ? routeTypeLabel(routeResult.type) : null;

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
          <div className="p-3 rounded-lg space-y-2 animate-fade-in bg-muted border border-border">
            <div className="space-y-1">
              <label className="text-[11px] text-foreground/80">
                Cidade de origem
              </label>
              <input
                list="route-cities"
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                placeholder="Selecione…"
                className="w-full h-8 px-2 text-xs rounded-md border border-input bg-background text-foreground placeholder:text-muted-foreground"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] text-foreground/80">
                Cidade de destino{" "}
                <span className="text-muted-foreground">(opcional)</span>
              </label>
              <input
                list="route-cities"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="Deixe vazio p/ 5 unidades + próximas"
                className="w-full h-8 px-2 text-xs rounded-md border border-input bg-background text-foreground placeholder:text-muted-foreground"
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
        className="fixed top-0 right-0 h-full bg-card text-card-foreground shadow-2xl z-[60] flex flex-col"
        style={{
          width: 480,
          maxWidth: "100vw",
          borderLeft: "1px solid hsl(var(--border))",
          transform: panelOpen ? "translateX(0)" : "translateX(100%)",
          transition: "transform 0.3s ease",
        }}
      >
        <div
          className="flex items-center justify-between px-4 py-3"
          style={{ borderBottom: "1px solid hsl(var(--border))" }}
        >
          <span className="text-[14px] font-medium text-foreground">
            {routeMeta
              ? `Trajeto — ${routeMeta.originCity} → ${routeMeta.destCity}`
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

        {routeResult && typeInfo && (
          <div className="px-4 py-3 space-y-3">
            {/* Route type pill */}
            <div
              className="px-3 py-2 flex items-center gap-2 text-[13px] font-medium"
              style={{
                backgroundColor: "hsl(var(--muted))",
                border: "1px solid hsl(var(--border))",
                borderRadius: 8,
              }}
            >
              <span className="text-base leading-none">{typeInfo.icon}</span>
              <span>{typeInfo.label}</span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div
                className="p-2 bg-card"
                style={{ border: "1px solid hsl(var(--border))", borderRadius: 8 }}
              >
                <div className="text-[11px] text-muted-foreground flex items-center gap-1">
                  <RouteIcon className="h-3 w-3" /> Distância total
                </div>
                <div className="text-[13px] font-medium">
                  {formatKm(routeResult.totalDistanceKm)}
                </div>
              </div>
              <div
                className="p-2 bg-card"
                style={{ border: "1px solid hsl(var(--border))", borderRadius: 8 }}
              >
                <div className="text-[11px] text-muted-foreground flex items-center gap-1">
                  <Clock className="h-3 w-3" /> Tempo estimado
                </div>
                <div className="text-[13px] font-medium">
                  {formatDurationMinutes(routeResult.totalDurationMinutes)}
                </div>
              </div>
            </div>

            {routeResult.segments.length > 1 && (
              <div className="space-y-1.5">
                <div className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  Trechos
                </div>
                <ul className="space-y-1.5">
                  {routeResult.segments.map((seg, idx) => {
                    const segIcon =
                      seg.type === "road"
                        ? "🚛"
                        : seg.type === "river"
                        ? "⛵"
                        : "📍";
                    const segLabel =
                      seg.type === "road"
                        ? "Rodoviário"
                        : seg.type === "river"
                        ? `Fluvial${seg.river ? ` (${seg.river})` : ""}`
                        : "Linha reta";
                    return (
                      <li
                        key={idx}
                        className="p-2 bg-card"
                        style={{
                          border: "1px solid hsl(var(--border))",
                          borderRadius: 8,
                        }}
                      >
                        <div className="flex items-center justify-between text-[12px]">
                          <span className="flex items-center gap-1.5 font-medium">
                            <span className="text-base leading-none">
                              {segIcon}
                            </span>
                            {segLabel}
                          </span>
                          <span className="text-[11px] text-muted-foreground">
                            {formatKm(seg.distanceKm)} ·{" "}
                            {formatDurationMinutes(seg.durationMinutes)}
                          </span>
                        </div>
                        <div className="mt-1 text-[11px] text-muted-foreground flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {seg.fromCity} → {seg.toCity}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
        )}

        {nearestRoutes && nearestRoutes.length > 0 && (
          <div className="px-4 py-3 space-y-2 overflow-y-auto" style={{ maxHeight: "50%" }}>
            <div className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              5 unidades mais próximas
            </div>
            <ul className="space-y-1.5">
              {nearestRoutes.map((r, idx) => {
                const info = routeTypeLabel(r.result.type);
                return (
                  <li
                    key={`${r.destCity}-${idx}`}
                    className="p-2 bg-card"
                    style={{ border: "1px solid hsl(var(--border))", borderRadius: 8 }}
                  >
                    <div className="flex items-center justify-between text-[12px]">
                      <span className="font-medium">
                        {idx + 1}. {r.destCity} - {r.estado}
                      </span>
                      <span className="text-[11px] text-muted-foreground">
                        {info.icon} {formatKm(r.result.totalDistanceKm)} ·{" "}
                        {formatDurationMinutes(r.result.totalDurationMinutes)}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        <div ref={mapContainerRef} className="flex-1 min-h-0" />
      </div>
    </>
  );
}
