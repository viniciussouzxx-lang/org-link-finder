import * as XLSX from "xlsx";

export const TURNO_PAREN_MAP: Record<string, string> = {
  NAB: "NOITE AB",
  NCD: "NOITE CD",
  NEF: "NOITE EF",
  MN1: "MANHÃ M1",
  MN2: "MANHÃ M2",
  MN3: "MANHÃ M3",
  TT1: "TARDE T1",
  TT2: "TARDE T2",
  N1: "NOITE N1",
  N2: "NOITE N2",
  N3: "NOITE N3",
  M1: "MANHÃ M1",
  M2: "MANHÃ M2",
  T1: "TARDE T1",
  T2: "TARDE T2",
};

export const DIAS_ORDEM = [
  "Segunda",
  "Terça",
  "Quarta",
  "Quinta",
  "Sexta",
  "Sábado",
  "Domingo",
] as const;

export type DiaSemana = (typeof DIAS_ORDEM)[number] | string;

export interface RawImportRow {
  cidade: string;
  unidade: string;
  turnoCurso?: string;
  dias: string;
  turnoSala?: string;
  sala: string;
  linhaOriginal?: number;
}

export interface SalaOcorrencia {
  linhaOriginal: number;
  cidade: string;
  unidade: string;
  salaOriginal: string;
  salaBase: string;
  turnoOriginal: string;
  turnoEfetivo: string;
  dias: string[];
}

export interface SalaResumo {
  id: string; // cidade_unidade_salaBase
  cidade: string;
  unidade: string;
  salaBase: string;
  nomesOriginais: string[];
  turnosUsados: string[];
  diasUsados: string[];
  totalOcorrencias: number;
  isAlerta: boolean; // true se usada somente em 1 turno E 1 dia da semana
  detalhesOcorrencias: SalaOcorrencia[];
}

export interface TurnoEstatistica {
  turno: string;
  totalSalasUnicas: number;
  salas: string[]; // nomes das salas
}

export interface ConferenciaResultado {
  totalRegistros: number;
  totalSalasUnicas: number;
  totalSalasAlerta: number;
  salas: SalaResumo[];
  salasPorTurno: TurnoEstatistica[];
  cidades: string[];
  unidades: string[];
  turnosDisponiveis: string[];
}

/**
 * Extrai o turno embutido na string da sala (ex: 'Sala 01 (Em NAB)' -> 'NOITE AB')
 */
export function parseTurnoEmbutidoNaSala(sala: string | undefined | null): string | null {
  if (!sala) return null;
  const m = sala.match(/\(Em\s+([A-Za-zÀ-ÿ0-9]+)\s*\)/i);
  if (!m) return null;
  const code = m[1].toUpperCase().trim();
  return TURNO_PAREN_MAP[code] || code;
}

/**
 * Remove a indicação de turno entre parênteses para obter o nome físico/base da sala
 * Ex: 'Sala 01 (Em NAB)' -> 'Sala 01'
 */
export function extrairNomeBaseSala(sala: string | undefined | null): string {
  if (!sala) return "Sem identificação";
  const limpo = sala.replace(/\s*\(Em\s+[^)]+\)\s*/gi, " ").trim();
  return limpo.replace(/\s{2,}/g, " ") || sala.trim();
}

/**
 * Determina o turno efetivo levando em conta a nomenclatura da sala
 */
export function calcularTurnoEfetivo(
  sala: string,
  turnoSala?: string,
  turnoCurso?: string
): string {
  const embutido = parseTurnoEmbutidoNaSala(sala);
  if (embutido) return embutido;

  if (turnoSala && turnoSala.trim()) {
    const t = turnoSala.trim().toUpperCase();
    return TURNO_PAREN_MAP[t] || t;
  }

  if (turnoCurso && turnoCurso.trim()) {
    const t = turnoCurso.trim().toUpperCase();
    return TURNO_PAREN_MAP[t] || t;
  }

  return "NÃO INFORMADO";
}

