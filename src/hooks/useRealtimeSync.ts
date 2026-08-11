import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

// Tabelas monitoradas -> chaves de cache que devem ser atualizadas
const TABLE_QUERY_KEYS: Record<string, string[]> = {
  units: ["units", "unit"],
  dashboard_data: ["dashboard-cidades", "dashboard-data", "dashboard-last-update"],
  courses: ["courses", "disciplinas"],
  class_counts: ["class-counts", "class-counts-cidades"],
  room_counts: ["room-cities", "room-data"],
  room_usage: ["room-cities", "room-data"],
  app_settings: ["maintenance-mode", "app-settings"],
};

/**
 * Mantém os dados sincronizados em tempo real entre todos os usuários:
 * qualquer alteração no banco invalida o cache local e recarrega a tela
 * automaticamente, sem precisar dar refresh.
 */
export const useRealtimeSync = () => {
  const queryClient = useQueryClient();

  useEffect(() => {
    const channel = supabase.channel("global-data-sync");

    Object.entries(TABLE_QUERY_KEYS).forEach(([table, keys]) => {
      channel.on(
        "postgres_changes",
        { event: "*", schema: "public", table },
        () => {
          keys.forEach((key) => {
            queryClient.invalidateQueries({ queryKey: [key] });
          });
        },
      );
    });

    channel.subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [queryClient]);
};
