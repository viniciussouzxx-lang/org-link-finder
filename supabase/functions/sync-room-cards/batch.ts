export interface CidadeTotais {
  cidade: string;
  total_salas: number;
  usage: { turno: string; salas_usadas: number }[];
}

export function parseCidades(body: unknown): CidadeTotais[] {
  const cidades = (body as { cidades?: unknown } | null)?.cidades;
  if (!Array.isArray(cidades) || cidades.length === 0) {
    throw new Error("Nenhuma cidade recebida. Nada foi alterado.");
  }
  const nomes = new Set<string>();
  const validCount = (value: unknown): value is number =>
    typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= 2147483647;
  return cidades.map((item) => {
    const cidade = typeof item?.cidade === "string" ? item.cidade.trim() : "";
    if (!cidade || nomes.has(cidade) || !validCount(item?.total_salas) || !Array.isArray(item?.usage)) {
      throw new Error("Cidade ou total de salas inválido ou duplicado. Nada foi alterado.");
    }
    nomes.add(cidade);
    const turnos = new Set<string>();
    const usage = item.usage.map((u: { turno?: unknown; salas_usadas?: unknown } | null) => {
      const turno = typeof u?.turno === "string" ? u.turno.trim() : "";
      if (!turno || turnos.has(turno) || !validCount(u?.salas_usadas)) {
        throw new Error("Turno ou quantidade de salas inválido ou duplicado. Nada foi alterado.");
      }
      turnos.add(turno);
      return { turno, salas_usadas: u.salas_usadas };
    });
    return { cidade, total_salas: item.total_salas, usage };
  });
}

interface BatchClient {
  rpc: (name: string, params: { p_cidades: CidadeTotais[] }) => PromiseLike<{
    data: unknown;
    error: { message: string } | null;
  }>;
}

export async function syncRoomCardsBatch(client: BatchClient, cidades: CidadeTotais[]) {
  const { data, error } = await client.rpc("sync_room_cards_batch", { p_cidades: cidades });
  if (error) throw new Error(error.message);
  return data;
}