import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface Course {
  id: string;
  cidade: string;
  turno: string;
  curso_serie: string;
  nome_disciplina: string;
}

export const useCoursesByCidade = (cidade: string | undefined) => {
  return useQuery({
    queryKey: ["courses", cidade],
    queryFn: async (): Promise<Course[]> => {
      if (!cidade) return [];
      const { data, error } = await supabase
        .from("courses")
        .select("*")
        .eq("cidade", cidade)
        .order("turno")
        .order("curso_serie");

      if (error) throw new Error(error.message);
      return data as Course[];
    },
    enabled: !!cidade,
  });
};

export const useDisciplinas = (cidade: string | undefined, cursoSerie: string | undefined) => {
  return useQuery({
    queryKey: ["disciplinas", cidade, cursoSerie],
    queryFn: async (): Promise<Course[]> => {
      if (!cidade || !cursoSerie) return [];
      const { data, error } = await supabase
        .from("courses")
        .select("*")
        .eq("cidade", cidade)
        .eq("curso_serie", cursoSerie)
        .order("nome_disciplina");

      if (error) throw new Error(error.message);
      // Deduplicate by nome_disciplina
      const seen = new Set<string>();
      return (data as Course[]).filter((c) => {
        const key = c.nome_disciplina.trim().toLowerCase();
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
    },
    enabled: !!cidade && !!cursoSerie,
  });
};
