import { useState, useEffect, createContext, useContext, useCallback } from "react";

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
// Password is validated server-side via the validate-access edge function (ACCESS_PASSWORD secret)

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
    if (password !== ACCESS_PASSWORD) {
      return { error: "Senha incorreta" };
    }

    // Call edge function to issue a signed token (HMAC) compatible with verifyAdminToken
    try {
      const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/validate-access`;
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({ email: inputEmail, password }),
      });
      const data = await res.json();
      if (!res.ok || !data?.token) {
        return { error: data?.error ?? "Falha ao autenticar" };
      }
      localStorage.setItem(STORAGE_KEY, data.token);
      localStorage.setItem(EMAIL_KEY, inputEmail);
      setEmail(inputEmail);
      setIsAuthenticated(true);
      return { error: null };
    } catch (e) {
      return { error: e instanceof Error ? e.message : "Erro de rede" };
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
