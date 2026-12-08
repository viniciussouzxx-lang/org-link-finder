import { assertEquals } from "https://deno.land/std@0.224.0/assert/assert_equals.ts";
import {
  classifyDriveDocument,
  matchFolderToUnits,
  normalizeDriveName,
} from "../_shared/googleDrive.ts";

const units = [
  { id: "1", cidade: "Abaetetuba", estado: "PA", codigo: "UNI-ABT-01" },
  { id: "2", cidade: "São João", estado: "SP", codigo: "UNI-SJSP-02" },
  { id: "3", cidade: "São João", estado: "MG", codigo: "UNI-SJMG-03" },
];

Deno.test("normaliza acentos, separadores e maiúsculas", () => {
  assertEquals(normalizeDriveName("  Abaetetuba_PA "), "abaetetuba pa");
  assertEquals(normalizeDriveName("São-João  SP"), "sao joao sp");
});

Deno.test("associa pasta por cidade e estado", () => {
  assertEquals(matchFolderToUnits("Abaetetuba_PA", units).map((unit) => unit.id), ["1"]);
});

Deno.test("associa pasta por código da unidade", () => {
  assertEquals(matchFolderToUnits("UNI_ABT_01", units).map((unit) => unit.id), ["1"]);
});

Deno.test("não escolhe automaticamente cidade ambígua", () => {
  assertEquals(matchFolderToUnits("São João", units).map((unit) => unit.id), ["2", "3"]);
  assertEquals(matchFolderToUnits("São João - MG", units).map((unit) => unit.id), ["3"]);
});

Deno.test("classifica todas as categorias pelo nome do arquivo e das pastas", () => {
  assertEquals(classifyDriveDocument("Contratos", "Aditivo 2026.pdf"), "contrato");
  assertEquals(classifyDriveDocument("Alvará de funcionamento.pdf"), "alvara");
  assertEquals(classifyDriveDocument("AVCB renovado.pdf"), "avcb");
  assertEquals(classifyDriveDocument("CLCB.pdf"), "clcb");
  assertEquals(classifyDriveDocument("Planta baixa.dwg"), "planta");
  assertEquals(classifyDriveDocument("IPTU 2026.pdf"), "iptu");
  assertEquals(classifyDriveDocument("Cartão CNPJ.pdf"), "cnpj");
  assertEquals(classifyDriveDocument("Mapa de Risco.pdf"), "mapa_risco");
  assertEquals(classifyDriveDocument("Outros", "Foto da fachada.jpg"), "outros");
});
