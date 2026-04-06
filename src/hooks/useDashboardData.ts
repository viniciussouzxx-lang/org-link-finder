import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface DashboardRecord {
  cidade: string;
  unidade: string;
  curso_serie: string;
  turma: string;
  turno: string;
  sala: string;
  enturmado: number;
}

export const useCidades = () =>
  useQuery({
    queryKey: ["dashboard-cidades"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("dashboard_data")
        .select("cidade")
        .order("cidade");
      if (error) throw error;
      const unique = [...new Set((data as { cidade: string }[]).map((d) => d.cidade))];
      return unique;
    },
  });

export const useDashboardData = (cidade: string | null) =>
  useQuery({
    queryKey: ["dashboard-data", cidade],
    queryFn: async (): Promise<DashboardRecord[]> => {
      if (!cidade) return [];
      const { data, error } = await supabase
        .from("dashboard_data")
        .select("cidade, unidade, curso_serie, turma, turno, sala, enturmado")
        .eq("cidade", cidade);
      if (error) throw error;
      return data as DashboardRecord[];
    },
    enabled: !!cidade,
  });
