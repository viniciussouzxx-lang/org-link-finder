// Generates per-turno colors as different tones derived from a base color.

const hexToHsl = (hex: string): [number, number, number] => {
  const m = hex.replace("#", "");
  const r = parseInt(m.substring(0, 2), 16) / 255;
  const g = parseInt(m.substring(2, 4), 16) / 255;
  const b = parseInt(m.substring(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  const l = (max + min) / 2;
  const d = max - min;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  if (d !== 0) {
    switch (max) {
      case r: h = ((g - b) / d) % 6; break;
      case g: h = (b - r) / d + 2; break;
      default: h = (r - g) / d + 4;
    }
    h *= 60;
    if (h < 0) h += 360;
  }
  return [h, s * 100, l * 100];
};

const hslToHex = (h: number, s: number, l: number): string => {
  s /= 100; l /= 100;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0, g = 0, b = 0;
  if (h < 60) { r = c; g = x; }
  else if (h < 120) { r = x; g = c; }
  else if (h < 180) { g = c; b = x; }
  else if (h < 240) { g = x; b = c; }
  else if (h < 300) { r = x; b = c; }
  else { r = c; b = x; }
  const to = (v: number) => Math.round((v + m) * 255).toString(16).padStart(2, "0");
  return `#${to(r)}${to(g)}${to(b)}`;
};

// Per-turno tone settings: { hueShift, lightness, saturation }
// Each turno gets a visually distinct shade derived from the user's base color.
const TURNO_TONE: Record<string, { dh: number; l: number; s?: number }> = {
  "MANHÃ":     { dh: -8,  l: 18, s: 70 },
  "MANHÃ M1":  { dh: -4,  l: 32, s: 68 },
  "MANHÃ M2":  { dh: -4,  l: 38, s: 65 },
  "MANHÃ M3":  { dh: -4,  l: 44, s: 62 },
  "TARDE":     { dh: 0,   l: 42, s: 60 },
  "TARDE T1":  { dh: 4,   l: 55, s: 58 },
  "TARDE T2":  { dh: 4,   l: 62, s: 55 },
  "NOITE":     { dh: -12, l: 22, s: 70 },
  "NOITE N1":  { dh: -6,  l: 34, s: 65 },
  "NOITE N2":  { dh: -6,  l: 40, s: 60 },
  "NOITE N3":  { dh: -6,  l: 46, s: 58 },
  "NOITE AB":  { dh: 8,   l: 70, s: 55 },
  "NOITE CD":  { dh: 12,  l: 74, s: 52 },
  "NOITE EF":  { dh: 16,  l: 78, s: 50 },
  "FLEX":          { dh: 30,  l: 50, s: 55 },
  "EAD":           { dh: 45,  l: 58, s: 52 },
  "SEMIPRESENCIAL":{ dh: 60,  l: 65, s: 50 },
};

const DEFAULT_TONE = { dh: 20, l: 60, s: 50 };

export const getTurnoColor = (turno: string, baseHex: string = "#185FA5"): string => {
  const [h, s] = hexToHsl(baseHex);
  const tone = TURNO_TONE[turno] ?? DEFAULT_TONE;
  let hue = (h + tone.dh) % 360;
  if (hue < 0) hue += 360;
  const sat = tone.s ?? Math.min(s, 70);
  return hslToHex(hue, sat, tone.l);
};
