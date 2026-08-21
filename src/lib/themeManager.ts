// Per-user theme customization (accent color + orange color + font family)
// Applied as inline CSS variables on <html> and font-family on <body>.

export type ThemeMode = "light" | "dark";

export type ThemePrefs = {
  accentHex?: string | null;
  orangeHex?: string | null;
  backgroundHex?: string | null;
  fontFamily?: string | null;
  mode?: ThemeMode | null;
};

export type FontOption = {
  label: string;
  value: string;
  googleHref?: string;
};

export const FONT_OPTIONS: FontOption[] = [
  {
    label: "DM Sans (padrão)",
    value: "'DM Sans', system-ui, sans-serif",
  },
  {
    label: "Inter",
    value: "'Inter', system-ui, sans-serif",
    googleHref:
      "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap",
  },
  {
    label: "Poppins",
    value: "'Poppins', system-ui, sans-serif",
    googleHref:
      "https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap",
  },
  {
    label: "Roboto",
    value: "'Roboto', system-ui, sans-serif",
    googleHref:
      "https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700&display=swap",
  },
  {
    label: "Nunito",
    value: "'Nunito', system-ui, sans-serif",
    googleHref:
      "https://fonts.googleapis.com/css2?family=Nunito:wght@400;500;600;700&display=swap",
  },
  {
    label: "Lato",
    value: "'Lato', system-ui, sans-serif",
    googleHref:
      "https://fonts.googleapis.com/css2?family=Lato:wght@400;700;900&display=swap",
  },
  {
    label: "Space Grotesk",
    value: "'Space Grotesk', system-ui, sans-serif",
  },
  {
    label: "Manrope",
    value: "'Manrope', system-ui, sans-serif",
    googleHref:
      "https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700&display=swap",
  },
];

const GLOBAL_KEY = "avp_theme_last";

export function storageKey(email: string | null | undefined): string {
  if (!email) return GLOBAL_KEY;
  return `avp_theme_${email.toLowerCase().trim()}`;
}

function read(key: string): ThemePrefs | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as ThemePrefs) : null;
  } catch {
    return null;
  }
}

export function loadPrefs(email: string | null | undefined): ThemePrefs | null {
  // Prefer the user's own prefs; fall back to the last saved prefs so the
  // customization survives a reload before the session email is restored.
  return read(storageKey(email)) ?? read(GLOBAL_KEY);
}

export function savePrefs(email: string | null | undefined, prefs: ThemePrefs) {
  try {
    const json = JSON.stringify(prefs);
    localStorage.setItem(storageKey(email), json);
    localStorage.setItem(GLOBAL_KEY, json);
  } catch {
    /* ignore quota errors */
  }
}

export function clearPrefs(email: string | null | undefined) {
  try {
    localStorage.removeItem(storageKey(email));
    localStorage.removeItem(GLOBAL_KEY);
  } catch {
    /* ignore */
  }
}

