import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface Unit {
  id: string;
  codigo: string;
  cidade: string;
  estado: string;
  endereco: string;
  aluguel: string;
  universidade: string;
  coordenador: {
    nome: string;
    telefone: string;
    email: string;
  };
  gerente: {
    nome: string;
    telefone: string;
    email: string;
  };
  responsavelRH: string;
  responsavelCalendario: string;
  responsavelCAP: string;
}

interface DbUnit {
  id: string;
  codigo: string;
  cidade: string;
  estado: string;
  endereco: string | null;
  aluguel: string | null;
  universidade: string | null;
  coordenador_nome: string | null;
  coordenador_telefone: string | null;
  coordenador_email: string | null;
  gerente_nome: string | null;
  gerente_telefone: string | null;
  gerente_email: string | null;
  responsavel_calendario: string | null;
  responsavel_rh: string | null;
  responsavel_cap: string | null;
}

const mapDbUnitToUnit = (dbUnit: DbUnit): Unit => ({
  id: dbUnit.id,
  codigo: dbUnit.codigo,
  cidade: dbUnit.cidade,
  estado: dbUnit.estado,
  endereco: dbUnit.endereco || "",
  aluguel: dbUnit.aluguel || "",
  universidade: dbUnit.universidade || "",
  coordenador: {
    nome: dbUnit.coordenador_nome || "",
    telefone: dbUnit.coordenador_telefone || "",
    email: dbUnit.coordenador_email || "",
  },
  gerente: {
    nome: dbUnit.gerente_nome || "",
    telefone: dbUnit.gerente_telefone || "",
    email: dbUnit.gerente_email || "",
  },
  responsavelRH: dbUnit.responsavel_rh || "",
  responsavelCalendario: dbUnit.responsavel_calendario || "",
  responsavelCAP: dbUnit.responsavel_cap || "",
});

export const useUnits = () => {
  return useQuery({
    queryKey: ["units"],
    queryFn: async (): Promise<Unit[]> => {
      const { data, error } = await supabase
        .from("units")
        .select("*")
        .order("cidade", { ascending: true });

      if (error) {
        throw new Error(error.message);
      }

      return (data as DbUnit[]).map(mapDbUnitToUnit);
    },
  });
};

export const useUnit = (id: string | undefined) => {
  return useQuery({
    queryKey: ["unit", id],
    queryFn: async (): Promise<Unit | null> => {
      if (!id) return null;

      const { data, error } = await supabase
        .from("units")
        .select("*")
        .eq("id", id)
        .maybeSingle();

      if (error) {
        throw new Error(error.message);
      }

      if (!data) return null;

      return mapDbUnitToUnit(data as DbUnit);
    },
    enabled: !!id,
  });
};