/**
 * Normaliza strings de dias (ex: 'SEG', '2ª', 'Segunda', 'Segunda/Quarta') em dias padronizados
 */
export function normalizarDias(diasTexto: string | undefined | null): string[] {
  if (!diasTexto) return [];
  const raw = String(diasTexto).trim();
  if (!raw) return [];

  // Quebra por delimitadores usuais: vírgula, barra, hífen, ponto e vírgula, 'e', '+'
  const tokens = raw
    .split(/[,;/+&]|\be\b/i)
    .map((s) => s.trim())
    .filter(Boolean);

  const res: string[] = [];

  for (const tok of tokens) {
    const t = tok
      .toUpperCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^A-Z0-9]/g, "");

    if (t.includes("SEG") || t.startsWith("2")) {
      res.push("Segunda");
    } else if (t.includes("TER") || t.startsWith("3")) {
      res.push("Terça");
    } else if (t.includes("QUA") || t.startsWith("4")) {
      res.push("Quarta");
    } else if (t.includes("QUI") || t.startsWith("5")) {
      res.push("Quinta");
    } else if (t.includes("SEX") || t.startsWith("6")) {
      res.push("Sexta");
    } else if (t.includes("SAB") || t.startsWith("7")) {
      res.push("Sábado");
    } else if (t.includes("DOM") || t.startsWith("1")) {
      res.push("Domingo");
    } else if (tok.trim()) {
      // Se não mapeou para um dia padrão, preserva o valor limpo capitalizado
      res.push(tok.trim());
    }
  }

  // Remove duplicatas mantendo a ordem da semana
  const unicos = Array.from(new Set(res));
  unicos.sort((a, b) => {
    const idxA = DIAS_ORDEM.indexOf(a as any);
    const idxB = DIAS_ORDEM.indexOf(b as any);
    if (idxA !== -1 && idxB !== -1) return idxA - idxB;
    if (idxA !== -1) return -1;
    if (idxB !== -1) return 1;
    return a.localeCompare(b);
  });

  return unicos.length > 0 ? unicos : [raw];
}

/**
 * Processa a matriz de dados importada e gera a análise de conferência
 */
