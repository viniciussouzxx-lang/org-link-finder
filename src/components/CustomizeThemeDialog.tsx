import { useEffect, useState } from "react";
import { Palette, RotateCcw, Sun, Moon } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useUserTheme } from "@/hooks/useUserTheme";
import { FONT_OPTIONS, applyTheme, type ThemePrefs, type ThemeMode } from "@/lib/themeManager";

const PRESET_COLORS = [
  "#185FA5", "#6D28D9", "#0F766E", "#DC2626", "#EA580C",
  "#16A34A", "#DB2777", "#0EA5E9", "#7C3AED", "#1F2937",
];

const PRESET_ORANGES = [
  "#EA580C", "#F97316", "#F59E0B", "#DC2626", "#E11D48",
  "#DB2777", "#7C3AED", "#0EA5E9", "#16A34A", "#1F2937",
];

const DEFAULT_BLUE = "#185FA5";
const DEFAULT_ORANGE = "#EA580C";

const DEFAULT_BG_LIGHT = "#FFFFFF";
const DEFAULT_BG_DARK = "#1A1816";

const PRESET_BACKGROUNDS = [
  "#FFFFFF", "#F7F8FA", "#F5F3EE", "#EFF4FA", "#F2F7F3",
  "#1A1816", "#0F172A", "#12161C", "#141026", "#0D1B17",
];

type Preset = {
  name: string;
  description: string;
  accentHex: string;
  orangeHex: string;
  backgroundHex: string;
  fontFamily: string;
  mode: ThemeMode;
};


const PRESETS: Preset[] = [
  {
    name: "AVP Clássico",
    description: "Azul e laranja institucional em fundo branco",
    accentHex: DEFAULT_BLUE,
    orangeHex: DEFAULT_ORANGE,
    backgroundHex: "#FFFFFF",
    fontFamily: FONT_OPTIONS[0].value,
    mode: "light",
  },
  {
    name: "Foco Claro",
    description: "Fundo cinza suave, menos brilho e leitura longa",
    accentHex: "#0F766E",
    orangeHex: "#F59E0B",
    backgroundHex: "#F7F8FA",
    fontFamily: "'Inter', system-ui, sans-serif",
    mode: "light",
  },
  {
    name: "Papel Sépia",
    description: "Fundo creme, confortável para os olhos",
    accentHex: "#7C4A21",
    orangeHex: "#B45309",
    backgroundHex: "#F5F1E8",
    fontFamily: "'Lato', system-ui, sans-serif",
    mode: "light",
  },
  {
    name: "Contraste Alto",
    description: "Máximo contraste para telas com muita informação",
    accentHex: "#1F2937",
    orangeHex: "#DC2626",
    backgroundHex: "#FFFFFF",
    fontFamily: "'Manrope', system-ui, sans-serif",
    mode: "light",
  },
  {
    name: "Azul Corporativo",
    description: "Fundo azulado claro, visual institucional",
    accentHex: "#1D4ED8",
    orangeHex: "#F97316",
    backgroundHex: "#EFF4FA",
    fontFamily: "'Inter', system-ui, sans-serif",
    mode: "light",
  },
  {
    name: "Verde Sereno",
    description: "Fundo verde-claro, paleta calma para o dia a dia",
    accentHex: "#16A34A",
    orangeHex: "#EA580C",
    backgroundHex: "#F2F7F3",
    fontFamily: "'Nunito', system-ui, sans-serif",
    mode: "light",
  },
  {
    name: "Noite Suave",
    description: "Escuro quente, ideal para uso prolongado",
    accentHex: "#0EA5E9",
    orangeHex: "#F97316",
    backgroundHex: "#1A1816",
    fontFamily: "'Inter', system-ui, sans-serif",
    mode: "dark",
  },
  {
    name: "Noite Oceano",
    description: "Fundo azul-marinho profundo e texto claro",
    accentHex: "#38BDF8",
    orangeHex: "#FB923C",
    backgroundHex: "#0F172A",
    fontFamily: "'Manrope', system-ui, sans-serif",
    mode: "dark",
  },
  {
    name: "Noite Violeta",
    description: "Escuro com destaque violeta e visual moderno",
    accentHex: "#A78BFA",
    orangeHex: "#F472B6",
    backgroundHex: "#141026",
    fontFamily: "'Poppins', system-ui, sans-serif",
    mode: "dark",
  },
  {
    name: "Noite Esmeralda",
    description: "Fundo verde escuro, destaques nítidos",
    accentHex: "#34D399",
    orangeHex: "#FBBF24",
    backgroundHex: "#0D1B17",
    fontFamily: "'Space Grotesk', system-ui, sans-serif",
    mode: "dark",
  },
];

