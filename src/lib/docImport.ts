export type UnitRef = { id: string; codigo: string; cidade: string; estado: string };
export type Categoria = "contrato" | "alvara" | "avcb" | "planta" | "outros";

export const norm = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, " ").trim().replace(/\s+/g, " ");

const lev = (a: string, b: string) => {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
};

const UFS = new Set("ac al ap am ba ce df es go ma mt ms mg pa pb pr pe pi rj rn rs ro rr sc sp se to".split(" "));

export type Match = { kind: "exata" | "aproximada" | "ambigua" | "nenhuma"; candidates: UnitRef[]; note?: string };

/** Associa o nome da pasta a unidades, considerando código, cidade e estado. */
export function matchFolder(folder: string, units: UnitRef[]): Match {
  const n = norm(folder);
  const tokens = n.split(" ");
  const byCode = units.filter((u) => u.codigo && tokens.includes(norm(u.codigo)));
  if (byCode.length === 1) return { kind: "exata", candidates: byCode, note: "Código da unidade" };
  const uf = tokens.find((t) => UFS.has(t) && tokens.length > 1);
  const cityPart = tokens.filter((t) => t !== uf && !units.some((u) => norm(u.codigo) === t)).join(" ");
  let pool = units.filter((u) => norm(u.cidade) === cityPart);
  if (uf) { const f = pool.filter((u) => norm(u.estado) === uf); if (f.length) pool = f; }
  if (pool.length === 1) {
    const exact = pool[0].cidade.trim() === folder.trim();
    return { kind: exact ? "exata" : "aproximada", candidates: pool, note: exact ? undefined : "Diferença de acentos, espaços ou maiúsculas" };
  }
  if (pool.length > 1) return { kind: "ambigua", candidates: pool, note: "Mais de uma unidade na cidade" };
  // erros de grafia
  const scored = units
    .filter((u) => !uf || norm(u.estado) === uf)
    .map((u) => ({ u, d: lev(norm(u.cidade), cityPart) }))
    .filter((x) => x.d <= Math.max(1, Math.floor(cityPart.length / 5)))
    .sort((a, b) => a.d - b.d);
  if (!scored.length) return { kind: "nenhuma", candidates: [] };
  const best = scored.filter((x) => x.d === scored[0].d).map((x) => x.u);
  return best.length === 1
    ? { kind: "aproximada", candidates: best, note: "Possível erro de grafia" }
    : { kind: "ambigua", candidates: best, note: "Grafia parecida com mais de uma unidade" };
}

/** Classifica pelo caminho (subpastas + nome do arquivo). */
export function classify(path: string): Categoria {
  const n = norm(path);
  if (/\bavcb\b|bombeir|vistoria/.test(n)) return "avcb";
  if (/alvar|licenc|habite/.test(n)) return "alvara";
  if (/contrat|aditiv|locac|aluguel/.test(n)) return "contrato";
  if (/planta|layout|mapa de sala|croqui|\bdwg\b/.test(n)) return "planta";
  return "outros";
}
