import { describe, expect, it, vi } from "vitest";
import { parseCidades, syncRoomCardsBatch } from "../../supabase/functions/sync-room-cards/batch";

describe("room-card batch synchronization", () => {
  it("sends all 197 cities in one database request instead of sequential city writes", async () => {
    const cidades = Array.from({ length: 197 }, (_, i) => ({
      cidade: `Cidade ${i}`, total_salas: 10,
      usage: [{ turno: "Noite AB", salas_usadas: 7 }],
    }));
    const rpc = vi.fn().mockResolvedValue({ data: { success: true, cidades: 197, turnos: 197 }, error: null });
    expect(await syncRoomCardsBatch({ rpc }, parseCidades({ cidades })))
      .toEqual({ success: true, cidades: 197, turnos: 197 });
    expect(rpc).toHaveBeenCalledTimes(1);
    expect(rpc).toHaveBeenCalledWith("sync_room_cards_batch", { p_cidades: cidades });
  });

  it("reports database failures instead of reporting a successful update", async () => {
    const rpc = vi.fn().mockResolvedValue({ data: null, error: { message: "write failed" } });
    await expect(syncRoomCardsBatch({ rpc }, [])).rejects.toThrow("write failed");
  });

  it("rejects invalid quantities and duplicate cities before writing", () => {
    const cidade = { cidade: "Fortaleza", total_salas: 5, usage: [] };
    expect(() => parseCidades({ cidades: [{ ...cidade, total_salas: -1 }] })).toThrow();
    expect(() => parseCidades({ cidades: [cidade, cidade] })).toThrow();
  });

  it("preserves zero totals and empty usage to clear a city's previous shifts", () => {
    expect(parseCidades({ cidades: [{ cidade: "Fortaleza", total_salas: 0, usage: [] }] }))
      .toEqual([{ cidade: "Fortaleza", total_salas: 0, usage: [] }]);
  });
});