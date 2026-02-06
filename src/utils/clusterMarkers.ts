export interface MarkerData {
  city: string;
  estado: string;
  count: number;
  coordinates: [number, number];
}

export interface ClusterData {
  id: string;
  coordinates: [number, number];
  markers: MarkerData[];
  totalCount: number;
}

/**
 * Clusters markers based on geographic proximity.
 * The clustering radius decreases as zoom increases, causing clusters to expand.
 */
export function clusterMarkers(
  markers: MarkerData[],
  zoom: number
): ClusterData[] {
  // Radius in degrees - shrinks as zoom increases
  const radius = 8 / zoom;

  const used = new Set<number>();
  const clusters: ClusterData[] = [];

  for (let i = 0; i < markers.length; i++) {
    if (used.has(i)) continue;

    const group: MarkerData[] = [markers[i]];
    used.add(i);

    for (let j = i + 1; j < markers.length; j++) {
      if (used.has(j)) continue;

      const dx = markers[i].coordinates[0] - markers[j].coordinates[0];
      const dy = markers[i].coordinates[1] - markers[j].coordinates[1];
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < radius) {
        group.push(markers[j]);
        used.add(j);
      }
    }

    // Compute centroid
    const cx =
      group.reduce((sum, m) => sum + m.coordinates[0], 0) / group.length;
    const cy =
      group.reduce((sum, m) => sum + m.coordinates[1], 0) / group.length;

    const totalCount = group.reduce((sum, m) => sum + m.count, 0);

    clusters.push({
      id: group.map((m) => `${m.city}-${m.estado}`).join("|"),
      coordinates: [cx, cy],
      markers: group,
      totalCount,
    });
  }

  return clusters;
}
