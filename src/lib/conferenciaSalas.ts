import * as XLSX from "xlsx";
import ExcelJS from "exceljs";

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
  isAlerta: boolean; // true se usada somente em 1 turno E até 2 dias da semana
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

    // Regra de negócio: alerta quando a sala é usada em apenas 1 turno
    // e em até 2 dias da semana
    sala.isAlerta = sala.turnosUsados.length === 1 && sala.diasUsados.length <= 2;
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
    s.isAlerta ? "ALERTA (1 TURNO E ATÉ 2 DIAS)" : "REGULAR",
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
 * Turnos considerados no cálculo da coluna Total (únicas):
 * "Noite", "Noite AB", "Noite CD", "Noite EF", "Noite N1", "Noite N2", "Noite N3"
 */
export const TURNOS_NOITE_TOTAL_SET = new Set([
  "NOITE",
  "NOITE AB",
  "NOITE CD",
  "NOITE EF",
  "NOITE N1",
  "NOITE N2",
  "NOITE N3",
  "NAB",
  "NCD",
  "NEF",
  "N1",
  "N2",
  "N3",
]);

export function isTurnoNoiteTotal(turno: string | undefined | null): boolean {
  if (!turno) return false;
  return TURNOS_NOITE_TOTAL_SET.has(turno.trim().toUpperCase());
}

/**
 * Exporta a contagem de salas por unidade, separada por turno, com:
 * - Coluna Total considerando exclusivamente turnos da Noite (Noite, Noite AB, Noite CD, Noite EF, Noite N1, Noite N2, Noite N3).
 * - Indicativo visual e detalhado das salas em alerta.
 * - Guia complementar "Salas em Alerta" com lista completa de salas com alerta.
 */
