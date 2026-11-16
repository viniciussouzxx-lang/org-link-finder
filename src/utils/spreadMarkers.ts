/**
 * Spreads unit markers that would otherwise be drawn on top of each other.
 *
 * Cities that sit close together (Eusébio, Aquiraz and Fortaleza, for example)
 * end up as a single blob at normal zoom, so the individual units cannot be
 * seen or clicked. This groups units that are geographically close and arranges
 * each group in a small spiral around the group's centre, keeping the on-screen
 * distance between neighbours roughly constant at every zoom level.
 *
 * Groups that are already far enough apart on screen keep their real
 * coordinates, so zooming in restores the exact positions.
 */

/** projectionConfig.scale used by the map's geoMercator projection. */
const MERCATOR_SCALE = 850;
/** Screen pixels per degree of longitude in the projected (unzoomed) space. */
const PX_PER_DEG = (MERCATOR_SCALE * Math.PI) / 180;
/** Units closer than this (degrees) are treated as sharing the same spot. */
const CLUSTER_RADIUS_DEG = 0.35;
/** Desired on-screen distance between two neighbouring dots. */
const STEP_PX = 9;
/** Largest on-screen radius a group may reach, so big cities stay compact. */
const MAX_RADIUS_PX = 30;
const GOLDEN_ANGLE = 2.399963229728653;

export interface SpreadInput {
  id: string;
  coordinates: [number, number];
}

/** Degree deltas that place a dot `dxPx`/`dyPx` screen pixels away from a point. */
function offsetDegrees(
  dxPx: number,
  dyPx: number,
  latDeg: number,
  zoom: number,
): [number, number] {
  const cosLat = Math.cos((latDeg * Math.PI) / 180);
  return [
    dxPx / zoom / PX_PER_DEG,
    (dyPx * cosLat) / zoom / PX_PER_DEG,
  ];
}

/** On-screen (unzoomed) pixel distance between two degree coordinates. */
function distancePx(
  a: [number, number],
  b: [number, number],
): number {
  const latRad = ((a[1] + b[1]) / 2) * (Math.PI / 180);
  const dx = (a[0] - b[0]) * PX_PER_DEG;
  const dy = ((a[1] - b[1]) * PX_PER_DEG) / Math.max(0.2, Math.cos(latRad));
  return Math.hypot(dx, dy);
}

/**
 * Returns the coordinates each unit should be drawn at. Units that are already
 * readable on screen keep their real position; overlapping ones are fanned out
 * around the centre of their group.
 */
export function computeSpreadPositions(
  items: SpreadInput[],
  zoom: number,
): Map<string, [number, number]> {
  const result = new Map<string, [number, number]>();
  if (items.length === 0) return result;

  const safeZoom = Math.max(0.1, zoom);

  // Group units that share (almost) the same spot.
  const clusters: SpreadInput[][] = [];
  const used = new Set<number>();
  for (let i = 0; i < items.length; i++) {
    if (used.has(i)) continue;
    const group: SpreadInput[] = [items[i]];
    used.add(i);
    for (let j = i + 1; j < items.length; j++) {
      if (used.has(j)) continue;
      const dx = items[i].coordinates[0] - items[j].coordinates[0];
      const dy = items[i].coordinates[1] - items[j].coordinates[1];
      if (Math.hypot(dx, dy) < CLUSTER_RADIUS_DEG) {
        group.push(items[j]);
        used.add(j);
      }
    }
    clusters.push(group);
  }

  for (const group of clusters) {
    if (group.length === 1) {
      result.set(group[0].id, group[0].coordinates);
      continue;
    }

    const cx = group.reduce((s, m) => s + m.coordinates[0], 0) / group.length;
    const cy = group.reduce((s, m) => s + m.coordinates[1], 0) / group.length;
    const centre: [number, number] = [cx, cy];

    // Already readable on screen? Then the real positions are kept.
    const naturalPx = Math.max(
      ...group.map((m) => distancePx(centre, m.coordinates) * safeZoom),
    );
    if (naturalPx >= STEP_PX) {
      for (const m of group) result.set(m.id, m.coordinates);
      continue;
    }

    // Otherwise fan the group out in a spiral, one dot at the true centre.
    const step = Math.min(
      STEP_PX,
      MAX_RADIUS_PX / Math.sqrt(Math.max(1, group.length - 1)),
    );

    group.forEach((m, i) => {
      const angle = i * GOLDEN_ANGLE;
      const radius = step * Math.sqrt(i);
      const [dLon, dLat] = offsetDegrees(
        radius * Math.cos(angle),
        radius * Math.sin(angle),
        cy,
        safeZoom,
      );
      result.set(m.id, [cx + dLon, cy + dLat]);
    });
  }

  return result;
}
