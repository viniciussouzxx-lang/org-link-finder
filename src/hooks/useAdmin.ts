import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export const useAdmin = () => {
  const { email } = useAuth();
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkAdmin = async () => {
      if (!email) {
        setIsAdmin(false);
        setIsLoading(false);
        return;
      }

      const { data } = await supabase
        .from("admin_emails")
        .select("email")
        .eq("email", email.toLowerCase().trim())
        .maybeSingle();

      setIsAdmin(!!data);
      setIsLoading(false);
    };

    checkAdmin();
  }, [email]);

  return { isAdmin, isLoading };
};
