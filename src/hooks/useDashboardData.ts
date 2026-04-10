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
  "PROUNI", "SEPI", "Associada", "Virtual+", "FLEX+", "Presencial+", "Presencial",
];

export const useDashboardData = (modo: string | null) =>
  useQuery({
    queryKey: ["dashboard-data", modo],
    queryFn: async (): Promise<DashboardRecord[]> => {
      let allData: DashboardRecord[] = [];
      let from = 0;
      const pageSize = 1000;
      while (true) {
        let query = supabase
          .from("dashboard_data")
          .select("cidade, ies, turno, curso, semestre, enturmado, modalidade, confirmado, pendente")
          .range(from, from + pageSize - 1);
        if (modo && modo !== "Todos") {
          query = query.eq("ies", modo);
        }
        const { data, error } = await query;
        if (error) throw error;
        const rows = data as DashboardRecord[];
        allData = allData.concat(rows);
        if (rows.length < pageSize) break;
        from += pageSize;
      }
      return allData;
    },
  });