export function processarConferenciaSalas(rows: RawImportRow[]): ConferenciaResultado {
  const salasMap = new Map<string, SalaResumo>();
  const turnoSalasMap = new Map<string, Set<string>>();
  const cidadesSet = new Set<string>();
  const unidadesSet = new Set<string>();
  const turnosSet = new Set<string>();

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const cidade = (row.cidade || "Cidade Geral").trim();
    const unidade = (row.unidade || "Unidade Única").trim();
    const salaOriginal = (row.sala || "Sem Sala").trim();
    const salaBase = extrairNomeBaseSala(salaOriginal);
    const turnoEfetivo = calcularTurnoEfetivo(salaOriginal, row.turnoSala, row.turnoCurso);
    const dias = normalizarDias(row.dias);

    if (cidade) cidadesSet.add(cidade);
    if (unidade) unidadesSet.add(unidade);
    if (turnoEfetivo) turnosSet.add(turnoEfetivo);

    // Identificador único da sala dentro do campus/cidade
    const salaId = `${cidade}__${unidade}__${salaBase}`.toLowerCase();

    const ocorrencia: SalaOcorrencia = {
      linhaOriginal: row.linhaOriginal ?? i + 2,
      cidade,
      unidade,
      salaOriginal,
      salaBase,
      turnoOriginal: row.turnoSala || row.turnoCurso || "",
      turnoEfetivo,
      dias,
    };

    if (!salasMap.has(salaId)) {
      salasMap.set(salaId, {
        id: salaId,
        cidade,
        unidade,
        salaBase,
        nomesOriginais: [salaOriginal],
        turnosUsados: [turnoEfetivo],
        diasUsados: [...dias],
        totalOcorrencias: 1,
        isAlerta: false,
        detalhesOcorrencias: [ocorrencia],
      });
    } else {
      const item = salasMap.get(salaId)!;
      item.totalOcorrencias += 1;
      if (!item.nomesOriginais.includes(salaOriginal)) {
        item.nomesOriginais.push(salaOriginal);
      }
      if (!item.turnosUsados.includes(turnoEfetivo)) {
        item.turnosUsados.push(turnoEfetivo);
      }
      for (const d of dias) {
        if (!item.diasUsados.includes(d)) {
          item.diasUsados.push(d);
        }
      }
      item.detalhesOcorrencias.push(ocorrencia);
    }

    // Mapeamento por turno
    if (!turnoSalasMap.has(turnoEfetivo)) {
      turnoSalasMap.set(turnoEfetivo, new Set<string>());
    }
    turnoSalasMap.get(turnoEfetivo)!.add(`${cidade} - ${unidade}: ${salaBase}`);
  }

  // Ordenar dias e calcular alerta para cada sala
  const salasArray: SalaResumo[] = [];
  let totalAlerta = 0;

  salasMap.forEach((sala) => {
    sala.diasUsados.sort((a, b) => {
      const idxA = DIAS_ORDEM.indexOf(a as any);
      const idxB = DIAS_ORDEM.indexOf(b as any);
      if (idxA !== -1 && idxB !== -1) return idxA - idxB;
      return a.localeCompare(b);
    });

    // Regra de negócio explícita do usuário:
    // "e caso alguma sala esteja usada somente em um turno e um dia da semana você crie um alerta"
    sala.isAlerta = sala.turnosUsados.length === 1 && sala.diasUsados.length === 1;
    if (sala.isAlerta) {
      totalAlerta++;
    }

    salasArray.push(sala);
  });

  // Ordena salas: Alertas primeiro, depois por cidade e nome
  salasArray.sort((a, b) => {
    if (a.isAlerta !== b.isAlerta) return a.isAlerta ? -1 : 1;
    if (a.cidade !== b.cidade) return a.cidade.localeCompare(b.cidade);
    return a.salaBase.localeCompare(b.salaBase, undefined, { numeric: true });
  });

  // Estatísticas por turno
  const salasPorTurno: TurnoEstatistica[] = Array.from(turnoSalasMap.entries())
    .map(([turno, salasSet]) => ({
      turno,
      totalSalasUnicas: salasSet.size,
      salas: Array.from(salasSet).sort(),
    }))
    .sort((a, b) => b.totalSalasUnicas - a.totalSalasUnicas);

  return {
    totalRegistros: rows.length,
    totalSalasUnicas: salasArray.length,
    totalSalasAlerta: totalAlerta,
    salas: salasArray,
    salasPorTurno,
    cidades: Array.from(cidadesSet).sort(),
    unidades: Array.from(unidadesSet).sort(),
    turnosDisponiveis: Array.from(turnosSet).sort(),
  };
}

/**
 * Lê o arquivo Excel/CSV e mapeia as colunas:
 * Cidade / Unidade / Turno / Dias / Turno / Sala
 */
