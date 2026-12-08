import { describe, it, expect } from "vitest";
import { matchFolder, classify } from "./docImport";
const U = [
  { id: "1", codigo: "101", cidade: "Belém", estado: "PA" },
  { id: "2", codigo: "102", cidade: "Porto Velho", estado: "RO" },
  { id: "3", codigo: "103", cidade: "Porto Velho", estado: "RO" },
  { id: "4", codigo: "104", cidade: "São Luís", estado: "MA" },
];
describe("matchFolder", () => {
  it("ignora acentos e espaços", () => expect(matchFolder(" belem ", U)).toMatchObject({ kind: "aproximada", candidates: [U[0]] }));
  it("pede confirmação com mais de uma unidade", () => expect(matchFolder("Porto Velho", U).kind).toBe("ambigua"));
  it("usa o código para desempatar", () => expect(matchFolder("Porto Velho 103", U).candidates).toEqual([U[2]]));
  it("detecta erro de grafia", () => expect(matchFolder("Sao Luiz - MA", U).candidates).toEqual([U[3]]));
  it("sem correspondência", () => expect(matchFolder("Manaus", U).kind).toBe("nenhuma"));
});
describe("classify", () => {
  it("categorias", () => {
    expect(classify("Contratos/aditivo 2.pdf")).toBe("contrato");
    expect(classify("ALVARÁ funcionamento.pdf")).toBe("alvara");
    expect(classify("AVCB.pdf")).toBe("avcb");
    expect(classify("Planta baixa.dwg")).toBe("planta");
    expect(classify("foto fachada.jpg")).toBe("outros");
  });
});
