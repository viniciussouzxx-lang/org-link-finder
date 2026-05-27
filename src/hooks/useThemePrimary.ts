import { useAuth } from "@/hooks/useAuth";
import { useUserTheme } from "@/hooks/useUserTheme";

const VIOLET_USER = "janaynarocha@grupoavp.com.br";
const DEFAULT_BLUE = "#185FA5";
const VIOLET = "#6D28D9";

/**
 * Returns the primary brand color.
 * Priority: per-user customization > violet-user override > default blue.
 */
export function useThemePrimary(): string {
  const { email } = useAuth();
  const { prefs } = useUserTheme();
  if (prefs?.accentHex) return prefs.accentHex;
  return email?.toLowerCase() === VIOLET_USER ? VIOLET : DEFAULT_BLUE;
}