export async function parsePlanilhaConferencia(file: File): Promise<ConferenciaResultado> {
  const buffer = await file.arrayBuffer();
  const wb = XLSX.read(buffer, { type: "array" });
  const sheetName = wb.SheetNames[0];
  if (!sheetName) throw new Error("Planilha vazia ou sem abas válidas.");

  const ws = wb.Sheets[sheetName];
  const matrix = XLSX.utils.sheet_to_json<any[]>(ws, { header: 1, defval: "" });

  if (!matrix || matrix.length < 2) {
    throw new Error("A planilha não contém linhas suficientes de dados (mínimo cabeçalho + 1 linha).");
  }

  // Identificar índices das colunas no cabeçalho (linha 0)
  const headers = matrix[0].map((h) => String(h || "").trim().toUpperCase());

  // Procura pelos nomes ou posições
  let colCidade = -1;
  let colUnidade = -1;
  let colTurno1 = -1;
  let colDias = -1;
  let colTurno2 = -1;
  let colSala = -1;

  headers.forEach((h, idx) => {
    if (colCidade === -1 && (h.includes("CIDADE") || h.includes("POLO") || h.includes("MUNICIPIO"))) {
      colCidade = idx;
    } else if (colUnidade === -1 && (h.includes("UNIDADE") || h.includes("CAMPUS") || h.includes("COD"))) {
      colUnidade = idx;
    } else if (colDias === -1 && (h.includes("DIA") || h.includes("SEMANA"))) {
      colDias = idx;
    } else if (colSala === -1 && (h.includes("SALA") || h.includes("ESPACO") || h.includes("LAB"))) {
      colSala = idx;
    } else if (h.includes("TURNO")) {
      if (colTurno1 === -1) {
        colTurno1 = idx;
      } else if (colTurno2 === -1) {
        colTurno2 = idx;
      }
    }
  });

  // Se não encontrou por nome, adota a ordem padrão especificada:
  // Col 0: Cidade, Col 1: Unidade, Col 2: Turno, Col 3: Dias, Col 4: Turno, Col 5: Sala
  if (colCidade === -1) colCidade = 0;
  if (colUnidade === -1) colUnidade = 1;
  if (colTurno1 === -1) colTurno1 = 2;
  if (colDias === -1) colDias = 3;
  if (colTurno2 === -1) colTurno2 = 4;
  if (colSala === -1) colSala = 5;

  const rows: RawImportRow[] = [];

  for (let r = 1; r < matrix.length; r++) {
    const line = matrix[r];
    if (!line || line.every((c) => c === "" || c === null || c === undefined)) {
      continue; // Ignora linha vazia
    }

    const cidade = String(line[colCidade] || "").trim();
    const unidade = String(line[colUnidade] || "").trim();
    const turnoCurso = String(line[colTurno1] || "").trim();
    const dias = String(line[colDias] || "").trim();
    const turnoSala = String(line[colTurno2] || "").trim();
    const sala = String(line[colSala] || "").trim();

    if (!sala && !cidade && !dias) continue;

    rows.push({
      cidade,
      unidade,
      turnoCurso,
      dias,
      turnoSala,
      sala,
      linhaOriginal: r + 1,
    });
  }

  if (rows.length === 0) {
    throw new Error("Nenhum registro válido foi encontrado na planilha importada.");
  }

  return processarConferenciaSalas(rows);
}

/**
 * Gera e baixa uma planilha modelo .xlsx pré-preenchida para o usuário testar
 */
export function baixarPlanilhaModeloConferencia(): void {
  const headers = ["Cidade", "Unidade", "Turno", "Dias", "Turno", "Sala"];
  const exemplo = [
    ["Fortaleza", "Campus Central", "NOITE", "Segunda, Quarta", "NOITE AB", "Sala 01 (Em NAB)"],
    ["Fortaleza", "Campus Central", "NOITE", "Terça, Quinta", "NOITE CD", "Sala 01 (Em NCD)"],
    ["Fortaleza", "Campus Central", "MANHÃ", "Sexta", "MANHÃ M1", "Sala 02 (Em MN1)"], // Sala 02: 1 dia e 1 turno -> ALERTA
    ["Belém", "Unidade 01", "NOITE", "Segunda a Sexta", "NOITE", "Sala 101"],
    ["Belém", "Unidade 01", "TARDE", "Quarta", "TARDE T1", "Lab Informática 01 (Em TT1)"], // 1 dia e 1 turno -> ALERTA
    ["Manaus", "Sede", "MANHÃ", "Segunda, Terça, Quarta", "MANHÃ M1", "Auditório Principal"],
    ["Manaus", "Sede", "NOITE", "Quinta", "NOITE N1", "Sala 05 (Em N1)"], // 1 dia e 1 turno -> ALERTA
  ];

  const ws = XLSX.utils.aoa_to_sheet([headers, ...exemplo]);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Conferencia_Salas");
  XLSX.writeFile(wb, "modelo_conferencia_salas.xlsx");
}

/**
 * Exporta o resultado da conferência em formato Excel consolidado
 */
