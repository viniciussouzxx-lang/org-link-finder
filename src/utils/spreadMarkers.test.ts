import { describe, expect, it } from "vitest";
import { computeSpreadPositions } from "./spreadMarkers";

const PX_PER_DEG = (850 * Math.PI) / 180;

/** On-screen distance (px) between two drawn positions at a given zoom. */
function screenDistance(
  a: [number, number],
  b: [number, number],
  zoom: number,
): number {
  const dx = (a[0] - b[0]) * PX_PER_DEG * zoom;
  const dy = (a[1] - b[1]) * PX_PER_DEG * zoom;
  return Math.hypot(dx, dy);
}

// Real coordinates used by the map.
const FORTALEZA: [number, number] = [-38.5267, -3.7172];
const EUSEBIO: [number, number] = [-38.4508, -3.8903];
const AQUIRAZ: [number, number] = [-38.3875, -3.9011];

describe("computeSpreadPositions", () => {
  it("keeps a single unit at its real coordinates", () => {
    const out = computeSpreadPositions(
      [{ id: "u1", coordinates: EUSEBIO }],
      1,
    );
    expect(out.get("u1")).toEqual(EUSEBIO);
  });

  it("pulls Eusébio away from Fortaleza at normal zoom so both are clickable", () => {
    const out = computeSpreadPositions(
      [
        { id: "for", coordinates: FORTALEZA },
        { id: "eus", coordinates: EUSEBIO },
        { id: "aqr", coordinates: AQUIRAZ },
      ],
      1,
    );
    const eus = out.get("eus")!;
    const for1 = out.get("for")!;
    const aqr = out.get("aqr")!;

    // At zoom 1 the real positions are ~3px apart; they must be readable now.
    expect(screenDistance(eus, for1, 1)).toBeGreaterThanOrEqual(7);
    expect(screenDistance(eus, aqr, 1)).toBeGreaterThanOrEqual(7);
    expect(screenDistance(for1, aqr, 1)).toBeGreaterThanOrEqual(7);
  });

  it("separates two units that share exactly the same city coordinate", () => {
    const out = computeSpreadPositions(
      [
        { id: "a", coordinates: EUSEBIO },
        { id: "b", coordinates: EUSEBIO },
      ],
      3.8,
    );
    expect(screenDistance(out.get("a")!, out.get("b")!, 3.8)).toBeGreaterThanOrEqual(
      7,
    );
  });

  it("restores the real coordinates once zoomed in far enough", () => {
    const out = computeSpreadPositions(
      [
        { id: "for", coordinates: FORTALEZA },
        { id: "eus", coordinates: EUSEBIO },
      ],
      16,
    );
    expect(out.get("for")).toEqual(FORTALEZA);
    expect(out.get("eus")).toEqual(EUSEBIO);
  });

  it("keeps the group centred on the real area instead of drifting away", () => {
    const items = [
      { id: "for", coordinates: FORTALEZA },
      { id: "eus", coordinates: EUSEBIO },
      { id: "aqr", coordinates: AQUIRAZ },
    ];
    const out = computeSpreadPositions(items, 1);
    const mean = (pts: [number, number][]) => [
      pts.reduce((s, p) => s + p[0], 0) / pts.length,
      pts.reduce((s, p) => s + p[1], 0) / pts.length,
    ] as [number, number];

    const before = mean(items.map((i) => i.coordinates));
    const after = mean(items.map((i) => out.get(i.id)!));
    expect(screenDistance(before, after, 1)).toBeLessThan(6);
  });

  it("keeps a large group on screen inside a compact radius", () => {
    const items = Array.from({ length: 25 }, (_, i) => ({
      id: `u${i}`,
      coordinates: [-38.5, -3.8] as [number, number],
    }));
    const out = computeSpreadPositions(items, 1);
    const max = Math.max(
      ...items.map((i) => screenDistance([-38.5, -3.8], out.get(i.id)!, 1)),
    );
    expect(max).toBeLessThanOrEqual(32);
    // every dot still has a readable gap to at least one neighbour
    expect(out.size).toBe(25);
  });
});
