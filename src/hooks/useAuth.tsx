import { useState, useEffect, createContext, useContext, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";

interface AuthContextType {
  email: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_KEY = "avp_auth_token";
const EMAIL_KEY = "avp_auth_email";

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [email, setEmail] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem(STORAGE_KEY);
    const storedEmail = localStorage.getItem(EMAIL_KEY);
    if (token && storedEmail) {
      setEmail(storedEmail);
      setIsAuthenticated(true);
    }
    setIsLoading(false);
  }, []);

  const signIn = useCallback(async (inputEmail: string, password: string) => {
    try {
      const { data, error } = await supabase.functions.invoke("validate-access", {
        body: { email: inputEmail, password },
      });

      // Supabase wraps HTTP errors in `error`, but the real message is in error.context
      if (error) {
        console.error("Function error:", error);
        try {
          const body = await error.context?.json();
          if (body?.error) return { error: body.error };
        } catch {
          // ignore parse error
        }
        return { error: "Erro ao conectar. Tente novamente." };
      }

      if (data?.error) {
        return { error: data.error };
      }

      if (data?.success && data?.token) {
        localStorage.setItem(STORAGE_KEY, data.token);
        localStorage.setItem(EMAIL_KEY, data.email);
        setEmail(data.email);
        setIsAuthenticated(true);
        return { error: null };
      }

      return { error: "Erro inesperado. Tente novamente." };
    } catch (err) {
      console.error("Sign in error:", err);
      return { error: "Erro de conexão. Verifique sua internet." };
    }
  }, []);

  const signOut = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(EMAIL_KEY);
    setEmail(null);
    setIsAuthenticated(false);
  }, []);

  return (
    <AuthContext.Provider value={{ email, isAuthenticated, isLoading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
