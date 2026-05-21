import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface ClassCountRecord {
  cidade: string;
  curso: string;
  turno: string;
  qtd_turmas: number;
}

export const useClassCountsCidades = () =>
  useQuery({
    queryKey: ["class-counts-cidades"],
    queryFn: async () => {
      let all: { cidade: string }[] = [];
      let from = 0;
      const size = 1000;
      while (true) {
        const { data, error } = await supabase
          .from("class_counts")
          .select("cidade")
          .range(from, from + size - 1);
        if (error) throw error;
        all = all.concat(data as { cidade: string }[]);
        if (!data || data.length < size) break;
        from += size;
      }
      const set = new Set(all.map((r) => r.cidade));
      return Array.from(set).sort();
    },
  });

export const useClassCounts = (cidade: string | null) =>
  useQuery({
    queryKey: ["class-counts", cidade],
    queryFn: async (): Promise<ClassCountRecord[]> => {
      if (!cidade) return [];
      let all: ClassCountRecord[] = [];
      let from = 0;
      const size = 1000;
      while (true) {
        const { data, error } = await supabase
          .from("class_counts")
          .select("cidade, curso, turno, qtd_turmas")
          .eq("cidade", cidade)
          .range(from, from + size - 1);
        if (error) throw error;
        all = all.concat(data as ClassCountRecord[]);
        if (!data || data.length < size) break;
        from += size;
      }
      return all;
    },
    enabled: !!cidade,
  });
