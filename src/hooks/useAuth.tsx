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

    // Detect legacy tokens (pre-HMAC format: base64 of "email:timestamp")
    // and clear them so the user is forced to log in again with the new signed format.
    const isValidNewToken = (() => {
      if (!token) return false;
      try {
        const decoded = JSON.parse(atob(token));
        return !!(decoded && decoded.email && decoded.timestamp && decoded.sig);
      } catch {
        return false;
      }
    })();

    if (token && storedEmail && isValidNewToken) {
      setEmail(storedEmail);
      setIsAuthenticated(true);
    } else if (token || storedEmail) {
      // Clean up stale/legacy auth state
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(EMAIL_KEY);
    }
    setIsLoading(false);
  }, []);

  // Apply violet theme override for a specific user
  useEffect(() => {
    const VIOLET_USER = "janaynarocha@grupoavp.com.br";
    const root = document.documentElement;
    if (email?.toLowerCase() === VIOLET_USER) {
      root.classList.add("theme-violet");
    } else {
      root.classList.remove("theme-violet");
    }
  }, [email]);

  const signIn = useCallback(async (inputEmail: string, password: string) => {
    // Password validation happens server-side via validate-access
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
