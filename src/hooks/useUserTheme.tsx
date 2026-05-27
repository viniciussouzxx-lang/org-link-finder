import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import {
  applyTheme,
  clearPrefs,
  loadPrefs,
  savePrefs,
  type ThemePrefs,
} from "@/lib/themeManager";

type Ctx = {
  prefs: ThemePrefs | null;
  save: (p: ThemePrefs) => void;
  reset: () => void;
};

const UserThemeContext = createContext<Ctx | undefined>(undefined);

export function UserThemeProvider({ children }: { children: React.ReactNode }) {
  const { email } = useAuth();
  const [prefs, setPrefs] = useState<ThemePrefs | null>(null);

  useEffect(() => {
    const p = loadPrefs(email);
    setPrefs(p);
    applyTheme(p);
    return () => applyTheme(null);
  }, [email]);

  const save = useCallback(
    (p: ThemePrefs) => {
      savePrefs(email, p);
      setPrefs(p);
      applyTheme(p);
    },
    [email],
  );

  const reset = useCallback(() => {
    clearPrefs(email);
    setPrefs(null);
    applyTheme(null);
  }, [email]);

  return (
    <UserThemeContext.Provider value={{ prefs, save, reset }}>
      {children}
    </UserThemeContext.Provider>
  );
}

export function useUserTheme(): Ctx {
  const ctx = useContext(UserThemeContext);
  if (!ctx) {
    // Allow safe usage outside provider (returns no-op defaults)
    return { prefs: null, save: () => {}, reset: () => {} };
  }
  return ctx;
}
