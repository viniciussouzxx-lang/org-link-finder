import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface DashboardRecord {
  cidade: string;
  ies: string;
  turno: string;
  curso: string;
  semestre: number;
  enturmado: number;
  modalidade: string | null;
  confirmado: number;
  pendente: number;
}

export const TURNO_ORDER = [
  "MANHÃ M1", "MANHÃ M2", "MANHÃ M3", "MANHÃ",
  "TARDE T1", "TARDE T2", "TARDE",
  "NOITE N1", "NOITE N2", "NOITE N3", "NOITE",
  "NOITE AB", "NOITE CD", "NOITE EF",
  "FLEX", "EAD", "SEMIPRESENCIAL",
];

export const MODALIDADES = [
  "PROUNI", "SEPI", "Associada", "Virtual+", "FLEX+", "Presencial+", "Presencial", "GradTec",
];

export const useCidades = () =>
  useQuery({
    queryKey: ["dashboard-cidades"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("get_distinct_cidades");
      if (error) throw error;
      return (data as { cidade: string }[]).map((d) => d.cidade);
    },
  });

export const useDashboardLastUpdate = () =>
  useQuery({
    queryKey: ["dashboard-last-update"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("dashboard_data")
        .select("created_at")
        .order("created_at", { ascending: false })
        .limit(1);
      if (error) throw error;
      if (data && data.length > 0) return data[0].created_at;
      return null;
    },
  });

export const useDashboardData = (cidade: string | null) =>
  useQuery({
    queryKey: ["dashboard-data", cidade],
    queryFn: async (): Promise<DashboardRecord[]> => {
      if (!cidade) return [];
      let allData: DashboardRecord[] = [];
      let from = 0;
      const pageSize = 1000;
      while (true) {
        const { data, error } = await supabase
          .from("dashboard_data")
          .select("cidade, ies, turno, curso, semestre, enturmado, modalidade, confirmado, pendente")
          .eq("cidade", cidade)
          .range(from, from + pageSize - 1);
        if (error) throw error;
        const rows = data as DashboardRecord[];
        allData = allData.concat(rows);
        if (rows.length < pageSize) break;
        from += pageSize;
      }
      return allData;
    },
    enabled: !!cidade,
  });