export function CustomizeThemeDialog() {
  const { prefs, save, reset } = useUserTheme();
  const [open, setOpen] = useState(false);
  const [color, setColor] = useState<string>(prefs?.accentHex ?? DEFAULT_BLUE);
  const [orange, setOrange] = useState<string>(prefs?.orangeHex ?? DEFAULT_ORANGE);
  const [bg, setBg] = useState<string>(prefs?.backgroundHex ?? DEFAULT_BG_LIGHT);
  const [font, setFont] = useState<string>(prefs?.fontFamily ?? FONT_OPTIONS[0].value);
  const [mode, setMode] = useState<ThemeMode>(prefs?.mode ?? "light");

  useEffect(() => {
    if (open) {
      setColor(prefs?.accentHex ?? DEFAULT_BLUE);
      setOrange(prefs?.orangeHex ?? DEFAULT_ORANGE);
      setBg(
        prefs?.backgroundHex ??
          (prefs?.mode === "dark" ? DEFAULT_BG_DARK : DEFAULT_BG_LIGHT),
      );
      setFont(prefs?.fontFamily ?? FONT_OPTIONS[0].value);
      setMode(prefs?.mode ?? "light");
    }
  }, [open, prefs]);

  // Live preview while dialog is open
  useEffect(() => {
    if (!open) return;
    applyTheme({ accentHex: color, orangeHex: orange, backgroundHex: bg, fontFamily: font, mode });
  }, [open, color, orange, bg, font, mode]);

  // Revert preview if closed without saving
  useEffect(() => {
    if (!open) applyTheme(prefs);
  }, [open, prefs]);

  const handleSave = () => {
    const next: ThemePrefs = {
      accentHex: color,
      orangeHex: orange,
      backgroundHex: bg,
      fontFamily: font,
      mode,
    };
    save(next);
    setOpen(false);
  };

  const handleReset = () => {
    reset();
    setColor(DEFAULT_BLUE);
    setOrange(DEFAULT_ORANGE);
    setBg(DEFAULT_BG_LIGHT);
    setFont(FONT_OPTIONS[0].value);
    setMode("light");
    setOpen(false);
  };

  const handleMode = (m: ThemeMode) => {
    setMode(m);
    // Keep the background sensible when switching modes
    const isDefault =
      bg.toLowerCase() === DEFAULT_BG_LIGHT.toLowerCase() ||
      bg.toLowerCase() === DEFAULT_BG_DARK.toLowerCase();
    if (isDefault) setBg(m === "dark" ? DEFAULT_BG_DARK : DEFAULT_BG_LIGHT);
  };

  const applyPreset = (p: Preset) => {
    setColor(p.accentHex);
    setOrange(p.orangeHex);
    setBg(p.backgroundHex);
    setFont(p.fontFamily);
    setMode(p.mode);
  };

  const renderSwatches = (
    list: string[],
    current: string,
    setter: (v: string) => void,
  ) => (
    <div className="grid grid-cols-10 gap-2">
      {list.map((c) => (
        <button
          key={c}
          type="button"
          onClick={() => setter(c)}
          className={`h-7 w-7 rounded-full border-2 transition-transform hover:scale-110 ${
            current.toLowerCase() === c.toLowerCase()
              ? "border-foreground ring-2 ring-offset-2 ring-foreground/40"
              : "border-border"
          }`}
          style={{ background: c }}
          aria-label={c}
        />
      ))}
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          type="button"
          className="flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-[12px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          title="Personalizar"
        >
          <Palette className="h-4 w-4" />
          <span className="hidden sm:inline">Personalizar</span>
        </button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Personalizar acesso</DialogTitle>
          <DialogDescription>
            Comece por um tema pronto ou ajuste cores e fonte. As preferências ficam salvas no seu acesso.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          <div className="space-y-2">
            <Label>Temas prontos</Label>
            <div className="grid gap-2 sm:grid-cols-2">
              {PRESETS.map((p) => {
                const active =
                  color.toLowerCase() === p.accentHex.toLowerCase() &&
                  orange.toLowerCase() === p.orangeHex.toLowerCase() &&
                  bg.toLowerCase() === p.backgroundHex.toLowerCase() &&
                  font === p.fontFamily &&
                  mode === p.mode;
                return (
                  <button
                    key={p.name}
                    type="button"
                    onClick={() => applyPreset(p)}
                    className={`rounded-lg border p-2.5 text-left transition-colors ${
                      active
                        ? "border-foreground bg-muted"
                        : "border-border hover:bg-muted"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="flex gap-1 rounded-md border border-border p-1"
                        style={{ background: p.backgroundHex }}
                      >
                        <span
                          className="h-4 w-4 rounded-full"
                          style={{ background: p.accentHex }}
                        />
                        <span
                          className="h-4 w-4 rounded-full"
                          style={{ background: p.orangeHex }}
                        />
                      </span>
                      <span
                        className="text-[13px] font-semibold text-foreground"
                        style={{ fontFamily: p.fontFamily }}
                      >
                        {p.name}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] leading-snug text-muted-foreground">
                      {p.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Modo de exibição</Label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleMode("light")}
                className={`flex items-center justify-center gap-2 rounded-md border px-3 py-2 text-sm font-medium transition-colors ${
                  mode === "light"
                    ? "border-foreground bg-foreground text-background"
                    : "border-border bg-background text-foreground hover:bg-muted"
                }`}
              >
                <Sun className="h-4 w-4" />
                Claro
              </button>
              <button
                type="button"
                onClick={() => handleMode("dark")}
                className={`flex items-center justify-center gap-2 rounded-md border px-3 py-2 text-sm font-medium transition-colors ${
                  mode === "dark"
                    ? "border-foreground bg-foreground text-background"
                    : "border-border bg-background text-foreground hover:bg-muted"
                }`}
              >
                <Moon className="h-4 w-4" />
                Escuro
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Cor principal (azul)</Label>
            {renderSwatches(PRESET_COLORS, color, setColor)}
            <div className="flex items-center gap-2 pt-1">
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="h-9 w-12 cursor-pointer rounded border border-border bg-background"
              />
              <input
                type="text"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="h-9 flex-1 rounded-md border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
                placeholder="#185FA5"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Cor de destaque (laranja)</Label>
            {renderSwatches(PRESET_ORANGES, orange, setOrange)}
            <div className="flex items-center gap-2 pt-1">
              <input
                type="color"
                value={orange}
                onChange={(e) => setOrange(e.target.value)}
                className="h-9 w-12 cursor-pointer rounded border border-border bg-background"
              />
              <input
                type="text"
                value={orange}
                onChange={(e) => setOrange(e.target.value)}
                className="h-9 flex-1 rounded-md border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
                placeholder="#EA580C"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Cor de fundo</Label>
            {renderSwatches(PRESET_BACKGROUNDS, bg, setBg)}
            <div className="flex items-center gap-2 pt-1">
              <input
                type="color"
                value={bg}
                onChange={(e) => setBg(e.target.value)}
                className="h-9 w-12 cursor-pointer rounded border border-border bg-background"
              />
              <input
                type="text"
                value={bg}
                onChange={(e) => setBg(e.target.value)}
                className="h-9 flex-1 rounded-md border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
                placeholder="#FFFFFF"
              />
            </div>
            <p className="text-[11px] text-muted-foreground">
              O texto se ajusta automaticamente para manter a leitura confortável.
            </p>
          </div>



          <div className="space-y-2">
            <Label>Fonte</Label>
            <Select value={font} onValueChange={setFont}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {FONT_OPTIONS.map((f) => (
                  <SelectItem key={f.value} value={f.value} style={{ fontFamily: f.value }}>
                    {f.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground" style={{ fontFamily: font }}>
              Pré-visualização: O rato roeu a roupa do rei de Roma.
            </p>
          </div>
        </div>

        <div className="flex justify-between gap-2 pt-2">
          <Button variant="ghost" onClick={handleReset} className="gap-1.5">
            <RotateCcw className="h-4 w-4" />
            Restaurar padrão
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSave}>Salvar</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
