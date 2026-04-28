// Color palette per turno group (shades of blue + neutrals for virtuais)
export const TURNO_GROUP_COLOR: Record<string, string> = {
  // Manhã
  "MANHÃ": "#0B3D66",        // azul muito escuro
  "MANHÃ M1": "#1E5A9E",     // azul médio-escuro
  "MANHÃ M2": "#1E5A9E",
  "MANHÃ M3": "#1E5A9E",
  // Tarde
  "TARDE": "#2E86C1",        // azul médio
  "TARDE T1": "#5DADE2",     // azul claro
  "TARDE T2": "#5DADE2",
  // Noite
  "NOITE": "#154360",        // azul petróleo
  "NOITE N1": "#2874A6",     // azul aço
  "NOITE N2": "#2874A6",
  "NOITE N3": "#2874A6",
  "NOITE AB": "#85C1E9",     // azul céu
  "NOITE CD": "#85C1E9",
  "NOITE EF": "#85C1E9",
  // Virtuais / outros
  "FLEX": "#6D28D9",
  "EAD": "#8b5cf6",
  "SEMIPRESENCIAL": "#a78bfa",
};

export const DEFAULT_TURNO_COLOR = "#7CB9E8";

export const getTurnoColor = (turno: string): string =>
  TURNO_GROUP_COLOR[turno] ?? DEFAULT_TURNO_COLOR;
