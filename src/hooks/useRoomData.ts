import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const RAW_TURNO_ORDER = [
  "Manhã M1", "Manhã M2", "Manhã",
  "Tarde T1", "Tarde T2", "Tarde",
  "Noite N1", "Noite N2", "Noite N3", "Noite",
  "Noite AB", "Noite CD", "Noite EF",
];

export const TURNO_ORDER = RAW_TURNO_ORDER;

export interface RoomUsage { cidade: string; turno: string; salas_usadas: number; }

export const useRoomCities = () =>
  useQuery({
    queryKey: ["room-cities"],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("room_counts")
        .select("cidade")
        .order("cidade");
      if (error) throw error;
      return (data as { cidade: string }[]).map((r) => r.cidade);
    },
  });

export const useRoomData = (cidade: string | null) =>
  useQuery({
    queryKey: ["room-data", cidade],
    queryFn: async () => {
      if (!cidade) return { totalSalas: 0, usage: [] as RoomUsage[] };
      const [rc, ru] = await Promise.all([
        (supabase as any).from("room_counts").select("total_salas").eq("cidade", cidade).maybeSingle(),
        (supabase as any).from("room_usage").select("cidade, turno, salas_usadas").eq("cidade", cidade),
      ]);
      if (rc.error) throw rc.error;
      if (ru.error) throw ru.error;
      const usage = (ru.data as RoomUsage[]).sort(
        (a, b) => RAW_TURNO_ORDER.indexOf(a.turno) - RAW_TURNO_ORDER.indexOf(b.turno)
      );
      return {
        totalSalas: (rc.data?.total_salas as number) ?? 0,
        usage,
      };
    },
    enabled: !!cidade,
  });
