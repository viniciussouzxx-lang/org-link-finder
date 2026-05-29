import { useUserTheme } from "./useUserTheme";

export interface DashboardThemeColors {
  isDark: boolean;
  cardBg: string;
  cardBorder: string;
  surfaceBg: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  textSubtle: string;
  barTrack: string;
  accentText: string;
}

export function useDashboardTheme(): DashboardThemeColors {
  const { prefs } = useUserTheme();
  const isDark = prefs?.mode === "dark";

  return {
    isDark,
    cardBg: isDark ? "#1f2937" : "#ffffff",
    cardBorder: isDark ? "#374151" : "#e5e7eb",
    surfaceBg: isDark ? "#111827" : "#f3f4f6",
    textPrimary: isDark ? "#f9fafb" : "#111827",
    textSecondary: isDark ? "#e5e7eb" : "#374151",
    textMuted: isDark ? "#d1d5db" : "#6b7280",
    textSubtle: isDark ? "#6b7280" : "#9ca3af",
    barTrack: isDark ? "#374151" : "#f3f4f6",
    accentText: isDark ? "#ffffff" : "#111827",
  };
}
