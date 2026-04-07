import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface DashboardRecord {
  cidade: string;
  unidade: string;
  ies: string;
  grupo: string;
  turno: string;
  curso: string;
  semestre: number;
  enturmado: number;
}

export const TURNO_ORDER = [
  "MANHÃ M1", "MANHÃ M2", "MANHÃ M3", "MANHÃ",
  "TARDE T1", "TARDE T2", "TARDE",
  "NOITE N1", "NOITE N2", "NOITE N3", "NOITE",
  "NOITE AB", "NOITE CD", "NOITE EF",
  "FLEX",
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

export const useDashboardData = (cidade: string | null) =>
  useQuery({
    queryKey: ["dashboard-data", cidade],
    queryFn: async (): Promise<DashboardRecord[]> => {
      if (!cidade) return [];
      // Fetch all rows for this city (may exceed 1000)
      let allData: DashboardRecord[] = [];
      let from = 0;
      const pageSize = 1000;
      while (true) {
        const { data, error } = await supabase
          .from("dashboard_data")
          .select("cidade, unidade, ies, grupo, turno, curso, semestre, enturmado")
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