export async function exportarSalasPorUnidadeXLSX(resultado: ConferenciaResultado): Promise<void> {
  const turnos = [...resultado.turnosDisponiveis].sort();

  // chave: cidade__unidade -> dados consolidados
  const mapa = new Map<
    string,
    {
      cidade: string;
      unidade: string;
      porTurno: Map<string, Set<string>>;
      salasNoite: Set<string>; // salas únicas nos turnos da noite válidos
      salasAlerta: SalaResumo[]; // salas desta unidade que estão em alerta
    }
  >();

  for (const sala of resultado.salas) {
    const key = `${sala.cidade}__${sala.unidade}`;
    if (!mapa.has(key)) {
      mapa.set(key, {
        cidade: sala.cidade,
        unidade: sala.unidade,
        porTurno: new Map(),
        salasNoite: new Set(),
        salasAlerta: [],
      });
    }
    const item = mapa.get(key)!;

    // Se a sala estiver em alerta, salva para exibição na unidade
    if (sala.isAlerta) {
      item.salasAlerta.push(sala);
    }

    // Identificar ocorrências por turno
    for (const oc of sala.detalhesOcorrencias) {
      if (!item.porTurno.has(oc.turnoEfetivo)) {
        item.porTurno.set(oc.turnoEfetivo, new Set());
      }
      item.porTurno.get(oc.turnoEfetivo)!.add(sala.salaBase);

      // Se a ocorrência foi em um turno da noite especificado, computa nas salas de noite
      if (isTurnoNoiteTotal(oc.turnoEfetivo)) {
        item.salasNoite.add(sala.salaBase);
      }
    }

    // Caso a sala tenha turnoUsado da noite mesmo sem match direto na ocorrência
    if (sala.turnosUsados.some((t) => isTurnoNoiteTotal(t))) {
      item.salasNoite.add(sala.salaBase);
    }
  }

  const itens = Array.from(mapa.values()).sort(
    (a, b) => a.cidade.localeCompare(b.cidade) || a.unidade.localeCompare(b.unidade)
  );

  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Salas por Unidade", {
    views: [{ state: "frozen", xSplit: 2, ySplit: 3 }],
  });

  const headers = [
    "Cidade",
    "Unidade",
    ...turnos,
    "Total Noite (únicas)",
    "Salas em Alerta (Qtd)",
    "Salas em Alerta (Identificação)",
  ];

  const totalCols = headers.length;
  const colTotalNoiteIdx = 2 + turnos.length + 1; // 1-based index da coluna Total Noite
  const colQtdAlertaIdx = colTotalNoiteIdx + 1;
  const colDetalhesAlertaIdx = colQtdAlertaIdx + 1;

  const AZUL = "1D4ED8";
  const LARANJA = "EA580C";
  const AMBAR = "D97706";
  const bordaFina: Partial<ExcelJS.Borders> = {
    top: { style: "thin", color: { argb: "FFD4D4D4" } },
    bottom: { style: "thin", color: { argb: "FFD4D4D4" } },
    left: { style: "thin", color: { argb: "FFD4D4D4" } },
    right: { style: "thin", color: { argb: "FFD4D4D4" } },
  };

  // Linha 1: Título Principal
  ws.mergeCells(1, 1, 1, totalCols);
  const titulo = ws.getCell(1, 1);
  titulo.value = "SALAS UTILIZADAS POR UNIDADE E TURNO";
  titulo.font = { bold: true, size: 14, color: { argb: "FFFFFFFF" } };
  titulo.alignment = { horizontal: "center", vertical: "middle" };
  titulo.fill = { type: "pattern", pattern: "solid", fgColor: { argb: `FF${AZUL}` } };
  ws.getRow(1).height = 26;

  // Linha 2: Subtítulo / Legenda
  ws.mergeCells(2, 1, 2, totalCols);
  const sub = ws.getCell(2, 1);
  sub.value = `Gerado em ${new Date().toLocaleDateString("pt-BR")} · ${itens.length} unidades · Total = apenas turnos Noite (Noite, Noite AB, CD, EF, N1, N2, N3) · ⚠️ Indicativo de salas em alerta`;
  sub.font = { italic: true, size: 9.5, color: { argb: "FF475569" } };
  sub.alignment = { horizontal: "center", vertical: "middle" };
  ws.getRow(2).height = 20;

  // Linha 3: Cabeçalho da Tabela
  const headerRow = ws.getRow(3);
  headers.forEach((h, i) => {
    const c = headerRow.getCell(i + 1);
    c.value = h;
    c.font = { bold: true, color: { argb: "FFFFFFFF" } };
    c.alignment = { horizontal: i < 2 ? "left" : "center", vertical: "middle", wrapText: true };
    c.border = bordaFina;

    if (i + 1 === colTotalNoiteIdx) {
      // Destaque para coluna de Total Noite
      c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF1E40AF" } };
    } else if (i + 1 >= colQtdAlertaIdx) {
      // Destaque em âmbar para alertas
      c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: `FF${AMBAR}` } };
    } else {
      c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: `FF${LARANJA}` } };
    }
  });
  headerRow.height = 24;

  // Linhas de dados com cores alternadas
  itens.forEach((item, idx) => {
    const row = ws.getRow(4 + idx);
    const qtdAlerta = item.salasAlerta.length;
    const textoAlerta = qtdAlerta > 0
      ? item.salasAlerta.map((s) => `${s.salaBase} [${s.turnosUsados.join(", ")} · ${s.diasUsados.length} dia(s): ${s.diasUsados.join("/")}]`).join(" | ")
      : "-";

    const valores: (string | number | null)[] = [
      item.cidade,
      item.unidade,
      ...turnos.map((t) => item.porTurno.get(t)?.size ?? 0),
      item.salasNoite.size,
      qtdAlerta === 0 ? "-" : qtdAlerta,
      textoAlerta,
    ];

    valores.forEach((v, i) => {
      const c = row.getCell(i + 1);
      const colNum = i + 1;
      const isTotalNoite = colNum === colTotalNoiteIdx;
      const isQtdAlerta = colNum === colQtdAlertaIdx;
      const isDetalhesAlerta = colNum === colDetalhesAlertaIdx;

      c.value = typeof v === "number" && v === 0 && colNum >= 3 && !isTotalNoite ? "-" : v;
      c.alignment = {
        horizontal: i < 2 || isDetalhesAlerta ? "left" : "center",
        vertical: "middle",
        wrapText: isDetalhesAlerta,
      };
      c.border = bordaFina;

      // Cor padrão zebrada
      if (idx % 2 === 1) {
        c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF3F6FB" } };
      }

      // Estilo da coluna Total Noite
      if (isTotalNoite) {
        c.font = { bold: true, color: { argb: "FF1E3A8A" } };
        c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFE0E7FF" } };
      }

      // Estilo da coluna Salas em Alerta (Qtd)
      if (isQtdAlerta && qtdAlerta > 0) {
        c.font = { bold: true, color: { argb: "FFB91C1C" } };
        c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFFEF3C7" } };
      }

      // Estilo da coluna Detalhes de Alerta
      if (isDetalhesAlerta && qtdAlerta > 0) {
        c.font = { color: { argb: "FF9A3412" }, size: 9.5 };
        c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFFFFBEB" } };
      }
    });
  });

  // Linha de total geral
  const totalRow = ws.getRow(4 + itens.length);
  const totalSalasNoiteGeral = itens.reduce((acc, it) => acc + it.salasNoite.size, 0);
  const totalSalasAlertaGeral = itens.reduce((acc, it) => acc + it.salasAlerta.length, 0);

  const totais: (string | number)[] = [
    "TOTAL GERAL",
    "",
    ...turnos.map((t) => itens.reduce((acc, it) => acc + (it.porTurno.get(t)?.size ?? 0), 0)),
    totalSalasNoiteGeral,
    totalSalasAlertaGeral === 0 ? "-" : totalSalasAlertaGeral,
    totalSalasAlertaGeral > 0
      ? `${totalSalasAlertaGeral} sala(s) em alerta no total (veja detalhes na guia 'Salas em Alerta')`
      : "Nenhuma sala em alerta",
  ];

  totais.forEach((v, i) => {
    const c = totalRow.getCell(i + 1);
    const colNum = i + 1;
    const isQtdAlerta = colNum === colQtdAlertaIdx;

    c.value = v;
    c.font = { bold: true, color: { argb: "FFFFFFFF" } };
    c.alignment = { horizontal: i < 2 || colNum === colDetalhesAlertaIdx ? "left" : "center", vertical: "middle" };
    c.border = bordaFina;

    if (isQtdAlerta && totalSalasAlertaGeral > 0) {
      c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFB91C1C" } };
    } else {
      c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: `FF${AZUL}` } };
    }
  });
  totalRow.height = 22;

  // Larguras e filtro da primeira aba
  ws.getColumn(1).width = 24; // Cidade
  ws.getColumn(2).width = 30; // Unidade
  for (let i = 3; i <= 2 + turnos.length; i++) {
    ws.getColumn(i).width = Math.max(11, headers[i - 1].length + 3);
  }
  ws.getColumn(colTotalNoiteIdx).width = 22;
  ws.getColumn(colQtdAlertaIdx).width = 22;
  ws.getColumn(colDetalhesAlertaIdx).width = 50;

  ws.autoFilter = { from: { row: 3, column: 1 }, to: { row: 3, column: totalCols } };

  // ==========================================
  // ABA 2: Detalhamento de Todas as Salas em Alerta
  // ==========================================
  const wsAlertas = wb.addWorksheet("Salas em Alerta", {
    views: [{ state: "frozen", ySplit: 2 }],
  });

  const headersAlertaSheet = [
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
    "Motivo do Alerta",
  ];

  // Linha 1 da aba Alertas: Título em destaque
  wsAlertas.mergeCells(1, 1, 1, headersAlertaSheet.length);
  const tituloAlertas = wsAlertas.getCell(1, 1);
  tituloAlertas.value = `RELATÓRIO DE SALAS EM ALERTA (${resultado.totalSalasAlerta} salas) — Critério: Usadas em apenas 1 turno e até 2 dias da semana`;
  tituloAlertas.font = { bold: true, size: 12, color: { argb: "FFFFFFFF" } };
  tituloAlertas.alignment = { horizontal: "center", vertical: "middle" };
  tituloAlertas.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFDC2626" } };
  wsAlertas.getRow(1).height = 24;

  // Linha 2 da aba Alertas: Cabeçalho
  const headerRowAlertas = wsAlertas.getRow(2);
  headersAlertaSheet.forEach((h, i) => {
    const c = headerRowAlertas.getCell(i + 1);
    c.value = h;
    c.font = { bold: true, color: { argb: "FFFFFFFF" } };
    c.alignment = { horizontal: i < 4 ? "left" : "center", vertical: "middle" };
    c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFB91C1C" } };
    c.border = bordaFina;
  });
  headerRowAlertas.height = 22;

  const salasEmAlerta = resultado.salas.filter((s) => s.isAlerta);

  if (salasEmAlerta.length === 0) {
    const rowVazia = wsAlertas.getRow(3);
    wsAlertas.mergeCells(3, 1, 3, headersAlertaSheet.length);
    const cellVazia = rowVazia.getCell(1);
    cellVazia.value = "Nenhuma sala em estado de alerta identificada na planilha.";
    cellVazia.alignment = { horizontal: "center", vertical: "middle" };
    cellVazia.font = { italic: true, color: { argb: "FF16A34A" } };
    rowVazia.height = 20;
  } else {
    salasEmAlerta.forEach((sala, idx) => {
      const row = wsAlertas.getRow(3 + idx);
      const rowVals = [
        "ALERTA ⚠️",
        sala.cidade,
        sala.unidade,
        sala.salaBase,
        sala.nomesOriginais.join(" | "),
        sala.diasUsados.length,
        sala.diasUsados.join(", "),
        sala.turnosUsados.length,
        sala.turnosUsados.join(", "),
        sala.totalOcorrencias,
        "Usada em apenas 1 turno e até 2 dias da semana",
      ];

      rowVals.forEach((v, i) => {
        const c = row.getCell(i + 1);
        c.value = v;
        c.alignment = { horizontal: i < 4 || i === 10 ? "left" : "center", vertical: "middle" };
        c.border = bordaFina;

        if (idx % 2 === 1) {
          c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFFEF2F2" } };
        }

        if (i === 0) {
          c.font = { bold: true, color: { argb: "FFB91C1C" } };
          c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFFEF3C7" } };
        }
      });
      row.height = 20;
    });
  }

  // Larguras da aba de alertas
  wsAlertas.getColumn(1).width = 16;
  wsAlertas.getColumn(2).width = 22;
  wsAlertas.getColumn(3).width = 28;
  wsAlertas.getColumn(4).width = 24;
  wsAlertas.getColumn(5).width = 32;
  wsAlertas.getColumn(6).width = 16;
  wsAlertas.getColumn(7).width = 24;
  wsAlertas.getColumn(8).width = 18;
  wsAlertas.getColumn(9).width = 24;
  wsAlertas.getColumn(10).width = 18;
  wsAlertas.getColumn(11).width = 46;
  wsAlertas.autoFilter = { from: { row: 2, column: 1 }, to: { row: 2, column: headersAlertaSheet.length } };

  // Salvar e fazer download
  const dataAtual = new Date().toISOString().slice(0, 10);
  const buffer = await wb.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `salas_por_unidade_turno_${dataAtual}.xlsx`;
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * Nome canônico dos turnos usados nos cards do dashboard (tabela room_usage)
 */