export function exportarResultadoConferenciaXLSX(resultado: ConferenciaResultado): void {
  // Aba 1: Resumo das Salas
  const headersSalas = [
    "Status",
    "Cidade",
    "Unidade",
    "Sala Base",
    "Nomes Originais Identificados",
    "Qtd Dias Usados",
    "Dias da Semana",
    "Qtd Turnos Usados",
    "Turnos Alocados",
    "Total Ocorrências",
  ];

  const rowsSalas = resultado.salas.map((s) => [
    s.isAlerta ? "ALERTA (1 TURNO E 1 DIA)" : "REGULAR",
    s.cidade,
    s.unidade,
    s.salaBase,
    s.nomesOriginais.join(" | "),
    s.diasUsados.length,
    s.diasUsados.join(", "),
    s.turnosUsados.length,
    s.turnosUsados.join(", "),
    s.totalOcorrencias,
  ]);

  const wsSalas = XLSX.utils.aoa_to_sheet([headersSalas, ...rowsSalas]);

  // Aba 2: Contagem por Turno
  const headersTurno = ["Turno", "Qtd Salas Únicas", "Lista de Salas"];
  const rowsTurno = resultado.salasPorTurno.map((t) => [
    t.turno,
    t.totalSalasUnicas,
    t.salas.join("; "),
  ]);
  const wsTurno = XLSX.utils.aoa_to_sheet([headersTurno, ...rowsTurno]);

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, wsSalas, "Resumo_Salas");
  XLSX.utils.book_append_sheet(wb, wsTurno, "Salas_Por_Turno");

  const dataAtual = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(wb, `relatorio_conferencia_salas_${dataAtual}.xlsx`);
}

/**
 * Exporta a contagem de salas por unidade, separada por turno, com total por unidade
 */
export function exportarSalasPorUnidadeXLSX(resultado: ConferenciaResultado): void {
  const turnos = [...resultado.turnosDisponiveis].sort();

  // chave: cidade__unidade -> turno -> Set(salaBase)
  const mapa = new Map<string, { cidade: string; unidade: string; porTurno: Map<string, Set<string>>; todas: Set<string> }>();

  for (const sala of resultado.salas) {
    const key = `${sala.cidade}__${sala.unidade}`;
    if (!mapa.has(key)) {
      mapa.set(key, { cidade: sala.cidade, unidade: sala.unidade, porTurno: new Map(), todas: new Set() });
    }
    const item = mapa.get(key)!;
    item.todas.add(sala.salaBase);
    for (const oc of sala.detalhesOcorrencias) {
      if (!item.porTurno.has(oc.turnoEfetivo)) item.porTurno.set(oc.turnoEfetivo, new Set());
      item.porTurno.get(oc.turnoEfetivo)!.add(sala.salaBase);
    }
  }

  const headers = ["Cidade", "Unidade", ...turnos, "Total de Salas (únicas)"];

  const linhas = Array.from(mapa.values())
    .sort((a, b) => a.cidade.localeCompare(b.cidade) || a.unidade.localeCompare(b.unidade))
    .map((item) => [
      item.cidade,
      item.unidade,
      ...turnos.map((t) => item.porTurno.get(t)?.size ?? 0),
      item.todas.size,
    ]);

  // Linha de totais gerais
  const totalGeral = [
    "TOTAL GERAL",
    "",
    ...turnos.map((t) =>
      linhas.reduce((acc, l) => acc + (l[headers.indexOf(t)] as number), 0)
    ),
    linhas.reduce((acc, l) => acc + (l[headers.length - 1] as number), 0),
  ];

  const ws = XLSX.utils.aoa_to_sheet([headers, ...linhas, [], totalGeral]);
  ws["!cols"] = headers.map((h, i) => ({ wch: i < 2 ? 26 : Math.max(12, h.length + 2) }));

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Salas_Por_Unidade");

  const dataAtual = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(wb, `salas_por_unidade_turno_${dataAtual}.xlsx`);
}
