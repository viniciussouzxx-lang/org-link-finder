import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

interface MaintenanceState {
  enabled: boolean;
  message: string;
  isLoading: boolean;
}

export const useMaintenanceMode = () => {
  const [state, setState] = useState<MaintenanceState>({
    enabled: false,
    message: "",
    isLoading: true,
  });

  const fetchStatus = async () => {
    const { data } = await supabase
      .from("app_settings")
      .select("key, value")
      .in("key", ["maintenance_mode", "maintenance_message"]);

    if (data) {
      const mode = data.find((d) => d.key === "maintenance_mode");
      const msg = data.find((d) => d.key === "maintenance_message");
      setState({
        enabled: mode?.value === "true",
        message: msg?.value || "Sistema em manutenção.",
        isLoading: false,
      });
    } else {
      setState((s) => ({ ...s, isLoading: false }));
    }
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  return { ...state, refetch: fetchStatus };
};