const TURNO_CARD_CANONICO: Record<string, string> = {
  "MANHÃ": "Manhã",
  "MANHA": "Manhã",
  "MANHÃ M1": "Manhã M1",
  "MANHÃ M2": "Manhã M2",
  "MANHÃ M3": "Manhã M3",
  "TARDE": "Tarde",
  "TARDE T1": "Tarde T1",
  "TARDE T2": "Tarde T2",
  "NOITE": "Noite",
  "NOITE N1": "Noite N1",
  "NOITE N2": "Noite N2",
  "NOITE N3": "Noite N3",
  "NOITE AB": "Noite AB",
  "NOITE CD": "Noite CD",
  "NOITE EF": "Noite EF",
};

export function turnoCanonicoCard(turno: string): string | null {
  const t = (turno || "").trim().toUpperCase();
  const mapeado = TURNO_PAREN_MAP[t] || t;
  return TURNO_CARD_CANONICO[mapeado] ?? null;
}

export interface CidadeSalasTotais {
  cidade: string;
  total_salas: number;
  usage: { turno: string; salas_usadas: number }[];
}

/**
 * Calcula, a partir do resultado da conferência, o total de salas únicas por
 * cidade e a quantidade de salas utilizadas por turno (base dos cards do dashboard).
 */
export function calcularTotaisSalasPorCidade(
  resultado: ConferenciaResultado
): CidadeSalasTotais[] {
  const porCidade = new Map<string, { todas: Set<string>; turnos: Map<string, Set<string>> }>();

  for (const sala of resultado.salas) {
    if (!sala.cidade) continue;
    if (!porCidade.has(sala.cidade)) {
      porCidade.set(sala.cidade, { todas: new Set(), turnos: new Map() });
    }
    const item = porCidade.get(sala.cidade)!;
    const idSala = `${sala.unidade}::${sala.salaBase}`;
    item.todas.add(idSala);

    const turnosSala = new Set<string>();
    for (const oc of sala.detalhesOcorrencias) turnosSala.add(oc.turnoEfetivo);
    for (const t of sala.turnosUsados) turnosSala.add(t);

    for (const t of turnosSala) {
      const canon = turnoCanonicoCard(t);
      if (!canon) continue;
      if (!item.turnos.has(canon)) item.turnos.set(canon, new Set());
      item.turnos.get(canon)!.add(idSala);
    }
  }

  return Array.from(porCidade.entries())
    .map(([cidade, v]) => ({
      cidade,
      total_salas: v.todas.size,
      usage: Array.from(v.turnos.entries())
        .map(([turno, salas]) => ({ turno, salas_usadas: salas.size }))
        .sort((a, b) => a.turno.localeCompare(b.turno)),
    }))
    .sort((a, b) => a.cidade.localeCompare(b.cidade));
}
