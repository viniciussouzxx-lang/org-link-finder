export const DOCUMENT_CATEGORIES = [
  { key: "contrato", label: "Contratos e aditivos" },
  { key: "alvara", label: "Alvarás e licenças" },
  { key: "avcb", label: "AVCB" },
  { key: "clcb", label: "CLCB" },
  { key: "planta", label: "Plantas" },
  { key: "iptu", label: "IPTU" },
  { key: "cnpj", label: "CNPJ" },
  { key: "mapa_risco", label: "Mapas de risco" },
  { key: "outros", label: "Outros documentos" },
] as const;

export type DocumentCategory = typeof DOCUMENT_CATEGORIES[number]["key"];

export const documentCategoryLabel = (key: string) =>
  DOCUMENT_CATEGORIES.find((category) => category.key === key)?.label ?? "Outros documentos";
