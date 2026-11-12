import { describe, expect, it } from "vitest";
import * as XLSX from "xlsx";
import { normalizarDias, parsePlanilhaConferencia } from "./conferenciaSalas";

function planilha(matrix: string[][]): File {
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet(matrix), "Salas");
  const buffer = XLSX.write(workbook, { type: "array", bookType: "xlsx" });
  return { arrayBuffer: async () => buffer } as File;
}

describe("conferência de salas", () => {
  it("lê QUA QUI como Quarta e Quinta", () => {
    expect(normalizarDias("QUA QUI")).toEqual(["Quarta", "Quinta"]);
  });

  it("mantém nomes completos, separadores anteriores e dias únicos", () => {
    expect(normalizarDias("Quinta-feira / quarta-feira e QUA; SEG + TER"))
      .toEqual(["Segunda", "Terça", "Quarta", "Quinta"]);
  });

  it("importa apenas um turno sem interpretar a sala como turno", async () => {
    const resultado = await parsePlanilhaConferencia(planilha([
      ["Cidade", "Unidade", "Turno", "Dias", "Sala"],
      ["Fortaleza", "Central", "NOITE AB", "QUA QUI", "Sala 01"],
    ]));
    expect(resultado.turnosDisponiveis).toEqual(["NOITE AB"]);
    expect(resultado.salas[0].salaBase).toBe("Sala 01");
    expect(resultado.salas[0].diasUsados).toEqual(["Quarta", "Quinta"]);
  });

  it("preserva a leitura do modelo antigo com dois turnos", async () => {
    const resultado = await parsePlanilhaConferencia(planilha([
      ["Cidade", "Unidade", "Turno", "Dias", "Turno", "Sala"],
      ["Fortaleza", "Central", "NOITE", "QUA QUI", "NOITE CD", "Sala 02"],
    ]));
    expect(resultado.turnosDisponiveis).toEqual(["NOITE CD"]);
    expect(resultado.salas[0].salaBase).toBe("Sala 02");
  });
});