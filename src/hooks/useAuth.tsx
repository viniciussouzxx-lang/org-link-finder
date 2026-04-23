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
const ACCESS_PASSWORD = "GrupoAVP2026";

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

    const token = btoa(`${inputEmail}:${Date.now()}`);
    localStorage.setItem(STORAGE_KEY, token);
    localStorage.setItem(EMAIL_KEY, inputEmail);
    setEmail(inputEmail);
    setIsAuthenticated(true);
    return { error: null };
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