// --- Color helpers ---
function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const m = hex.replace("#", "").trim();
  if (!/^([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(m)) return null;
  const full = m.length === 3 ? m.split("").map((c) => c + c).join("") : m;
  const n = parseInt(full, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

export function hexToHsl(hex: string): { h: number; s: number; l: number } | null {
  const rgb = hexToRgb(hex);
  if (!rgb) return null;
  const r = rgb.r / 255,
    g = rgb.g / 255,
    b = rgb.b / 255;
  const max = Math.max(r, g, b),
    min = Math.min(r, g, b);
  let h = 0,
    s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h *= 60;
  }
  return {
    h: Math.round(h),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

function hslStr(h: number, s: number, l: number) {
  return `${h} ${s}% ${l}%`;
}

const FONT_LINK_ID = "user-theme-font-link";
const FONT_STYLE_ID = "user-theme-font-style";

// Load every option up-front so switching is instant and never races.
const ALL_FONTS_HREF =
  "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Inter:wght@400;500;600;700&family=Poppins:wght@400;500;600;700&family=Roboto:wght@400;500;700&family=Nunito:wght@400;500;600;700&family=Lato:wght@400;700;900&family=Space+Grotesk:wght@400;500;600;700&family=Manrope:wght@400;500;600;700&display=swap";

function ensureFontLoaded(_font?: FontOption) {
  let link = document.getElementById(FONT_LINK_ID) as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement("link");
    link.id = FONT_LINK_ID;
    link.rel = "stylesheet";
    link.href = ALL_FONTS_HREF;
    document.head.appendChild(link);
  }
}

function applyFontFamily(family: string | null | undefined) {
  ensureFontLoaded();
  let style = document.getElementById(FONT_STYLE_ID) as HTMLStyleElement | null;
  if (!family) {
    if (style) style.remove();
    return;
  }
  if (!style) {
    style = document.createElement("style");
    style.id = FONT_STYLE_ID;
    document.head.appendChild(style);
  }
  style.textContent = `html, body, button, input, select, textarea, .font-sans, .font-display, [class*="font-"] { font-family: ${family} !important; }`;
}


const ACCENT_VARS = [
  "--accent",
  "--ring",
  "--avp-blue",
  "--header-badge",
  "--home-blue-badge",
];
const SOFT_VARS = ["--home-blue-soft", "--course-row-active", "--secondary"];

const ORANGE_VARS = ["--primary", "--avp-orange"];
const ORANGE_SOFT_VARS = ["--home-orange-soft", "--course-pill", "--course-row-hover"];
const ORANGE_STRONG_VARS = ["--home-orange-strong", "--course-pill-foreground"];


function relativeLuminance(hex: string): number {
  const rgb = hexToRgb(hex);
  if (!rgb) return 0;
  const toLinear = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return (
    0.2126 * toLinear(rgb.r) +
    0.7152 * toLinear(rgb.g) +
    0.0722 * toLinear(rgb.b)
  );
}

// Returns "0 0% 100%" (white) for dark backgrounds, "0 0% 10%" (near-black) for light backgrounds.
function readableForegroundHsl(hex: string): string {
  return relativeLuminance(hex) > 0.55 ? "0 0% 10%" : "0 0% 100%";
}

const ACCENT_FG_VARS = ["--accent-foreground", "--header-badge-foreground"];
const ORANGE_FG_VARS = ["--primary-foreground"];

const BG_VARS = [
  "--background",
  "--card",
  "--popover",
  "--home-surface",
  "--sidebar-background",
];
const BG_FG_VARS = [
  "--foreground",
  "--card-foreground",
  "--popover-foreground",
  "--sidebar-foreground",
];
const BG_DERIVED_VARS = ["--muted", "--border", "--input", "--home-border-light"];

export function applyTheme(prefs: ThemePrefs | null) {
  const root = document.documentElement;
  const body = document.body;

  // Reset all overrides first
  [
    ...ACCENT_VARS,
    ...SOFT_VARS,
    ...ACCENT_FG_VARS,
    ...ORANGE_VARS,
    ...ORANGE_SOFT_VARS,
    ...ORANGE_STRONG_VARS,
    ...ORANGE_FG_VARS,
    ...BG_VARS,
    ...BG_FG_VARS,
    ...BG_DERIVED_VARS,
    "--muted-foreground",
    "--gradient-primary",
    "--ring",
  ].forEach((v) => root.style.removeProperty(v));
  body.style.removeProperty("font-family");

  // Dark mode toggle
  if (prefs?.mode === "dark") {
    root.classList.add("dark");
  } else {
    root.classList.remove("dark");
  }

  if (!prefs) {
    applyFontFamily(null);
    return;
  }


  const isDark = prefs.mode === "dark";

  if (prefs.backgroundHex) {
    const hsl = hexToHsl(prefs.backgroundHex);
    if (hsl) {
      const { h, s, l } = hsl;
      const light = l > 55; // background is light -> dark text
      BG_VARS.forEach((v) => root.style.setProperty(v, hslStr(h, s, l)));
      // Cards slightly offset from the page background for depth
      root.style.setProperty(
        "--card",
        hslStr(h, s, light ? Math.min(l + 4, 100) : Math.max(l + 5, 4)),
      );
      root.style.setProperty(
        "--popover",
        hslStr(h, s, light ? Math.min(l + 4, 100) : Math.max(l + 5, 4)),
      );
      root.style.setProperty(
        "--home-surface",
        hslStr(h, s, light ? Math.max(l - 3, 0) : Math.min(l + 3, 100)),
      );
      const fg = light ? hslStr(h, Math.min(s, 25), 12) : hslStr(h, Math.min(s, 20), 96);
      BG_FG_VARS.forEach((v) => root.style.setProperty(v, fg));
      root.style.setProperty(
        "--muted-foreground",
        light ? hslStr(h, Math.min(s, 20), 38) : hslStr(h, Math.min(s, 18), 72),
      );
      root.style.setProperty(
        "--muted",
        hslStr(h, Math.min(s, 30), light ? Math.max(l - 8, 0) : Math.min(l + 12, 100)),
      );
      const borderL = light ? Math.max(l - 14, 0) : Math.min(l + 18, 100);
      ["--border", "--input", "--home-border-light"].forEach((v) =>
        root.style.setProperty(v, hslStr(h, Math.min(s, 25), borderL)),
      );
    }
  }

  if (prefs.accentHex) {
    const hsl = hexToHsl(prefs.accentHex);
    if (hsl) {
      const { h, s, l } = hsl;
      ACCENT_VARS.forEach((v) => root.style.setProperty(v, hslStr(h, s, l)));
      const fg = readableForegroundHsl(prefs.accentHex);
      ACCENT_FG_VARS.forEach((v) => root.style.setProperty(v, fg));
      const softS = Math.min(s, 40);
      const softL = isDark ? 22 : 94;
      SOFT_VARS.forEach((v) => root.style.setProperty(v, hslStr(h, softS, softL)));
      const darker = Math.max(l - 12, 10);
      root.style.setProperty(
        "--gradient-primary",
        `linear-gradient(135deg, hsl(${h} ${s}% ${l}%) 0%, hsl(${h} ${Math.min(
          s + 8,
          90,
        )}% ${darker}%) 100%)`,
      );
    }
  }

  if (prefs.orangeHex) {
    const hsl = hexToHsl(prefs.orangeHex);
    if (hsl) {
      const { h, s, l } = hsl;
      ORANGE_VARS.forEach((v) => root.style.setProperty(v, hslStr(h, s, l)));
      const fg = readableForegroundHsl(prefs.orangeHex);
      ORANGE_FG_VARS.forEach((v) => root.style.setProperty(v, fg));
      const softS = Math.min(s, 80);
      const softL = isDark ? 20 : 95;
      ORANGE_SOFT_VARS.forEach((v) =>
        root.style.setProperty(v, hslStr(h, softS, softL)),
      );
      ORANGE_STRONG_VARS.forEach((v) =>
        root.style.setProperty(
          v,
          hslStr(h, s, isDark ? Math.min(l + 18, 78) : Math.max(l - 14, 14)),
        ),
      );
    }
  }

  // Even when user hasn't customized colors, ensure soft hover surfaces are
  // dark-friendly so hover states stay readable in dark mode.
  if (isDark) {
    if (!prefs.accentHex) {
      SOFT_VARS.forEach((v) => root.style.setProperty(v, "215 25% 20%"));
    }
    if (!prefs.orangeHex) {
      ORANGE_SOFT_VARS.forEach((v) => root.style.setProperty(v, "22 40% 18%"));
    }
  }

  applyFontFamily(prefs.fontFamily ?? null);

}

