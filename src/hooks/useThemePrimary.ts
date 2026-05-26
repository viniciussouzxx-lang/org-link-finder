import { useAuth } from "@/hooks/useAuth";

const VIOLET_USER = "janaynarocha@grupoavp.com.br";
const DEFAULT_BLUE = "#185FA5";
const VIOLET = "#6D28D9";

/** Returns the primary brand color, swapped to violet for a specific user. */
export function useThemePrimary(): string {
  const { email } = useAuth();
  return email?.toLowerCase() === VIOLET_USER ? VIOLET : DEFAULT_BLUE;
}
