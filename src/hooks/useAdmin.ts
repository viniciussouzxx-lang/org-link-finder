import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { fetchWithAuth } from "@/lib/authFetch";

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
      try {
        const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/check-admin`;
        const res = await fetchWithAuth(url, { method: "POST", body: JSON.stringify({}) });
        const data = await res.json().catch(() => ({}));
        setIsAdmin(!!data?.isAdmin);
      } catch {
        setIsAdmin(false);
      } finally {
        setIsLoading(false);
      }
    };
    checkAdmin();
  }, [email]);

  return { isAdmin, isLoading };
};
